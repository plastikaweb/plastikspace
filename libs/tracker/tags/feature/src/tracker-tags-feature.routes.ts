import { MAT_FORM_FIELD_DEFAULT_OPTIONS } from '@angular/material/form-field';
import { Routes } from '@angular/router';
import { provideFormlyAddons, providePlainInputFormly } from '@plastik/shared/form/util';

import { TrackerTagEditorService } from './tracker-tag-editor.service';
import { TrackerTagsFeatureComponent } from './tracker-tags-feature.component';

export const trackerTagsFeatureRoutes: Routes = [
  {
    path: '',
    component: TrackerTagsFeatureComponent,
    providers: [
      { provide: MAT_FORM_FIELD_DEFAULT_OPTIONS, useValue: { appearance: 'outline' } },
      providePlainInputFormly(),
      provideFormlyAddons(),
      TrackerTagEditorService,
    ],
  },
];
