// Temporary (META-83): fails only in CI, to see the annotation in the pull request. Reverted before the merge.
describe('temporary CI annotation', () => {
  it('is broken on purpose in CI', () => {
    expect(process.env['GITHUB_ACTIONS'] ?? 'local').toBe('local');
  });
});
