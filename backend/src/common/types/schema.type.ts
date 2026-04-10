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

export interface ValidationError {
  field: string;
  message: string;
}

export interface ValidationResult {
  valid: boolean;
  errors: ValidationError[];
}

export interface SchemaCompatibilityResult {
  compatible: boolean;
  warnings: string[];
  missingFields: string[];
  typeMismatches: string[];
}
