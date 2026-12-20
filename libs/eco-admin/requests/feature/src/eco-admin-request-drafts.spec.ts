import { EcoAdminRequestDrafts } from './eco-admin-request-drafts';

describe('EcoAdminRequestDrafts', () => {
  let user: string;
  let drafts: EcoAdminRequestDrafts<string>;

  beforeEach(() => {
    user = 'admin-1';
    drafts = new EcoAdminRequestDrafts<string>(() => user);
  });

  it('gives back what the signed-in administrator wrote for a request', () => {
    drafts.keep('r1', 'Rebuda.');

    expect(drafts.get('r1')).toBe('Rebuda.');
    expect(drafts.get('r2')).toBeNull();
  });

  it('never offers a draft to another administrator, and keeps it for its owner', () => {
    drafts.keep('r1', 'Rebuda.');
    user = 'admin-2';

    expect(drafts.get('r1')).toBeNull();

    user = 'admin-1';

    expect(drafts.get('r1')).toBe('Rebuda.');
  });

  it('offers nothing without a session', () => {
    drafts.keep('r1', 'Rebuda.');
    user = '';

    expect(drafts.get('r1')).toBeNull();

    drafts.keep('r2', 'Sense sessió.');

    expect(drafts.get('r2')).toBeNull();
  });

  it('forgets a draft once it is dropped', () => {
    drafts.keep('r1', 'Rebuda.');
    drafts.drop('r1');

    expect(drafts.get('r1')).toBeNull();
  });
});
