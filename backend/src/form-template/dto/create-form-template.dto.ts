import { IsNotEmpty, IsString, IsObject, ValidateNested, IsNumber, IsOptional } from 'class-validator';
import { Type } from 'class-transformer';
import type { FormSchema } from '../../common/types/schema.type';

export class CreateFormTemplateDto {
  @IsNotEmpty()
  @IsString()
  name: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsNotEmpty()
  @IsObject()
  @ValidateNested()
  @Type(() => Object)
  schema: FormSchema;

  @IsNotEmpty()
  @IsNumber()
  createdById: number;
}
