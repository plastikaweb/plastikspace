import { catchError, distinctUntilChanged, map, Observable, takeUntil, throwError } from 'rxjs';

import { Injectable, runInInjectionContext } from '@angular/core';
import { collectionData, query, QueryConstraint, where } from '@angular/fire/firestore';
import { LlecoopProductCategory } from '@plastik/llecoop/entities';
import { latinize } from '@plastik/shared/latinize';
import { isEmpty } from '@plastik/shared/objects';
import { EntityFireService } from '@plastik/signal-state/firebase';

import { CategoryFilter } from './category-store';

@Injectable({
  providedIn: 'root',
})
export class LlecoopCategoryFireService extends EntityFireService<LlecoopProductCategory> {
  protected readonly path = 'category';

  override getFilterConditions(filter: CategoryFilter): QueryConstraint[] {
    const conditions: QueryConstraint[] = [];

    if (!isEmpty(filter)) {
      Object.entries(filter).forEach(([key, value]) => {
        if (key === 'text' && value) {
          const normalizedText = latinize(value as string).toLowerCase();

          conditions.push(
            where('normalizedName', '>=', normalizedText),
            where('normalizedName', '<=', normalizedText + '\uf8ff')
          );
        }
      });
    }

    return conditions;
  }

  getAllCategories(): Observable<LlecoopProductCategory[]> {
    return runInInjectionContext(this.injectionContext, () => {
      try {
        const firestoreCollection = this.firestoreCollection;

        if (!firestoreCollection) {
          return throwError(() => new Error('No collection available'));
        }

        const postCollection = query(firestoreCollection);

        return collectionData(postCollection, { idField: 'id' }).pipe(
          takeUntil(this.destroy$),
          distinctUntilChanged((prev, next) => JSON.stringify(prev) === JSON.stringify(next)),
          map(items => items as LlecoopProductCategory[]),
          catchError(error => this.handlePermissionError(error, []))
        );
      } catch (error) {
        return throwError(() => error);
      }
    });
  }
}
