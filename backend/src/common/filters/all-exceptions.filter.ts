/**
 * @fileoverview 全局异常过滤器
 * @description 捕获所有未被处理的异常，返回标准格式的错误响应
 */

import {
  ExceptionFilter,
  Catch,
  ArgumentsHost,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import { Response } from 'express';
import { ErrorResponse, ErrorCode, ErrorMessages } from '../dto';

/**
 * 全局异常过滤器
 * 捕获所有未被HttpExceptionFilter处理的异常
 */
@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
  private readonly logger = new Logger(AllExceptionsFilter.name);

  /**
   * 处理异常
   * @param exception - 捕获的异常对象
   * @param host - 参数主机对象
   */
  catch(exception: unknown, host: ArgumentsHost): void {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest();

    const message =
      exception instanceof Error ? exception.message : '未知错误';
    const stack = exception instanceof Error ? exception.stack : '';

    this.logger.error(
      `${request.method} ${request.url} - ${message}`,
      stack,
    );

    const errorResponse = new ErrorResponse(
      ErrorCode.INTERNAL_ERROR,
      ErrorMessages[ErrorCode.INTERNAL_ERROR],
    );

    response.status(HttpStatus.INTERNAL_SERVER_ERROR).json(errorResponse);
  }
}
