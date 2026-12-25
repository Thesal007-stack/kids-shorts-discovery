import { DiscoveryRun, Topic } from '@kid-shorts/db';
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { DiscoveriesController } from './discoveries.controller';
import { DiscoveriesService } from './discoveries.service';
import { TopicsController } from './topics.controller';
import { TopicsService } from './topics.service';

@Module({
  imports: [TypeOrmModule.forFeature([Topic, DiscoveryRun])],
  controllers: [TopicsController, DiscoveriesController],
  providers: [TopicsService, DiscoveriesService],
  exports: [TopicsService, DiscoveriesService],
})
export class TopicsModule {}
