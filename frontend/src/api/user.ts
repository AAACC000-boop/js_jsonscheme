/**
 * @fileoverview 用户API
 * @description 用户相关的API请求
 */

import { post, get } from './request';
import type { LoginRequest, LoginResponse, UserInfo } from '@/types';

/**
 * 用户登录
 * @param data - 登录请求数据
 * @returns 登录响应
 */
export function login(data: LoginRequest): Promise<LoginResponse> {
  return post<LoginResponse>('/api/users/login', data);
}

/**
 * 获取用户信息
 * @param id - 用户ID
 * @returns 用户信息
 */
export function getUserInfo(id: number): Promise<UserInfo> {
  return get<UserInfo>(`/api/users/${id}`);
}
