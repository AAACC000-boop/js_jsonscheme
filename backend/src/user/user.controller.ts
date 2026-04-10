/**
 * @fileoverview 用户控制器
 * @description 处理用户相关的HTTP请求
 */

import { Controller, Post, Body, Get, Param, ParseIntPipe } from '@nestjs/common';
import { UserService } from './user.service';
import { LoginDto, LoginResponseDto, UserDto } from './dto';

/**
 * 用户控制器
 */
@Controller('api/users')
export class UserController {
  constructor(private readonly userService: UserService) {}

  /**
   * 用户登录
   * @param loginDto - 登录请求数据
   * @returns 登录成功的用户信息
   */
  @Post('login')
  async login(@Body() loginDto: LoginDto): Promise<LoginResponseDto> {
    return this.userService.login(loginDto.username);
  }

  /**
   * 根据ID获取用户信息
   * @param id - 用户ID
   * @returns 用户信息
   */
  @Get(':id')
  async findById(
    @Param('id', ParseIntPipe) id: number,
  ): Promise<UserDto> {
    const user = await this.userService.findById(id);
    return {
      id: user.id,
      username: user.username,
      createdAt: user.createdAt,
    };
  }
}
