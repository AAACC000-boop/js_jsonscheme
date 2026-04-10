import { Injectable, NotFoundException, UnprocessableEntityException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { FormRecord } from './form-record.entity';
import { CreateFormRecordDto } from './dto/create-form-record.dto';
import { UpdateFormRecordDto } from './dto/update-form-record.dto';
import { FormRecordResponseDto } from './dto/form-record-response.dto';
import { FormTemplateService } from '../form-template/form-template.service';
import { SchemaValidationService } from '../schema-validation/schema-validation.service';
import { ErrorCode } from '../common/types/api-response.type';

@Injectable()
export class FormRecordService {
  constructor(
    @InjectRepository(FormRecord)
    private formRecordRepository: Repository<FormRecord>,
    private formTemplateService: FormTemplateService,
    private schemaValidationService: SchemaValidationService,
  ) {}

  async create(createDto: CreateFormRecordDto): Promise<FormRecordResponseDto> {
    const template = await this.formTemplateService.findOneEntity(createDto.templateId);

    const validation = this.schemaValidationService.validateFormData(
      template.schema,
      createDto.data,
    );

    if (!validation.valid) {
      throw new UnprocessableEntityException({
        code: ErrorCode.SCHEMA_VALIDATION_ERROR,
        message: '数据验证失败',
        errors: validation.errors,
      });
    }

    const record = this.formRecordRepository.create({
      ...createDto,
      schemaSnapshot: template.schema,
    });

    const saved = await this.formRecordRepository.save(record);
    return this.mapToResponseDto(saved);
  }

  async findAll(templateId?: number): Promise<FormRecordResponseDto[]> {
    const where = templateId ? { templateId } : {};
    const records = await this.formRecordRepository.find({
      where,
      order: { createdAt: 'DESC' },
    });
    return Promise.all(records.map((r) => this.mapToResponseDtoWithCompatibility(r)));
  }

  async findOne(id: number): Promise<FormRecordResponseDto> {
    const record = await this.formRecordRepository.findOne({ where: { id } });
    if (!record) {
      throw new NotFoundException({
        code: ErrorCode.FORM_RECORD_NOT_FOUND,
        message: '表单记录不存在',
      });
    }
    return this.mapToResponseDtoWithCompatibility(record);
  }

  async update(
    id: number,
    updateDto: UpdateFormRecordDto,
  ): Promise<FormRecordResponseDto> {
    const record = await this.findOneEntity(id);
    const template = await this.formTemplateService.findOneEntity(record.templateId);

    if (updateDto.data) {
      const validation = this.schemaValidationService.validateFormData(
        template.schema,
        updateDto.data,
      );

      if (!validation.valid) {
        throw new UnprocessableEntityException({
          code: ErrorCode.SCHEMA_VALIDATION_ERROR,
          message: '数据验证失败',
          errors: validation.errors,
        });
      }
    }

    const updated = this.formRecordRepository.merge(record, {
      ...updateDto,
      schemaSnapshot: template.schema,
    });

    const saved = await this.formRecordRepository.save(updated);
    return this.mapToResponseDtoWithCompatibility(saved);
  }

  async remove(id: number): Promise<void> {
    const record = await this.findOneEntity(id);
    await this.formRecordRepository.remove(record);
  }

  private async findOneEntity(id: number): Promise<FormRecord> {
    const record = await this.formRecordRepository.findOne({ where: { id } });
    if (!record) {
      throw new NotFoundException({
        code: ErrorCode.FORM_RECORD_NOT_FOUND,
        message: '表单记录不存在',
      });
    }
    return record;
  }

  private mapToResponseDto(record: FormRecord): FormRecordResponseDto {
    return {
      id: record.id,
      templateId: record.templateId,
      data: record.data,
      schemaSnapshot: record.schemaSnapshot,
      createdById: record.createdById,
      createdAt: record.createdAt,
      updatedAt: record.updatedAt,
    };
  }

  private async mapToResponseDtoWithCompatibility(
    record: FormRecord,
  ): Promise<FormRecordResponseDto> {
    const template = await this.formTemplateService.findOneEntity(record.templateId);

    const compatibility = this.schemaValidationService.checkSchemaCompatibility(
      record.schemaSnapshot,
      template.schema,
    );

    return {
      ...this.mapToResponseDto(record),
      compatibility,
    };
  }
}
