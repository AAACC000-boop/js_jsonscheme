import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Query,
} from '@nestjs/common';
import { FormRecordService } from './form-record.service';
import { CreateFormRecordDto } from './dto/create-form-record.dto';
import { UpdateFormRecordDto } from './dto/update-form-record.dto';
import { FormRecordResponseDto } from './dto/form-record-response.dto';

@Controller('form-records')
export class FormRecordController {
  constructor(private readonly formRecordService: FormRecordService) {}

  @Post()
  create(
    @Body() createFormRecordDto: CreateFormRecordDto,
  ): Promise<FormRecordResponseDto> {
    return this.formRecordService.create(createFormRecordDto);
  }

  @Get()
  findAll(
    @Query('templateId') templateId?: string,
  ): Promise<FormRecordResponseDto[]> {
    return this.formRecordService.findAll(templateId ? +templateId : undefined);
  }

  @Get(':id')
  findOne(@Param('id') id: string): Promise<FormRecordResponseDto> {
    return this.formRecordService.findOne(+id);
  }

  @Patch(':id')
  update(
    @Param('id') id: string,
    @Body() updateFormRecordDto: UpdateFormRecordDto,
  ): Promise<FormRecordResponseDto> {
    return this.formRecordService.update(+id, updateFormRecordDto);
  }

  @Delete(':id')
  remove(@Param('id') id: string): Promise<void> {
    return this.formRecordService.remove(+id);
  }
}
