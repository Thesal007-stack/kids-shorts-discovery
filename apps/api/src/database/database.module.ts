import { Asset, AuditEvent, DiscoveryRun, Topic, User } from '@kid-shorts/db';
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

@Module({
  imports: [
    TypeOrmModule.forRoot({
      type: 'postgres',
      url: process.env.DATABASE_URL,
      entities: [User, AuditEvent, Topic, DiscoveryRun, Asset],
      synchronize: false,
      autoLoadEntities: false,
    }),
    TypeOrmModule.forFeature([User, AuditEvent, Topic, DiscoveryRun, Asset]),
  ],
  exports: [TypeOrmModule],
})
export class DatabaseModule {}
