import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ConfigModule } from '@nestjs/config';
import { UserModule } from './user/user.module';
import { FormTemplateModule } from './form-template/form-template.module';
import { FormRecordModule } from './form-record/form-record.module';
import { SchemaValidationModule } from './schema-validation/schema-validation.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    TypeOrmModule.forRoot({
      type: 'sqlite',
      database: 'database.sqlite',
      entities: [__dirname + '/**/*.entity{.ts,.js}'],
      synchronize: true,
    }),
    UserModule,
    FormTemplateModule,
    FormRecordModule,
    SchemaValidationModule,
  ],
  controllers: [],
  providers: [],
})
export class AppModule {}
