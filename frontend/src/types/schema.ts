/**
 * @fileoverview Schema类型定义
 * @description 定义JSON Schema表单构建器的所有核心类型
 */

/**
 * 支持的字段类型
 */
export type FieldType =
  | 'string'
  | 'number'
  | 'boolean'
  | 'select'
  | 'textarea'
  | 'array';

/**
 * 数组元素类型（目前仅支持string）
 */
export type ArrayItemType = 'string';

/**
 * 字段验证器配置
 */
export interface FieldValidators {
  /** 最小值（number类型） */
  min?: number;
  /** 最大值（number类型） */
  max?: number;
  /** 最小长度（string/array类型） */
  minLength?: number;
  /** 最大长度（string/array类型） */
  maxLength?: number;
  /** 正则表达式模式（string类型） */
  pattern?: string;
}

/**
 * 选项配置
 */
export interface SelectOption {
  /** 选项标签 */
  label: string;
  /** 选项值 */
  value: string | number;
}

/**
 * Schema字段定义
 */
export interface SchemaField {
  /** 字段唯一标识 */
  key: string;
  /** 字段显示标签 */
  label: string;
  /** 字段类型 */
  type: FieldType;
  /** 是否必填 */
  required: boolean;
  /** 默认值 */
  defaultValue?: unknown;
  /** 占位提示文本 */
  placeholder?: string;
  /** 验证器配置 */
  validators?: FieldValidators;
  /** 选项列表（select类型） */
  options?: SelectOption[];
  /** 数组元素类型（array类型） */
  itemType?: ArrayItemType;
  /** 字段描述 */
  description?: string;
}

/**
 * 表单Schema定义
 */
export interface FormSchema {
  /** Schema版本号，用于版本控制 */
  version: number;
  /** 表单字段列表 */
  fields: SchemaField[];
  /** Schema创建时间 */
  createdAt?: string;
  /** Schema更新时间 */
  updatedAt?: string;
}

/**
 * 验证错误信息
 */
export interface ValidationError {
  /** 错误字段 */
  field: string;
  /** 错误消息 */
  message: string;
  /** 错误类型 */
  type: string;
}

/**
 * 验证结果
 */
export interface ValidationResult {
  /** 是否验证通过 */
  valid: boolean;
  /** 错误列表 */
  errors: ValidationError[];
}

/**
 * Schema兼容性检查结果
 */
export interface SchemaCompatibilityResult {
  /** 是否兼容 */
  compatible: boolean;
  /** 警告信息列表 */
  warnings: string[];
  /** 不兼容的字段列表 */
  incompatibleFields: string[];
  /** 新增字段列表 */
  newFields: string[];
  /** 删除的字段列表 */
  removedFields: string[];
}

/**
 * 表单数据类型映射
 */
export type FormDataValue =
  | string
  | number
  | boolean
  | string[]
  | null
  | undefined;

/**
 * 表单数据对象
 */
export interface FormData {
  [key: string]: FormDataValue;
}

/**
 * 表单模板
 */
export interface FormTemplate {
  id: number;
  name: string;
  description: string | null;
  schemaVersion: number;
  schema: FormSchema;
  creatorId: number;
  creatorName?: string;
  createdAt: string;
  updatedAt: string;
}

/**
 * 表单记录
 */
export interface FormRecord {
  id: number;
  templateId: number;
  templateName?: string;
  schemaVersion: number;
  schemaSnapshot?: Record<string, unknown>;
  data: FormData;
  submitterId: number;
  submitterName?: string;
  createdAt: string;
  updatedAt: string;
  compatibilityWarnings?: string[];
}
