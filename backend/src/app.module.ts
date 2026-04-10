/**
 * @fileoverview 应用程序根模块
 * @description 应用程序的主模块，配置数据库连接和所有功能模块
 */

import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UserModule } from './user';
import { FormTemplateModule } from './form-template';
import { FormRecordModule } from './form-record';
import { SchemaValidationModule } from './schema-validation';
import { User, FormTemplate, FormRecord } from './entities';

/**
 * 应用程序根模块
 */
@Module({
  imports: [
    // 配置模块
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    // 数据库模块
    TypeOrmModule.forRoot({
      type: 'sqlite',
      database: 'data.sqlite',
      entities: [User, FormTemplate, FormRecord],
      synchronize: true,
      logging: process.env.NODE_ENV === 'development',
    }),
    // 功能模块
    SchemaValidationModule,
    UserModule,
    FormTemplateModule,
    FormRecordModule,
  ],
})
export class AppModule {}
