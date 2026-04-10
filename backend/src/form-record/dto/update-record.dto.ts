/**
 * @fileoverview 更新表单记录请求DTO
 * @description 定义更新表单记录的请求数据传输对象
 */

import { IsOptional } from 'class-validator';
import { IsFormData } from '../../common/validators';
import type { FormData } from '../../common/types';

/**
 * 更新表单记录请求DTO
 */
export class UpdateRecordDto {
  /**
   * 表单数据
   */
  @IsOptional()
  @IsFormData({ message: '表单数据必须是有效的FormData对象' })
  data?: FormData;
}

/**
 * 更新记录响应DTO
 */
export interface UpdateRecordResponseDto {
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
   * 更新时间
   */
  updatedAt: Date;
  /**
   * 兼容性警告信息
   */
  compatibilityWarnings?: string[];
}
