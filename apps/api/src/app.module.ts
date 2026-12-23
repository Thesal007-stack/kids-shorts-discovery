import { Module } from '@nestjs/common';
import { AssetsModule } from './modules/assets/assets.module';
import { AuditModule } from './modules/audit/audit.module';
import { AuthModule } from './modules/auth/auth.module';
import { ChannelsModule } from './modules/channels/channels.module';
import { HealthModule } from './modules/health/health.module';
import { ProjectsModule } from './modules/projects/projects.module';
import { RendersModule } from './modules/renders/renders.module';
import { ReviewsModule } from './modules/reviews/reviews.module';
import { TopicsModule } from './modules/topics/topics.module';
import { UploadsModule } from './modules/uploads/uploads.module';

@Module({
  imports: [
    HealthModule,
    AuthModule,
    TopicsModule,
    AssetsModule,
    ProjectsModule,
    RendersModule,
    ReviewsModule,
    ChannelsModule,
    UploadsModule,
    AuditModule,
  ],
})
export class AppModule {}
