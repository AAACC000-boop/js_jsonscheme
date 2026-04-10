/**
 * @fileoverview Schema验证服务
 * @description 提供Schema验证、表单数据验证、Schema兼容性检查等功能
 */

import { Injectable, Logger } from '@nestjs/common';
import {
  FormSchema,
  SchemaField,
  FieldType,
  ValidationResult,
  ValidationError,
  FormData,
  FormDataValue,
  SchemaCompatibilityResult,
} from '../common/types';

/**
 * Schema验证服务
 * 负责验证Schema结构、验证表单数据、检查Schema兼容性
 */
@Injectable()
export class SchemaValidationService {
  private readonly logger = new Logger(SchemaValidationService.name);

  /**
   * 支持的字段类型列表
   */
  private readonly validFieldTypes: FieldType[] = [
    'string',
    'number',
    'boolean',
    'select',
    'textarea',
    'array',
  ];

  /**
   * 验证Schema结构是否有效
   * @param schema - 待验证的Schema对象
   * @returns 验证结果
   */
  validateSchema(schema: unknown): ValidationResult {
    const errors: ValidationError[] = [];

    // 检查schema是否为对象
    if (!schema || typeof schema !== 'object') {
      errors.push({
        field: 'schema',
        message: 'Schema必须是一个对象',
        type: 'type_error',
      });
      return { valid: false, errors };
    }

    const schemaObj = schema as Record<string, unknown>;

    // 验证version字段
    if (typeof schemaObj.version !== 'number' || schemaObj.version < 1) {
      errors.push({
        field: 'schema.version',
        message: 'Schema版本号必须是大于0的数字',
        type: 'validation_error',
      });
    }

    // 验证fields字段
    if (!Array.isArray(schemaObj.fields)) {
      errors.push({
        field: 'schema.fields',
        message: 'fields必须是一个数组',
        type: 'type_error',
      });
      return { valid: false, errors };
    }

    if (schemaObj.fields.length === 0) {
      errors.push({
        field: 'schema.fields',
        message: 'fields不能为空数组',
        type: 'validation_error',
      });
    }

    // 验证每个字段
    const fieldKeys = new Set<string>();
    schemaObj.fields.forEach((field, index) => {
      const fieldErrors = this.validateField(field, index);
      errors.push(...fieldErrors);

      // 检查字段key是否重复
      if (field && typeof field === 'object') {
        const fieldObj = field as Record<string, unknown>;
        if (typeof fieldObj.key === 'string') {
          if (fieldKeys.has(fieldObj.key)) {
            errors.push({
              field: `schema.fields[${index}].key`,
              message: `字段key "${fieldObj.key}" 重复`,
              type: 'validation_error',
            });
          }
          fieldKeys.add(fieldObj.key);
        }
      }
    });

    return {
      valid: errors.length === 0,
      errors,
    };
  }

  /**
   * 验证单个字段定义
   * @param field - 待验证的字段对象
   * @param index - 字段索引
   * @returns 错误列表
   */
  private validateField(field: unknown, index: number): ValidationError[] {
    const errors: ValidationError[] = [];

    if (!field || typeof field !== 'object') {
      errors.push({
        field: `schema.fields[${index}]`,
        message: '字段必须是一个对象',
        type: 'type_error',
      });
      return errors;
    }

    const fieldObj = field as Record<string, unknown>;

    // 验证key
    if (typeof fieldObj.key !== 'string' || fieldObj.key.length === 0) {
      errors.push({
        field: `schema.fields[${index}].key`,
        message: '字段key必须是有效的字符串',
        type: 'validation_error',
      });
    }

    // 验证label
    if (typeof fieldObj.label !== 'string' || fieldObj.label.length === 0) {
      errors.push({
        field: `schema.fields[${index}].label`,
        message: '字段label必须是有效的字符串',
        type: 'validation_error',
      });
    }

    // 验证type
    if (!this.validFieldTypes.includes(fieldObj.type as FieldType)) {
      errors.push({
        field: `schema.fields[${index}].type`,
        message: `字段类型必须是以下之一: ${this.validFieldTypes.join(', ')}`,
        type: 'validation_error',
      });
    }

    // 验证required
    if (typeof fieldObj.required !== 'boolean') {
      errors.push({
        field: `schema.fields[${index}].required`,
        message: 'required必须是布尔值',
        type: 'type_error',
      });
    }

    // 验证validators
    if (fieldObj.validators !== undefined) {
      const validatorErrors = this.validateValidators(
        fieldObj.validators,
        fieldObj.type as FieldType,
        index,
      );
      errors.push(...validatorErrors);
    }

    // 验证select类型的options
    if (fieldObj.type === 'select') {
      if (!Array.isArray(fieldObj.options) || fieldObj.options.length === 0) {
        errors.push({
          field: `schema.fields[${index}].options`,
          message: 'select类型字段必须提供options数组',
          type: 'validation_error',
        });
      }
    }

    return errors;
  }

  /**
   * 验证验证器配置
   * @param validators - 验证器对象
   * @param fieldType - 字段类型
   * @param fieldIndex - 字段索引
   * @returns 错误列表
   */
  private validateValidators(
    validators: unknown,
    fieldType: FieldType,
    fieldIndex: number,
  ): ValidationError[] {
    const errors: ValidationError[] = [];

    if (!validators || typeof validators !== 'object') {
      errors.push({
        field: `schema.fields[${fieldIndex}].validators`,
        message: 'validators必须是一个对象',
        type: 'type_error',
      });
      return errors;
    }

    const validatorObj = validators as Record<string, unknown>;

    // number类型验证min/max
    if (fieldType === 'number') {
      if (validatorObj.min !== undefined && typeof validatorObj.min !== 'number') {
        errors.push({
          field: `schema.fields[${fieldIndex}].validators.min`,
          message: 'min必须是数字',
          type: 'type_error',
        });
      }
      if (validatorObj.max !== undefined && typeof validatorObj.max !== 'number') {
        errors.push({
          field: `schema.fields[${fieldIndex}].validators.max`,
          message: 'max必须是数字',
          type: 'type_error',
        });
      }
    }

    // string/textarea/array类型验证minLength/maxLength
    if (['string', 'textarea', 'array'].includes(fieldType)) {
      if (validatorObj.minLength !== undefined && typeof validatorObj.minLength !== 'number') {
        errors.push({
          field: `schema.fields[${fieldIndex}].validators.minLength`,
          message: 'minLength必须是数字',
          type: 'type_error',
        });
      }
      if (validatorObj.maxLength !== undefined && typeof validatorObj.maxLength !== 'number') {
        errors.push({
          field: `schema.fields[${fieldIndex}].validators.maxLength`,
          message: 'maxLength必须是数字',
          type: 'type_error',
        });
      }
    }

    return errors;
  }

  /**
   * 验证表单数据
   * @param data - 表单数据
   * @param schema - Schema定义
   * @returns 验证结果
   */
  validateFormData(data: unknown, schema: FormSchema): ValidationResult {
    const errors: ValidationError[] = [];

    if (!data || typeof data !== 'object') {
      errors.push({
        field: 'data',
        message: '表单数据必须是一个对象',
        type: 'type_error',
      });
      return { valid: false, errors };
    }

    const dataObj = data as FormData;

    // 验证每个字段
    for (const field of schema.fields) {
      const value = dataObj[field.key];
      const fieldErrors = this.validateFieldValue(value, field);
      errors.push(...fieldErrors);
    }

    return {
      valid: errors.length === 0,
      errors,
    };
  }

  /**
   * 验证单个字段值
   * @param value - 字段值
   * @param field - 字段定义
   * @returns 错误列表
   */
  private validateFieldValue(
    value: FormDataValue,
    field: SchemaField,
  ): ValidationError[] {
    const errors: ValidationError[] = [];

    // 检查必填
    if (field.required) {
      if (value === undefined || value === null || value === '') {
        errors.push({
          field: field.key,
          message: `${field.label}是必填项`,
          type: 'required',
        });
        return errors;
      }
    }

    // 如果值为空且非必填，跳过其他验证
    if (value === undefined || value === null || value === '') {
      return errors;
    }

    // 根据类型验证
    switch (field.type) {
      case 'string':
      case 'textarea':
        errors.push(...this.validateStringValue(value, field));
        break;
      case 'number':
        errors.push(...this.validateNumberValue(value, field));
        break;
      case 'boolean':
        if (typeof value !== 'boolean') {
          errors.push({
            field: field.key,
            message: `${field.label}必须是布尔值`,
            type: 'type_error',
          });
        }
        break;
      case 'select':
        errors.push(...this.validateSelectValue(value, field));
        break;
      case 'array':
        errors.push(...this.validateArrayValue(value, field));
        break;
    }

    return errors;
  }

  /**
   * 验证字符串值
   * @param value - 字段值
   * @param field - 字段定义
   * @returns 错误列表
   */
  private validateStringValue(
    value: FormDataValue,
    field: SchemaField,
  ): ValidationError[] {
    const errors: ValidationError[] = [];

    if (typeof value !== 'string') {
      errors.push({
        field: field.key,
        message: `${field.label}必须是字符串`,
        type: 'type_error',
      });
      return errors;
    }

    const validators = field.validators;
    if (validators) {
      if (validators.minLength !== undefined && value.length < validators.minLength) {
        errors.push({
          field: field.key,
          message: `${field.label}长度不能少于${validators.minLength}个字符`,
          type: 'minLength',
        });
      }
      if (validators.maxLength !== undefined && value.length > validators.maxLength) {
        errors.push({
          field: field.key,
          message: `${field.label}长度不能超过${validators.maxLength}个字符`,
          type: 'maxLength',
        });
      }
      if (validators.pattern) {
        const regex = new RegExp(validators.pattern);
        if (!regex.test(value)) {
          errors.push({
            field: field.key,
            message: `${field.label}格式不正确`,
            type: 'pattern',
          });
        }
      }
    }

    return errors;
  }

  /**
   * 验证数字值
   * @param value - 字段值
   * @param field - 字段定义
   * @returns 错误列表
   */
  private validateNumberValue(
    value: FormDataValue,
    field: SchemaField,
  ): ValidationError[] {
    const errors: ValidationError[] = [];

    if (typeof value !== 'number' || isNaN(value)) {
      errors.push({
        field: field.key,
        message: `${field.label}必须是数字`,
        type: 'type_error',
      });
      return errors;
    }

    const validators = field.validators;
    if (validators) {
      if (validators.min !== undefined && value < validators.min) {
        errors.push({
          field: field.key,
          message: `${field.label}不能小于${validators.min}`,
          type: 'min',
        });
      }
      if (validators.max !== undefined && value > validators.max) {
        errors.push({
          field: field.key,
          message: `${field.label}不能大于${validators.max}`,
          type: 'max',
        });
      }
    }

    return errors;
  }

  /**
   * 验证选择值
   * @param value - 字段值
   * @param field - 字段定义
   * @returns 错误列表
   */
  private validateSelectValue(
    value: FormDataValue,
    field: SchemaField,
  ): ValidationError[] {
    const errors: ValidationError[] = [];

    const validValues = field.options?.map((opt) => opt.value) ?? [];
    if (!validValues.includes(value as string | number)) {
      errors.push({
        field: field.key,
        message: `${field.label}的值无效`,
        type: 'invalid_option',
      });
    }

    return errors;
  }

  /**
   * 验证数组值
   * @param value - 字段值
   * @param field - 字段定义
   * @returns 错误列表
   */
  private validateArrayValue(
    value: FormDataValue,
    field: SchemaField,
  ): ValidationError[] {
    const errors: ValidationError[] = [];

    if (!Array.isArray(value)) {
      errors.push({
        field: field.key,
        message: `${field.label}必须是数组`,
        type: 'type_error',
      });
      return errors;
    }

    const validators = field.validators;
    if (validators) {
      if (validators.minLength !== undefined && value.length < validators.minLength) {
        errors.push({
          field: field.key,
          message: `${field.label}至少需要${validators.minLength}项`,
          type: 'minLength',
        });
      }
      if (validators.maxLength !== undefined && value.length > validators.maxLength) {
        errors.push({
          field: field.key,
          message: `${field.label}最多只能有${validators.maxLength}项`,
          type: 'maxLength',
        });
      }
    }

    // 验证数组元素类型
    if (field.itemType === 'string') {
      for (let i = 0; i < value.length; i++) {
        if (typeof value[i] !== 'string') {
          errors.push({
            field: `${field.key}[${i}]`,
            message: `${field.label}的第${i + 1}项必须是字符串`,
            type: 'type_error',
          });
        }
      }
    }

    return errors;
  }

  /**
   * 检查Schema兼容性
   * @param oldSchema - 旧版本Schema
   * @param newSchema - 新版本Schema
   * @returns 兼容性检查结果
   */
  checkSchemaCompatibility(
    oldSchema: FormSchema,
    newSchema: FormSchema,
  ): SchemaCompatibilityResult {
    const warnings: string[] = [];
    const incompatibleFields: string[] = [];

    const oldFields = new Map(oldSchema.fields.map((f) => [f.key, f]));
    const newFields = new Map(newSchema.fields.map((f) => [f.key, f]));

    // 检查新增字段
    const newFieldKeys = Array.from(newFields.keys()).filter(
      (key) => !oldFields.has(key),
    );

    // 检查删除的字段
    const removedFieldKeys = Array.from(oldFields.keys()).filter(
      (key) => !newFields.has(key),
    );

    if (removedFieldKeys.length > 0) {
      warnings.push(
        `以下字段已被删除: ${removedFieldKeys.join(', ')}，旧记录中的这些字段数据将无法显示`,
      );
    }

    // 检查类型变更
    for (const [key, oldField] of oldFields) {
      const newField = newFields.get(key);
      if (newField && oldField.type !== newField.type) {
        incompatibleFields.push(key);
        warnings.push(
          `字段 "${key}" 的类型从 "${oldField.type}" 变更为 "${newField.type}"，可能导致旧数据显示异常`,
        );
      }
    }

    // 检查必填字段变更
    for (const [key, newField] of newFields) {
      const oldField = oldFields.get(key);
      if (newField.required && (!oldField || !oldField.required)) {
        warnings.push(
          `字段 "${key}" 已设为必填，旧记录可能缺少此字段的数据`,
        );
      }
    }

    return {
      compatible: incompatibleFields.length === 0,
      warnings,
      incompatibleFields,
      newFields: newFieldKeys,
      removedFields: removedFieldKeys,
    };
  }
}
