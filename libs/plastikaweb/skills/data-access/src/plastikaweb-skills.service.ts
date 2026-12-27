import { onlyCompleteData } from 'apollo-angular';
import { map, Observable, tap } from 'rxjs';

import { inject, Injectable } from '@angular/core';
import { GetSkillsGQL, SkillNode } from '@plastik/plastikaweb/graphql-models';

@Injectable({
  providedIn: 'root',
})
export class PlastikawebSkillsService {
  readonly skillsGQL = inject(GetSkillsGQL);

  readonly allSkills$: Observable<(SkillNode | null)[]> = this.skillsGQL.watch().valueChanges.pipe(
    // Apollo Client 4 emits a failed request as a result, which `onlyCompleteData()` would drop.
    tap(({ error }) => {
      if (error) {
        throw error;
      }
    }),
    onlyCompleteData(),
    map(({ data: { skills } }) => skills?.nodes ?? [])
  );
}
