# a11y-audit

`@plastik/shared/util/a11y-audit` (`scope:shared`, `type:util`): the accessibility audit that the Playwright suites of the apps run on each screen. It is test code: no app imports it.

```typescript
import { audit } from '@plastik/shared/util/a11y-audit';

test('the sign-in screen', async ({ page }, testInfo) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  await audit(page, testInfo);
});
```

| Export                                                  | Does                                                                                                     |
| ------------------------------------------------------- | -------------------------------------------------------------------------------------------------------- |
| `audit(page, testInfo, known?)`                         | axe with WCAG 2.2 AA, the controls told apart, the icons drawn whole and, in light, the walk with Tab    |
| `auditInPlace(page, testInfo, known?)`                  | The same without the walk with Tab, for a state that a key press would end, such as an open menu         |
| `animationsDone(page)`                                  | Waits for the running animations to end                                                                  |
| `expectCredentialsCanBeFilled`, `expectCodeCanBeFilled` | 3.3.8 on a sign-in form and on the field of an emailed code                                              |
| `expectNothingOffTheSides(page)`                        | 1.4.10: nothing visible goes past the sides of the window                                                |
| `controlsAlike(page)`                                   | The buttons and links that a screen reader user cannot tell apart                                        |
| `gapToRing(control)`                                    | How far the focus ring is from the control that has the focus, in the page or in a popover               |
| `authToken(user)`                                       | The token of a PocketBase session, for a test that starts signed in                                      |
| `KnownViolation`                                        | A failure that a suite lets pass until its task fixes it. Each suite keeps its own list, never in a spec |

What each check looks for: `documentation/accessibility.md`, "Playwright and axe".

It judges the work, so a change in `src/` is in lane 3 of `tools/risk-lanes.json`. It has no unit tests: `controls-alike.spec.ts` of `apps/eco-a11y-e2e` proves the check of the controls in a browser.
