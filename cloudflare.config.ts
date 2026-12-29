import { defineConfig } from 'cf/config';

export default defineConfig({
    worker: {
        name: 'my-astro-app',
        compatibilityDate: '2026-12-29', // Update to the day you deploy
    },
});