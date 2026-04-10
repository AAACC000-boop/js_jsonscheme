export type FieldType =
  | 'string'
  | 'number'
  | 'boolean'
  | 'select'
  | 'textarea'
  | 'array<string>';

export interface FieldValidators {
  min?: number;
  max?: number;
  minLength?: number;
  maxLength?: number;
}

export interface SchemaField {
  key: string;
  label: string;
  type: FieldType;
  required?: boolean;
  defaultValue?: any;
  placeholder?: string;
  options?: string[];
  validators?: FieldValidators;
}

export interface FormSchema {
  fields: SchemaField[];
}

export interface FormSchemaEditor extends FormSchema {
  name: string;
  description?: string;
}

export interface ValidationError {
  field: string;
  message: string;
}

export interface SchemaCompatibilityResult {
  compatible: boolean;
  warnings: string[];
  missingFields: string[];
  typeMismatches: string[];
}

export interface User {
  id: number;
  username: string;
  createdAt: string;
}

export interface FormTemplate {
  id: number;
  name: string;
  description?: string;
  schema: FormSchema;
  createdById: number;
  createdAt: string;
  updatedAt: string;
  version: number;
}

export interface FormRecord {
  id: number;
  templateId: number;
  data: Record<string, any>;
  schemaSnapshot: FormSchema;
  createdById: number;
  createdAt: string;
  updatedAt: string;
  compatibility?: SchemaCompatibilityResult;
}

export interface ApiResponse<T = any> {
  code: number;
  message: string;
  data: T;
  timestamp: string;
}
