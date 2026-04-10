import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { User } from '../user/user.entity';
import { FormTemplate } from '../form-template/form-template.entity';
import type { FormSchema } from '../common/types/schema.type';

@Entity('form_records')
export class FormRecord {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  templateId: number;

  @ManyToOne(() => FormTemplate)
  @JoinColumn({ name: 'templateId' })
  template: FormTemplate;

  @Column({ type: 'simple-json' })
  data: Record<string, any>;

  @Column({ type: 'simple-json' })
  schemaSnapshot: FormSchema;

  @Column()
  createdById: number;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'createdById' })
  createdBy: User;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
