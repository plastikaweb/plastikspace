import { tagColor, tagIcon, tagInitial } from './tag-look';

describe('the look of a tag', () => {
  it('keeps a color and an icon that the application knows', () => {
    expect(tagColor('blau')).toBe('blau');
    expect(tagIcon('shopping_cart')).toBe('shopping_cart');
  });

  it.each(['', 'fúcsia', 'BLAU', '#ff0000'])('has no color for «%s»', color => {
    expect(tagColor(color)).toBe('');
  });

  it.each(['', 'rocket_launch', 'Home'])('has no icon for «%s»', icon => {
    expect(tagIcon(icon)).toBe('');
  });

  it.each([
    ['menjar', 'M'],
    ['òptica', 'Ò'],
    ['o\u0300ptica', 'Ò'],
    ['🍞 pa', '🍞'],
    ['  ', ''],
  ])('shows «%s» as «%s» with no icon', (name, initial) => {
    expect(tagInitial(name)).toBe(initial);
  });
});
