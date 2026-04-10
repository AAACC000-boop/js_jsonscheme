/**
 * @fileoverview 登录请求DTO
 * @description 定义用户登录请求的数据传输对象
 */

import { IsString, IsNotEmpty, Length } from 'class-validator';

/**
 * 登录请求DTO
 */
export class LoginDto {
  /**
   * 用户名
   */
  @IsString({ message: '用户名必须是字符串' })
  @IsNotEmpty({ message: '用户名不能为空' })
  @Length(1, 50, { message: '用户名长度必须在1-50之间' })
  username!: string;
}

/**
 * 登录响应DTO
 */
export interface LoginResponseDto {
  /**
   * 用户ID
   */
  id: number;
  /**
   * 用户名
   */
  username: string;
}
