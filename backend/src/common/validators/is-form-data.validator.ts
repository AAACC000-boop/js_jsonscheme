/**
 * @fileoverview FormData验证器
 * @description 自定义验证器用于验证表单数据对象
 */

import {
  registerDecorator,
  ValidationOptions,
  ValidationArguments,
} from 'class-validator';

/**
 * 验证值是否为有效的FormData值
 * @param value - 要验证的值
 * @returns 是否有效
 */
function isValidFormDataValue(value: unknown): boolean {
  if (value === null || value === undefined) {
    return true;
  }
  if (typeof value === 'string' || typeof value === 'number' || typeof value === 'boolean') {
    return true;
  }
  if (Array.isArray(value)) {
    return value.every(item => typeof item === 'string');
  }
  return false;
}

/**
 * 验证对象是否为有效的FormData对象
 * @param obj - 要验证的对象
 * @returns 是否有效
 */
function isValidFormData(obj: unknown): boolean {
  if (typeof obj !== 'object' || obj === null) {
    return false;
  }
  return Object.values(obj).every(value => isValidFormDataValue(value));
}

/**
 * IsFormData装饰器
 * 验证属性是否为有效的FormData对象
 * @param validationOptions - 验证选项
 * @returns 属性装饰器
 */
export function IsFormData(validationOptions?: ValidationOptions) {
  return function (object: object, propertyName: string) {
    registerDecorator({
      name: 'isFormData',
      target: object.constructor,
      propertyName: propertyName,
      options: validationOptions,
      validator: {
        validate(value: unknown) {
          return isValidFormData(value);
        },
        defaultMessage(args: ValidationArguments) {
          return `${args.property}必须是有效的表单数据对象，值只能是string、number、boolean或string数组`;
        },
      },
    });
  };
}
