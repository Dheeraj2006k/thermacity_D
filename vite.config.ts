import path from 'path';
import { spawn } from 'child_process';
import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

const startLiveDataApiPlugin = () => {
  let apiProcess: ReturnType<typeof spawn> | null = null;
  let hasStarted = false;

  return {
    name: 'thermacity-live-data-api',
    configureServer(server) {
      if (hasStarted || apiProcess) return;
      hasStarted = true;

      apiProcess = spawn(process.execPath, ['server.js'], {
        cwd: path.resolve(__dirname),
        env: { ...process.env, PORT: process.env.PORT || '4000' },
        stdio: 'inherit',
      });

      apiProcess.on('exit', (code) => {
        if (code && code !== 0) {
          console.error(`[thermacity-api] exited with code ${code}`);
        }
        apiProcess = null;
      });

      server.httpServer?.once('close', () => {
        if (apiProcess && !apiProcess.killed) {
          apiProcess.kill('SIGTERM');
        }
      });
    },
  };
};

export default defineConfig(({ mode }) => {
    const env = loadEnv(mode, '.', '');
    return {
      server: {
        port: 3000,
        host: '0.0.0.0',
        proxy: {
          '/api': {
            target: 'http://localhost:4000',
            changeOrigin: true,
            secure: false,
          },
        },
      },
      plugins: [react(), startLiveDataApiPlugin()],
      define: {
        'process.env.API_KEY': JSON.stringify(env.GEMINI_API_KEY),
        'process.env.GEMINI_API_KEY': JSON.stringify(env.GEMINI_API_KEY)
      },
      resolve: {
        alias: {
          '@': path.resolve(__dirname, '.'),
        }
      }
    };
});
