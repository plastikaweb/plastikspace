import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { trackerSessionStore } from '@plastik/tracker/auth/data-access';

import {
  json,
  pageOf,
  refuse,
  tag,
  TAGS,
  TagsServerMock,
  tagsServerProviders,
} from './tracker-tags.server.mock';
import { trackerTagsStore } from './tracker-tags.store';

describe('trackerTagsStore obtain', () => {
  let server: TagsServerMock;

  beforeEach(() => {
    server = new TagsServerMock();
    vi.stubGlobal('fetch', server.fetch);

    const user = signal({ id: 'ana', email: 'ana@tracker.test' });

    TestBed.configureTestingModule({
      providers: [...tagsServerProviders(), { provide: trackerSessionStore, useValue: { user } }],
    });
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('says whether the tag was there, came back or is new, for who may undo it', async () => {
    const tags = TestBed.inject(trackerTagsStore);

    server.answers.set('PATCH tags/gym', body => json({ ...TAGS[2], ...body }));

    const origins = await Promise.all(
      ['llum', 'gimnàs', 'roba'].map(async name => (await tags.obtain(name))?.origin)
    );

    expect(origins).toEqual(['existing', 'restored', 'created']);
  });

  it('does not take for new the tag that another device created meanwhile', async () => {
    const tags = TestBed.inject(trackerTagsStore);

    await tags.load();
    server.answers.set('GET tags', () => pageOf([...TAGS, tag('theirs', 'roba')]));
    server.answers.set('POST tags', () => refuse(400));

    expect(await tags.obtain('roba')).toMatchObject({ tag: { id: 'theirs' }, origin: 'existing' });
  });
});
