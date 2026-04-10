import { IsNotEmpty, IsObject, IsNumber } from 'class-validator';

export class CreateFormRecordDto {
  @IsNotEmpty()
  @IsNumber()
  templateId: number;

  @IsNotEmpty()
  @IsObject()
  data: Record<string, any>;

  @IsNotEmpty()
  @IsNumber()
  createdById: number;
}
