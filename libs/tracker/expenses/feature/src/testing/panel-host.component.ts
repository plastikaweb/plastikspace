import { ChangeDetectionStrategy, Component, viewChild, ViewContainerRef } from '@angular/core';

/** A screen with a place for the panel of the filters. */
@Component({
  selector: 'tracker-test-panel-host',
  template: '<ng-container #place />',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PanelHostComponent {
  readonly place = viewChild.required('place', { read: ViewContainerRef });
}
