import { existsSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';

import { ecoMemberAllowlistStatus, type EcoMemberAllowlistEntry } from './member-allowlist';

const SCHEMA = 'apps/eco-pocketbase/pocketbase/pb_schema.json';

/**
 * Walks up from the test's working directory to the checkout that holds the schema.
 * @returns {string} The schema's absolute path.
 */
function schemaPath(): string {
  let dir = process.cwd();

  while (!existsSync(join(dir, SCHEMA)) && dirname(dir) !== dir) dir = dirname(dir);

  return join(dir, SCHEMA);
}

const ENTRY: EcoMemberAllowlistEntry = {
  id: 'a1',
  tenant: 't1',
  email: 'anna@example.test',
  name: '',
  notes: '',
  usedAt: '',
  user: '',
  revoked: false,
  revokedAt: '',
  created: '2026-12-05 09:30:00.000Z',
  updated: '2026-12-05 09:30:00.000Z',
};

describe('member allowlist', () => {
  it('reads the state of an invitation, a used one first', () => {
    const usedAt = '2026-12-06 10:00:00.000Z';

    expect(ecoMemberAllowlistStatus({ usedAt: '', revoked: false })).toBe('PENDING');
    expect(ecoMemberAllowlistStatus({ usedAt: '', revoked: true })).toBe('REVOKED');
    expect(ecoMemberAllowlistStatus({ usedAt, revoked: false })).toBe('CONSUMED');
    // Used and revoked: the account exists, so the invitation counts as used.
    expect(ecoMemberAllowlistStatus({ usedAt, revoked: true })).toBe('CONSUMED');
    expect(ecoMemberAllowlistStatus(ENTRY)).toBe('PENDING');
  });

  it('has the fields of the collection', () => {
    const schema = JSON.parse(readFileSync(schemaPath(), 'utf8')) as {
      name: string;
      fields: { name: string }[];
    }[];
    const fields = schema
      .find(collection => collection.name === 'member_allowlist')
      ?.fields.map(field => field.name);

    expect(Object.keys(ENTRY).sort()).toEqual([...(fields ?? [])].sort());
  });
});
