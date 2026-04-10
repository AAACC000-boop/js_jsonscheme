import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { FormRecord } from './form-record.entity';
import { FormRecordService } from './form-record.service';
import { FormRecordController } from './form-record.controller';
import { FormTemplateModule } from '../form-template/form-template.module';
import { SchemaValidationModule } from '../schema-validation/schema-validation.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([FormRecord]),
    FormTemplateModule,
    SchemaValidationModule,
  ],
  controllers: [FormRecordController],
  providers: [FormRecordService],
  exports: [FormRecordService],
})
export class FormRecordModule {}
