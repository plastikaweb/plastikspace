import { ChangeDetectionStrategy, Component } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { FieldTypeConfig, FormlyFieldProps } from '@ngx-formly/core';
import { FieldType } from '@ngx-formly/material/form-field';
import { TranslateModule } from '@ngx-translate/core';
import { StatusVariant } from '@plastik/core/entities';

interface CustomLabelProps extends FormlyFieldProps {
  label: string;
  key: string;
  description?: string;
  icon?: string;
  iconPosition?: 'left' | 'right';
  containerClasses?: string;
  labelClasses?: string;
  iconClasses?: string;
  value?: string;
  checkValidation?: boolean;
  isValid?: 'valid' | 'error' | 'untouched';
}

/** The status variant that shows each result of the check. */
const CHECK_STATUS: Record<NonNullable<CustomLabelProps['isValid']>, StatusVariant> = {
  valid: 'success',
  error: 'error',
  untouched: 'neutral',
};

@Component({
  selector: 'plastik-shared-form-ui-custom-label',
  imports: [MatIconModule, TranslateModule],
  templateUrl: './shared-form-ui-custom-label.component.html',
  styleUrl: './shared-form-ui-custom-label.component.scss',
  host: {
    // The label goes out with a status variant, which the status binding (the application's token
    // source) turns into its fill and its text.
    '[attr.data-status]': 'status()',
  },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SharedFormUiCustomLabelComponent extends FieldType<FieldTypeConfig<CustomLabelProps>> {
  setContainerClasses(): string {
    let baseClasses = 'flex justify-between text-md items-center';

    if (this.props.iconPosition === 'right') {
      baseClasses += ' flex-row-reverse';
    }
    if (this.props.containerClasses) {
      baseClasses += ` ${this.props.containerClasses}`;
    }

    return baseClasses;
  }

  /**
   * Gives the status variant of the label. Neutral while it checks nothing or the check has no
   * result yet, then the one of the result. A result the label does not know reads as neutral too:
   * a field's props are not checked where the field is configured.
   * @returns {StatusVariant} The variant the host carries in `data-status`.
   */
  protected status(): StatusVariant {
    if (!this.props.checkValidation) return 'neutral';

    return CHECK_STATUS[this.props.isValid ?? 'untouched'] ?? 'neutral';
  }
}
