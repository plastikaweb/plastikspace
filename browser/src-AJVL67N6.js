import {
  MatTooltipModule
} from "./chunk-BGAAMHOF.js";
import {
  MatTooltip
} from "./chunk-PWJ424TX.js";
import {
  AngularSvgIconModule,
  SvgIconComponent
} from "./chunk-DQH22YSS.js";
import {
  MatButtonModule
} from "./chunk-KK57L4IJ.js";
import {
  PushPipe
} from "./chunk-554YWAMU.js";
import {
  MatButton
} from "./chunk-CFSSY27Y.js";
import "./chunk-ISYBXL2Q.js";
import "./chunk-AKGETQ2Q.js";
import "./chunk-IMD4EZSC.js";
import "./chunk-ZGFNS6TX.js";
import "./chunk-ED5K4YN3.js";
import "./chunk-G3BYXNQW.js";
import "./chunk-WESVSVHC.js";
import "./chunk-RI7IQOPI.js";
import "./chunk-T2XAUIQZ.js";
import "./chunk-4SW3ZC2O.js";
import {
  NgTemplateOutlet
} from "./chunk-KQPJNPZP.js";
import {
  ChangeDetectionStrategy,
  Component,
  Input,
  Output,
  Pipe,
  computed,
  input,
  isObservable,
  of,
  output,
  setClassMetadata,
  ɵsetClassDebugInfo,
  ɵɵadvance,
  ɵɵattribute,
  ɵɵclassMap,
  ɵɵclassProp,
  ɵɵconditional,
  ɵɵconditionalCreate,
  ɵɵdeclareLet,
  ɵɵdefineComponent,
  ɵɵdefinePipe,
  ɵɵelement,
  ɵɵelementContainer,
  ɵɵelementContainerEnd,
  ɵɵelementContainerStart,
  ɵɵelementEnd,
  ɵɵelementStart,
  ɵɵgetCurrentView,
  ɵɵlistener,
  ɵɵnextContext,
  ɵɵpipe,
  ɵɵpipeBind1,
  ɵɵproperty,
  ɵɵreadContextLet,
  ɵɵreference,
  ɵɵrepeater,
  ɵɵrepeaterCreate,
  ɵɵrepeaterTrackByIndex,
  ɵɵresetView,
  ɵɵrestoreView,
  ɵɵsanitizeUrl,
  ɵɵstoreLet,
  ɵɵtemplate,
  ɵɵtemplateRefExtractor,
  ɵɵtext,
  ɵɵtextInterpolate
} from "./chunk-P3GBU5YI.js";

// libs/shared/button/entities/src/button.ts
function buttonHasALinkGuard(toBeDetermined) {
  return toBeDetermined.type === "link";
}

// libs/shared/util/return-as-observable-pipe/src/lib/return-as-observable.pipe.ts
var ReturnAsObservablePipe = class _ReturnAsObservablePipe {
  /**
   * @description Transforms a value or an Observable of a value into an Observable of the same type.
   * @param {unknown | Observable<unknown>} value The value or Observable to transform.
   * @returns { Observable<unknown> } An Observable of the same type as the input.
   */
  transform(value) {
    return isObservable(value) ? value : of(value);
  }
  static \u0275fac = function ReturnAsObservablePipe_Factory(__ngFactoryType__) {
    return new (__ngFactoryType__ || _ReturnAsObservablePipe)();
  };
  static \u0275pipe = /* @__PURE__ */ \u0275\u0275definePipe({ name: "returnAsObservable", type: _ReturnAsObservablePipe, pure: true });
};
(() => {
  (typeof ngDevMode === "undefined" || ngDevMode) && setClassMetadata(ReturnAsObservablePipe, [{
    type: Pipe,
    args: [{
      name: "returnAsObservable"
    }]
  }], null, null);
})();

// libs/shared/button/ui/src/lib/shared-button-ui/shared-button-ui.component.ts
function SharedButtonUiComponent_Conditional_3_ng_container_1_Template(rf, ctx) {
  if (rf & 1) {
    \u0275\u0275elementContainer(0);
  }
}
function SharedButtonUiComponent_Conditional_3_Template(rf, ctx) {
  if (rf & 1) {
    const _r1 = \u0275\u0275getCurrentView();
    \u0275\u0275elementStart(0, "button", 3);
    \u0275\u0275listener("click", function SharedButtonUiComponent_Conditional_3_Template_button_click_0_listener() {
      \u0275\u0275restoreView(_r1);
      const ctx_r1 = \u0275\u0275nextContext();
      return \u0275\u0275resetView(ctx_r1.onClick());
    });
    \u0275\u0275template(1, SharedButtonUiComponent_Conditional_3_ng_container_1_Template, 1, 0, "ng-container", 4);
    \u0275\u0275elementEnd();
  }
  if (rf & 2) {
    const ctx_r1 = \u0275\u0275nextContext();
    const content_r3 = \u0275\u0275reference(6);
    const isDisabled_r4 = \u0275\u0275readContextLet(0);
    \u0275\u0275classMap(`button--rounded ${ctx_r1.buttonConfig().classes || ""}`);
    \u0275\u0275property("disabled", isDisabled_r4)("matTooltip", ctx_r1.buttonConfig().tooltip || ctx_r1.buttonConfig().ariaLabel);
    \u0275\u0275attribute("aria-label", ctx_r1.buttonConfig().ariaLabel)("data-test", ctx_r1.buttonConfig().dataTestId);
    \u0275\u0275advance();
    \u0275\u0275property("ngTemplateOutlet", content_r3);
  }
}
function SharedButtonUiComponent_Conditional_4_ng_container_1_Template(rf, ctx) {
  if (rf & 1) {
    \u0275\u0275elementContainerStart(0);
    \u0275\u0275text(1, "button content");
    \u0275\u0275elementContainerEnd();
  }
}
function SharedButtonUiComponent_Conditional_4_Template(rf, ctx) {
  if (rf & 1) {
    \u0275\u0275elementStart(0, "a", 5);
    \u0275\u0275template(1, SharedButtonUiComponent_Conditional_4_ng_container_1_Template, 2, 0, "ng-container", 4);
    \u0275\u0275elementEnd();
  }
  if (rf & 2) {
    const ctx_r1 = \u0275\u0275nextContext();
    const content_r3 = \u0275\u0275reference(6);
    const isDisabled_r4 = \u0275\u0275readContextLet(0);
    \u0275\u0275classProp("opacity-50", isDisabled_r4)("cursor-not-allowed", isDisabled_r4);
    \u0275\u0275property("matTooltip", ctx_r1.buttonConfig().tooltip || ctx_r1.buttonConfig().ariaLabel);
    \u0275\u0275attribute("aria-label", ctx_r1.buttonConfig().ariaLabel)("href", isDisabled_r4 ? null : ctx_r1.linkHref(), \u0275\u0275sanitizeUrl)("role", isDisabled_r4 ? "link" : null)("tabindex", isDisabled_r4 ? -1 : null)("aria-disabled", isDisabled_r4 ? "true" : null)("data-test", ctx_r1.buttonConfig().dataTestId);
    \u0275\u0275advance();
    \u0275\u0275property("ngTemplateOutlet", content_r3);
  }
}
function SharedButtonUiComponent_ng_template_5_For_1_Conditional_0_Template(rf, ctx) {
  if (rf & 1) {
    \u0275\u0275elementStart(0, "span");
    \u0275\u0275text(1);
    \u0275\u0275pipe(2, "returnAsObservable");
    \u0275\u0275pipe(3, "ngrxPush");
    \u0275\u0275elementEnd();
  }
  if (rf & 2) {
    const element_r5 = \u0275\u0275nextContext().$implicit;
    \u0275\u0275advance();
    \u0275\u0275textInterpolate(\u0275\u0275pipeBind1(3, 3, \u0275\u0275pipeBind1(2, 1, element_r5.content)));
  }
}
function SharedButtonUiComponent_ng_template_5_For_1_Conditional_1_Template(rf, ctx) {
  if (rf & 1) {
    \u0275\u0275element(0, "svg-icon", 6);
    \u0275\u0275pipe(1, "returnAsObservable");
    \u0275\u0275pipe(2, "ngrxPush");
    \u0275\u0275pipe(3, "returnAsObservable");
    \u0275\u0275pipe(4, "ngrxPush");
  }
  if (rf & 2) {
    const element_r5 = \u0275\u0275nextContext().$implicit;
    \u0275\u0275property("src", \u0275\u0275pipeBind1(2, 4, \u0275\u0275pipeBind1(1, 2, element_r5.content))?.iconPath || "")("svgClass", \u0275\u0275pipeBind1(4, 8, \u0275\u0275pipeBind1(3, 6, element_r5.content))?.svgClass || "");
  }
}
function SharedButtonUiComponent_ng_template_5_For_1_Template(rf, ctx) {
  if (rf & 1) {
    \u0275\u0275conditionalCreate(0, SharedButtonUiComponent_ng_template_5_For_1_Conditional_0_Template, 4, 5, "span");
    \u0275\u0275conditionalCreate(1, SharedButtonUiComponent_ng_template_5_For_1_Conditional_1_Template, 5, 10, "svg-icon", 6);
  }
  if (rf & 2) {
    const element_r5 = ctx.$implicit;
    \u0275\u0275conditional(element_r5.type === "text" ? 0 : -1);
    \u0275\u0275advance();
    \u0275\u0275conditional(element_r5.type === "icon" ? 1 : -1);
  }
}
function SharedButtonUiComponent_ng_template_5_Template(rf, ctx) {
  if (rf & 1) {
    \u0275\u0275repeaterCreate(0, SharedButtonUiComponent_ng_template_5_For_1_Template, 2, 2, null, null, \u0275\u0275repeaterTrackByIndex);
  }
  if (rf & 2) {
    const ctx_r1 = \u0275\u0275nextContext();
    \u0275\u0275repeater(ctx_r1.buttonConfig().elements);
  }
}
var SharedButtonUiComponent = class _SharedButtonUiComponent {
  /**
   * @description A configuration object that passes a button configuration to build the button.
   * @param {ButtonConfig} config
   */
  buttonConfig = input.required(
    ...ngDevMode ? [{ debugName: "buttonConfig" }] : (
      /* istanbul ignore next */
      []
    )
  );
  /**
   * @description Computed signal that returns the link from config if it's a link type button
   */
  linkHref = computed(
    () => {
      const cfg = this.buttonConfig();
      return buttonHasALinkGuard(cfg) ? cfg.link : void 0;
    },
    ...ngDevMode ? [{ debugName: "linkHref" }] : (
      /* istanbul ignore next */
      []
    )
  );
  /**
   * @description Emits the attached button action on button click.
   */
  sendAction = output();
  onClick() {
    if (!buttonHasALinkGuard(this.buttonConfig())) {
      const action = this.buttonConfig().doAction?.();
      if (action) {
        this.sendAction.emit(() => action);
      }
    }
  }
  static \u0275fac = function SharedButtonUiComponent_Factory(__ngFactoryType__) {
    return new (__ngFactoryType__ || _SharedButtonUiComponent)();
  };
  static \u0275cmp = /* @__PURE__ */ \u0275\u0275defineComponent({ type: _SharedButtonUiComponent, selectors: [["plastik-shared-button"]], inputs: { buttonConfig: [1, "buttonConfig"] }, outputs: { sendAction: "sendAction" }, decls: 7, vars: 7, consts: [["content", ""], ["type", "button", "matButton", "", 3, "class", "disabled", "matTooltip"], ["target", "_blank", "rel", "noopener noreferrer", 1, "block", 3, "opacity-50", "cursor-not-allowed", "matTooltip"], ["type", "button", "matButton", "", 3, "click", "disabled", "matTooltip"], [4, "ngTemplateOutlet"], ["target", "_blank", "rel", "noopener noreferrer", 1, "block", 3, "matTooltip"], ["aria-hidden", "true", 3, "src", "svgClass"]], template: function SharedButtonUiComponent_Template(rf, ctx) {
    if (rf & 1) {
      \u0275\u0275declareLet(0);
      \u0275\u0275pipe(1, "returnAsObservable");
      \u0275\u0275pipe(2, "ngrxPush");
      \u0275\u0275conditionalCreate(3, SharedButtonUiComponent_Conditional_3_Template, 2, 7, "button", 1);
      \u0275\u0275conditionalCreate(4, SharedButtonUiComponent_Conditional_4_Template, 2, 12, "a", 2);
      \u0275\u0275template(5, SharedButtonUiComponent_ng_template_5_Template, 2, 0, "ng-template", null, 0, \u0275\u0275templateRefExtractor);
    }
    if (rf & 2) {
      \u0275\u0275storeLet(\u0275\u0275pipeBind1(2, 4, \u0275\u0275pipeBind1(1, 2, ctx.buttonConfig().disabled)) || false);
      \u0275\u0275advance(3);
      \u0275\u0275conditional(ctx.buttonConfig().type === "button" ? 3 : -1);
      \u0275\u0275advance();
      \u0275\u0275conditional(ctx.buttonConfig().type === "link" ? 4 : -1);
    }
  }, dependencies: [
    NgTemplateOutlet,
    MatButtonModule,
    MatButton,
    MatTooltipModule,
    MatTooltip,
    AngularSvgIconModule,
    SvgIconComponent,
    PushPipe,
    ReturnAsObservablePipe
  ], encapsulation: 2 });
};
(() => {
  (typeof ngDevMode === "undefined" || ngDevMode) && setClassMetadata(SharedButtonUiComponent, [{
    type: Component,
    args: [{ selector: "plastik-shared-button", imports: [
      NgTemplateOutlet,
      PushPipe,
      MatButtonModule,
      MatTooltipModule,
      AngularSvgIconModule,
      ReturnAsObservablePipe
    ], changeDetection: ChangeDetectionStrategy.OnPush, template: `@let isDisabled = (buttonConfig().disabled | returnAsObservable | ngrxPush) || false;

@if (buttonConfig().type === 'button') {
  <button
    type="button"
    matButton
    [class]="\`button--rounded \${buttonConfig().classes || ''}\`"
    [disabled]="isDisabled"
    [attr.aria-label]="buttonConfig().ariaLabel"
    [matTooltip]="buttonConfig().tooltip || buttonConfig().ariaLabel"
    [attr.data-test]="buttonConfig().dataTestId"
    (click)="onClick()">
    <ng-container *ngTemplateOutlet="content"></ng-container>
  </button>
}

@if (buttonConfig().type === 'link') {
  <a
    class="block"
    target="_blank"
    rel="noopener noreferrer"
    [class.opacity-50]="isDisabled"
    [class.cursor-not-allowed]="isDisabled"
    [attr.aria-label]="buttonConfig().ariaLabel"
    [matTooltip]="buttonConfig().tooltip || buttonConfig().ariaLabel"
    [attr.href]="isDisabled ? null : linkHref()"
    [attr.role]="isDisabled ? 'link' : null"
    [attr.tabindex]="isDisabled ? -1 : null"
    [attr.aria-disabled]="isDisabled ? 'true' : null"
    [attr.data-test]="buttonConfig().dataTestId">
    <ng-container *ngTemplateOutlet="content">button content</ng-container>
  </a>
}

<ng-template #content>
  @for (element of buttonConfig().elements; track $index) {
    @if (element.type === 'text') {
      <span>{{ element.content | returnAsObservable | ngrxPush }}</span>
    }
    @if (element.type === 'icon') {
      <svg-icon
        aria-hidden="true"
        [src]="(element.content | returnAsObservable | ngrxPush)?.iconPath || ''"
        [svgClass]="(element.content | returnAsObservable | ngrxPush)?.svgClass || ''"></svg-icon>
    }
  }
</ng-template>
` }]
  }], null, { buttonConfig: [{ type: Input, args: [{ isSignal: true, alias: "buttonConfig", required: true }] }], sendAction: [{ type: Output, args: ["sendAction"] }] });
})();
(() => {
  (typeof ngDevMode === "undefined" || ngDevMode) && \u0275setClassDebugInfo(SharedButtonUiComponent, { className: "SharedButtonUiComponent", filePath: "libs/shared/button/ui/src/lib/shared-button-ui/shared-button-ui.component.ts", lineNumber: 24 });
})();
export {
  SharedButtonUiComponent
};
//# debugId=aca8b408-ea35-5a96-a551-8c00cf5b7fe1
//# sourceMappingURL=src-AJVL67N6.js.map
