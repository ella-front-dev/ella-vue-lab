module.exports = {
  root: true,
  // 하네스 템플릿 스크립트는 앱 코드가 아니라 검사하지 않는다
  ignorePatterns: ['scripts/', 'templates/'],
  env: {
    browser: true,
    es2022: true,
    node: true,
  },
  extends: ['eslint:recommended', 'plugin:vue/vue3-essential', '@vue/eslint-config-typescript/recommended'],
  parserOptions: {
    ecmaVersion: 2022,
    sourceType: 'module',
  },
  rules: {
    eqeqeq: ['error', 'always', { null: 'ignore' }],
    'no-alert': 'error',
    'no-debugger': 'error',
    'no-eval': 'error',
    'no-implied-eval': 'error',
    'no-unused-vars': 'off',
    '@typescript-eslint/no-unused-vars': ['error', { argsIgnorePattern: '^_', ignoreRestSiblings: true }],
    // 이름 확인은 TypeScript(vue-tsc)가 한다. 켜 두면 타입 이름·전역 타입을 잘못 잡는다
    'no-undef': 'off',
    'vue/multi-word-component-names': 'off',
    // ds/ 안쪽은 프로젝트 코드를 몰라야 한다 (아래 overrides). 밖에서는 @ds 진입점만 쓴다
    'no-restricted-imports': ['error', {
      patterns: [
        { group: ['@ds/components/*', '@ds/uid', '@ds/uid.js', '@ds/uid.ts', '**/ds/components/*', '**/ds/uid', '**/ds/uid.js', '**/ds/uid.ts'], message: 'ds 안쪽 파일을 직접 import하지 말고 `@ds`(index.ts)로 가져오세요.' },
      ],
    }],
  },
  overrides: [
    {
      // 공통 디자인 컴포넌트 층: 나중에 별도 패키지로 통째로 옮기므로 밖(프로젝트 코드·상태·라우터·API)을 import하지 않는다
      files: ['src/ds/**/*.{js,ts,vue}'],
      rules: {
        'no-restricted-imports': ['error', {
          paths: ['vuetify', 'pinia', 'vue-router', 'axios'].map(name => ({ name, message: 'ds는 프로젝트·라이브러리에 의존하지 않습니다 (Vue만 허용).' })),
          patterns: [
            { group: ['@/*', 'vuetify/*'], message: 'ds는 ds 밖을 import하지 않습니다.' },
          ],
        }],
      },
    },
    {
      // ds 바로 아래 파일(index.ts, uid.ts)에서 ../ 는 ds 밖이다
      files: ['src/ds/*.{js,ts}'],
      rules: {
        'no-restricted-imports': ['error', {
          paths: ['vuetify', 'pinia', 'vue-router', 'axios'].map(name => ({ name, message: 'ds는 프로젝트·라이브러리에 의존하지 않습니다 (Vue만 허용).' })),
          patterns: [{ group: ['@/*', 'vuetify/*', '../*'], message: 'ds는 ds 밖을 import하지 않습니다.' }],
        }],
      },
    },
    {
      // ds/components, ds/__tests__ 에서 ../../ 는 ds 밖이다
      files: ['src/ds/components/**/*.{js,ts,vue}', 'src/ds/__tests__/**/*.{js,ts}'],
      rules: {
        'no-restricted-imports': ['error', {
          paths: ['vuetify', 'pinia', 'vue-router', 'axios'].map(name => ({ name, message: 'ds는 프로젝트·라이브러리에 의존하지 않습니다 (Vue만 허용).' })),
          patterns: [{ group: ['@/*', 'vuetify/*', '../../*'], message: 'ds는 ds 밖을 import하지 않습니다.' }],
        }],
      },
    },
  ],
};
