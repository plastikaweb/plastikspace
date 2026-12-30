import { TagOption, tagOptions, TagOptionSource } from './tag-options';

const tag = (name: string, archived = false): TagOptionSource => ({ name, archived });

/** With the most used first, as the store gives them. */
const TAGS = [
  'supermercat',
  'menjar',
  'transport',
  'roba',
  'llum',
  'viatges',
  'restaurants',
  'òptica',
  'menjar fora',
].map(name => tag(name));

/**
 * Writes the options in one line each, to compare them at a glance.
 * @param {TagOption<TagOptionSource>[]} options The options.
 * @returns {string[]} `=` for a tag, `~` for a similar one, `^` for an archived one and `+` for a new one.
 */
function summarize(options: TagOption<TagOptionSource>[]): string[] {
  return options.map(option => {
    switch (option.kind) {
      case 'existing':
        return `${option.isSimilar ? '~' : '='}${option.tag.name}`;
      case 'restore':
        return `^${option.tag.name}`;
      case 'create':
        return `+${option.name}`;
    }
  });
}

describe('tagOptions', () => {
  it.each<[string, string, string[]]>([
    ['the same name', 'llum', ['=llum']],
    ['the same name in capitals', 'LLUM', ['=llum']],
    ['the same name with no accent', 'Optica', ['=òptica']],
    ['the singular of a tag', 'viatge', ['~viatges', '+viatge']],
    ['the plural of a tag', 'transports', ['~transport', '+transports']],
    ['a tag half typed', 'menj', ['=menjar', '=menjar fora', '+menj']],
    ['all of a tag but its last letter', 'menja', ['=menjar', '=menjar fora', '+menja']],
    ['the start of its second word', 'fora', ['=menjar fora', '+fora']],
    ['one letter away, in a word of four', 'rosa', ['+rosa', '~roba']],
    ['two letters away, in a word of four', 'lona', ['+lona']],
    ['two letters away, in a long word', 'trasnport', ['+trasnport', '~transport']],
    ['three letters away, in a long word', 'trasnpor', ['+trasnpor']],
    ['a name that a tag contains', 'mercat', ['+mercat', '=supermercat']],
    ['a word of three letters', 'rob', ['=roba', '+rob']],
    ['nothing like a tag', 'fira', ['+fira']],
    ['nothing', '  ', []],
  ])('%s: «%s»', (_case, typed, options) => {
    expect(summarize(tagOptions(typed, TAGS))).toEqual(options);
  });

  it.each([
    ['restaurant', 'restaurants'],
    ['compra', 'compres'],
    ['compres', 'compra'],
    ['gasos', 'gas'],
    ['cançó', 'cançons'],
    ['permisos', 'permís'],
    ['botigues', 'botiga'],
    ['botiga', 'botigues'],
    ['beques', 'beca'],
    ['platges', 'platja'],
    ['places', 'plaça'],
    ['llengües', 'llengua'],
  ])('asks whether «%s» is «%s», its singular or its plural', (typed, name) => {
    expect(summarize(tagOptions(typed, [tag(name)]))).toEqual([`~${name}`, `+${typed}`]);
  });

  it('takes no word of three letters for a similar one', () => {
    expect(summarize(tagOptions('gat', [tag('gas')]))).toEqual(['+gat']);
  });

  it('gives at most five tags, with the most used first among those that match equally', () => {
    const tags = ['casa 6', 'casa 2', 'casa 5', 'casa 1', 'casa 4', 'casa 3'].map(name =>
      tag(name)
    );

    expect(summarize(tagOptions('cas', tags))).toEqual([
      '=casa 6',
      '=casa 2',
      '=casa 5',
      '=casa 1',
      '=casa 4',
      '+cas',
    ]);
  });

  describe('with chosen tags', () => {
    it('does not offer them', () => {
      expect(summarize(tagOptions('menjar', TAGS, ['menjar']))).toEqual(['=menjar fora']);
    });

    it('does not create twice one that is not saved yet', () => {
      expect(tagOptions('Fira', TAGS, ['fira'])).toEqual([]);
    });
  });

  describe('with an archived tag', () => {
    const tags = [...TAGS, tag('gimnàs', true)];

    it('brings it back when its name is typed, and creates no other', () => {
      expect(summarize(tagOptions('gimnas', tags))).toEqual(['^gimnàs']);
    });

    it.each(['gimn', 'gimnasos', 'gimnos'])('does not offer it for «%s»', typed => {
      expect(summarize(tagOptions(typed, tags))).toEqual([`+${typed}`]);
    });
  });
});
