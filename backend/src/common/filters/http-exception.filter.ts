/**
 * @fileoverview 全局HTTP异常过滤器
 * @description 统一处理所有HTTP异常，返回标准格式的错误响应
 */

import {
  ExceptionFilter,
  Catch,
  ArgumentsHost,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import { Response } from 'express';
import { ErrorResponse, ErrorCode, ErrorMessages } from '../dto';

/**
 * HTTP异常过滤器
 * 捕获所有HttpException并返回统一格式的错误响应
 */
@Catch(HttpException)
export class HttpExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(HttpExceptionFilter.name);

  /**
   * 处理异常
   * @param exception - 捕获的异常对象
   * @param host - 参数主机对象
   */
  catch(exception: HttpException, host: ArgumentsHost): void {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest();

    const status = exception.getStatus();
    const exceptionResponse = exception.getResponse();

    // 提取错误码和消息
    let code: number;
    let message: string;

    if (typeof exceptionResponse === 'object' && exceptionResponse !== null) {
      const resp = exceptionResponse as { code?: number; message?: string };
      code = resp.code ?? this.mapHttpStatusToErrorCode(status);
      message = resp.message ?? ErrorMessages[code as ErrorCode] ?? '未知错误';
    } else {
      code = this.mapHttpStatusToErrorCode(status);
      message = String(exceptionResponse);
    }

    this.logger.error(
      `${request.method} ${request.url} - ${status} - ${message}`,
    );

    const errorResponse = new ErrorResponse(code, message);

    response.status(status).json(errorResponse);
  }

  /**
   * 将HTTP状态码映射为错误码
   * @param status - HTTP状态码
   * @returns 错误码
   */
  private mapHttpStatusToErrorCode(status: number): ErrorCode {
    switch (status) {
      case HttpStatus.BAD_REQUEST:
        return ErrorCode.INVALID_PARAMS;
      case HttpStatus.UNAUTHORIZED:
        return ErrorCode.UNAUTHORIZED;
      case HttpStatus.FORBIDDEN:
        return ErrorCode.FORBIDDEN;
      case HttpStatus.NOT_FOUND:
        return ErrorCode.NOT_FOUND;
      case HttpStatus.INTERNAL_SERVER_ERROR:
        return ErrorCode.INTERNAL_ERROR;
      default:
        return ErrorCode.UNKNOWN_ERROR;
    }
  }
}
