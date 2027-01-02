/** What a filter can ask of a record. */
export interface FilteredRecord {
  date?: string;
  amountCents?: number;
  tags?: string[];
}

/**
 * Does the part of a PocketBase filter that the tracker writes for its expenses: dates, amounts and tags.
 * The rest of it lets every record pass.
 * @param { string } filter - The filter, as the request sends it.
 * @returns { (record: FilteredRecord) => boolean } Whether a record passes it.
 */
export function readFilter(filter: string): (record: FilteredRecord) => boolean {
  const from = /date >= "([\d-]+)"/.exec(filter)?.[1] ?? '';
  const to = /date <= "([\d-]+)"/.exec(filter)?.[1] ?? '9999';
  const min = Number(/amountCents >= (\d+) \|\|/.exec(filter)?.[1] ?? 0);
  const max = Number(/amountCents <= (\d+) &&/.exec(filter)?.[1] ?? Infinity);
  const idsAfter = (operator: string): string[] =>
    [...filter.matchAll(new RegExp(`tags ${operator} "(\\w+)"`, 'g'))].map(([, id]) => id);
  const wanted = idsAfter('~');
  const unwanted = idsAfter('!~');
  const isAny = filter.includes('|| tags ~');

  return ({ date, amountCents, tags = [] }) => {
    const has = (id: string): boolean => tags.includes(id);
    const amount = Math.abs(amountCents ?? 0);

    return (
      (!date || (date >= from && date <= to)) &&
      amount >= min &&
      amount <= max &&
      (wanted.length === 0 || (isAny ? wanted.some(has) : wanted.every(has))) &&
      !unwanted.some(has)
    );
  };
}
