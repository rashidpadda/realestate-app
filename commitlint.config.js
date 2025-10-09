module.exports = {
  extends: ['@commitlint/config-conventional'],
  rules: {
    'type-enum': [
      2,
      'always',
        [
            'feat', // new feature
            'fix', // bug fix
            'docs', // documentation change
            'style', // code style changes (formatting)
            'refactor', // code restructuring
            'perf', // performance improvement
            'test', // adding or fixing tests
            'build', // build system change
            'ci', // CI/CD configuration
            'chore', // general maintenance
            'revert' // revert a previous commit
        ],
    ],
    'subject-case': [2, 'always', 'sentence-case'],
    //   'subject-case': [2, 'never', ['sentence-case', 'start-case', 'pascal-case', 'upper-case']],
  }
};
  