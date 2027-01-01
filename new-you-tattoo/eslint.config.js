const expo = require('eslint-config-expo/flat');

module.exports = [
  ...expo,
  { ignores: ['dist*/*', '.expo/*'] },
  { files: ['tests/*.cjs'], languageOptions: { globals: { __dirname: 'readonly', Buffer: 'readonly' } } },
];
