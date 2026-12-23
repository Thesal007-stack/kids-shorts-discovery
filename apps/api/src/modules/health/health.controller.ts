import { Controller, Get } from '@nestjs/common';
import { ApiErrorCode } from '@kid-shorts/shared';

@Controller()
export class HealthController {
  @Get('health')
  health() {
    return {
      status: 'ok',
      version: '0.1.0',
      postgres: 'not_configured',
      redis: 'not_configured',
      sharedSmoke: ApiErrorCode.RenderNotReady,
    };
  }
}
