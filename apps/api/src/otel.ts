import { getNodeAutoInstrumentations } from '@opentelemetry/auto-instrumentations-node';
import { OTLPTraceExporter } from '@opentelemetry/exporter-trace-otlp-http';
import { NodeSDK } from '@opentelemetry/sdk-node';

function otlpTracesUrl(rawEndpoint: string): string {
  const trimmed = rawEndpoint.replace(/\/$/, '');
  if (trimmed.endsWith('/v1/traces')) {
    return trimmed;
  }
  return `${trimmed}/v1/traces`;
}

function resolveServiceName(): string {
  const fromEnv = process.env.OTEL_SERVICE_NAME?.trim();
  if (fromEnv) {
    return fromEnv;
  }
  const entry = process.argv[1] ?? '';
  if (entry.includes('worker')) {
    return 'kid-shorts-worker';
  }
  return 'kid-shorts-api';
}

const endpoint = process.env.OTEL_EXPORTER_OTLP_ENDPOINT?.trim();
let sdk: NodeSDK | undefined;

if (endpoint) {
  sdk = new NodeSDK({
    serviceName: resolveServiceName(),
    traceExporter: new OTLPTraceExporter({
      url: otlpTracesUrl(endpoint),
    }),
    instrumentations: [
      getNodeAutoInstrumentations({
        '@opentelemetry/instrumentation-fs': { enabled: false },
      }),
    ],
  });
  sdk.start();
}

export async function shutdownOtel(): Promise<void> {
  await sdk?.shutdown();
}
