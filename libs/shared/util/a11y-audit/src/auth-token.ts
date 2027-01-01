/** Who a session is for, as far as its token says. */
interface SessionUser {
  id: string;
  collectionId?: unknown;
}

/**
 * An unsigned JWT for `user`, as PocketBase would give it.
 * The PocketBase SDK only reads `exp` from it and never checks the signature, so the apps take it
 * as a session that lasts until 2099.
 * @param { SessionUser } user - Who the session is for.
 * @returns { string } The token.
 */
export function authToken(user: SessionUser): string {
  const encode = (part: object) => Buffer.from(JSON.stringify(part)).toString('base64url');
  const header = encode({ alg: 'HS256', typ: 'JWT' });
  const payload = encode({
    id: user.id,
    type: 'auth',
    collectionId: user.collectionId,
    refreshable: true,
    exp: Math.floor(Date.UTC(2099, 0, 1) / 1000),
  });

  return `${header}.${payload}.fixture`;
}
