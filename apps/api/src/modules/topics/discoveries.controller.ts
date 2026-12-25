import { UserRole, type DiscoveryRunDto, type RunDiscoveryResponse } from '@kid-shorts/shared';
import { Body, Controller, Get, HttpCode, Param, ParseUUIDPipe, Post } from '@nestjs/common';
import { Roles } from '../auth/decorators/roles.decorator';
import { DiscoveriesService } from './discoveries.service';
import { RunDiscoveryDto } from './dto/run-discovery.dto';

@Controller('discoveries')
export class DiscoveriesController {
  constructor(private readonly discoveriesService: DiscoveriesService) {}

  @Post('run')
  @HttpCode(202)
  @Roles(UserRole.Admin, UserRole.Editor)
  run(@Body() body: RunDiscoveryDto): Promise<RunDiscoveryResponse> {
    return this.discoveriesService.startRun(body);
  }

  @Get(':runId')
  getRun(@Param('runId', ParseUUIDPipe) runId: string): Promise<DiscoveryRunDto> {
    return this.discoveriesService.getRun(runId);
  }
}
