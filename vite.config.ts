import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// GitHub Pages 若部署在 repo 子路徑，把 base 改成 '/<repo-name>/'
export default defineConfig({ plugins: [react()], base: './' });
