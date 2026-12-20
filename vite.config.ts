import fs from 'node:fs';
import path from 'node:path';
import react from '@vitejs/plugin-react';
import { defineConfig, loadEnv, type Plugin } from 'vite';

function localApiPlugin(): Plugin {
  return {
    name: 'market-theory-local-api',
    configureServer(server) {
      // Load server-only variables (e.g. GEMINI_API_KEY) into Node's process.env for local /api/* execution;
      // Vite never bundles non-VITE_ variables into browser code.
      const serverEnv = loadEnv(server.config.mode, process.cwd(), '');
      for (const [key, val] of Object.entries(serverEnv)) {
        if (!key.startsWith('VITE_') && process.env[key] === undefined && val !== '') {
          process.env[key] = val;
        }
      }

      server.middlewares.use('/api/', async (req, res, next) => {
        try {
          const url = new URL(req.url || '/', 'http://localhost');
          const cleanPath = url.pathname.replace(/^\/+/, '').replace(/\/+$/, '');
          let filePath: string | null = null;
          let ssrPath: string | null = null;

          if (cleanPath === 'leaderboard') {
            filePath = path.resolve(process.cwd(), 'api', 'leaderboard', 'index.ts');
            ssrPath = '/api/leaderboard/index.ts';
          } else {
            const match = /^(market|ai|admin|audit|auth)\/([a-z-]+)$/.exec(cleanPath);
            if (!match) {
              return next();
            }
            const [, group, endpoint] = match;
            if (group === 'market') {
              filePath = path.resolve(process.cwd(), 'api', '_lib', 'marketHandlers', `${endpoint}.ts`);
              ssrPath = `/api/_lib/marketHandlers/${endpoint}.ts`;
            } else {
              filePath = path.resolve(process.cwd(), 'api', group, `${endpoint}.ts`);
              ssrPath = `/api/${group}/${endpoint}.ts`;
            }
          }

          if (!fs.existsSync(filePath)) {
            res.statusCode = 404;
            res.setHeader('Content-Type', 'application/json');
            res.end(JSON.stringify({ ok: false, error: { code: 'NOT_FOUND', message: 'API route not found' } }));
            return;
          }

          const mod = await server.ssrLoadModule(ssrPath);
          const handler = mod.default as (
            apiReq: {
              method?: string;
              query: Record<string, string | string[] | undefined>;
              body?: unknown;
              headers?: Record<string, string | string[] | undefined>;
              socket?: { remoteAddress?: string };
            },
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

          let rawBody: string | undefined;
          if (req.method === 'POST' || req.method === 'PUT' || req.method === 'PATCH') {
            const maxDevBodyBytes =
              cleanPath === 'admin/eod-import' ? 2 * 1024 * 1024 : 64 * 1024;
            const chunks: Buffer[] = [];
            let size = 0;
            for await (const chunk of req) {
              const buf = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk);
              size += buf.byteLength;
              if (size > maxDevBodyBytes) {
                res.statusCode = 413;
                res.setHeader('Content-Type', 'application/json');
                res.end(JSON.stringify({ ok: false, error: { code: 'PAYLOAD_TOO_LARGE', message: 'Request body exceeds limit.' } }));
                return;
              }
              chunks.push(buf);
            }
            rawBody = Buffer.concat(chunks).toString('utf8');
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

          await handler(
            {
              method: req.method,
              query,
              ...(rawBody !== undefined ? { body: rawBody } : {}),
              headers: req.headers,
              socket: { remoteAddress: req.socket?.remoteAddress },
            },
            apiRes
          );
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
  plugins: [react(), localApiPlugin()],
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
