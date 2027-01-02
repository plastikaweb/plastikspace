/** What the fields say in the specs, short and different from each other. */
export const FORM_TEXTS = {
  fields: {
    amount: { error: 'write an amount' },
    tags: {
      similar: 'have {{name}}',
      create: 'create {{name}}',
      restore: 'restore {{name}}',
      remove: 'remove {{name}}',
      added: 'added {{name}}',
      removed: 'removed {{name}}',
      error: { none: 'no tags', halfTyped: 'half {{text}}' },
    },
    filterAmount: { tooLarge: 'too large' },
    filterTags: { none: 'no tags left', notFound: 'not found', full: 'full', unread: 'reading' },
    vat: { base: 'base {{rate}}', excess: 'over by {{amount}}', remaining: 'left {{amount}}' },
  },
  tags: { uses: '{{count}} uses', deleted: 'deleted tag', unread: 'tag' },
};
