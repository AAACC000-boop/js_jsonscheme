/**
 * @fileoverview 表单模板模块
 * @description 提供表单模板相关功能的模块
 */

import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { FormTemplate } from '../entities';
import { SchemaValidationModule } from '../schema-validation';
import { FormTemplateService } from './form-template.service';
import { FormTemplateController } from './form-template.controller';

/**
 * 表单模板模块
 */
@Module({
  imports: [
    TypeOrmModule.forFeature([FormTemplate]),
    SchemaValidationModule,
  ],
  controllers: [FormTemplateController],
  providers: [FormTemplateService],
  exports: [FormTemplateService],
})
export class FormTemplateModule {}
