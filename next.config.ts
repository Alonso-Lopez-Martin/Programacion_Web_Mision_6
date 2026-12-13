import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  // El archivo JSON se lee con fs en tiempo de ejecución: se incluye en el bundle del servidor
  // para que también exista al desplegar (allí es de solo lectura).
  outputFileTracingIncludes: {
    '/**': ['./data/**'],
  },
  // Next 16 genera un AGENTS.md (notas para IA) al ejecutar dev/build. No lo queremos en el repo.
  agentRules: false,
  experimental: {
    agentUpgrade: false,
  },
};

export default nextConfig;
