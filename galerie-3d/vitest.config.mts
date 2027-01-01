import { defineConfig } from 'vitest/config';

// Tests unitaires : des calculs et des données, sans navigateur. Ceux de l'écran restent dans tests/ (Playwright).
export default defineConfig({ test: { include: ['outils/**/*.test.mts', 'packages/**/*.test.{ts,tsx}'] } });
