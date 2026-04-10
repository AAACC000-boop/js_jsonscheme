/**
 * @fileoverview HTTP请求封装
 * @description 基于axios封装API请求，包含统一的错误处理和请求/响应拦截
 */

import axios, { type AxiosInstance, type AxiosError, type AxiosResponse } from 'axios';
import { ElMessage } from 'element-plus';
import type { ApiResponse } from '@/types';

// 创建axios实例
const request: AxiosInstance = axios.create({
  baseURL: 'http://localhost:3002',
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// 请求拦截器
request.interceptors.request.use(
  (config) => {
    // 从localStorage获取用户ID
    const userId = localStorage.getItem('userId');
    if (userId) {
      config.headers['x-user-id'] = userId;
    }
    return config;
  },
  (error: AxiosError) => {
    return Promise.reject(error);
  },
);

// 响应拦截器
request.interceptors.response.use(
  (response: AxiosResponse<ApiResponse>) => {
    const { data } = response;
    
    // 处理业务错误
    if (data.code !== 0) {
      ElMessage.error(data.message || '请求失败');
      return Promise.reject(new Error(data.message));
    }
    
    return response;
  },
  (error: AxiosError<ApiResponse>) => {
    const message = error.response?.data?.message || error.message || '网络错误';
    ElMessage.error(message);
    return Promise.reject(error);
  },
);

/**
 * GET请求
 * @param url - 请求地址
 * @param params - 查询参数
 * @returns 响应数据
 */
export function get<T>(url: string, params?: Record<string, unknown>): Promise<T> {
  return request.get<ApiResponse<T>>(url, { params }).then((res) => res.data.data);
}

/**
 * POST请求
 * @param url - 请求地址
 * @param data - 请求体数据
 * @returns 响应数据
 */
export function post<T>(url: string, data?: unknown): Promise<T> {
  return request.post<ApiResponse<T>>(url, data).then((res) => res.data.data);
}

/**
 * PUT请求
 * @param url - 请求地址
 * @param data - 请求体数据
 * @returns 响应数据
 */
export function put<T>(url: string, data?: unknown): Promise<T> {
  return request.put<ApiResponse<T>>(url, data).then((res) => res.data.data);
}

/**
 * DELETE请求
 * @param url - 请求地址
 * @returns 响应数据
 */
export function del<T>(url: string): Promise<T> {
  return request.delete<ApiResponse<T>>(url).then((res) => res.data.data);
}

export default request;
