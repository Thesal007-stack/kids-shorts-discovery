import { ArgumentsHost, Catch, ExceptionFilter, HttpException, HttpStatus } from '@nestjs/common';
import { SentryExceptionCaptured } from '@sentry/nestjs';
import type { Response } from 'express';
import type { AppErrorBody } from '../exceptions/app-http.exception';

const STATUS_LABELS: Partial<Record<number, string>> = {
  [HttpStatus.BAD_REQUEST]: 'Bad Request',
  [HttpStatus.UNAUTHORIZED]: 'Unauthorized',
  [HttpStatus.FORBIDDEN]: 'Forbidden',
  [HttpStatus.NOT_FOUND]: 'Not Found',
  [HttpStatus.CONFLICT]: 'Conflict',
  [HttpStatus.TOO_MANY_REQUESTS]: 'Too Many Requests',
  [HttpStatus.BAD_GATEWAY]: 'Bad Gateway',
};

@Catch()
export class HttpExceptionFilter implements ExceptionFilter {
  @SentryExceptionCaptured()
  catch(exception: unknown, host: ArgumentsHost): void {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();

    if (exception instanceof HttpException) {
      const status = exception.getStatus();
      const raw = exception.getResponse();
      response.status(status).json(this.formatHttpException(status, raw));
      return;
    }

    const status = HttpStatus.INTERNAL_SERVER_ERROR;
    response.status(status).json({
      statusCode: status,
      error: 'Internal Server Error',
      message: 'An unexpected error occurred',
    });
  }

  private formatHttpException(status: number, raw: string | object): Record<string, unknown> {
    const error = STATUS_LABELS[status] ?? 'Error';
    if (typeof raw === 'string') {
      return { statusCode: status, error, message: raw };
    }

    const body = raw as AppErrorBody & {
      statusCode?: number;
      error?: string;
      message?: string | string[];
    };

    const message = Array.isArray(body.message) ? body.message.join('; ') : (body.message ?? error);

    return {
      statusCode: status,
      error,
      message,
      ...(body.code ? { code: body.code } : {}),
      ...(body.details ? { details: body.details } : {}),
    };
  }
}
