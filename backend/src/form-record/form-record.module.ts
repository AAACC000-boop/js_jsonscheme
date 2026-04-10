/**
 * @fileoverview 表单记录模块
 * @description 提供表单记录相关功能的模块
 */

import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { FormRecord, FormTemplate } from '../entities';
import { SchemaValidationModule } from '../schema-validation';
import { FormRecordService } from './form-record.service';
import { FormRecordController } from './form-record.controller';

/**
 * 表单记录模块
 */
@Module({
  imports: [
    TypeOrmModule.forFeature([FormRecord, FormTemplate]),
    SchemaValidationModule,
  ],
  controllers: [FormRecordController],
  providers: [FormRecordService],
  exports: [FormRecordService],
})
export class FormRecordModule {}
