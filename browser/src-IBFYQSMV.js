import {
  MAT_SNACK_BAR_DATA,
  MAT_SNACK_BAR_DEFAULT_OPTIONS,
  MatSnackBar,
  MatSnackBarAction,
  MatSnackBarActions,
  MatSnackBarLabel,
  MatSnackBarRef
} from "./chunk-XWTNDNI4.js";
import {
  MatIcon,
  MatIconModule
} from "./chunk-IG63OAUW.js";
import {
  MatButton
} from "./chunk-JQRNUPRJ.js";
import "./chunk-K2G63FSM.js";
import "./chunk-2LIAZBCI.js";
import "./chunk-7VXEND2N.js";
import {
  TranslatePipe
} from "./chunk-7CTWVXYE.js";
import {
  toSignal
} from "./chunk-FLMLXUTE.js";
import "./chunk-JS5756S3.js";
import "./chunk-ED5K4YN3.js";
import "./chunk-IX7KKXI3.js";
import "./chunk-J2PUQGRZ.js";
import "./chunk-HSW6OA2G.js";
import "./chunk-PREBHYAZ.js";
import "./chunk-3MWV7RKV.js";
import {
  ChangeDetectionStrategy,
  Component,
  DOCUMENT,
  DestroyRef,
  Directive,
  EMPTY,
  Input,
  Output,
  __objRest,
  __spreadValues,
  computed,
  effect,
  inject,
  input,
  output,
  setClassMetadata,
  signal,
  ɵsetClassDebugInfo,
  ɵɵadvance,
  ɵɵattribute,
  ɵɵconditional,
  ɵɵconditionalCreate,
  ɵɵdefineComponent,
  ɵɵdefineDirective,
  ɵɵelementEnd,
  ɵɵelementStart,
  ɵɵgetCurrentView,
  ɵɵlistener,
  ɵɵnextContext,
  ɵɵpipe,
  ɵɵpipeBind1,
  ɵɵpipeBind2,
  ɵɵresetView,
  ɵɵresolveDocument,
  ɵɵrestoreView,
  ɵɵtext,
  ɵɵtextInterpolate,
  ɵɵtextInterpolate1
} from "./chunk-RBD4YPBD.js";

// libs/shared/notification/ui/mat-snackbar/src/lib/notification-ui-mat-snackbar/notification-ui-mat-snackbar.component.ts
function NotificationUiMatSnackbarComponent_Conditional_2_Template(rf, ctx) {
  if (rf & 1) {
    \u0275\u0275elementStart(0, "mat-icon", 2);
    \u0275\u0275text(1);
    \u0275\u0275elementEnd();
  }
  if (rf & 2) {
    \u0275\u0275advance();
    \u0275\u0275textInterpolate(ctx);
  }
}
function NotificationUiMatSnackbarComponent_Conditional_5_Template(rf, ctx) {
  if (rf & 1) {
    const _r1 = \u0275\u0275getCurrentView();
    \u0275\u0275elementStart(0, "button", 5);
    \u0275\u0275listener("click", function NotificationUiMatSnackbarComponent_Conditional_5_Template_button_click_0_listener() {
      \u0275\u0275restoreView(_r1);
      const ctx_r1 = \u0275\u0275nextContext();
      return \u0275\u0275resetView(ctx_r1.dismiss());
    });
    \u0275\u0275text(1);
    \u0275\u0275elementEnd();
  }
  if (rf & 2) {
    const ctx_r1 = \u0275\u0275nextContext();
    \u0275\u0275attribute("aria-label", ctx_r1.data.ariaLabel);
    \u0275\u0275advance();
    \u0275\u0275textInterpolate1(" ", ctx, " ");
  }
}
var NotificationUiMatSnackbarComponent = class _NotificationUiMatSnackbarComponent {
  #snackBarRef = inject(MatSnackBarRef);
  data = inject(MAT_SNACK_BAR_DATA);
  dismiss() {
    this.#snackBarRef.dismiss();
  }
  static \u0275fac = function NotificationUiMatSnackbarComponent_Factory(__ngFactoryType__) {
    return new (__ngFactoryType__ || _NotificationUiMatSnackbarComponent)();
  };
  static \u0275cmp = /* @__PURE__ */ \u0275\u0275defineComponent({ type: _NotificationUiMatSnackbarComponent, selectors: [["plastik-shared-notification-ui-mat-snackbar"]], decls: 6, vars: 3, consts: [[1, "gap-sm", "flex", "flex-row", "items-center", "justify-between"], ["matSnackBarLabel", "", 1, "gap-sm", "flex", "flex-row", "items-center", "justify-start"], ["aria-hidden", "true", 1, "basis-5", "md:basis-2"], [1, "text-balance"], ["type", "button", "matButton", "", "matSnackBarAction", ""], ["type", "button", "matButton", "", "matSnackBarAction", "", 3, "click"]], template: function NotificationUiMatSnackbarComponent_Template(rf, ctx) {
    if (rf & 1) {
      \u0275\u0275elementStart(0, "div", 0)(1, "div", 1);
      \u0275\u0275conditionalCreate(2, NotificationUiMatSnackbarComponent_Conditional_2_Template, 2, 1, "mat-icon", 2);
      \u0275\u0275elementStart(3, "p", 3);
      \u0275\u0275text(4);
      \u0275\u0275elementEnd()();
      \u0275\u0275conditionalCreate(5, NotificationUiMatSnackbarComponent_Conditional_5_Template, 2, 2, "button", 4);
      \u0275\u0275elementEnd();
    }
    if (rf & 2) {
      let tmp_0_0;
      let tmp_2_0;
      \u0275\u0275advance(2);
      \u0275\u0275conditional((tmp_0_0 = ctx.data.icon) ? 2 : -1, tmp_0_0);
      \u0275\u0275advance(2);
      \u0275\u0275textInterpolate(ctx.data.message);
      \u0275\u0275advance();
      \u0275\u0275conditional((tmp_2_0 = ctx.data.action) ? 5 : -1, tmp_2_0);
    }
  }, dependencies: [MatIconModule, MatIcon], encapsulation: 2 });
};
(() => {
  (typeof ngDevMode === "undefined" || ngDevMode) && setClassMetadata(NotificationUiMatSnackbarComponent, [{
    type: Component,
    args: [{ selector: "plastik-shared-notification-ui-mat-snackbar", imports: [MatIconModule], changeDetection: ChangeDetectionStrategy.OnPush, template: '<div class="gap-sm flex flex-row items-center justify-between">\n  <div class="gap-sm flex flex-row items-center justify-start" matSnackBarLabel>\n    @if (data.icon; as icon) {\n      <mat-icon aria-hidden="true" class="basis-5 md:basis-2">{{ icon }}</mat-icon>\n    }\n    <p class="text-balance">{{ data.message }}</p>\n  </div>\n  @if (data.action; as action) {\n    <button\n      type="button"\n      matButton\n      matSnackBarAction\n      [attr.aria-label]="data.ariaLabel"\n      (click)="dismiss()">\n      {{ action }}\n    </button>\n  }\n</div>\n' }]
  }], null, null);
})();
(() => {
  (typeof ngDevMode === "undefined" || ngDevMode) && \u0275setClassDebugInfo(NotificationUiMatSnackbarComponent, { className: "NotificationUiMatSnackbarComponent", filePath: "libs/shared/notification/ui/mat-snackbar/src/lib/notification-ui-mat-snackbar/notification-ui-mat-snackbar.component.ts", lineNumber: 12 });
})();

// libs/shared/notification/ui/mat-snackbar/src/lib/notification-ui-mat-snackbar/notification-ui-mat-snackbar.directive.ts
var NotificationUiMatSnackbarDirective = class _NotificationUiMatSnackbarDirective {
  plastikSnackbar = input(
    null,
    ...ngDevMode ? [{ debugName: "plastikSnackbar" }] : (
      /* istanbul ignore next */
      []
    )
  );
  sendDismiss = output();
  #snackBar = inject(MatSnackBar);
  #defaultSnackBarConfig = inject(MAT_SNACK_BAR_DEFAULT_OPTIONS);
  #currentSnackBarRef;
  afterDismissed = toSignal(this.#currentSnackBarRef?.afterDismissed() || EMPTY);
  constructor() {
    effect(() => {
      const notification = this.plastikSnackbar();
      if (notification) {
        this.open(notification);
      } else {
        this.dismissCurrentSnackBar();
      }
    });
    if (this.afterDismissed()) {
      this.sendDismiss.emit();
      this.#currentSnackBarRef = void 0;
    }
  }
  ngOnDestroy() {
    this.dismissCurrentSnackBar();
  }
  dismissCurrentSnackBar() {
    if (this.#currentSnackBarRef) {
      this.#currentSnackBarRef?.dismiss();
      this.#currentSnackBarRef = void 0;
    }
  }
  open(config) {
    this.dismissCurrentSnackBar();
    const finalConfig = __spreadValues(__spreadValues({}, this.#defaultSnackBarConfig), config);
    const snackBarConfig = __spreadValues(__spreadValues({}, this.addNotificationMatSnackBarConfig(finalConfig)), this.addTypeStyling(finalConfig));
    this.#currentSnackBarRef = this.#snackBar.openFromComponent(NotificationUiMatSnackbarComponent, snackBarConfig);
  }
  addNotificationMatSnackBarConfig(_a) {
    var _b = _a, { duration, verticalPosition, horizontalPosition } = _b, data = __objRest(_b, ["duration", "verticalPosition", "horizontalPosition"]);
    return {
      duration,
      verticalPosition,
      horizontalPosition,
      data
    };
  }
  addTypeStyling({ containerClass, type }) {
    return {
      panelClass: [...containerClass || "", "message-box", `message-box-${type}`]
    };
  }
  static \u0275fac = function NotificationUiMatSnackbarDirective_Factory(__ngFactoryType__) {
    return new (__ngFactoryType__ || _NotificationUiMatSnackbarDirective)();
  };
  static \u0275dir = /* @__PURE__ */ \u0275\u0275defineDirective({ type: _NotificationUiMatSnackbarDirective, selectors: [["", "plastikSnackbar", ""]], inputs: { plastikSnackbar: [1, "plastikSnackbar"] }, outputs: { sendDismiss: "sendDismiss" } });
};
(() => {
  (typeof ngDevMode === "undefined" || ngDevMode) && setClassMetadata(NotificationUiMatSnackbarDirective, [{
    type: Directive,
    args: [{
      selector: "[plastikSnackbar]"
    }]
  }], () => [], { plastikSnackbar: [{ type: Input, args: [{ isSignal: true, alias: "plastikSnackbar", required: false }] }], sendDismiss: [{ type: Output, args: ["sendDismiss"] }] });
})();

// libs/shared/notification/ui/mat-snackbar/src/lib/undo-snack-bar/undo-snack-bar.component.ts
var UNDO_SNACK_BAR_DURATION = 6e3;
function isTyping(target) {
  return target instanceof HTMLElement && (target.isContentEditable || target.matches("input, textarea, select"));
}
var UndoSnackBarComponent = class _UndoSnackBarComponent {
  #snackBarRef = inject(MatSnackBarRef);
  /** The translation key of what the snackbar says; set by whoever opens it. */
  messageKey = signal(
    "",
    ...ngDevMode ? [{ debugName: "messageKey" }] : (
      /* istanbul ignore next */
      []
    )
  );
  /** The values the text of `messageKey` takes, when it has any. */
  messageParams = signal(
    {},
    ...ngDevMode ? [{ debugName: "messageParams" }] : (
      /* istanbul ignore next */
      []
    )
  );
  /** The translation key of the button, for a notice that undoes something with a name of its own. */
  actionKey = signal(
    "common.undo.action",
    ...ngDevMode ? [{ debugName: "actionKey" }] : (
      /* istanbul ignore next */
      []
    )
  );
  /** The translation keys of what a screen reader hears about the shortcut, for a button with another text. */
  shortcutKeys = signal(
    {
      control: "common.undo.shortcut",
      command: "common.undo.shortcutMac"
    },
    ...ngDevMode ? [{ debugName: "shortcutKeys" }] : (
      /* istanbul ignore next */
      []
    )
  );
  #isMac = /Mac|iPhone|iPad/.test(inject(DOCUMENT).defaultView?.navigator.userAgent ?? "");
  /** The shortcut as this keyboard names it: Command on a Mac, Control anywhere else. */
  shortcutKey = computed(
    () => {
      const { control, command } = this.shortcutKeys();
      return this.#isMac ? command : control;
    },
    ...ngDevMode ? [{ debugName: "shortcutKey" }] : (
      /* istanbul ignore next */
      []
    )
  );
  #remaining = UNDO_SNACK_BAR_DURATION;
  #startedAt = 0;
  #timer = null;
  #isHovered = false;
  #hasFocus = false;
  constructor() {
    this.#resume();
    inject(DestroyRef).onDestroy(() => this.#pause());
  }
  /** Closes the snackbar as undone. */
  undo() {
    this.#snackBarRef.dismissWithAction();
  }
  /**
   * Stops the countdown while the pointer is over the snackbar.
   * @param {boolean} isHovered Whether the pointer is over it.
   */
  onHover(isHovered) {
    this.#isHovered = isHovered;
    this.#sync();
  }
  /**
   * Stops the countdown while the focus is inside the snackbar.
   * @param {boolean} hasFocus Whether the focus is inside it.
   */
  onFocus(hasFocus) {
    this.#hasFocus = hasFocus;
    this.#sync();
  }
  /**
   * Undoes on Control+Z or Command+Z, unless the person is typing in a field.
   * @param {KeyboardEvent} event The key press, anywhere in the page.
   */
  onKeydown(event) {
    const isUndoShortcut = (event.ctrlKey || event.metaKey) && !event.altKey && !event.shiftKey && event.key.toLowerCase() === "z";
    if (isUndoShortcut && !isTyping(event.target)) {
      event.preventDefault();
      this.undo();
    }
  }
  #sync() {
    if (this.#isHovered || this.#hasFocus) {
      this.#pause();
    } else {
      this.#resume();
    }
  }
  /** Starts the countdown again with the time that was left. */
  #resume() {
    if (this.#timer === null) {
      this.#startedAt = Date.now();
      this.#timer = setTimeout(() => this.#snackBarRef.dismiss(), this.#remaining);
    }
  }
  /** Stops the countdown and keeps the time that is left. */
  #pause() {
    if (this.#timer !== null) {
      clearTimeout(this.#timer);
      this.#timer = null;
      this.#remaining = Math.max(0, this.#remaining - (Date.now() - this.#startedAt));
    }
  }
  static \u0275fac = function UndoSnackBarComponent_Factory(__ngFactoryType__) {
    return new (__ngFactoryType__ || _UndoSnackBarComponent)();
  };
  static \u0275cmp = /* @__PURE__ */ \u0275\u0275defineComponent({ type: _UndoSnackBarComponent, selectors: [["plastik-undo-snack-bar"]], hostBindings: function UndoSnackBarComponent_HostBindings(rf, ctx) {
    if (rf & 1) {
      \u0275\u0275listener("mouseenter", function UndoSnackBarComponent_mouseenter_HostBindingHandler() {
        return ctx.onHover(true);
      })("mouseleave", function UndoSnackBarComponent_mouseleave_HostBindingHandler() {
        return ctx.onHover(false);
      })("focusin", function UndoSnackBarComponent_focusin_HostBindingHandler() {
        return ctx.onFocus(true);
      })("focusout", function UndoSnackBarComponent_focusout_HostBindingHandler() {
        return ctx.onFocus(false);
      })("keydown", function UndoSnackBarComponent_keydown_HostBindingHandler($event) {
        return ctx.onKeydown($event);
      }, \u0275\u0275resolveDocument);
    }
  }, decls: 10, vars: 10, consts: [["matSnackBarLabel", ""], [1, "cdk-visually-hidden"], ["matSnackBarActions", ""], ["matButton", "", "matSnackBarAction", "", "type", "button", "aria-keyshortcuts", "Control+Z Meta+Z", 3, "click"]], template: function UndoSnackBarComponent_Template(rf, ctx) {
    if (rf & 1) {
      \u0275\u0275elementStart(0, "div", 0);
      \u0275\u0275text(1);
      \u0275\u0275pipe(2, "translate");
      \u0275\u0275elementStart(3, "span", 1);
      \u0275\u0275text(4);
      \u0275\u0275pipe(5, "translate");
      \u0275\u0275elementEnd()();
      \u0275\u0275elementStart(6, "div", 2)(7, "button", 3);
      \u0275\u0275listener("click", function UndoSnackBarComponent_Template_button_click_7_listener() {
        return ctx.undo();
      });
      \u0275\u0275text(8);
      \u0275\u0275pipe(9, "translate");
      \u0275\u0275elementEnd()();
    }
    if (rf & 2) {
      \u0275\u0275advance();
      \u0275\u0275textInterpolate1(" ", \u0275\u0275pipeBind2(2, 3, ctx.messageKey(), ctx.messageParams()), " ");
      \u0275\u0275advance(3);
      \u0275\u0275textInterpolate(\u0275\u0275pipeBind1(5, 6, ctx.shortcutKey()));
      \u0275\u0275advance(4);
      \u0275\u0275textInterpolate1(" ", \u0275\u0275pipeBind1(9, 8, ctx.actionKey()), " ");
    }
  }, dependencies: [MatButton, MatSnackBarAction, MatSnackBarActions, MatSnackBarLabel, TranslatePipe], styles: ["\n[_nghost-%COMP%] {\n  display: flex;\n}\n/*# sourceMappingURL=undo-snack-bar.component.css.map */"] });
};
(() => {
  (typeof ngDevMode === "undefined" || ngDevMode) && setClassMetadata(UndoSnackBarComponent, [{
    type: Component,
    args: [{ selector: "plastik-undo-snack-bar", imports: [MatButton, MatSnackBarAction, MatSnackBarActions, MatSnackBarLabel, TranslatePipe], template: `
    <div matSnackBarLabel>
      {{ messageKey() | translate: messageParams() }}
      <span class="cdk-visually-hidden">{{ shortcutKey() | translate }}</span>
    </div>
    <div matSnackBarActions>
      <button
        matButton
        matSnackBarAction
        type="button"
        aria-keyshortcuts="Control+Z Meta+Z"
        (click)="undo()">
        {{ actionKey() | translate }}
      </button>
    </div>
  `, host: {
      "(mouseenter)": "onHover(true)",
      "(mouseleave)": "onHover(false)",
      "(focusin)": "onFocus(true)",
      "(focusout)": "onFocus(false)",
      "(document:keydown)": "onKeydown($event)"
    }, changeDetection: ChangeDetectionStrategy.OnPush, styles: ["/* angular:styles/component:scss;5874267e9f57da5f;/home/runner/work/plastikspace/plastikspace/libs/shared/notification/ui/mat-snackbar/src/lib/undo-snack-bar/undo-snack-bar.component.ts */\n:host {\n  display: flex;\n}\n/*# sourceMappingURL=undo-snack-bar.component.css.map */\n"] }]
  }], () => [], null);
})();
(() => {
  (typeof ngDevMode === "undefined" || ngDevMode) && \u0275setClassDebugInfo(UndoSnackBarComponent, { className: "UndoSnackBarComponent", filePath: "libs/shared/notification/ui/mat-snackbar/src/lib/undo-snack-bar/undo-snack-bar.component.ts", lineNumber: 78 });
})();
export {
  NotificationUiMatSnackbarDirective,
  UNDO_SNACK_BAR_DURATION,
  UndoSnackBarComponent
};
//# debugId=206eccbf-0308-5a2d-bb85-7c254621d4b5
//# sourceMappingURL=src-IBFYQSMV.js.map
