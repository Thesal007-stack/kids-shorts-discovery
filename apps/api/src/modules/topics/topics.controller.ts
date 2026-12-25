import { UserRole, type PaginatedResponse, type TopicDto } from '@kid-shorts/shared';
import { Body, Controller, Get, Param, ParseUUIDPipe, Post, Query } from '@nestjs/common';
import { Roles } from '../auth/decorators/roles.decorator';
import { IgnoreTopicDto } from './dto/ignore-topic.dto';
import { ListTopicsQueryDto } from './dto/list-topics-query.dto';
import { TopicsService } from './topics.service';

@Controller('topics')
export class TopicsController {
  constructor(private readonly topicsService: TopicsService) {}

  @Get()
  list(@Query() query: ListTopicsQueryDto): Promise<PaginatedResponse<TopicDto>> {
    return this.topicsService.list(query);
  }

  @Post(':id/ignore')
  @Roles(UserRole.Admin, UserRole.Editor)
  ignore(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() body: IgnoreTopicDto,
  ): Promise<TopicDto> {
    return this.topicsService.ignoreTopic(id, body.reason);
  }
}