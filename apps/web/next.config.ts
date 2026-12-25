import type { NextConfig } from 'next';

/** Standalone enables Docker image tracing; skip on Windows host (symlink EPERM). */
const nextConfig: NextConfig = {
  ...(process.env.NEXT_STANDALONE === 'true' ? { output: 'standalone' as const } : {}),
  transpilePackages: ['@kid-shorts/shared'],
};

export default nextConfig;
