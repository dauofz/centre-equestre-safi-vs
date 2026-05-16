import firebaseRulesPlugin from '@firebase/eslint-plugin-security-rules';

export default [
  {
    ignores: ['dist/**/*', 'src/**/*', '*.tsx', '*.ts']
  },
  firebaseRulesPlugin.configs['flat/recommended']
];
