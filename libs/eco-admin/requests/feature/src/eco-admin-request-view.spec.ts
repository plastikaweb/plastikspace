import { ecoAdminRequestExcerpt, ecoAdminRequestMatches } from './eco-admin-request-view';

describe('ecoAdminRequestExcerpt', () => {
  it('keeps a short message on one line', () => {
    expect(ecoAdminRequestExcerpt('Hola,\n\n  voldria   saber…')).toBe('Hola, voldria saber…');
  });

  it('cuts a long one with an ellipsis', () => {
    const excerpt = ecoAdminRequestExcerpt('x'.repeat(200), 20);

    expect(excerpt).toHaveLength(20);
    expect(excerpt.endsWith('…')).toBe(true);
  });
});

describe('ecoAdminRequestMatches', () => {
  const request = { name: 'Núria Pallarès', email: 'nuria@example.cat' };

  it('matches every request on an empty search', () => {
    expect(ecoAdminRequestMatches(request, '   ')).toBe(true);
  });

  it('ignores case and accents, and needs every word', () => {
    expect(ecoAdminRequestMatches(request, 'NURIA pallares')).toBe(true);
    expect(ecoAdminRequestMatches(request, 'example.cat')).toBe(true);
    expect(ecoAdminRequestMatches(request, 'nuria garcia')).toBe(false);
  });
});
