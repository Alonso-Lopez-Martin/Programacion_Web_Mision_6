import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  // El archivo JSON se lee con fs en tiempo de ejecución: se incluye en el bundle del servidor
  // para que también exista al desplegar (allí es de solo lectura).
  outputFileTracingIncludes: {
    '/**': ['./data/**'],
  },
};

export default nextConfig;
