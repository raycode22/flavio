import js from '@eslint/js'
import ts from 'typescript-eslint'
import vue from 'eslint-plugin-vue'

export default [
  { ignores: ['dist/**', 'test-results/**', 'playwright-report/**'] },
  js.configs.recommended,
  ...ts.configs.recommended,
  ...vue.configs['flat/essential'],
  {
    files: ['**/*.vue'],
    languageOptions: {
      parserOptions: { parser: ts.parser },
      globals: {
        HTMLButtonElement: 'readonly', HTMLElement: 'readonly', HTMLInputElement: 'readonly',
        HTMLTextAreaElement: 'readonly', HTMLCanvasElement: 'readonly', TextEncoder: 'readonly', document: 'readonly',
        Worker: 'readonly', URL: 'readonly', MessageEvent: 'readonly', window: 'readonly',
      },
    },
  },
]
