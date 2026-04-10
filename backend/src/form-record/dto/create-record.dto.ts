/**
 * @fileoverview 创建表单记录请求DTO
 * @description 定义创建表单记录的请求数据传输对象
 */

import { IsNotEmpty } from 'class-validator';
import { IsFormData } from '../../common/validators';
import type { FormData } from '../../common/types';

/**
 * 创建表单记录请求DTO
 */
export class CreateRecordDto {
  /**
   * 表单数据
   */
  @IsFormData({ message: '表单数据必须是有效的FormData对象' })
  @IsNotEmpty({ message: '表单数据不能为空' })
  data!: FormData;
}

/**
 * 创建记录响应DTO
 */
export interface CreateRecordResponseDto {
  /**
   * 记录ID
   */
  id: number;
  /**
   * 关联的模板ID
   */
  templateId: number;
  /**
   * Schema版本号
   */
  schemaVersion: number;
  /**
   * 表单数据
   */
  data: FormData;
  /**
   * 提交者ID
   */
  submitterId: number;
  /**
   * 创建时间
   */
  createdAt: Date;
}
