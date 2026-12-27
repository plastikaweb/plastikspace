import { ApolloTestingController, ApolloTestingModule } from 'apollo-angular/testing';

import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { GetSkillsDocument, SkillNode } from '@plastik/plastikaweb/graphql-models';

import { PlastikawebSkillsService } from './plastikaweb-skills.service';

describe('PlastikawebSkillsService', () => {
  let service: PlastikawebSkillsService;
  let apolloController: ApolloTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [ApolloTestingModule],
      providers: [provideZonelessChangeDetection()],
    });

    service = TestBed.inject(PlastikawebSkillsService);
    apolloController = TestBed.inject(ApolloTestingController);
  });

  afterEach(() => apolloController.verify());

  it('should emit nothing until the skills arrive', async () => {
    const emissions: (SkillNode | null)[][] = [];
    const subscription = service.allSkills$.subscribe(skills => emissions.push(skills));

    await Promise.resolve();

    expect(emissions).toEqual([]);

    apolloController.expectOne(GetSkillsDocument).flushData({
      skills: {
        __typename: 'Skills',
        nodes: [
          {
            __typename: 'SkillNode',
            title: 'Angular',
            excerpt: 'Framework',
            skillsData: { __typename: 'SkillData', skillMainUrl: 'https://angular.dev' },
          },
        ],
      },
    });

    await vi.waitFor(() => expect(emissions).toHaveLength(1));
    expect(emissions[0].map(skill => skill?.title)).toEqual(['Angular']);
    subscription.unsubscribe();
  });

  it('should fail when the request fails, instead of emitting an empty list', async () => {
    const next = vi.fn();
    const error = vi.fn();

    service.allSkills$.subscribe({ next, error });

    apolloController.expectOne(GetSkillsDocument).networkError(new Error('No connection'));

    await vi.waitFor(() => expect(error).toHaveBeenCalledOnce());
    expect(error.mock.calls[0][0].message).toBe('No connection');
    expect(next).not.toHaveBeenCalled();
  });
});
