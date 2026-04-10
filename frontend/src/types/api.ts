/**
 * @fileoverview API类型定义
 * @description 定义API请求和响应的数据传输对象
 */

import type { FormSchema, FormData, FormTemplate, FormRecord } from './schema';

/**
 * API统一响应格式
 */
export interface ApiResponse<T = unknown> {
  /** 状态码，0表示成功，非0表示错误 */
  code: number;
  /** 响应消息 */
  message: string;
  /** 响应数据 */
  data: T;
  /** 时间戳 */
  timestamp: number;
}

/**
 * 登录请求
 */
export interface LoginRequest {
  username: string;
}

/**
 * 登录响应
 */
export interface LoginResponse {
  id: number;
  username: string;
}

/**
 * 用户信息
 */
export interface UserInfo {
  id: number;
  username: string;
  createdAt: string;
}

/**
 * 创建模板请求
 */
export interface CreateTemplateRequest {
  name: string;
  description?: string;
  schema: FormSchema;
}

/**
 * 创建模板响应
 */
export interface CreateTemplateResponse {
  id: number;
  name: string;
  description: string | null;
  schemaVersion: number;
  schema: FormSchema;
  creatorId: number;
  createdAt: string;
}

/**
 * 更新模板请求
 */
export interface UpdateTemplateRequest {
  name?: string;
  description?: string;
  schema?: FormSchema;
}

/**
 * 更新模板响应
 */
export interface UpdateTemplateResponse {
  id: number;
  name: string;
  description: string | null;
  schemaVersion: number;
  schema: FormSchema;
  creatorId: number;
  updatedAt: string;
  compatibilityWarnings?: string[];
}

/**
 * 模板列表项
 */
export interface TemplateListItem {
  id: number;
  name: string;
  description: string | null;
  schemaVersion: number;
  fieldCount: number;
  creatorName: string;
  createdAt: string;
  updatedAt: string;
}

/**
 * 模板列表响应
 */
export interface TemplateListResponse {
  list: TemplateListItem[];
  total: number;
  page: number;
  pageSize: number;
}

/**
 * 模板详情响应
 */
export interface TemplateDetailResponse extends FormTemplate {}

/**
 * 模板查询参数
 */
export interface TemplateQueryParams {
  page?: number;
  pageSize?: number;
  keyword?: string;
}

/**
 * 创建记录请求
 */
export interface CreateRecordRequest {
  data: FormData;
}

/**
 * 创建记录响应
 */
export interface CreateRecordResponse {
  id: number;
  templateId: number;
  schemaVersion: number;
  data: FormData;
  submitterId: number;
  createdAt: string;
}

/**
 * 更新记录请求
 */
export interface UpdateRecordRequest {
  data: FormData;
}

/**
 * 更新记录响应
 */
export interface UpdateRecordResponse {
  id: number;
  templateId: number;
  schemaVersion: number;
  data: FormData;
  submitterId: number;
  updatedAt: string;
  compatibilityWarnings?: string[];
}

/**
 * 记录列表项
 */
export interface RecordListItem {
  id: number;
  templateId: number;
  templateName: string;
  schemaVersion: number;
  submitterName: string;
  createdAt: string;
  updatedAt: string;
}

/**
 * 记录列表响应
 */
export interface RecordListResponse {
  list: RecordListItem[];
  total: number;
  page: number;
  pageSize: number;
}

/**
 * 记录详情响应
 */
export interface RecordDetailResponse extends FormRecord {}

/**
 * 记录查询参数
 */
export interface RecordQueryParams {
  templateId?: number;
  page?: number;
  pageSize?: number;
}
