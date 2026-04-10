/**
 * @fileoverview 表单模板控制器
 * @description 处理表单模板相关的HTTP请求
 */

import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  Query,
  ParseIntPipe,
  Headers,
  BadRequestException,
} from '@nestjs/common';
import { FormTemplateService } from './form-template.service';
import type {
  CreateTemplateDto,
  CreateTemplateResponseDto,
  UpdateTemplateDto,
  UpdateTemplateResponseDto,
  TemplateQueryDto,
  TemplateListResponseDto,
  TemplateDetailResponseDto,
} from './dto';
import { ErrorCode } from '../common/dto';

/**
 * 表单模板控制器
 */
@Controller('api/templates')
export class FormTemplateController {
  constructor(private readonly templateService: FormTemplateService) {}

  /**
   * 创建表单模板
   * @param xUserId - 当前用户ID（从请求头获取）
   * @param dto - 创建模板请求数据
   * @returns 创建的模板信息
   */
  @Post()
  async create(
    @Headers('x-user-id') xUserId: string,
    @Body() dto: CreateTemplateDto,
  ): Promise<CreateTemplateResponseDto> {
    const userId = this.parseUserId(xUserId);
    return this.templateService.create(userId, dto);
  }

  /**
   * 更新表单模板
   * @param id - 模板ID
   * @param dto - 更新模板请求数据
   * @returns 更新后的模板信息
   */
  @Put(':id')
  async update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateTemplateDto,
  ): Promise<UpdateTemplateResponseDto> {
    return this.templateService.update(id, dto);
  }

  /**
   * 删除表单模板
   * @param id - 模板ID
   */
  @Delete(':id')
  async delete(@Param('id', ParseIntPipe) id: number): Promise<void> {
    await this.templateService.delete(id);
  }

  /**
   * 获取模板详情
   * @param id - 模板ID
   * @returns 模板详情
   */
  @Get(':id')
  async findById(
    @Param('id', ParseIntPipe) id: number,
  ): Promise<TemplateDetailResponseDto> {
    return this.templateService.findById(id);
  }

  /**
   * 查询模板列表
   * @param query - 查询参数
   * @returns 模板列表
   */
  @Get()
  async findList(
    @Query() query: TemplateQueryDto,
  ): Promise<TemplateListResponseDto> {
    return this.templateService.findList(query);
  }

  /**
   * 解析用户ID
   * @param xUserId - 请求头中的用户ID字符串
   * @returns 解析后的数字ID
   * @throws BadRequestException 当用户ID无效时
   */
  private parseUserId(xUserId: string): number {
    if (!xUserId) {
      throw new BadRequestException({
        code: ErrorCode.UNAUTHORIZED,
        message: '缺少用户认证信息',
      });
    }
    const userId = parseInt(xUserId, 10);
    if (isNaN(userId) || userId <= 0) {
      throw new BadRequestException({
        code: ErrorCode.UNAUTHORIZED,
        message: '无效的用户认证信息',
      });
    }
    return userId;
  }
}
