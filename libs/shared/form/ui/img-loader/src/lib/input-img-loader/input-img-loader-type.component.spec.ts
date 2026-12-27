import { signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormControl, FormGroup } from '@angular/forms';
import { FieldTypeConfig } from '@ngx-formly/core';
import { axe } from 'vitest-axe';
import { InputImgLoaderProps } from './input-img-loader-props';
import { InputImgLoaderTypeComponent } from './input-img-loader-type.component';

describe('InputImgLoaderTypeComponent', () => {
  let component: InputImgLoaderTypeComponent;
  let fixture: ComponentFixture<InputImgLoaderTypeComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [InputImgLoaderTypeComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(InputImgLoaderTypeComponent);
    component = fixture.componentInstance;

    // Mock formly field and props with required signals
    component.field = {
      formControl: new FormControl(),
      parent: new FormGroup({}),
      props: {
        title: signal('Test Title'),
        progress: signal(0),
        fileUrl: signal(null),
        dimensions: signal({ width: 200, height: 200 }),
        upload: () => {},
      },
    } as FieldTypeConfig<Partial<InputImgLoaderProps>>;

    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should render the image loader', () => {
    const loaderComponent = fixture.nativeElement.querySelector('plastik-input-img-loader');

    expect(loaderComponent).toBeTruthy();
  });

  it('should have no accessibility violations', async () => {
    await fixture.whenStable();
    const results = await axe(fixture.nativeElement);

    expect(results).toHaveNoViolations();
  });
});
