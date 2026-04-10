/**
 * @fileoverview 表单记录查询DTO
 * @description 定义查询表单记录列表的请求和响应DTO
 */

import type { FormData } from '../../common/types';

/**
 * 记录列表查询参数DTO
 */
export interface RecordQueryDto {
  /**
   * 关联的模板ID
   */
  templateId?: number;
  /**
   * 页码，从1开始
   */
  page?: number;
  /**
   * 每页数量
   */
  pageSize?: number;
}

/**
 * 记录列表项DTO
 */
export interface RecordListItemDto {
  /**
   * 记录ID
   */
  id: number;
  /**
   * 关联的模板ID
   */
  templateId: number;
  /**
   * 模板名称
   */
  templateName: string;
  /**
   * Schema版本号
   */
  schemaVersion: number;
  /**
   * 提交者用户名
   */
  submitterName: string;
  /**
   * 创建时间
   */
  createdAt: Date;
  /**
   * 更新时间
   */
  updatedAt: Date;
}

/**
 * 记录列表响应DTO
 */
export interface RecordListResponseDto {
  /**
   * 记录列表
   */
  list: RecordListItemDto[];
  /**
   * 总数
   */
  total: number;
  /**
   * 页码
   */
  page: number;
  /**
   * 每页数量
   */
  pageSize: number;
}

/**
 * 记录详情响应DTO
 */
export interface RecordDetailResponseDto {
  /**
   * 记录ID
   */
  id: number;
  /**
   * 关联的模板ID
   */
  templateId: number;
  /**
   * 模板名称
   */
  templateName: string;
  /**
   * Schema版本号
   */
  schemaVersion: number;
  /**
   * 提交时的Schema快照
   */
  schemaSnapshot: Record<string, unknown>;
  /**
   * 表单数据
   */
  data: FormData;
  /**
   * 提交者ID
   */
  submitterId: number;
  /**
   * 提交者用户名
   */
  submitterName: string;
  /**
   * 创建时间
   */
  createdAt: Date;
  /**
   * 更新时间
   */
  updatedAt: Date;
  /**
   * 兼容性警告信息（当使用当前Schema显示旧记录时）
   */
  compatibilityWarnings?: string[];
}
