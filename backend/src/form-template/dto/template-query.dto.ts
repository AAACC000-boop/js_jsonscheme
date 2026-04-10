/**
 * @fileoverview 表单模板查询DTO
 * @description 定义查询表单模板列表的请求和响应DTO
 */

import type { FormSchema } from '../../common/types';

/**
 * 模板列表查询参数DTO
 */
export interface TemplateQueryDto {
  /**
   * 页码，从1开始
   */
  page?: number;
  /**
   * 每页数量
   */
  pageSize?: number;
  /**
   * 搜索关键词（按名称搜索）
   */
  keyword?: string;
}

/**
 * 模板列表项DTO
 */
export interface TemplateListItemDto {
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
   * 字段数量
   */
  fieldCount: number;
  /**
   * 创建者用户名
   */
  creatorName: string;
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
 * 模板列表响应DTO
 */
export interface TemplateListResponseDto {
  /**
   * 模板列表
   */
  list: TemplateListItemDto[];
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
 * 模板详情响应DTO
 */
export interface TemplateDetailResponseDto {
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
  schema: FormSchema;
  /**
   * 创建者ID
   */
  creatorId: number;
  /**
   * 创建者用户名
   */
  creatorName: string;
  /**
   * 创建时间
   */
  createdAt: Date;
  /**
   * 更新时间
   */
  updatedAt: Date;
}
