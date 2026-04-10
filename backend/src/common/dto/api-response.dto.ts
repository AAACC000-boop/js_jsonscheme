/**
 * @fileoverview API响应统一格式定义
 * @description 定义所有API接口的统一返回格式，包括成功和错误响应
 */

/**
 * API响应基础接口
 * @template T 响应数据的类型
 */
export interface ApiResponse<T = unknown> {
  /** 状态码，0表示成功，非0表示错误 */
  code: number;
  /** 响应消息 */
  message: string;
  /** 响应数据 */
  data: T;
  /** 时间戳 */
  timestamp: number;
}

/**
 * 成功响应类
 * @template T 响应数据的类型
 */
export class SuccessResponse<T> implements ApiResponse<T> {
  code = 0;
  message = 'success';
  timestamp: number;

  constructor(
    public data: T,
    message?: string,
  ) {
    this.timestamp = Date.now();
    if (message) {
      this.message = message;
    }
  }
}

/**
 * 错误响应类
 */
export class ErrorResponse implements ApiResponse<null> {
  code: number;
  message: string;
  data = null;
  timestamp: number;

  constructor(code: number, message: string) {
    this.code = code;
    this.message = message;
    this.timestamp = Date.now();
  }
}

/**
 * 错误码枚举
 */
export enum ErrorCode {
  // 通用错误 (1-999)
  UNKNOWN_ERROR = 1,
  INVALID_PARAMS = 400,
  UNAUTHORIZED = 401,
  FORBIDDEN = 403,
  NOT_FOUND = 404,
  INTERNAL_ERROR = 500,

  // 用户模块错误 (1000-1999)
  USER_NOT_FOUND = 1000,
  USER_ALREADY_EXISTS = 1001,

  // 表单模板模块错误 (2000-2999)
  TEMPLATE_NOT_FOUND = 2000,
  TEMPLATE_NAME_EXISTS = 2001,
  INVALID_SCHEMA = 2002,
  SCHEMA_VALIDATION_FAILED = 2003,

  // 表单记录模块错误 (3000-3999)
  RECORD_NOT_FOUND = 3000,
  RECORD_VALIDATION_FAILED = 3001,
  SCHEMA_VERSION_MISMATCH = 3002,
  SCHEMA_INCOMPATIBLE = 3003,
}

/**
 * 错误码对应的默认消息
 */
export const ErrorMessages: Record<ErrorCode, string> = {
  [ErrorCode.UNKNOWN_ERROR]: '未知错误',
  [ErrorCode.INVALID_PARAMS]: '参数错误',
  [ErrorCode.UNAUTHORIZED]: '未登录',
  [ErrorCode.FORBIDDEN]: '无权限',
  [ErrorCode.NOT_FOUND]: '资源不存在',
  [ErrorCode.INTERNAL_ERROR]: '服务器内部错误',

  [ErrorCode.USER_NOT_FOUND]: '用户不存在',
  [ErrorCode.USER_ALREADY_EXISTS]: '用户已存在',

  [ErrorCode.TEMPLATE_NOT_FOUND]: '表单模板不存在',
  [ErrorCode.TEMPLATE_NAME_EXISTS]: '表单模板名称已存在',
  [ErrorCode.INVALID_SCHEMA]: '无效的Schema',
  [ErrorCode.SCHEMA_VALIDATION_FAILED]: 'Schema验证失败',

  [ErrorCode.RECORD_NOT_FOUND]: '表单记录不存在',
  [ErrorCode.RECORD_VALIDATION_FAILED]: '表单数据验证失败',
  [ErrorCode.SCHEMA_VERSION_MISMATCH]: 'Schema版本不匹配',
  [ErrorCode.SCHEMA_INCOMPATIBLE]: 'Schema不兼容，旧数据可能无法正确显示',
};
