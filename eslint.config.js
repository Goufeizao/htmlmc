import js from '@eslint/js';
import tseslint from 'typescript-eslint';

export default tseslint.config(
  {
    ignores: ['dist/**', 'node_modules/**', 'coverage/**', 'playwright-report/**'],
  },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  {
    files: ['**/*.{ts,tsx}'],
    languageOptions: {
      parserOptions: {
        projectService: {
          allowDefaultProject: ['vitest.config.ts', 'playwright.config.ts', 'e2e/*.ts'],
        },
        tsconfigRootDir: import.meta.dirname,
      },
      globals: {
        AudioWorkletGlobalScope: 'readonly',
        CanvasRenderingContext2D: 'readonly',
        DedicatedWorkerGlobalScope: 'readonly',
        HTMLCanvasElement: 'readonly',
        ImageData: 'readonly',
        KeyboardEvent: 'readonly',
        MouseEvent: 'readonly',
        PointerEvent: 'readonly',
        document: 'readonly',
        navigator: 'readonly',
        process: 'readonly',
        self: 'readonly',
        window: 'readonly',
      },
    },
  },
);
