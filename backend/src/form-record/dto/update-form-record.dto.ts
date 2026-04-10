import { IsObject, IsOptional } from 'class-validator';

export class UpdateFormRecordDto {
  @IsOptional()
  @IsObject()
  data?: Record<string, any>;
}
