/// <reference path="../pb_data/types.d.ts" />

/**
 * Normalizes and validates the nif field on incoming writes.
 *
 * NOTE: isValidNif is intentionally nested inside this handler rather than
 * declared at module top-level. PocketBase's own engine runs each handler in
 * a context where the file's top-level functions do not exist: on PocketBase
 * 0.36.7 a top-level `isValidNif` was a `ReferenceError` on every create and
 * update, which rejected even checksum-valid NIFs (PRV-04d). PocketOne does
 * resolve them (checked on 0.0.1-alpha.17), but `yarn pb-hooks:check` keeps
 * the rule, so that the hooks work on both.
 *
 * NOTE: uses `e.requestEvent.request` to read the bypass header. PocketBase
 * 0.36.7 has no `e.httpContext` and no top-level `e.request` on a
 * `RecordRequestEvent`; PocketOne 0.0.1-alpha.17 has `e.request` and still no
 * `e.httpContext`. `e.requestEvent.request` is on both. The `e.httpContext...`
 * pattern used by sibling hooks in this directory always evaluates falsy, so
 * `x-bypass-hooks` is silently a no-op for them — fixed here; sibling hooks
 * left untouched as out of scope for this task.
 *
 * NOTE: the `x-bypass-hooks` escape hatch is gated on
 * `e.requestEvent.hasSuperuserAuth()`, not on the header alone. A header-only
 * check would let any authenticated member skip the checksum and store an
 * invalid NIF/NIE/CIF, since the schema pattern only checks shape, not the
 * checksum digit/letter. Confirmed empirically on this PocketBase build:
 * `e.requestEvent.hasSuperuserAuth()` (equivalently
 * `e.requestEvent.auth.isSuperuser()`) returns `false` for a member token and
 * `true` for a superuser token. The seed/staging scripts that send the header
 * (`seed-local.js`, `seed.ts`, `push-to-staging.ts`) already authenticate as
 * superuser first, so this gate does not break them.
 *
 * @param {core.RecordRequestEvent} e
 */
function validateFiscalProfile(e) {
  if (
    e.requestEvent &&
    e.requestEvent.request &&
    e.requestEvent.request.header.get('x-bypass-hooks') === 'true' &&
    e.requestEvent.hasSuperuserAuth()
  ) {
    return e.next();
  }

  /**
   * Validates the NIF/NIE/CIF checksum. Port of the frontend nifValidator
   * (libs/shared/form/util) — keep both in sync, with one intentional
   * divergence: an empty value is INVALID here (`if (!raw) return false`)
   * but VALID client-side (`nifValidator` returns `null` for an empty
   * control), because the client pairs `nifValidator` with a separate
   * `required` validator — the server has no such pairing, so it must
   * reject emptiness itself rather than rely on a second control.
   * @param {string} raw
   * @returns {boolean}
   */
  function isValidNif(raw) {
    if (!raw) return false;
    const value = String(raw).trim().toUpperCase();
    const controlLetters = 'TRWAGMYFPDXBNJZSQVHLCKE';
    const cifControlLetters = 'JABCDEFGHI';
    const cifLetterOnlyOrgs = 'NPQRSW';
    const cifNumberOnlyOrgs = 'ABEH';

    const dniMatch = /^(\d{8})([A-Z])$/.exec(value);
    if (dniMatch) {
      return controlLetters[Number(dniMatch[1]) % 23] === dniMatch[2];
    }

    const nieMatch = /^([KLMXYZ])(\d{7})([A-Z])$/.exec(value);
    if (nieMatch) {
      const niePrefix = { K: '0', L: '0', M: '0', X: '0', Y: '1', Z: '2' }[nieMatch[1]];
      return controlLetters[Number(niePrefix + nieMatch[2]) % 23] === nieMatch[3];
    }

    const cifMatch = /^([ABCDEFGHJNPQRSUVW])(\d{7})([0-9A-J])$/.exec(value);
    if (cifMatch) {
      const orgLetter = cifMatch[1];
      const digits = cifMatch[2];
      const controlChar = cifMatch[3];
      let sum = 0;
      for (let i = 0; i < digits.length; i++) {
        const digit = Number(digits[i]);
        if (i % 2 === 0) {
          const doubled = digit * 2;
          sum += doubled > 9 ? Math.floor(doubled / 10) + (doubled % 10) : doubled;
        } else {
          sum += digit;
        }
      }
      const controlDigit = (10 - (sum % 10)) % 10;
      const expectedLetter = cifControlLetters[controlDigit];
      const expectedNumber = String(controlDigit);
      if (cifLetterOnlyOrgs.includes(orgLetter)) return controlChar === expectedLetter;
      if (cifNumberOnlyOrgs.includes(orgLetter)) return controlChar === expectedNumber;
      return controlChar === expectedLetter || controlChar === expectedNumber;
    }

    return false;
  }

  const nif = String(e.record.getString('nif')).trim().toUpperCase();
  if (!isValidNif(nif)) {
    throw new BadRequestError('Invalid NIF/NIE/CIF: checksum failed.');
  }
  e.record.set('nif', nif);
  e.next();
}

onRecordCreateRequest(validateFiscalProfile, 'user_fiscal_profiles');
onRecordUpdateRequest(validateFiscalProfile, 'user_fiscal_profiles');
