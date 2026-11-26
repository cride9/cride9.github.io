import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
export default defineConfig({ plugins: [react()], build: { target: 'es2022', chunkSizeWarningLimit: 1000, rollupOptions: { input: { main: 'index.html', dragonbane: 'dragonbane/index.html' } } }, server: { port: 5173, strictPort: true } });
