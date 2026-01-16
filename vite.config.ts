import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import 'dotenv/config';

// eslint-disable-next-line import/no-anonymous-default-export
// @ts-ignore
export default ({ mode }) => {
  process.env = { ...process.env, ...loadEnv(mode, process.cwd()) };

  const { VITE_NODE_ENV } = process.env;

  return defineConfig({
    mode: VITE_NODE_ENV,
    plugins: [react()],
    resolve: {
      alias: {
        '@app': path.resolve(__dirname, './src'),
        '@modules': path.resolve(__dirname, './src/modules'),
        '@framework': path.resolve(__dirname, './src/framework'),
        "@utils/*": path.resolve(__dirname, './src/utils'),
        "@styles/*": path.resolve(__dirname, './src/styles'),
      },
    },
  });
};
