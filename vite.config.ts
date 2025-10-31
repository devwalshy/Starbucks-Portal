import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Update the base path to match the repository name when deploying to GitHub Pages.
export default defineConfig({
  base: '/REPO_NAME/',
  plugins: [react()],
});
