/**
 * The text of an element without the names of its icons. Elements side by side are a space apart, as a
 * screen reader says them: here they are all cells, or items of a flex or a grid.
 * @param {Element} element The element.
 * @returns {string} The text, in one line.
 */
export function textOf(element: Element): string {
  const copy = element.cloneNode(true) as Element;

  copy.querySelectorAll('mat-icon').forEach(icon => icon.remove());
  copy.querySelectorAll('* + *').forEach(sibling => {
    const previous = sibling.previousElementSibling as Element;
    let between = previous.nextSibling;

    while (between?.nodeType === Node.COMMENT_NODE) {
      between = between.nextSibling;
    }

    if (between === sibling) {
      sibling.before(' ');
    }
  });

  return copy.textContent?.replace(/\s+/g, ' ').trim() ?? '';
}
