/**
 * @fileoverview 用户相关DTO
 * @description 定义用户相关的数据传输对象
 */

/**
 * 用户信息DTO
 */
export interface UserDto {
  /**
   * 用户ID
   */
  id: number;
  /**
   * 用户名
   */
  username: string;
  /**
   * 创建时间
   */
  createdAt: Date;
}
