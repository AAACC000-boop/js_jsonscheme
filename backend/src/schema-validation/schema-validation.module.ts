/**
 * @fileoverview Schema验证模块
 * @description 提供Schema验证服务的模块
 */

import { Module } from '@nestjs/common';
import { SchemaValidationService } from './schema-validation.service';

/**
 * Schema验证模块
 */
@Module({
  providers: [SchemaValidationService],
  exports: [SchemaValidationService],
})
export class SchemaValidationModule {}
