import js from '@eslint/js';
import tseslint from 'typescript-eslint';

const nondeterministic = [
  { object: 'Math', property: 'random', message: 'core 는 시드 RNG(src/core/rng.ts)만 사용한다.' },
  { object: 'Date', property: 'now', message: 'core 는 결정론적이어야 한다.' },
  { object: 'performance', property: 'now', message: 'core 는 결정론적이어야 한다.' },
];

export default tseslint.config(
  { ignores: ['dist/**', 'node_modules/**', 'reports/**', '.claude/**', 'scripts/**', 'scratch/**', 'logs/**'] },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  {
    files: ['src/core/**/*.ts', 'src/systems/**/*.ts', 'src/content/**/*.ts'],
    rules: {
      'no-restricted-properties': ['error', ...nondeterministic],
      'no-restricted-syntax': [
        'error',
        { selector: "NewExpression[callee.name='Date']", message: 'core 에서 Date 사용 금지.' },
      ],
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            { group: ['pixi.js', 'node:*', 'fs', 'path', 'worker_threads', 'os'], message: 'core 는 순수 로직만.' },
            { group: ['**/render/**', '**/sim/**', '**/bots/**'], message: 'core 는 상위 레이어를 import 하지 않는다.' },
          ],
        },
      ],
    },
  },
  {
    files: ['src/render/**/*.ts'],
    rules: {
      'no-restricted-imports': [
        'error',
        { patterns: [{ group: ['node:*', 'worker_threads'], message: 'render 는 브라우저 전용.' }] },
      ],
    },
  },
);
