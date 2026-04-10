/**
 * @fileoverview 表单模板API
 * @description 表单模板相关的API请求
 */

import { get, post, put, del } from './request';
import type {
  CreateTemplateRequest,
  CreateTemplateResponse,
  UpdateTemplateRequest,
  UpdateTemplateResponse,
  TemplateListResponse,
  TemplateDetailResponse,
  TemplateQueryParams,
} from '@/types';

/**
 * 创建表单模板
 * @param data - 创建模板请求数据
 * @returns 创建的模板信息
 */
export function createTemplate(
  data: CreateTemplateRequest,
): Promise<CreateTemplateResponse> {
  return post<CreateTemplateResponse>('/api/templates', data);
}

/**
 * 更新表单模板
 * @param id - 模板ID
 * @param data - 更新模板请求数据
 * @returns 更新后的模板信息
 */
export function updateTemplate(
  id: number,
  data: UpdateTemplateRequest,
): Promise<UpdateTemplateResponse> {
  return put<UpdateTemplateResponse>(`/api/templates/${id}`, data);
}

/**
 * 删除表单模板
 * @param id - 模板ID
 */
export function deleteTemplate(id: number): Promise<void> {
  return del<void>(`/api/templates/${id}`);
}

/**
 * 获取模板详情
 * @param id - 模板ID
 * @returns 模板详情
 */
export function getTemplateDetail(id: number): Promise<TemplateDetailResponse> {
  return get<TemplateDetailResponse>(`/api/templates/${id}`);
}

/**
 * 获取模板列表
 * @param params - 查询参数
 * @returns 模板列表
 */
export function getTemplateList(
  params?: TemplateQueryParams,
): Promise<TemplateListResponse> {
  return get<TemplateListResponse>('/api/templates', params as Record<string, unknown>);
}
