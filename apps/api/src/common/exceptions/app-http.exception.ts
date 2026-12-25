import { HttpException, HttpStatus } from '@nestjs/common';
import type { ApiErrorCode } from '@kid-shorts/shared';

export type AppErrorBody = {
  message: string;
  code?: ApiErrorCode | string;
  details?: Record<string, unknown>;
};

export class AppHttpException extends HttpException {
  constructor(
    status: HttpStatus,
    message: string,
    code?: ApiErrorCode | string,
    details?: Record<string, unknown>,
  ) {
    const body: AppErrorBody = {
      message,
      ...(code ? { code } : {}),
      ...(details ? { details } : {}),
    };
    super(body, status);
  }
}
