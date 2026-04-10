import { FormSchema } from '../../common/types/schema.type';

export class FormTemplateResponseDto {
  id: number;
  name: string;
  description?: string;
  schema: FormSchema;
  createdById: number;
  createdAt: Date;
  updatedAt: Date;
  version: number;
}
