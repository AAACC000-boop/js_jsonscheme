/**
 * @fileoverview 表单模板实体
 * @description 定义表单模板数据库表结构
 */

import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
  OneToMany,
  Index,
} from 'typeorm';
import { User } from './user.entity';
import { FormRecord } from './form-record.entity';
import type { FormSchema } from '../common/types';

/**
 * 表单模板实体类
 * 对应数据库中的form_templates表
 */
@Entity('form_templates')
export class FormTemplate {
  /**
   * 模板ID，主键，自增
   */
  @PrimaryGeneratedColumn()
  id!: number;

  /**
   * 模板名称
   */
  @Column({ length: 100 })
  name!: string;

  /**
   * 模板描述
   */
  @Column({ type: 'text', nullable: true })
  description!: string | null;

  /**
   * Schema版本号
   */
  @Column({ name: 'schema_version', default: 1 })
  schemaVersion!: number;

  /**
   * Schema定义，JSON格式存储
   */
  @Column({ type: 'json' })
  schema!: FormSchema;

  /**
   * 创建者ID
   */
  @Column({ name: 'creator_id' })
  @Index()
  creatorId!: number;

  /**
   * 创建者
   */
  @ManyToOne(() => User, (user) => user.templates)
  @JoinColumn({ name: 'creator_id' })
  creator!: User;

  /**
   * 该模板的表单记录列表
   */
  @OneToMany(() => FormRecord, (record) => record.template)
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
