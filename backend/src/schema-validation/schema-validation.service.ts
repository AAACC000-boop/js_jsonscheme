import { Injectable } from '@nestjs/common';
import {
  FormSchema,
  SchemaField,
  ValidationResult,
  ValidationError,
  SchemaCompatibilityResult,
} from '../common/types/schema.type';

@Injectable()
export class SchemaValidationService {
  validateFormData(schema: FormSchema, data: Record<string, any>): ValidationResult {
    const errors: ValidationError[] = [];

    for (const field of schema.fields) {
      const value = data[field.key];
      const fieldErrors = this.validateField(field, value);
      errors.push(...fieldErrors);
    }

    return {
      valid: errors.length === 0,
      errors,
    };
  }

  private validateField(field: SchemaField, value: any): ValidationError[] {
    const errors: ValidationError[] = [];

    if (field.required && (value === undefined || value === null || value === '')) {
      errors.push({
        field: field.key,
        message: `${field.label} 是必填字段`,
      });
      return errors;
    }

    if (value === undefined || value === null || value === '') {
      return errors;
    }

    switch (field.type) {
      case 'string':
        errors.push(...this.validateStringField(field, value));
        break;
      case 'number':
        errors.push(...this.validateNumberField(field, value));
        break;
      case 'boolean':
        errors.push(...this.validateBooleanField(field, value));
        break;
      case 'select':
        errors.push(...this.validateSelectField(field, value));
        break;
      case 'textarea':
        errors.push(...this.validateTextareaField(field, value));
        break;
      case 'array<string>':
        errors.push(...this.validateArrayStringField(field, value));
        break;
    }

    return errors;
  }

  private validateStringField(field: SchemaField, value: any): ValidationError[] {
    const errors: ValidationError[] = [];

    if (typeof value !== 'string') {
      errors.push({
        field: field.key,
        message: `${field.label} 必须是字符串类型`,
      });
      return errors;
    }

    if (field.validators) {
      if (field.validators.minLength !== undefined && value.length < field.validators.minLength) {
        errors.push({
          field: field.key,
          message: `${field.label} 长度不能少于 ${field.validators.minLength} 个字符`,
        });
      }
      if (field.validators.maxLength !== undefined && value.length > field.validators.maxLength) {
        errors.push({
          field: field.key,
          message: `${field.label} 长度不能超过 ${field.validators.maxLength} 个字符`,
        });
      }
    }

    return errors;
  }

  private validateNumberField(field: SchemaField, value: any): ValidationError[] {
    const errors: ValidationError[] = [];
    const numValue = Number(value);

    if (isNaN(numValue)) {
      errors.push({
        field: field.key,
        message: `${field.label} 必须是数字类型`,
      });
      return errors;
    }

    if (field.validators) {
      if (field.validators.min !== undefined && numValue < field.validators.min) {
        errors.push({
          field: field.key,
          message: `${field.label} 不能小于 ${field.validators.min}`,
        });
      }
      if (field.validators.max !== undefined && numValue > field.validators.max) {
        errors.push({
          field: field.key,
          message: `${field.label} 不能大于 ${field.validators.max}`,
        });
      }
    }

    return errors;
  }

  private validateBooleanField(field: SchemaField, value: any): ValidationError[] {
    const errors: ValidationError[] = [];

    if (typeof value !== 'boolean') {
      errors.push({
        field: field.key,
        message: `${field.label} 必须是布尔类型`,
      });
    }

    return errors;
  }

  private validateSelectField(field: SchemaField, value: any): ValidationError[] {
    const errors: ValidationError[] = [];

    if (typeof value !== 'string') {
      errors.push({
        field: field.key,
        message: `${field.label} 必须是字符串类型`,
      });
      return errors;
    }

    if (field.options && !field.options.includes(value)) {
      errors.push({
        field: field.key,
        message: `${field.label} 必须是以下选项之一: ${field.options.join(', ')}`,
      });
    }

    return errors;
  }

  private validateTextareaField(field: SchemaField, value: any): ValidationError[] {
    return this.validateStringField(field, value);
  }

  private validateArrayStringField(field: SchemaField, value: any): ValidationError[] {
    const errors: ValidationError[] = [];

    if (!Array.isArray(value)) {
      errors.push({
        field: field.key,
        message: `${field.label} 必须是数组类型`,
      });
      return errors;
    }

    for (const item of value) {
      if (typeof item !== 'string') {
        errors.push({
          field: field.key,
          message: `${field.label} 的所有元素必须是字符串类型`,
        });
        break;
      }
    }

    if (field.validators) {
      if (field.validators.minLength !== undefined && value.length < field.validators.minLength) {
        errors.push({
          field: field.key,
          message: `${field.label} 至少需要选择 ${field.validators.minLength} 项`,
        });
      }
      if (field.validators.maxLength !== undefined && value.length > field.validators.maxLength) {
        errors.push({
          field: field.key,
          message: `${field.label} 最多只能选择 ${field.validators.maxLength} 项`,
        });
      }
    }

    return errors;
  }

  checkSchemaCompatibility(
    oldSchema: FormSchema,
    newSchema: FormSchema,
  ): SchemaCompatibilityResult {
    const warnings: string[] = [];
    const missingFields: string[] = [];
    const typeMismatches: string[] = [];

    const oldFieldMap = new Map(oldSchema.fields.map((f) => [f.key, f]));

    for (const newField of newSchema.fields) {
      const oldField = oldFieldMap.get(newField.key);

      if (!oldField) {
        if (newField.required) {
          missingFields.push(newField.key);
          warnings.push(`新增必填字段: ${newField.key} (${newField.label})`);
        } else {
          warnings.push(`新增可选字段: ${newField.key} (${newField.label})`);
        }
        continue;
      }

      if (oldField.type !== newField.type) {
        typeMismatches.push(newField.key);
        warnings.push(
          `字段类型变更: ${newField.key} 从 ${oldField.type} 变为 ${newField.type}`,
        );
      }

      if (newField.required && !oldField.required) {
        warnings.push(`字段变为必填: ${newField.key} (${newField.label})`);
      }

      oldFieldMap.delete(newField.key);
    }

    for (const [key, field] of oldFieldMap) {
      warnings.push(`字段已移除: ${key} (${field.label})`);
    }

    return {
      compatible: missingFields.length === 0 && typeMismatches.length === 0,
      warnings,
      missingFields,
      typeMismatches,
    };
  }

  validateSchema(schema: FormSchema): ValidationResult {
    const errors: ValidationError[] = [];

    if (!schema.fields || !Array.isArray(schema.fields) || schema.fields.length === 0) {
      errors.push({ field: 'fields', message: 'Schema必须包含至少一个字段' });
      return { valid: false, errors };
    }

    const keys = new Set<string>();
    for (let i = 0; i < schema.fields.length; i++) {
      const field = schema.fields[i];
      const prefix = `fields[${i}]`;

      if (!field.key || field.key.trim() === '') {
        errors.push({ field: `${prefix}.key`, message: '字段key不能为空' });
      } else {
        if (keys.has(field.key)) {
          errors.push({ field: `${prefix}.key`, message: `字段key重复: ${field.key}` });
        }
        keys.add(field.key);
      }

      if (!field.label || field.label.trim() === '') {
        errors.push({ field: `${prefix}.label`, message: '字段label不能为空' });
      }

      const validTypes = ['string', 'number', 'boolean', 'select', 'textarea', 'array<string>'];
      if (!validTypes.includes(field.type)) {
        errors.push({
          field: `${prefix}.type`,
          message: `无效的字段类型: ${field.type}，支持的类型: ${validTypes.join(', ')}`,
        });
      }

      if (field.type === 'select' && (!field.options || !Array.isArray(field.options) || field.options.length === 0)) {
        errors.push({ field: `${prefix}.options`, message: 'select类型必须提供options选项' });
      }

      if (field.validators) {
        if (field.validators.min !== undefined && field.validators.min < 0) {
          errors.push({ field: `${prefix}.validators.min`, message: '最小值不能为负数' });
        }
        if (field.validators.max !== undefined && field.validators.max < 0) {
          errors.push({ field: `${prefix}.validators.max`, message: '最大值不能为负数' });
        }
        if (field.validators.minLength !== undefined && field.validators.minLength < 0) {
          errors.push({ field: `${prefix}.validators.minLength`, message: '最小长度不能为负数' });
        }
        if (field.validators.maxLength !== undefined && field.validators.maxLength < 0) {
          errors.push({ field: `${prefix}.validators.maxLength`, message: '最大长度不能为负数' });
        }
        if (field.validators.min !== undefined && field.validators.max !== undefined && field.validators.min > field.validators.max) {
          errors.push({ field: `${prefix}.validators`, message: '最小值不能大于最大值' });
        }
        if (field.validators.minLength !== undefined && field.validators.maxLength !== undefined && field.validators.minLength > field.validators.maxLength) {
          errors.push({ field: `${prefix}.validators`, message: '最小长度不能大于最大长度' });
        }
      }
    }

    return {
      valid: errors.length === 0,
      errors,
    };
  }
}
