import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  build: {
    chunkSizeWarningLimit: 500,
    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: [
            {
              name: 'react-vendor',
              test: /[\\/]node_modules[\\/](react|react-dom|react-router|react-router-dom|scheduler)[\\/]/,
              priority: 40,
            },
            {
              name: 'firebase-firestore',
              test: /[\\/]node_modules[\\/](@firebase[\\/]firestore|@grpc)[\\/]/,
              priority: 35,
            },
            {
              name: 'firebase-core',
              test: /[\\/]node_modules[\\/](firebase|@firebase)[\\/]/,
              priority: 30,
            },
            {
              name: 'recharts-vendor',
              test: /[\\/]node_modules[\\/](recharts|d3-[^\\/]+|victory-vendor)[\\/]/,
              priority: 30,
            },
            {
              name: 'lucide-vendor',
              test: /[\\/]node_modules[\\/]lucide-react[\\/]/,
              priority: 25,
            },
            {
              name: 'curriculum-data',
              test: /[\\/]src[\\/]data[\\/](lessons|glossary|quizzes|fundamentalData|technicalData)\.ts$/,
              priority: 20,
            },
          ],
        },
      },
    },
  },
});
