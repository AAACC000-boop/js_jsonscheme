/**
 * @fileoverview 表单模板服务
 * @description 提供表单模板的增删改查等业务逻辑
 */

import {
  Injectable,
  NotFoundException,
  ConflictException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Like } from 'typeorm';
import { FormTemplate } from '../entities';
import { SchemaValidationService } from '../schema-validation';
import {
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
 * 表单模板服务类
 */
@Injectable()
export class FormTemplateService {
  constructor(
    @InjectRepository(FormTemplate)
    private readonly templateRepository: Repository<FormTemplate>,
    private readonly schemaValidationService: SchemaValidationService,
  ) {}

  /**
   * 创建表单模板
   * @param creatorId - 创建者ID
   * @param dto - 创建模板请求数据
   * @returns 创建的模板信息
   */
  async create(
    creatorId: number,
    dto: CreateTemplateDto,
  ): Promise<CreateTemplateResponseDto> {
    // 验证Schema
    const validationResult = this.schemaValidationService.validateSchema(dto.schema);
    if (!validationResult.valid) {
      throw new BadRequestException({
        code: ErrorCode.SCHEMA_VALIDATION_FAILED,
        message: `Schema验证失败: ${validationResult.errors.map((e) => e.message).join(', ')}`,
      });
    }

    // 检查名称是否重复
    const existing = await this.templateRepository.findOne({
      where: { name: dto.name },
    });
    if (existing) {
      throw new ConflictException({
        code: ErrorCode.TEMPLATE_NAME_EXISTS,
        message: '表单模板名称已存在',
      });
    }

    // 创建模板
    const template = this.templateRepository.create({
      name: dto.name,
      description: dto.description ?? null,
      schema: dto.schema as unknown as FormTemplate['schema'],
      schemaVersion: 1,
      creatorId,
    });

    const saved = await this.templateRepository.save(template);

    return {
      id: saved.id,
      name: saved.name,
      description: saved.description,
      schemaVersion: saved.schemaVersion,
      schema: saved.schema,
      creatorId: saved.creatorId,
      createdAt: saved.createdAt,
    };
  }

  /**
   * 更新表单模板
   * @param id - 模板ID
   * @param dto - 更新模板请求数据
   * @returns 更新后的模板信息
   */
  async update(
    id: number,
    dto: UpdateTemplateDto,
  ): Promise<UpdateTemplateResponseDto> {
    const template = await this.templateRepository.findOne({
      where: { id },
      relations: ['creator'],
    });

    if (!template) {
      throw new NotFoundException({
        code: ErrorCode.TEMPLATE_NOT_FOUND,
        message: '表单模板不存在',
      });
    }

    let compatibilityWarnings: string[] | undefined;

    // 如果更新Schema，需要验证并检查兼容性
    if (dto.schema) {
      // 验证新Schema
      const validationResult = this.schemaValidationService.validateSchema(dto.schema);
      if (!validationResult.valid) {
        throw new BadRequestException({
          code: ErrorCode.SCHEMA_VALIDATION_FAILED,
          message: `Schema验证失败: ${validationResult.errors.map((e) => e.message).join(', ')}`,
        });
      }

      // 检查兼容性
      const compatibilityResult = this.schemaValidationService.checkSchemaCompatibility(
        template.schema,
        dto.schema,
      );
      compatibilityWarnings = compatibilityResult.warnings;

      // 更新Schema和版本号
      template.schema = dto.schema as unknown as FormTemplate['schema'];
      template.schemaVersion += 1;
    }

    // 更新名称
    if (dto.name !== undefined) {
      // 检查新名称是否与其他模板重复
      const existing = await this.templateRepository.findOne({
        where: { name: dto.name },
      });
      if (existing && existing.id !== id) {
        throw new ConflictException({
          code: ErrorCode.TEMPLATE_NAME_EXISTS,
          message: '表单模板名称已存在',
        });
      }
      template.name = dto.name;
    }

    // 更新描述
    if (dto.description !== undefined) {
      template.description = dto.description;
    }

    const saved = await this.templateRepository.save(template);

    const response: UpdateTemplateResponseDto = {
      id: saved.id,
      name: saved.name,
      description: saved.description,
      schemaVersion: saved.schemaVersion,
      schema: saved.schema,
      creatorId: saved.creatorId,
      updatedAt: saved.updatedAt,
    };

    if (compatibilityWarnings && compatibilityWarnings.length > 0) {
      response.compatibilityWarnings = compatibilityWarnings;
    }

    return response;
  }

  /**
   * 删除表单模板
   * @param id - 模板ID
   */
  async delete(id: number): Promise<void> {
    const template = await this.templateRepository.findOne({
      where: { id },
    });

    if (!template) {
      throw new NotFoundException({
        code: ErrorCode.TEMPLATE_NOT_FOUND,
        message: '表单模板不存在',
      });
    }

    await this.templateRepository.remove(template);
  }

  /**
   * 根据ID获取模板详情
   * @param id - 模板ID
   * @returns 模板详情
   */
  async findById(id: number): Promise<TemplateDetailResponseDto> {
    const template = await this.templateRepository.findOne({
      where: { id },
      relations: ['creator'],
    });

    if (!template) {
      throw new NotFoundException({
        code: ErrorCode.TEMPLATE_NOT_FOUND,
        message: '表单模板不存在',
      });
    }

    return {
      id: template.id,
      name: template.name,
      description: template.description,
      schemaVersion: template.schemaVersion,
      schema: template.schema,
      creatorId: template.creatorId,
      creatorName: template.creator.username,
      createdAt: template.createdAt,
      updatedAt: template.updatedAt,
    };
  }

  /**
   * 查询模板列表
   * @param query - 查询参数
   * @returns 模板列表和总数
   */
  async findList(query: TemplateQueryDto): Promise<TemplateListResponseDto> {
    const page = query.page ?? 1;
    const pageSize = query.pageSize ?? 10;
    const skip = (page - 1) * pageSize;

    const where: Record<string, unknown> = {};
    if (query.keyword) {
      where.name = Like(`%${query.keyword}%`);
    }

    const [templates, total] = await this.templateRepository.findAndCount({
      where,
      relations: ['creator'],
      order: { createdAt: 'DESC' },
      skip,
      take: pageSize,
    });

    const list = templates.map((template) => ({
      id: template.id,
      name: template.name,
      description: template.description,
      schemaVersion: template.schemaVersion,
      fieldCount: template.schema.fields.length,
      creatorName: template.creator.username,
      createdAt: template.createdAt,
      updatedAt: template.updatedAt,
    }));

    return {
      list,
      total,
      page,
      pageSize,
    };
  }
}
