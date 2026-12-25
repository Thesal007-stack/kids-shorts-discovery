import './load-env';
import './otel';
import './instrument';
import * as Sentry from '@sentry/nestjs';
import { startWorkerProcess } from './workers/bootstrap';

startWorkerProcess().catch((error: unknown) => {
  console.error('[worker] failed to start', error);
  Sentry.captureException(error);
  void Sentry.flush(2000).finally(() => process.exit(1));
});
