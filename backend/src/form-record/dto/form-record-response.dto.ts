import { FormSchema, SchemaCompatibilityResult } from '../../common/types/schema.type';

export class FormRecordResponseDto {
  id: number;
  templateId: number;
  data: Record<string, any>;
  schemaSnapshot: FormSchema;
  createdById: number;
  createdAt: Date;
  updatedAt: Date;
  compatibility?: SchemaCompatibilityResult;
}
