import {
  ecoAdminAllowlistAddressesOf,
  ecoAdminAllowlistLookupChunks,
} from './eco-admin-allowlist-addresses';

describe('ecoAdminAllowlistAddressesOf', () => {
  it('reads addresses separated by lines, spaces, commas and semicolons', () => {
    expect(
      ecoAdminAllowlistAddressesOf('anna@example.cat\nbernat@example.cat, carla@example.cat;d@e.fr')
    ).toEqual(['anna@example.cat', 'bernat@example.cat', 'carla@example.cat', 'd@e.fr']);
  });

  it('stores them as the server does, and each one once, in typing order', () => {
    expect(
      ecoAdminAllowlistAddressesOf(' Anna@Example.CAT \n bernat@example.cat\nANNA@example.cat')
    ).toEqual(['anna@example.cat', 'bernat@example.cat']);
  });

  it('takes the address out of what a mail program pastes around it', () => {
    expect(
      ecoAdminAllowlistAddressesOf('Anna Puig <anna@example.cat>, "bernat@example.cat".')
    ).toEqual(['anna@example.cat', 'bernat@example.cat']);
    expect(ecoAdminAllowlistAddressesOf('(carla@example.cat)')).toEqual(['carla@example.cat']);
  });

  it('ignores what is not an address', () => {
    expect(ecoAdminAllowlistAddressesOf('anna, example.cat, @, anna@example')).toEqual([]);
    expect(ecoAdminAllowlistAddressesOf('')).toEqual([]);
  });

  it('reads the same text the same way twice', () => {
    const text = 'anna@example.cat bernat@example.cat';

    expect(ecoAdminAllowlistAddressesOf(text)).toEqual(ecoAdminAllowlistAddressesOf(text));
  });
});

describe('ecoAdminAllowlistLookupChunks', () => {
  const addresses = (count: number, local = 'a') =>
    Array.from({ length: count }, (_, index) => `${local}${index}@example.cat`);

  it('asks about at most twenty addresses at once', () => {
    const chunks = ecoAdminAllowlistLookupChunks(addresses(45));

    expect(chunks.map(chunk => chunk.length)).toEqual([20, 20, 5]);
    expect(chunks.flat()).toEqual(addresses(45));
  });

  it('closes a group before its addresses pass two thousand characters', () => {
    const chunks = ecoAdminAllowlistLookupChunks(addresses(20, 'x'.repeat(190)));

    expect(chunks.length).toBeGreaterThan(1);
    chunks.forEach(chunk => expect(chunk.join('').length).toBeLessThanOrEqual(2000));
    expect(chunks.flat()).toHaveLength(20);
  });

  it('has no group for no addresses', () => {
    expect(ecoAdminAllowlistLookupChunks([])).toEqual([]);
  });
});
