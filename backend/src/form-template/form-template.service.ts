import { Injectable, NotFoundException, UnprocessableEntityException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { FormTemplate } from './form-template.entity';
import { CreateFormTemplateDto } from './dto/create-form-template.dto';
import { UpdateFormTemplateDto } from './dto/update-form-template.dto';
import { FormTemplateResponseDto } from './dto/form-template-response.dto';
import { SchemaValidationService } from '../schema-validation/schema-validation.service';
import { ErrorCode } from '../common/types/api-response.type';

@Injectable()
export class FormTemplateService {
  constructor(
    @InjectRepository(FormTemplate)
    private formTemplateRepository: Repository<FormTemplate>,
    private schemaValidationService: SchemaValidationService,
  ) {}

  async create(createDto: CreateFormTemplateDto): Promise<FormTemplateResponseDto> {
    const schemaValidation = this.schemaValidationService.validateSchema(createDto.schema);
    if (!schemaValidation.valid) {
      throw new UnprocessableEntityException({
        code: ErrorCode.SCHEMA_VALIDATION_ERROR,
        message: 'Schema验证失败',
        errors: schemaValidation.errors,
      });
    }

    const template = this.formTemplateRepository.create({
      ...createDto,
      version: 1,
    });

    const saved = await this.formTemplateRepository.save(template);
    return this.mapToResponseDto(saved);
  }

  async findAll(): Promise<FormTemplateResponseDto[]> {
    const templates = await this.formTemplateRepository.find({
      order: { createdAt: 'DESC' },
    });
    return templates.map((t) => this.mapToResponseDto(t));
  }

  async findOne(id: number): Promise<FormTemplateResponseDto> {
    const template = await this.formTemplateRepository.findOne({ where: { id } });
    if (!template) {
      throw new NotFoundException({
        code: ErrorCode.FORM_TEMPLATE_NOT_FOUND,
        message: '表单模板不存在',
      });
    }
    return this.mapToResponseDto(template);
  }

  async findOneEntity(id: number): Promise<FormTemplate> {
    const template = await this.formTemplateRepository.findOne({ where: { id } });
    if (!template) {
      throw new NotFoundException({
        code: ErrorCode.FORM_TEMPLATE_NOT_FOUND,
        message: '表单模板不存在',
      });
    }
    return template;
  }

  async update(
    id: number,
    updateDto: UpdateFormTemplateDto,
  ): Promise<FormTemplateResponseDto> {
    const template = await this.findOneEntity(id);

    if (updateDto.schema) {
      const schemaValidation = this.schemaValidationService.validateSchema(updateDto.schema);
      if (!schemaValidation.valid) {
        throw new UnprocessableEntityException({
          code: ErrorCode.SCHEMA_VALIDATION_ERROR,
          message: 'Schema验证失败',
          errors: schemaValidation.errors,
        });
      }
    }

    const updated = this.formTemplateRepository.merge(template, {
      ...updateDto,
      version: template.version + 1,
    });

    const saved = await this.formTemplateRepository.save(updated);
    return this.mapToResponseDto(saved);
  }

  async remove(id: number): Promise<void> {
    const template = await this.findOneEntity(id);
    await this.formTemplateRepository.remove(template);
  }

  private mapToResponseDto(template: FormTemplate): FormTemplateResponseDto {
    return {
      id: template.id,
      name: template.name,
      description: template.description,
      schema: template.schema,
      createdById: template.createdById,
      createdAt: template.createdAt,
      updatedAt: template.updatedAt,
      version: template.version,
    };
  }
}
