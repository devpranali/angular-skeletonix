import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';
import { injectSkeletonState, provideSkeleton, SKELETON_IMPORTS } from '../../src';

function render<T>(component: new () => T) {
  const fixture = TestBed.createComponent(component);
  fixture.detectChanges();
  TestBed.tick(); // runs afterNextRender, i.e. the content classification
  return { fixture, el: fixture.nativeElement as HTMLElement };
}

@Component({
  imports: [SKELETON_IMPORTS],
  template: `
    <article id="card" [skeleton]="loading()" [skeletonOptions]="options()">
      <img src="" alt="" />
      <h3>Ada Lovelace</h3>
      <p>Wrote the first algorithm.</p>
      <button type="button">Follow</button>
      <input type="checkbox" />
    </article>
  `,
})
class DirectiveHost {
  loading = signal(true);
  options = signal<Record<string, unknown> | null>(null);
}

describe('[skeleton]', () => {
  it('marks the element as a loading skeleton', () => {
    const { el } = render(DirectiveHost);
    const card = el.querySelector('#card')!;
    expect([...card.classList]).toEqual(expect.arrayContaining(['skx-loading', 'skx-v-shimmer', 'skx-animate']));
    expect(card.getAttribute('aria-busy')).toBe('true');
    expect(card.hasAttribute('inert')).toBe(true);
    expect((card as HTMLElement).style.getPropertyValue('--skx-delay')).toBe('0s');
  });

  it('classifies the content like react-skeletonix (dynamic: false)', () => {
    const { fixture, el } = render(DirectiveHost);
    fixture.componentInstance.options.set({ dynamic: false });
    fixture.detectChanges();
    TestBed.tick();
    const card = el.querySelector('#card')!;
    expect(card.hasAttribute('data-skx-ready')).toBe(true);
    expect(card.querySelector('h3')!.getAttribute('data-skx')).toBe('t');
    expect(card.querySelector('p')!.getAttribute('data-skx')).toBe('t');
    expect(card.querySelector('button')!.getAttribute('data-skx')).toBe('b');
    expect(card.querySelector('img')!.getAttribute('data-skx')).toBe('i');
    expect(card.querySelector('input')!.getAttribute('data-skx')).toBe('c');
  });

  it('removes everything it added when loading ends', () => {
    const { fixture, el } = render(DirectiveHost);
    fixture.componentInstance.loading.set(false);
    fixture.detectChanges();
    const card = el.querySelector('#card')!;
    expect(card.className).toBe('');
    expect(card.hasAttribute('aria-busy')).toBe(false);
    expect(card.hasAttribute('inert')).toBe(false);
    expect(card.hasAttribute('data-skx-ready')).toBe(false);
    expect(card.querySelectorAll('[data-skx]').length).toBe(0);
    expect((card as HTMLElement).getAttribute('style') ?? '').toBe('');
  });

  it('after hydration, removes what the server painted when loading ends', () => {
    // The static attributes stand in for server-rendered HTML that Angular hydrates.
    @Component({
      imports: [SKELETON_IMPORTS],
      template: `
        <article id="card" class="skx-loading skx-v-shimmer skx-animate" aria-busy="true" inert data-skx-root [skeleton]="loading()">
          <h3>Ada</h3>
        </article>
      `,
    })
    class Hydrated { loading = signal(true); }
    const { fixture, el } = render(Hydrated);
    fixture.componentInstance.loading.set(false);
    fixture.detectChanges();
    const card = el.querySelector('#card')!;
    expect(card.className).toBe('');
    for (const attr of ['aria-busy', 'inert', 'data-skx-root', 'data-skx-ready']) expect(card.hasAttribute(attr)).toBe(false);
  });

  it("never removes the element's own inert or aria-busy", () => {
    @Component({
      imports: [SKELETON_IMPORTS],
      template: `<article id="card" aria-busy="true" inert [skeleton]="loading()"><h3>Ada</h3></article>`,
    })
    class OwnAttrs { loading = signal(true); }
    const { fixture, el } = render(OwnAttrs);
    fixture.componentInstance.loading.set(false);
    fixture.detectChanges();
    const card = el.querySelector('#card')!;
    expect(card.getAttribute('aria-busy')).toBe('true');
    expect(card.hasAttribute('inert')).toBe(true);
    expect(card.hasAttribute('data-skx-root')).toBe(false);
  });

  it('applies options as classes and CSS variables', () => {
    const { fixture, el } = render(DirectiveHost);
    fixture.componentInstance.options.set({ variant: 'pulse', surfaces: 'outlined', duration: 2, animate: false, exceptTags: ['button'] });
    fixture.detectChanges();
    TestBed.tick();
    const card = el.querySelector('#card') as HTMLElement;
    expect(card.classList.contains('skx-v-pulse')).toBe(true);
    expect(card.classList.contains('skx-v-shimmer')).toBe(false);
    expect(card.classList.contains('skx-surfaces-outlined')).toBe(true);
    expect(card.classList.contains('skx-animate')).toBe(false);
    expect(card.style.getPropertyValue('--skx-duration')).toBe('2s');
    expect(card.querySelector('button')!.getAttribute('data-skeleton')).toBe('keep');
  });
});

@Component({
  imports: [SKELETON_IMPORTS],
  providers: [provideSkeleton({ variant: 'wave', colorScheme: 'dark' })],
  template: `<section id="themed" [skeleton]="true" [skeletonOptions]="{ colorScheme: 'light' }"><p>Text</p></section>`,
})
class ThemedHost {}

@Component({
  imports: [SKELETON_IMPORTS],
  template: `
    <form id="profile" [skeleton]="true" [skeletonOptions]="{ dynamic: dynamic }">
      <fieldset>
        <legend>Profile</legend>
        <label id="name-label">First name <input id="name-input" [value]="name" /></label>
        <h3 id="name-value">{{ name }}</h3>
        <p id="placeholder" data-skeleton="dynamic">Placeholder bio</p>
        <button id="save" type="submit">Save changes</button>
      </fieldset>
    </form>
  `,
})
class DynamicHost {
  name = '';
  dynamic = true;
}

@Component({
  imports: [SKELETON_IMPORTS],
  template: `<form id="plain" [skeleton]="true"><legend>Profile</legend><button id="save" type="submit">Save changes</button></form>`,
})
class DefaultDynamicHost {}

describe('dynamic (default false, like react-skeletonix)', () => {
  it('by default draws everything, static text included', () => {
    const { el } = render(DefaultDynamicHost);
    expect(el.querySelector('#save')!.getAttribute('data-skx')).toBe('b');
    expect(el.querySelector('legend')!.getAttribute('data-skeleton')).toBeNull();
  });

  it('dynamic: true keeps static labels and captions visible and draws the values', () => {
    const { el } = render(DynamicHost);
    expect(el.querySelector('legend')!.getAttribute('data-skeleton')).toBe('keep');
    expect(el.querySelector('#name-label')!.hasAttribute('data-skx-keep-path')).toBe(true);
    expect(el.querySelector('#name-input')!.getAttribute('data-skx')).toBe('b');
    expect(el.querySelector('#name-value')!.getAttribute('data-skx')).toBe('f');
    expect(el.querySelector('#placeholder')!.getAttribute('data-skx')).toBe('t');
    expect(el.querySelector('#save')!.getAttribute('data-skeleton')).toBe('keep');
  });
});

describe('provideSkeleton', () => {
  it('sets defaults that per-skeleton options override', () => {
    const { el } = render(ThemedHost);
    const section = el.querySelector('#themed')!;
    expect(section.classList.contains('skx-v-wave')).toBe(true);
    expect(section.classList.contains('skx-scheme-dark')).toBe(false);
  });
});

interface User {
  name: string;
}

@Component({
  imports: [SKELETON_IMPORTS],
  template: `
    <table>
      <tbody>
        <tr *skeletonFor="let user of users(); loading: loading(); count: 3; let i = index">
          <td>{{ user?.name ?? 'Loading name' }}</td>
          <td>{{ i }}</td>
        </tr>
      </tbody>
    </table>
  `,
})
class ListHost {
  loading = signal(true);
  users = signal<User[]>([]);
}

describe('*skeletonFor', () => {
  it('renders count skeleton rows while loading, with staggered delays', () => {
    const { el } = render(ListHost);
    const rows = el.querySelectorAll('tbody > tr');
    expect(rows.length).toBe(3);
    rows.forEach((row) => expect(row.classList.contains('skx-loading')).toBe(true));
    // Rows are data: their text is drawn (dynamic never applies to placeholder rows by default).
    expect(rows[0].querySelector('td')!.getAttribute('data-skx')).toBe('t');
    expect((rows[2] as HTMLElement).style.getPropertyValue('--skx-delay')).toBe('0.2s');
    expect(rows[0].textContent).toContain('Loading name');
  });

  it('reuses the rows for the loaded items and removes the extra ones', () => {
    const { fixture, el } = render(ListHost);
    const firstRow = el.querySelector('tbody > tr');
    fixture.componentInstance.users.set([{ name: 'Ada' }, { name: 'Grace' }]);
    fixture.componentInstance.loading.set(false);
    fixture.detectChanges();
    const rows = el.querySelectorAll('tbody > tr');
    expect(rows.length).toBe(2);
    expect(rows[0]).toBe(firstRow);
    expect(rows[0].classList.contains('skx-loading')).toBe(false);
    expect(rows[1].textContent).toContain('Grace');
  });
});

@Component({
  selector: 'skx-test-name',
  template: `<span id="name">{{ loading() ? 'Placeholder name' : 'Ada' }}</span>`,
})
class NameComponent {
  readonly loading = injectSkeletonState();
}

@Component({
  imports: [SKELETON_IMPORTS, NameComponent],
  template: `
    <skx-skeleton [loading]="loading()" surfaces="visible">
      <skx-test-name />
      <skx-keep><span id="kept">Kept</span></skx-keep>
    </skx-skeleton>
  `,
})
class WrapperHost {
  loading = signal(true);
}

describe('<skx-skeleton>', () => {
  it('wraps components without adding a box and exposes the loading state', () => {
    const { fixture, el } = render(WrapperHost);
    const host = el.querySelector('skx-skeleton') as HTMLElement;
    expect(host.style.display).toBe('contents');
    expect(host.classList.contains('skx-wrapper')).toBe(true);
    expect(host.classList.contains('skx-surfaces-visible')).toBe(true);
    expect(el.querySelector('#name')!.textContent).toBe('Placeholder name');
    expect(el.querySelector('skx-keep')!.getAttribute('data-skeleton')).toBe('keep');

    fixture.componentInstance.loading.set(false);
    fixture.detectChanges();
    expect(host.classList.contains('skx-loading')).toBe(false);
    expect(el.querySelector('#name')!.textContent).toBe('Ada');
  });
});
