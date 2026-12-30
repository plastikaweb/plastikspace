# @plastik/tracker/auth/data-access

The session of the tracker: who is signed in, how a sign-in or a password reset ended, and the guards that keep the app for its user and the sign-in screens for visitors.

- The session closes when its token expires, with no request or navigation to notice it, and nothing of it stays in the browser.
- The component that frames the signed-in screens calls `leaveWhenSignedOut()`, so that a session that ends with no navigation leaves them too.
- `trackerSessionGuard` goes in `canActivate` and in `canActivateChild`: with only the first, moving between child routes asks nothing.

Project `tracker-auth-data-access`, tags `scope:tracker` + `type:data-access`.

## Running unit tests

Run `yarn nx test tracker-auth-data-access` to execute the unit tests.
