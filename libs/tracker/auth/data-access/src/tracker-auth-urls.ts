/**
 * The screens a visitor without a session can open. The shared messages of the reset flow link to the
 * first two, and the email PocketBase sends links to the last one: a change here needs a change there.
 */
export const TRACKER_LOGIN_URL = '/accedir';
export const TRACKER_FORGOT_PASSWORD_URL = '/recuperar-contrasenya';
export const TRACKER_FORGOT_PASSWORD_SENT_URL = '/recuperar-contrasenya-enviada';
export const TRACKER_RESET_PASSWORD_URL = '/restablir-contrasenya';
