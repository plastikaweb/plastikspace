import { resolveReturnUrl } from './resolve-return-url';

describe('resolveReturnUrl', () => {
  const fallback = '/inici';

  it.each(['/despeses', '/despeses?mes=2026-12', '/despeses/abc123#import', '/', '/accedir-ajuda'])(
    'follows the in-app path %s',
    raw => {
      expect(resolveReturnUrl(raw, fallback)).toBe(raw);
    }
  );

  it.each([
    ['a missing value', null],
    ['an undefined value', undefined],
    ['an empty value', ''],
    ['an absolute address', 'https://evil.example/'],
    ['a protocol-relative address', '//evil.example'],
    ['a backslash after the slash', '/\\evil.example'],
    ['a backslash further in', '/despeses\\..\\x'],
    ['a lone backslash', '\\'],
    ['a relative path', 'despeses'],
    ['a script address', 'javascript:alert(1)'],
    ['a tab that a browser would strip', '/\t/evil.example'],
    ['a line break', '/despeses\nx'],
    ['a null character', '/despeses\u0000'],
    ['the sign-in screen', '/accedir'],
    ['the sign-in screen with a query', '/accedir?returnUrl=/accedir'],
    ['the sign-in screen with a fragment', '/accedir#x'],
    ['a child of the sign-in screen', '/accedir/x'],
    ['the sign-in screen with a matrix parameter', '/accedir;x=1'],
    ['a path the router cannot parse', '/despeses(aux:'],
  ])('falls back on %s', (_label, raw) => {
    expect(resolveReturnUrl(raw, fallback)).toBe(fallback);
  });

  it('takes the sign-in screen from the app that has another one', () => {
    expect(resolveReturnUrl('/entrar?x=1', fallback, '/entrar')).toBe(fallback);
    expect(resolveReturnUrl('/accedir', fallback, '/entrar')).toBe('/accedir');
  });
});
