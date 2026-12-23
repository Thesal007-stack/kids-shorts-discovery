import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { QueueName } from './queues';

const execFileAsync = promisify(execFile);

async function verifyFfmpeg() {
  const [{ stdout: ffmpegOut }, { stdout: ffprobeOut }] = await Promise.all([
    execFileAsync('ffmpeg', ['-version']),
    execFileAsync('ffprobe', ['-version']),
  ]);
  console.log('[worker] ffmpeg:', ffmpegOut.split('\n')[0]);
  console.log('[worker] ffprobe:', ffprobeOut.split('\n')[0]);
}

export async function startWorkerProcess() {
  await verifyFfmpeg();
  console.log('[worker] Queues registered (processors pending):', Object.values(QueueName));
  console.log('[worker] BullMQ wiring — TASKS Week 2+');
  setInterval(() => {}, 60_000);
}
