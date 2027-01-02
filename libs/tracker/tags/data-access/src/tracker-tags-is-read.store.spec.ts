import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { trackerSessionStore, TrackerSessionUser } from '@plastik/tracker/auth/data-access';

import {
  noConnection,
  pageOf,
  refuse,
  TagsServerMock,
  tagsServerProviders,
} from './tracker-tags.server.mock';
import { trackerTagsStore } from './tracker-tags.store';

describe('trackerTagsStore isRead', () => {
  const user = signal<TrackerSessionUser | null>(null);
  let server: TagsServerMock;
  let tags: InstanceType<typeof trackerTagsStore>;

  beforeEach(() => {
    user.set({ id: 'ana', email: 'ana@tracker.test' });
    server = new TagsServerMock();
    vi.stubGlobal('fetch', server.fetch);
    TestBed.configureTestingModule({
      providers: [...tagsServerProviders(), { provide: trackerSessionStore, useValue: { user } }],
    });
    tags = TestBed.inject(trackerTagsStore);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('is true once the tags arrive, even when there are none', async () => {
    const answer = server.hold('GET tags');

    expect(tags.isRead()).toBe(false);

    const load = tags.load();

    await vi.waitFor(() => expect(tags.status()).toBe('loading'));
    expect(tags.isRead()).toBe(false);

    answer(pageOf([]));
    await load;

    expect(tags.isRead()).toBe(true);
  });

  it('is false when the first load fails', async () => {
    server.answers.set('GET tags', noConnection);
    await tags.load();

    expect(tags.status()).toBe('error');
    expect(tags.isRead()).toBe(false);
  });

  it('stays true while the tags load again, and when that fails', async () => {
    await tags.load();

    const answer = server.hold('GET tags');
    const load = tags.load();

    await vi.waitFor(() => expect(tags.status()).toBe('loading'));
    expect(tags.isRead()).toBe(true);

    answer(refuse(400));
    await load;

    expect(tags.status()).toBe('error');
    expect(tags.isRead()).toBe(true);
  });

  it('is false again when the session changes user', async () => {
    await tags.load();
    user.set({ id: 'berta', email: 'berta@tracker.test' });
    TestBed.tick();

    expect(tags.isRead()).toBe(false);
  });
});
