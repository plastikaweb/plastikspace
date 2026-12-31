import { signal, WritableSignal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { trackerSessionStore, TrackerSessionUser } from '@plastik/tracker/auth/data-access';
import { TrackerTag } from '@plastik/tracker/entities';

import {
  Answer,
  createTag,
  json,
  noConnection,
  pageOf,
  refuse,
  tag,
  TAGS,
  TagsServerMock,
  tagsServerProviders,
} from './tracker-tags.server.mock';
import { trackerTagsStore } from './tracker-tags.store';

describe('trackerTagsStore', () => {
  let server: TagsServerMock;
  let user: WritableSignal<TrackerSessionUser | null>;

  const store = (): InstanceType<typeof trackerTagsStore> => TestBed.inject(trackerTagsStore);
  const names = (tags: readonly TrackerTag[]): string[] => tags.map(({ name }) => name);

  /**
   * A store that has read its tags, with the requests of that load forgotten.
   * @returns {Promise<InstanceType<typeof trackerTagsStore>>} The store.
   */
  async function loadedStore(): Promise<InstanceType<typeof trackerTagsStore>> {
    await store().load();
    server.requests = [];

    return store();
  }

  beforeEach(() => {
    server = new TagsServerMock();
    vi.stubGlobal('fetch', server.fetch);
    user = signal<TrackerSessionUser | null>({ id: 'ana', email: 'ana@tracker.test' });

    TestBed.configureTestingModule({
      providers: [...tagsServerProviders(), { provide: trackerSessionStore, useValue: { user } }],
    });
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  describe('load', () => {
    it('asks nothing until it is told to', () => {
      expect(store().status()).toBe('idle');
      expect(server.requests).toEqual([]);
    });

    it('reads every tag, and adds up the uses of each one over the months', async () => {
      await store().load();

      expect(store().status()).toBe('loaded');
      expect(store().uses()).toEqual({ optica: 6, llum: 3 });
      expect(names(store().tagsByUse())).toEqual(['òptica', 'llum', 'gimnàs']);
      expect(names(store().activeTags())).toEqual(['llum', 'òptica']);
      expect(names(store().archivedTags())).toEqual(['gimnàs']);
    });

    it('reads the tags also when their uses fail, by name then', async () => {
      server.answers.set('GET monthly_tag_totals', noConnection);
      await store().load();
      expect(store().status()).toBe('loaded');
      expect(store().uses()).toBeNull();
      expect(names(store().tagsByUse())).toEqual(['gimnàs', 'llum', 'òptica']);
    });

    it('keeps the uses it had when they fail', async () => {
      await store().load();
      server.answers.set('GET monthly_tag_totals', noConnection);
      await store().load();
      expect(store().uses()).toEqual({ optica: 6, llum: 3 });
    });

    it('keeps the tags it had when it fails', async () => {
      const tags = await loadedStore();

      server.answers.set('GET tags', noConnection);
      await tags.load();

      expect(tags.status()).toBe('error');
      expect(tags.tags()).toHaveLength(3);
    });

    it('says that it is loading until the tags arrive', async () => {
      const answer = server.hold('GET tags');
      const load = store().load();

      await vi.waitFor(() => expect(store().status()).toBe('loading'));
      answer(pageOf(TAGS));
      await load;

      expect(store().status()).toBe('loaded');
    });

    it('asks nothing with nobody signed in', async () => {
      user.set(null);
      await store().load();

      expect(store().status()).toBe('idle');
      expect(server.requests).toEqual([]);
    });
  });

  describe('create', () => {
    it('creates a tag with its name clean, its look and its owner', async () => {
      const tags = await loadedStore();
      const created = await tags.create('  Menjar, ', { color: 'teula', icon: 'restaurant' });

      expect(server.requests.at(-1)?.body).toEqual({
        name: 'menjar',
        color: 'teula',
        icon: 'restaurant',
        owner: 'ana',
        archived: false,
      });
      expect(created?.id).toBe('new-menjar');
      expect(names(tags.activeTags())).toEqual(['llum', 'menjar', 'òptica']);
    });

    it('creates several at once, and none cancels another', async () => {
      const tags = await loadedStore();
      const created = await Promise.all([tags.create('roba'), tags.create('menjar')]);

      expect(created.map(one => one?.name)).toEqual(['roba', 'menjar']);
      expect(tags.tags()).toHaveLength(5);
    });

    it('creates one tag when the same name is asked for twice at once', async () => {
      const tags = await loadedStore();
      const [one, other] = await Promise.all([tags.create('Àpats'), tags.create('apats')]);

      expect(other).toEqual(one);
      expect(server.routes()).toEqual(['POST tags']);
    });

    it('gives the tag that has the name, whatever its case and accents', async () => {
      const tags = await loadedStore();

      expect((await tags.create('Optica'))?.id).toBe('optica');
      expect(server.requests).toEqual([]);
    });

    it('brings back an archived tag, with the look it had', async () => {
      const tags = await loadedStore();

      server.answers.set('PATCH tags/gym', body => json({ ...TAGS[2], ...body }));

      expect(await tags.create('gimnas', { color: 'mari' })).toEqual({
        ...TAGS[2],
        archived: false,
      });
      expect(server.requests.at(-1)?.body).toEqual({ archived: false });
      expect(tags.archivedTags()).toEqual([]);
    });

    it('creates an archived tag again when another device deleted it', async () => {
      const tags = await loadedStore();

      server.answers.set('PATCH tags/gym', () => refuse(404));
      server.answers.set('GET tags', () => pageOf(TAGS.slice(0, 2)));

      expect((await tags.create('gimnàs'))?.id).toBe('new-gimnàs');
      expect(tags.archivedTags()).toEqual([]);
    });

    it('reads the tags first when nobody has', async () => {
      const [one, other] = await Promise.all([store().create('llum'), store().create('roba')]);

      expect(one?.id).toBe('llum');
      expect(other?.id).toBe('new-roba');
      expect(server.routes()).toEqual(['GET tags', 'GET monthly_tag_totals', 'POST tags']);
    });

    it('creates nothing when the tags cannot be read', async () => {
      server.answers.set('GET tags', noConnection);

      expect(await store().create('llum')).toBeNull();
      expect(server.routes()).not.toContain('POST tags');
    });

    it('gives the one that another device created meanwhile', async () => {
      const tags = await loadedStore();

      server.answers.set('GET tags', () => pageOf([...TAGS, tag('theirs', 'roba')]));
      server.answers.set('POST tags', () => refuse(400));

      expect((await tags.create('roba'))?.id).toBe('theirs');
      expect(tags.tags()).toHaveLength(4);
    });

    it.each<[string, Answer]>([
      ['there is no connection', noConnection],
      ['the server refuses it for another reason', () => refuse(400)],
    ])('gives none when %s, and goes on with the next one', async (_case, answer) => {
      const tags = await loadedStore();

      server.answers.set('POST tags', answer);

      expect(await tags.create('roba')).toBeNull();

      server.answers.set('POST tags', createTag);

      expect((await tags.create('roba'))?.id).toBe('new-roba');
    });

    it('asks nothing for a name with nothing in it', async () => {
      expect(await store().create(' , ')).toBeNull();
      expect(server.requests).toEqual([]);
    });
  });

  describe('update', () => {
    beforeEach(() => {
      server.answers.set('PATCH tags/llum', body => json({ ...TAGS[0], ...body }));
    });

    it('changes the name, clean, and only what it is told to', async () => {
      const tags = await loadedStore();

      expect(await tags.update('llum', { name: ' Electricitat ' })).toBe('saved');
      expect(server.requests.at(-1)?.body).toEqual({ name: 'electricitat' });
      expect(names(tags.activeTags())).toEqual(['electricitat', 'òptica']);
    });

    it('archives a tag', async () => {
      const tags = await loadedStore();

      expect(await tags.update('llum', { archived: true })).toBe('saved');
      expect(names(tags.archivedTags())).toEqual(['gimnàs', 'llum']);
    });

    it.each(['Optica', 'gimnas'])('does not take the name of another tag: «%s»', async name => {
      const tags = await loadedStore();

      expect(await tags.update('llum', { name })).toBe('taken');
      expect(server.requests).toEqual([]);
    });

    it('reads the tags before it changes a name when nobody has', async () => {
      expect(await store().update('llum', { name: 'optica' })).toBe('taken');
      expect(server.routes()).not.toContain('PATCH tags/llum');
    });

    it('changes no name when the tags cannot be read', async () => {
      server.answers.set('GET tags', noConnection);

      expect(await store().update('llum', { name: 'electricitat' })).toBe('failed');
      expect(server.routes()).not.toContain('PATCH tags/llum');
    });

    it('lets a tag change the accents of its own name', async () => {
      const tags = await loadedStore();

      expect(await tags.update('llum', { name: 'llúm' })).toBe('saved');
    });

    it('says that the name is taken when another device took it', async () => {
      const tags = await loadedStore();

      server.answers.set('PATCH tags/llum', () => refuse(400));
      server.answers.set('GET tags', () => pageOf([...TAGS, tag('theirs', 'roba')]));

      expect(await tags.update('llum', { name: 'roba' })).toBe('taken');
    });

    it('fails with no connection, and with an empty name', async () => {
      const tags = await loadedStore();

      server.answers.set('PATCH tags/llum', noConnection);

      expect(await tags.update('llum', { color: 'mari' })).toBe('failed');
      expect(await tags.update('llum', { name: ',' })).toBe('failed');
      expect(tags.tags()[0].color).toBe('verd');
    });

    it('is not undone by a load that was already out', async () => {
      const tags = await loadedStore();
      const answer = server.hold('GET tags');
      const load = tags.load();
      const update = tags.update('llum', { name: 'electricitat' });

      // Time for the change to get ahead, if it did not wait for the load.
      await new Promise(resolve => setTimeout(resolve));
      answer(pageOf(TAGS));
      await Promise.all([load, update]);

      expect(names(tags.activeTags())).toEqual(['electricitat', 'òptica']);
    });
  });

  describe('remove', () => {
    it('deletes a tag', async () => {
      const tags = await loadedStore();

      server.answers.set('DELETE tags/llum', () => new Response(null, { status: 204 }));

      expect(await tags.remove('llum')).toBe('removed');
      expect(names(tags.activeTags())).toEqual(['òptica']);
    });

    it('says that a tag is in use when it has expenses', async () => {
      const tags = await loadedStore();

      server.answers.set('DELETE tags/llum', () => refuse(404));
      server.answers.set('GET expenses', () => pageOf([{ id: 'binned' }]));

      expect(await tags.remove('llum')).toBe('in-use');
      expect(server.requests.at(-1)?.url.searchParams.get('filter')).toBe('tags ~ "llum"');
      expect(tags.tags()).toHaveLength(3);
    });

    it('fails for a tag that another device deleted, and reads them again', async () => {
      const tags = await loadedStore();

      server.answers.set('DELETE tags/llum', () => refuse(404));
      server.answers.set('GET expenses', () => pageOf([]));
      server.answers.set('GET tags', () => pageOf(TAGS.slice(1)));

      expect(await tags.remove('llum')).toBe('failed');
      expect(tags.tags()).toHaveLength(2);
    });

    it('fails with no connection', async () => {
      const tags = await loadedStore();

      server.answers.set('DELETE tags/llum', noConnection);

      expect(await tags.remove('llum')).toBe('failed');
      expect(tags.tags()).toHaveLength(3);
    });

    it('fails when the connection goes before it knows why, and goes on with the next one', async () => {
      const tags = await loadedStore();

      server.answers.set('DELETE tags/llum', () => refuse(404));
      server.answers.set('GET expenses', noConnection);

      expect(await tags.remove('llum')).toBe('failed');
      expect(tags.tags()).toHaveLength(3);
      expect((await tags.create('roba'))?.id).toBe('new-roba');
    });
  });

  it('tells whether a tag has expenses, or that it does not know', async () => {
    server.answers.set('GET expenses', () => pageOf([{ id: 'planned' }]));
    expect(await store().hasExpenses('llum')).toBe(true);

    server.answers.set('GET expenses', () => pageOf([]));
    expect(await store().hasExpenses('llum')).toBe(false);

    server.answers.set('GET expenses', noConnection);
    expect(await store().hasExpenses('llum')).toBeNull();
  });

  it('tells it to two that ask for the same tag at once', async () => {
    server.answers.set('GET expenses', () => pageOf([{ id: 'planned' }]));

    const both = [store().hasExpenses('llum'), store().hasExpenses('llum')];

    expect(await Promise.all(both)).toEqual([true, true]);
  });

  describe('when the session changes user', () => {
    const BERTA = { id: 'berta', email: 'berta@tracker.test' };

    it('empties', async () => {
      const tags = await loadedStore();

      user.set(null);
      TestBed.tick();

      expect(tags.tags()).toEqual([]);
      expect(tags.uses()).toBeNull();
      expect(tags.status()).toBe('idle');
    });

    it('drops what the one before was waiting for, and does not make the new one wait', async () => {
      const answer = server.hold('GET tags');
      const load = store().load();
      const created = store().create('roba');

      await vi.waitFor(() => expect(server.routes()).toContain('GET tags'));
      user.set(BERTA);
      server.answers.set('GET tags', () => pageOf([tag('hers', 'menjar')]));
      await store().load();
      TestBed.tick();

      expect(names(store().tags())).toEqual(['menjar']);

      answer(pageOf(TAGS));
      await load;

      expect(await created).toBeNull();
      expect(names(store().tags())).toEqual(['menjar']);
      expect(server.routes()).not.toContain('POST tags');
    });

    it('keeps the tag that was being created from the new one', async () => {
      const tags = await loadedStore();
      const answer = server.hold('POST tags');
      const created = tags.create('roba');

      await vi.waitFor(() => expect(server.routes()).toContain('POST tags'));
      user.set(BERTA);
      server.answers.set('GET tags', () => pageOf([tag('hers', 'menjar')]));
      await tags.load();
      answer(json(tag('late', 'roba')));

      expect(await created).toBeNull();
      expect(names(tags.tags())).toEqual(['menjar']);
    });

    it('reads the tags of the new one before it creates any', async () => {
      const tags = await loadedStore();

      user.set(BERTA);
      server.answers.set('GET tags', () => pageOf([tag('hers', 'gàbia')]));

      expect((await tags.create('gabia'))?.id).toBe('hers');
      expect(server.routes()).not.toContain('POST tags');
    });

    it('reads nothing for the one before when a tag could not be deleted', async () => {
      const tags = await loadedStore();
      const answer = server.hold('GET expenses');

      server.answers.set('DELETE tags/llum', () => refuse(404));

      const removal = tags.remove('llum');

      await vi.waitFor(() => expect(server.routes()).toContain('GET expenses'));
      user.set(BERTA);
      TestBed.tick();
      answer(pageOf([]));

      expect(await removal).toBe('failed');
      expect(tags.status()).toBe('idle');
      expect(server.routes()).not.toContain('GET tags');
    });
  });
});
