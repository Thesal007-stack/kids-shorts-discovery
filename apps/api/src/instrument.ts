import * as Sentry from '@sentry/nestjs';

const dsn = process.env.SENTRY_DSN?.trim();
if (dsn) {
  const environment = process.env.KID_SHORTS_ENV ?? 'development';

  Sentry.init({
    dsn,
    environment,
    tracesSampleRate: environment === 'production' ? 0.2 : 1.0,
    beforeSend(event) {
      if (event.request?.headers) {
        const headers = { ...event.request.headers };
        for (const key of Object.keys(headers)) {
          const lower = key.toLowerCase();
          if (lower === 'authorization' || lower === 'cookie' || lower === 'set-cookie') {
            headers[key] = '[Filtered]';
          }
        }
        event.request.headers = headers;
      }
      return event;
    },
  });
}
