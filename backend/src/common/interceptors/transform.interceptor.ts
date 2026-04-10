/**
 * @fileoverview 响应转换拦截器
 * @description 将所有成功的响应转换为统一的ApiResponse格式
 */

import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
} from '@nestjs/common';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { SuccessResponse, ApiResponse } from '../dto';

/**
 * 响应转换拦截器
 * 自动将控制器返回值包装为统一的成功响应格式
 */
@Injectable()
export class TransformInterceptor<T>
  implements NestInterceptor<T, ApiResponse<T>>
{
  /**
   * 拦截请求并转换响应
   * @param _context - 执行上下文
   * @param next - 调用处理器
   * @returns 转换后的响应Observable
   */
  intercept(
    _context: ExecutionContext,
    next: CallHandler<T>,
  ): Observable<ApiResponse<T>> {
    return next.handle().pipe(
      map((data) => {
        // 如果已经是ApiResponse格式，直接返回
        if (
          data &&
          typeof data === 'object' &&
          'code' in data &&
          'message' in data &&
          'data' in data &&
          'timestamp' in data
        ) {
          return data as unknown as ApiResponse<T>;
        }
        // 否则包装为SuccessResponse
        return new SuccessResponse(data);
      }),
    );
  }
}
