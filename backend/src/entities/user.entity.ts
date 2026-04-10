/**
 * @fileoverview 用户实体
 * @description 定义用户数据库表结构
 */

import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  OneToMany,
} from 'typeorm';
import { FormTemplate } from './form-template.entity';
import { FormRecord } from './form-record.entity';

/**
 * 用户实体类
 * 对应数据库中的users表
 */
@Entity('users')
export class User {
  /**
   * 用户ID，主键，自增
   */
  @PrimaryGeneratedColumn()
  id!: number;

  /**
   * 用户名，唯一，用于登录
   */
  @Column({ unique: true, length: 50 })
  username!: string;

  /**
   * 用户创建的表单模板列表
   */
  @OneToMany(() => FormTemplate, (template) => template.creator)
  templates!: FormTemplate[];

  /**
   * 用户提交的表单记录列表
   */
  @OneToMany(() => FormRecord, (record) => record.submitter)
  records!: FormRecord[];

  /**
   * 创建时间
   */
  @CreateDateColumn({ name: 'created_at' })
  createdAt!: Date;

  /**
   * 更新时间
   */
  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt!: Date;
}
