import { DefaultUrlSerializer } from '@angular/router';

// Any ASCII control character, DEL included. A browser strips tab and line breaks from a URL
// before it resolves it, so `/\t/evil.example` would otherwise turn into `//evil.example`.
// eslint-disable-next-line no-control-regex
const CONTROL_CHARACTERS = /[\u0000-\u001f\u007f]/;

/**
 * Tells whether a path is the sign-in screen itself, with or without a query, a fragment or a child path.
 * @param {string} path The candidate path.
 * @param {string} loginUrl The path of the sign-in screen.
 * @returns {boolean} True when following it would land on the sign-in screen again.
 */
function isLoginUrl(path: string, loginUrl: string): boolean {
  if (!path.startsWith(loginUrl)) {
    return false;
  }

  return ['', '/', '?', '#', ';'].includes(path.charAt(loginUrl.length));
}

/**
 * Validates the `returnUrl` a visitor arrives at the sign-in screen with.
 *
 * The value comes from the address bar, so anyone can write it. It is followed only when it is a path
 * inside the application: a single leading slash, no backslash, no control character, and not the
 * sign-in screen itself. Anything else falls back, which closes the open redirect (`//evil.example`,
 * `/\evil.example`) and the loop from the sign-in screen to itself.
 * @param {string | null | undefined} raw The value of the `returnUrl` query parameter.
 * @param {string} fallback Where to go when the value is missing or not acceptable.
 * @param {string} [loginUrl] The path of the sign-in screen. Defaults to `/accedir`.
 * @returns {string} A path that is safe to hand to the router.
 */
export function resolveReturnUrl(
  raw: string | null | undefined,
  fallback: string,
  loginUrl = '/accedir'
): string {
  if (!raw || raw.charAt(0) !== '/' || raw.charAt(1) === '/') {
    return fallback;
  }

  if (raw.includes('\\') || CONTROL_CHARACTERS.test(raw) || isLoginUrl(raw, loginUrl)) {
    return fallback;
  }

  try {
    new DefaultUrlSerializer().parse(raw);
  } catch {
    return fallback;
  }

  return raw;
}
