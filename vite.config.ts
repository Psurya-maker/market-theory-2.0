import fs from 'node:fs';
import path from 'node:path';
import react from '@vitejs/plugin-react';
import { defineConfig, type Plugin } from 'vite';

function localMarketApiPlugin(): Plugin {
  return {
    name: 'market-theory-local-api',
    configureServer(server) {
      server.middlewares.use('/api/market/', async (req, res, next) => {
        try {
          const url = new URL(req.url || '/', 'http://localhost');
          const endpoint = url.pathname.replace(/^\/+/, '').replace(/\/+$/, '');
          if (!/^[a-z]+$/.test(endpoint)) {
            return next();
          }

          const filePath = path.resolve(process.cwd(), 'api/market', `${endpoint}.ts`);
          if (!fs.existsSync(filePath)) {
            res.statusCode = 404;
            res.setHeader('Content-Type', 'application/json');
            res.end(JSON.stringify({ ok: false, error: { code: 'NOT_FOUND', message: 'API route not found' } }));
            return;
          }

          const mod = await server.ssrLoadModule(`/api/market/${endpoint}.ts`);
          const handler = mod.default as (
            apiReq: { method?: string; query: Record<string, string | string[] | undefined> },
            apiRes: {
              status: (code: number) => unknown;
              setHeader: (k: string, v: string) => void;
              json: (body: unknown) => void;
            }
          ) => Promise<void>;

          const query: Record<string, string | string[] | undefined> = {};
          for (const key of url.searchParams.keys()) {
            const values = url.searchParams.getAll(key);
            query[key] = values.length > 1 ? values : values[0];
          }

          let statusCode = 200;
          const apiRes = {
            status(code: number) {
              statusCode = code;
              return apiRes;
            },
            setHeader(k: string, v: string) {
              res.setHeader(k, v);
            },
            json(body: unknown) {
              res.statusCode = statusCode;
              if (!res.getHeader('Content-Type')) {
                res.setHeader('Content-Type', 'application/json; charset=utf-8');
              }
              res.end(JSON.stringify(body));
            },
          };

          await handler({ method: req.method, query }, apiRes);
        } catch (err) {
          res.statusCode = 500;
          res.setHeader('Content-Type', 'application/json');
          res.end(
            JSON.stringify({
              ok: false,
              data: null,
              error: {
                code: 'DEV_SERVER_ERROR',
                message: err instanceof Error ? err.message : 'Local API execution error',
              },
            })
          );
        }
      });
    },
  };
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), localMarketApiPlugin()],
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
