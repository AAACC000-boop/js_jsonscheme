/**
 * @fileoverview 表单记录API
 * @description 表单记录相关的API请求
 */

import { get, post, put, del } from './request';
import type {
  CreateRecordRequest,
  CreateRecordResponse,
  UpdateRecordRequest,
  UpdateRecordResponse,
  RecordListResponse,
  RecordDetailResponse,
  RecordQueryParams,
} from '@/types';

/**
 * 创建表单记录
 * @param templateId - 模板ID
 * @param data - 创建记录请求数据
 * @returns 创建的记录信息
 */
export function createRecord(
  templateId: number,
  data: CreateRecordRequest,
): Promise<CreateRecordResponse> {
  return post<CreateRecordResponse>(`/api/records/template/${templateId}`, data);
}

/**
 * 更新表单记录
 * @param id - 记录ID
 * @param data - 更新记录请求数据
 * @returns 更新后的记录信息
 */
export function updateRecord(
  id: number,
  data: UpdateRecordRequest,
): Promise<UpdateRecordResponse> {
  return put<UpdateRecordResponse>(`/api/records/${id}`, data);
}

/**
 * 删除表单记录
 * @param id - 记录ID
 */
export function deleteRecord(id: number): Promise<void> {
  return del<void>(`/api/records/${id}`);
}

/**
 * 获取记录详情
 * @param id - 记录ID
 * @param useCurrentSchema - 是否使用当前Schema
 * @returns 记录详情
 */
export function getRecordDetail(
  id: number,
  useCurrentSchema = false,
): Promise<RecordDetailResponse> {
  return get<RecordDetailResponse>(`/api/records/${id}`, {
    useCurrentSchema: useCurrentSchema ? 'true' : undefined,
  } as Record<string, unknown>);
}

/**
 * 获取记录列表
 * @param params - 查询参数
 * @returns 记录列表
 */
export function getRecordList(
  params?: RecordQueryParams,
): Promise<RecordListResponse> {
  return get<RecordListResponse>('/api/records', params as Record<string, unknown>);
}
