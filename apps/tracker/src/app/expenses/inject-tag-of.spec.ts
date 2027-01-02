import { TestBed } from '@angular/core/testing';
import { provideTranslateService } from '@ngx-translate/core';
import { trackerTagsStore } from '@plastik/tracker/tags/data-access';

import { createAppTagsStore } from '../testing/store-stand-ins';
import { injectTagOf } from './inject-tag-of';

describe('injectTagOf', () => {
  it('calls a tag deleted only once the tags are read', () => {
    const store = createAppTagsStore([]);

    store.status.set('loading');
    TestBed.configureTestingModule({
      providers: [provideTranslateService(), { provide: trackerTagsStore, useValue: store }],
    });

    const tagOf = TestBed.runInInjectionContext(() => injectTagOf());

    expect(tagOf()('gone').name).toBe('tags.unread');

    store.status.set('loaded');

    expect(tagOf()('gone').name).toBe('tags.deleted');
  });
});
