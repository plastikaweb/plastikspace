import { Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { provideTranslateService } from '@ngx-translate/core';
import { ECO_ADMIN_PLATFORM_NAV, ECO_ADMIN_TENANT_NAV } from '@plastik/eco-admin/layout-config';
import { axe } from 'vitest-axe';

import { EcoAdminNavPanelComponent, EcoAdminNavLayer } from './eco-admin-nav-panel.component';

@Component({ template: '' })
class BlankComponent {}

describe('EcoAdminNavPanelComponent', () => {
  let fixture: ComponentFixture<EcoAdminNavPanelComponent>;
  let host: HTMLElement;

  const links = (): HTMLAnchorElement[] =>
    Array.from(host.querySelectorAll<HTMLAnchorElement>('a'));

  const render = async (
    layer: EcoAdminNavLayer = 'full',
    variant: 'tenant' | 'platform' = 'tenant'
  ): Promise<void> => {
    fixture.componentRef.setInput('layer', layer);
    fixture.componentRef.setInput('variant', variant);
    fixture.componentRef.setInput(
      'items',
      variant === 'platform' ? ECO_ADMIN_PLATFORM_NAV : ECO_ADMIN_TENANT_NAV
    );
    fixture.detectChanges();
    await fixture.whenStable();
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [EcoAdminNavPanelComponent],
      providers: [
        provideRouter([{ path: '**', component: BlankComponent }]),
        provideTranslateService(),
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(EcoAdminNavPanelComponent);
    host = fixture.nativeElement;
    fixture.componentRef.setInput('heading', 'El Llevat');
    fixture.componentRef.setInput('subheading', 'Eco Admin');
  });

  it('links every entry to its route, inside a labelled navigation landmark', async () => {
    await render();

    expect(host.querySelector('nav')?.getAttribute('aria-label')).toBe('shell.nav.label');
    expect(links().map(link => link.getAttribute('href'))).toEqual(
      ECO_ADMIN_TENANT_NAV.map(entry => `/${entry.path}`)
    );
  });

  it('marks the entry of the current route as the current page', async () => {
    await TestBed.inject(Router).navigateByUrl('/socis');
    await render();

    const current = links().filter(link => link.getAttribute('aria-current') === 'page');

    expect(current).toHaveLength(1);
    expect(current[0].getAttribute('href')).toBe('/socis');
    expect(current[0].classList).toContain('is-active');
  });

  it('makes its header the «menu» button, named by what it shows and then by what it does', async () => {
    const toggled = vi.fn();

    fixture.componentInstance.menuToggled.subscribe(toggled);
    fixture.componentRef.setInput('menuControls', 'eco-admin-nav');
    await render('full');

    const head = host.querySelector<HTMLButtonElement>('button.nav-head');

    expect(head?.getAttribute('aria-label')).toBe('El Llevat, Eco Admin, shell.nav.foldMenu');
    expect(head?.getAttribute('aria-expanded')).toBe('true');
    expect(head?.getAttribute('aria-controls')).toBe('eco-admin-nav');

    head?.click();
    expect(toggled).toHaveBeenCalledTimes(1);
  });

  it('folded, keeps every label for assistive technology but not on screen', async () => {
    fixture.componentRef.setInput('menuExpanded', false);
    await render('rail');

    expect(host.classList).toContain('is-rail');
    expect(host.textContent).not.toContain('El Llevat');
    expect(host.querySelector('button.nav-head')?.getAttribute('aria-label')).toBe(
      'shell.nav.unfoldMenu'
    );
    for (const label of Array.from(host.querySelectorAll('.nav-label'))) {
      expect(label.classList).toContain('sr-only');
    }
  });

  it('as a drawer, offers a close button that asks to close', async () => {
    const closeRequested = vi.fn();

    fixture.componentInstance.closeRequested.subscribe(closeRequested);
    await render('drawer');

    const close = host.querySelector<HTMLButtonElement>('.nav-close');

    expect(host.querySelector('button.nav-head')).toBeNull();
    expect(host.querySelector('nav')?.getAttribute('aria-label')).toBe('shell.nav.drawerLabel');
    expect(close?.getAttribute('aria-label')).toBe('shell.nav.close');
    close?.click();
    expect(closeRequested).toHaveBeenCalledTimes(1);
  });

  it("draws the platform's rail with its mark and no scope note", async () => {
    await render('full', 'platform');

    expect(host.classList).toContain('is-platform');
    expect(host.querySelector('.nav-mark-icon')?.textContent).toBe('admin_panel_settings');
    expect(host.querySelector('.nav-scope')).toBeNull();
    expect(links()).toHaveLength(ECO_ADMIN_PLATFORM_NAV.length);
  });

  describe('badges', () => {
    const badge = (count: number, hasDot: boolean) => ({
      'sol-licituds': {
        count,
        countKey: 'shell.nav.awaitingReply',
        hasDot,
        dotKey: 'shell.nav.pendingMessages',
      },
    });
    const requestsLink = () => links().find(link => link.getAttribute('href') === '/sol-licituds');

    it('draws the count in a pill and the quiet dot, and says both after the label', async () => {
      fixture.componentRef.setInput('badges', badge(5, true));
      await render();

      const link = requestsLink();

      expect(link?.querySelector('.nav-badge')?.textContent?.trim()).toBe('5');
      expect(link?.querySelector('.nav-dot')).not.toBeNull();
      expect(link?.querySelector('.nav-marks')?.getAttribute('aria-hidden')).toBe('true');
      // The words after the label, spoken: the marks themselves are hidden.
      expect(
        Array.from(link?.querySelectorAll('.sr-only') ?? []).map(span => span.textContent)
      ).toEqual([' · shell.nav.awaitingReply', ' · shell.nav.pendingMessages']);
    });

    it('draws nothing for a count of zero and no dot', async () => {
      fixture.componentRef.setInput('badges', badge(0, false));
      await render();

      expect(requestsLink()?.querySelector('.nav-marks, .nav-badge-dot')).toBeNull();
      expect(requestsLink()?.querySelectorAll('.sr-only')).toHaveLength(0);
    });

    it('folded, turns the count into a dot on the icon', async () => {
      fixture.componentRef.setInput('badges', badge(3, true));
      await render('rail');

      expect(requestsLink()?.querySelector('.nav-badge')).toBeNull();
      expect(requestsLink()?.querySelector('.nav-badge-dot')).not.toBeNull();
    });

    it.each<EcoAdminNavLayer>(['full', 'rail', 'drawer'])(
      'has no accessibility violations with a badge (%s)',
      async layer => {
        fixture.componentRef.setInput('badges', badge(5, true));
        await render(layer);

        expect(await axe(host)).toHaveNoViolations();
      }
    );
  });

  it.each<EcoAdminNavLayer>(['full', 'rail', 'drawer'])(
    'has no accessibility violations (%s)',
    async layer => {
      await render(layer);

      expect(await axe(host)).toHaveNoViolations();
    }
  );
});
