/**
 * @fileoverview 表单记录服务
 * @description 提供表单记录的增删改查等业务逻辑
 */

import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { FormRecord, FormTemplate } from '../entities';
import { SchemaValidationService } from '../schema-validation';
import {
  CreateRecordDto,
  CreateRecordResponseDto,
  UpdateRecordDto,
  UpdateRecordResponseDto,
  RecordQueryDto,
  RecordListResponseDto,
  RecordDetailResponseDto,
} from './dto';
import { ErrorCode } from '../common/dto';
import type { FormSchema } from '../common/types';

/**
 * 表单记录服务类
 */
@Injectable()
export class FormRecordService {
  constructor(
    @InjectRepository(FormRecord)
    private readonly recordRepository: Repository<FormRecord>,
    @InjectRepository(FormTemplate)
    private readonly templateRepository: Repository<FormTemplate>,
    private readonly schemaValidationService: SchemaValidationService,
  ) {}

  /**
   * 创建表单记录
   * @param templateId - 模板ID
   * @param submitterId - 提交者ID
   * @param dto - 创建记录请求数据
   * @returns 创建的记录信息
   */
  async create(
    templateId: number,
    submitterId: number,
    dto: CreateRecordDto,
  ): Promise<CreateRecordResponseDto> {
    // 获取模板
    const template = await this.templateRepository.findOne({
      where: { id: templateId },
    });

    if (!template) {
      throw new NotFoundException({
        code: ErrorCode.TEMPLATE_NOT_FOUND,
        message: '表单模板不存在',
      });
    }

    // 验证表单数据
    const validationResult = this.schemaValidationService.validateFormData(
      dto.data,
      template.schema,
    );
    if (!validationResult.valid) {
      throw new BadRequestException({
        code: ErrorCode.RECORD_VALIDATION_FAILED,
        message: `表单数据验证失败: ${validationResult.errors.map((e) => e.message).join(', ')}`,
      });
    }

    // 创建记录
    const record = this.recordRepository.create({
      templateId,
      schemaVersion: template.schemaVersion,
      schemaSnapshot: template.schema as unknown as Record<string, unknown>,
      data: dto.data,
      submitterId,
    });

    const saved = await this.recordRepository.save(record);

    return {
      id: saved.id,
      templateId: saved.templateId,
      schemaVersion: saved.schemaVersion,
      data: saved.data,
      submitterId: saved.submitterId,
      createdAt: saved.createdAt,
    };
  }

  /**
   * 更新表单记录
   * @param id - 记录ID
   * @param submitterId - 提交者ID
   * @param dto - 更新记录请求数据
   * @returns 更新后的记录信息
   */
  async update(
    id: number,
    submitterId: number,
    dto: UpdateRecordDto,
  ): Promise<UpdateRecordResponseDto> {
    const record = await this.recordRepository.findOne({
      where: { id },
      relations: ['template'],
    });

    if (!record) {
      throw new NotFoundException({
        code: ErrorCode.RECORD_NOT_FOUND,
        message: '表单记录不存在',
      });
    }

    // 获取当前模板
    const template = record.template;

    // 验证表单数据（使用当前模板的Schema）
    const validationResult = this.schemaValidationService.validateFormData(
      dto.data,
      template.schema,
    );
    if (!validationResult.valid) {
      throw new BadRequestException({
        code: ErrorCode.RECORD_VALIDATION_FAILED,
        message: `表单数据验证失败: ${validationResult.errors.map((e) => e.message).join(', ')}`,
      });
    }

    // 更新记录
    record.data = dto.data!;
    record.schemaVersion = template.schemaVersion;
    record.schemaSnapshot = template.schema as unknown as Record<string, unknown>;

    const saved = await this.recordRepository.save(record);

    return {
      id: saved.id,
      templateId: saved.templateId,
      schemaVersion: saved.schemaVersion,
      data: saved.data,
      submitterId: saved.submitterId,
      updatedAt: saved.updatedAt,
    };
  }

  /**
   * 删除表单记录
   * @param id - 记录ID
   */
  async delete(id: number): Promise<void> {
    const record = await this.recordRepository.findOne({
      where: { id },
    });

    if (!record) {
      throw new NotFoundException({
        code: ErrorCode.RECORD_NOT_FOUND,
        message: '表单记录不存在',
      });
    }

    await this.recordRepository.remove(record);
  }

  /**
   * 根据ID获取记录详情
   * @param id - 记录ID
   * @param useCurrentSchema - 是否使用当前Schema（而非提交时的Schema快照）
   * @returns 记录详情
   */
  async findById(
    id: number,
    useCurrentSchema = false,
  ): Promise<RecordDetailResponseDto> {
    const record = await this.recordRepository.findOne({
      where: { id },
      relations: ['template', 'submitter'],
    });

    if (!record) {
      throw new NotFoundException({
        code: ErrorCode.RECORD_NOT_FOUND,
        message: '表单记录不存在',
      });
    }

    const response: RecordDetailResponseDto = {
      id: record.id,
      templateId: record.templateId,
      templateName: record.template.name,
      schemaVersion: record.schemaVersion,
      schemaSnapshot: record.schemaSnapshot,
      data: record.data,
      submitterId: record.submitterId,
      submitterName: record.submitter.username,
      createdAt: record.createdAt,
      updatedAt: record.updatedAt,
    };

    // 如果使用当前Schema，检查兼容性
    if (useCurrentSchema) {
      const currentSchema = record.template.schema;
      const snapshotSchema = record.schemaSnapshot as unknown as FormSchema;

      if (currentSchema.version !== snapshotSchema.version) {
        const compatibilityResult = this.schemaValidationService.checkSchemaCompatibility(
          snapshotSchema,
          currentSchema,
        );
        if (compatibilityResult.warnings.length > 0) {
          response.compatibilityWarnings = compatibilityResult.warnings;
        }
      }
    }

    return response;
  }

  /**
   * 查询记录列表
   * @param query - 查询参数
   * @returns 记录列表和总数
   */
  async findList(query: RecordQueryDto): Promise<RecordListResponseDto> {
    const page = query.page ?? 1;
    const pageSize = query.pageSize ?? 10;
    const skip = (page - 1) * pageSize;

    const where: Record<string, unknown> = {};
    if (query.templateId) {
      where.templateId = query.templateId;
    }

    const [records, total] = await this.recordRepository.findAndCount({
      where,
      relations: ['template', 'submitter'],
      order: { createdAt: 'DESC' },
      skip,
      take: pageSize,
    });

    const list = records.map((record) => ({
      id: record.id,
      templateId: record.templateId,
      templateName: record.template.name,
      schemaVersion: record.schemaVersion,
      submitterName: record.submitter.username,
      createdAt: record.createdAt,
      updatedAt: record.updatedAt,
    }));

    return {
      list,
      total,
      page,
      pageSize,
    };
  }
}
