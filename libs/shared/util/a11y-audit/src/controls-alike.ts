import { expect, type Page, type TestInfo } from '@playwright/test';
import axe from 'axe-core';
import type { KnownViolation } from './audit';

/**
 * Rule id of two or more buttons or links that share one accessible name, each in its own item of
 * a repeated set (a row, a list item, a card drawn by the same loop). axe has no rule for it
 * (META-66).
 */
export const REPEATED_NAME = 'repeated-name';

/** Rule id of a button that shows or hides a region but does not say whether it is open. */
export const TOGGLE_WITHOUT_STATE = 'toggle-without-state';

/** The rules of this check, kept apart from axe's when the known violations are matched. */
export const OWN_RULES = [REPEATED_NAME, TOGGLE_WITHOUT_STATE];

/** A button or link this check fails, as `findControlsAlike` returns it from the page. */
export interface ControlFinding {
  /** {@link REPEATED_NAME} or {@link TOGGLE_WITHOUT_STATE}. */
  rule: string;
  /** Tag, id and first classes of the control. */
  target: string;
  /** The control's opening tag. */
  html: string;
  /** What fails, for the report. */
  detail: string;
}

/**
 * Fails when sibling items repeat a control's name, or when a toggle hides its state.
 * Each known violation of these rules is annotated as found or not found, as axe's are.
 * @param { Page } page - The page, in the state the user sees it.
 * @param { TestInfo } testInfo - The running test, for the attachment and the annotations.
 * @param { KnownViolation[] } known - The violations that may stay for now; other rules are ignored.
 */
export async function expectControlsTellApart(
  page: Page,
  testInfo: TestInfo,
  known: KnownViolation[]
): Promise<void> {
  const own = known.filter(entry => OWN_RULES.includes(entry.rule));
  const findings = await controlsAlike(page);
  const unexpected: string[] = [];
  const matched = new Set<KnownViolation>();

  for (const finding of findings) {
    const allowed = own.find(
      entry => entry.rule === finding.rule && entry.target.test(`${finding.target} ${finding.html}`)
    );

    if (allowed) {
      matched.add(allowed);
    } else {
      unexpected.push(`${finding.rule}: ${finding.target}\n    ${finding.detail}`);
    }
  }

  for (const entry of own) {
    testInfo.annotations.push({
      type: matched.has(entry) ? 'known violation' : 'known violation not found',
      description: `${entry.rule} ${entry.target}: ${entry.reason}`,
    });
  }
  await testInfo.attach('controls-alike.json', {
    body: JSON.stringify(findings, null, 1),
    contentType: 'application/json',
  });

  expect(
    unexpected,
    `${unexpected.length} control(s) a screen reader user cannot tell apart:\n${unexpected.join('\n')}`
  ).toEqual([]);
}

/**
 * Runs {@link findControlsAlike} in the page, with axe loaded for the names and roles.
 * @param { Page } page - The page to read.
 * @returns { Promise<ControlFinding[]> } What fails, in document order.
 */
export async function controlsAlike(page: Page): Promise<ControlFinding[]> {
  const hasAxe = await page.evaluate(() => 'axe' in window);

  if (!hasAxe) await page.addScriptTag({ content: axe.source });

  return page.evaluate(findControlsAlike);
}

/** The part of axe's in-page API this check uses: its typings leave most of it out. */
interface AxeInPage {
  setup: (node: Document) => unknown;
  teardown: () => void;
  commons: {
    aria: { getRole: (node: Element) => string | null };
    dom: {
      isVisibleToScreenReaders: (node: Element) => boolean;
    };
    text: { accessibleText: (node: Element) => string };
  };
}

/**
 * Finds the buttons and links a screen reader user cannot tell apart; it runs in the page.
 *
 * Only controls a screen reader reads count, on screen or not.
 *
 * - **Repeated name**: two buttons, or two links to different places, with the same role and
 *   name, each inside its own item of a repeated set. Their items are the two children of their
 *   nearest common ancestor that hold them, and the set is repeated when those children share a
 *   tag name: rows of a table, items of a list, cards drawn by one `@for`. Two `div`s that are no
 *   set (a toolbar and a footer, each with its «Cancel») fail as well: list them as known.
 * - **Toggle without state**: a button with no `aria-expanded` that has `aria-controls`, or that
 *   draws a disclosure chevron (`expand_more`, `keyboard_arrow_down` and their pairs). Menu,
 *   listbox and dialog triggers (`aria-haspopup`), and buttons with `aria-pressed` or
 *   `aria-selected`, are left out.
 * @returns { ControlFinding[] } What fails, in document order.
 */
function findControlsAlike(): ControlFinding[] {
  const axeInPage = (window as unknown as { axe: AxeInPage }).axe;
  const DISCLOSURE_ICONS = new Set([
    'expand_more',
    'expand_less',
    'keyboard_arrow_down',
    'keyboard_arrow_up',
    'unfold_more',
    'unfold_less',
  ]);
  const selectorOf = (element: Element): string => {
    const id = element.id ? `#${element.id}` : '';
    const classes = Array.from(element.classList)
      .filter(name => !name.startsWith('mat-') && !name.startsWith('mdc-'))
      .slice(0, 2)
      .map(name => `.${name}`)
      .join('');

    return `${element.tagName.toLowerCase()}${id}${classes}`;
  };
  const openingTag = (element: Element): string =>
    element.outerHTML.slice(0, element.outerHTML.indexOf('>') + 1);
  // The child of `ancestor` that holds `element`.
  const branchOf = (ancestor: Element, element: Element): Element => {
    let branch = element;

    while (branch.parentElement && branch.parentElement !== ancestor) branch = branch.parentElement;

    return branch;
  };
  const commonAncestor = (first: Element, second: Element): Element | null => {
    let ancestor = first.parentElement;

    while (ancestor && !ancestor.contains(second)) ancestor = ancestor.parentElement;

    return ancestor;
  };
  // Whether two controls that do different things sit in sibling items, such as the rows of a list.
  const areInItemsOfOneSet = (first: Element, second: Element): boolean => {
    const isSameLink =
      first instanceof HTMLAnchorElement &&
      second instanceof HTMLAnchorElement &&
      first.href === second.href;

    // An element contains itself, so a control is never compared with itself.
    if (isSameLink || first.contains(second) || second.contains(first)) return false;

    const ancestor = commonAncestor(first, second);

    if (!ancestor) return false;
    const firstItem = branchOf(ancestor, first);
    const secondItem = branchOf(ancestor, second);

    // Two controls side by side are not in items of their own.
    return firstItem !== first && secondItem !== second && firstItem.tagName === secondItem.tagName;
  };

  // axe reads names and roles off the tree it builds; a run that ended has torn it down already.
  axeInPage.teardown();
  axeInPage.setup(document);

  try {
    const controls = Array.from(
      document.querySelectorAll('a[href], button, [role="button"], [role="link"]')
    )
      .map(element => ({ element, role: axeInPage.commons.aria.getRole(element) ?? '' }))
      .filter(
        ({ element, role }) =>
          // Not `isVisibleOnScreen`: a card below the fold, still faded out by its entrance
          // animation, is read all the same.
          (role === 'button' || role === 'link') &&
          axeInPage.commons.dom.isVisibleToScreenReaders(element)
      )
      .map(control => ({
        ...control,
        name: axeInPage.commons.text.accessibleText(control.element).replace(/\s+/g, ' ').trim(),
      }));
    const findings: ControlFinding[] = [];
    const repeated = new Set<Element>();
    const byName = new Map<string, typeof controls>();

    for (const control of controls) {
      if (!control.name) continue;
      const key = `${control.role}|${control.name.toLowerCase()}`;

      byName.set(key, [...(byName.get(key) ?? []), control]);
    }

    for (const group of byName.values()) {
      for (const { element } of group) {
        if (group.some(other => areInItemsOfOneSet(element, other.element))) repeated.add(element);
      }
    }

    for (const { element, role, name } of controls) {
      if (repeated.has(element)) {
        // Only the ones in the set: a «Tanca» in the header is not one of its rows.
        const count =
          byName.get(`${role}|${name.toLowerCase()}`)?.filter(other => repeated.has(other.element))
            .length ?? 0;

        findings.push({
          rule: 'repeated-name',
          target: selectorOf(element),
          html: openingTag(element),
          detail: `${count} ${role}s named «${name}» in items of one set`,
        });
      }

      const popup = element.getAttribute('aria-haspopup');

      if (
        role !== 'button' ||
        element.hasAttribute('aria-expanded') ||
        // A pressed or selected button already says its state.
        element.hasAttribute('aria-pressed') ||
        element.hasAttribute('aria-selected') ||
        (popup !== null && popup !== 'false')
      ) {
        continue;
      }

      const hasChevron = Array.from(element.querySelectorAll('mat-icon')).some(icon =>
        DISCLOSURE_ICONS.has((icon.getAttribute('fonticon') ?? icon.textContent ?? '').trim())
      );

      if (element.hasAttribute('aria-controls') || hasChevron) {
        findings.push({
          rule: 'toggle-without-state',
          target: selectorOf(element),
          html: openingTag(element),
          detail: `«${name}» shows or hides a region and has no aria-expanded`,
        });
      }
    }

    return findings;
  } finally {
    axeInPage.teardown();
  }
}
