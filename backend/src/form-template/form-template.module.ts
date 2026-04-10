import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { FormTemplate } from './form-template.entity';
import { FormTemplateService } from './form-template.service';
import { FormTemplateController } from './form-template.controller';
import { SchemaValidationModule } from '../schema-validation/schema-validation.module';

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
