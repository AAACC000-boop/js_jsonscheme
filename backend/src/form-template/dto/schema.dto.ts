/**
 * @fileoverview Schema相关DTO
 * @description 定义FormSchema和SchemaField的DTO类，用于验证
 */

import {
  IsString,
  IsNotEmpty,
  IsOptional,
  IsNumber,
  IsBoolean,
  IsArray,
  ValidateNested,
  IsEnum,
  Min,
  Max,
  MinLength,
  MaxLength,
} from 'class-validator';
import { Type } from 'class-transformer';

/**
 * 支持的字段类型
 */
export enum FieldType {
  STRING = 'string',
  NUMBER = 'number',
  BOOLEAN = 'boolean',
  SELECT = 'select',
  TEXTAREA = 'textarea',
  ARRAY = 'array',
}

/**
 * 字段验证器DTO
 */
export class FieldValidatorsDto {
  @IsOptional()
  @IsNumber({}, { message: 'min必须是数字' })
  min?: number;

  @IsOptional()
  @IsNumber({}, { message: 'max必须是数字' })
  max?: number;

  @IsOptional()
  @IsNumber({}, { message: 'minLength必须是数字' })
  minLength?: number;

  @IsOptional()
  @IsNumber({}, { message: 'maxLength必须是数字' })
  maxLength?: number;

  @IsOptional()
  @IsString({ message: 'pattern必须是字符串' })
  pattern?: string;
}

/**
 * 选项DTO
 */
export class OptionDto {
  @IsString({ message: '选项标签必须是字符串' })
  @IsNotEmpty({ message: '选项标签不能为空' })
  label!: string;

  @IsNotEmpty({ message: '选项值不能为空' })
  value!: string | number;
}

/**
 * Schema字段DTO
 */
export class SchemaFieldDto {
  @IsString({ message: '字段标识必须是字符串' })
  @IsNotEmpty({ message: '字段标识不能为空' })
  key!: string;

  @IsString({ message: '字段标签必须是字符串' })
  @IsNotEmpty({ message: '字段标签不能为空' })
  label!: string;

  @IsEnum(FieldType, { message: '字段类型必须是支持的类型之一' })
  type!: FieldType;

  @IsBoolean({ message: 'required必须是布尔值' })
  required!: boolean;

  @IsOptional()
  defaultValue?: unknown;

  @IsOptional()
  @IsString({ message: 'placeholder必须是字符串' })
  placeholder?: string;

  @IsOptional()
  @ValidateNested()
  @Type(() => FieldValidatorsDto)
  validators?: FieldValidatorsDto;

  @IsOptional()
  @IsArray({ message: 'options必须是数组' })
  @ValidateNested({ each: true })
  @Type(() => OptionDto)
  options?: OptionDto[];

  @IsOptional()
  @IsEnum({ string: 'string' }, { message: 'itemType必须是"string"' })
  itemType?: 'string';

  @IsOptional()
  @IsString({ message: 'description必须是字符串' })
  description?: string;
}

/**
 * 表单Schema DTO
 */
export class FormSchemaDto {
  @IsNumber({}, { message: 'version必须是数字' })
  @Min(1, { message: 'version必须大于等于1' })
  version!: number;

  @IsArray({ message: 'fields必须是数组' })
  @ValidateNested({ each: true })
  @Type(() => SchemaFieldDto)
  fields!: SchemaFieldDto[];

  @IsOptional()
  @IsString({ message: 'createdAt必须是字符串' })
  createdAt?: string;

  @IsOptional()
  @IsString({ message: 'updatedAt必须是字符串' })
  updatedAt?: string;
}
