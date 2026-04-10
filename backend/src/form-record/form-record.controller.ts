/**
 * @fileoverview 表单记录控制器
 * @description 处理表单记录相关的HTTP请求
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
import { FormRecordService } from './form-record.service';
import type {
  CreateRecordDto,
  CreateRecordResponseDto,
  UpdateRecordDto,
  UpdateRecordResponseDto,
  RecordQueryDto,
  RecordListResponseDto,
  RecordDetailResponseDto,
} from './dto';
import { ErrorCode } from '../common/dto';

/**
 * 表单记录控制器
 */
@Controller('api/records')
export class FormRecordController {
  constructor(private readonly recordService: FormRecordService) {}

  /**
   * 创建表单记录
   * @param templateId - 模板ID
   * @param xUserId - 当前用户ID（从请求头获取）
   * @param dto - 创建记录请求数据
   * @returns 创建的记录信息
   */
  @Post('template/:templateId')
  async create(
    @Param('templateId', ParseIntPipe) templateId: number,
    @Headers('x-user-id') xUserId: string,
    @Body() dto: CreateRecordDto,
  ): Promise<CreateRecordResponseDto> {
    const userId = this.parseUserId(xUserId);
    return this.recordService.create(templateId, userId, dto);
  }

  /**
   * 更新表单记录
   * @param id - 记录ID
   * @param xUserId - 当前用户ID（从请求头获取）
   * @param dto - 更新记录请求数据
   * @returns 更新后的记录信息
   */
  @Put(':id')
  async update(
    @Param('id', ParseIntPipe) id: number,
    @Headers('x-user-id') xUserId: string,
    @Body() dto: UpdateRecordDto,
  ): Promise<UpdateRecordResponseDto> {
    const userId = this.parseUserId(xUserId);
    return this.recordService.update(id, userId, dto);
  }

  /**
   * 删除表单记录
   * @param id - 记录ID
   */
  @Delete(':id')
  async delete(@Param('id', ParseIntPipe) id: number): Promise<void> {
    await this.recordService.delete(id);
  }

  /**
   * 获取记录详情
   * @param id - 记录ID
   * @param useCurrentSchema - 是否使用当前Schema
   * @returns 记录详情
   */
  @Get(':id')
  async findById(
    @Param('id', ParseIntPipe) id: number,
    @Query('useCurrentSchema') useCurrentSchema?: string,
  ): Promise<RecordDetailResponseDto> {
    return this.recordService.findById(id, useCurrentSchema === 'true');
  }

  /**
   * 查询记录列表
   * @param query - 查询参数
   * @returns 记录列表
   */
  @Get()
  async findList(
    @Query() query: RecordQueryDto,
  ): Promise<RecordListResponseDto> {
    return this.recordService.findList(query);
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
