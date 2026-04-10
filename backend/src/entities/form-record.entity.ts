/**
 * @fileoverview 表单记录实体
 * @description 定义表单记录数据库表结构
 */

import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
  Index,
} from 'typeorm';
import { User } from './user.entity';
import { FormTemplate } from './form-template.entity';
import type { FormData } from '../common/types';

/**
 * 表单记录实体类
 * 对应数据库中的form_records表
 */
@Entity('form_records')
export class FormRecord {
  /**
   * 记录ID，主键，自增
   */
  @PrimaryGeneratedColumn()
  id!: number;

  /**
   * 关联的模板ID
   */
  @Column({ name: 'template_id' })
  @Index()
  templateId!: number;

  /**
   * 关联的表单模板
   */
  @ManyToOne(() => FormTemplate, (template) => template.records)
  @JoinColumn({ name: 'template_id' })
  template!: FormTemplate;

  /**
   * 提交时的Schema版本号
   */
  @Column({ name: 'schema_version' })
  schemaVersion!: number;

  /**
   * 提交时的Schema快照
   * 用于在Schema变更后仍能正确显示旧记录
   */
  @Column({ name: 'schema_snapshot', type: 'json' })
  schemaSnapshot!: Record<string, unknown>;

  /**
   * 表单数据，JSON格式存储
   */
  @Column({ type: 'json' })
  data!: FormData;

  /**
   * 提交者ID
   */
  @Column({ name: 'submitter_id' })
  @Index()
  submitterId!: number;

  /**
   * 提交者
   */
  @ManyToOne(() => User, (user) => user.records)
  @JoinColumn({ name: 'submitter_id' })
  submitter!: User;

  /**
   * 创建时间（提交时间）
   */
  @CreateDateColumn({ name: 'created_at' })
  createdAt!: Date;

  /**
   * 更新时间
   */
  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt!: Date;
}
