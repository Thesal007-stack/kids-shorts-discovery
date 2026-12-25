import './load-env';
import { startWorkerProcess } from './workers/bootstrap';

startWorkerProcess().catch((error: unknown) => {
  console.error('[worker] failed to start', error);
  process.exit(1);
});
