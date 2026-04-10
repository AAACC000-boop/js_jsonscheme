/**
 * @fileoverview 用户服务
 * @description 提供用户相关的业务逻辑，包括登录、用户查询等
 */

import {
  Injectable,
  ConflictException,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from '../entities';
import { LoginResponseDto } from './dto';
import { ErrorCode } from '../common/dto';

/**
 * 用户服务类
 */
@Injectable()
export class UserService {
  constructor(
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
  ) {}

  /**
   * 用户登录
   * 如果用户不存在则自动创建
   * @param username - 用户名
   * @returns 登录响应，包含用户信息
   */
  async login(username: string): Promise<LoginResponseDto> {
    // 查找用户
    let user = await this.userRepository.findOne({
      where: { username },
    });

    // 用户不存在则创建
    if (!user) {
      user = this.userRepository.create({ username });
      await this.userRepository.save(user);
    }

    return {
      id: user.id,
      username: user.username,
    };
  }

  /**
   * 根据ID查找用户
   * @param id - 用户ID
   * @returns 用户信息
   * @throws NotFoundException 当用户不存在时
   */
  async findById(id: number): Promise<User> {
    const user = await this.userRepository.findOne({
      where: { id },
    });

    if (!user) {
      throw new NotFoundException({
        code: ErrorCode.USER_NOT_FOUND,
        message: '用户不存在',
      });
    }

    return user;
  }

  /**
   * 检查用户是否存在
   * @param id - 用户ID
   * @returns 是否存在
   */
  async exists(id: number): Promise<boolean> {
    const count = await this.userRepository.count({
      where: { id },
    });
    return count > 0;
  }
}
