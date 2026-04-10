/**
 * @fileoverview 创建表单模板请求DTO
 * @description 定义创建表单模板的请求数据传输对象
 */

import {
  IsString,
  IsNotEmpty,
  IsOptional,
  Length,
  ValidateNested,
} from 'class-validator';
import { Type } from 'class-transformer';
import { FormSchemaDto } from './schema.dto';

/**
 * 创建表单模板请求DTO
 */
export class CreateTemplateDto {
  /**
   * 模板名称
   */
  @IsString({ message: '模板名称必须是字符串' })
  @IsNotEmpty({ message: '模板名称不能为空' })
  @Length(1, 100, { message: '模板名称长度必须在1-100之间' })
  name!: string;

  /**
   * 模板描述
   */
  @IsString({ message: '模板描述必须是字符串' })
  @IsOptional()
  description?: string;

  /**
   * Schema定义
   */
  @ValidateNested({ message: 'Schema验证失败' })
  @Type(() => FormSchemaDto)
  schema!: FormSchemaDto;
}

/**
 * 创建模板响应DTO
 */
export interface CreateTemplateResponseDto {
  /**
   * 模板ID
   */
  id: number;
  /**
   * 模板名称
   */
  name: string;
  /**
   * 模板描述
   */
  description: string | null;
  /**
   * Schema版本号
   */
  schemaVersion: number;
  /**
   * Schema定义
   */
  schema: unknown;
  /**
   * 创建者ID
   */
  creatorId: number;
  /**
   * 创建时间
   */
  createdAt: Date;
}
