import {
  DEFAULT_TABLE_CONFIG,
  ErrorStateMatcher,
  FORM_FIELD,
  MAT_FORM_FIELD,
  MAT_INPUT_VALUE_ACCESSOR,
  MAT_PAGINATOR_DEFAULT_OPTIONS,
  MatCheckbox,
  MatCheckboxModule,
  MatError,
  MatFormField,
  MatFormFieldControl,
  MatFormFieldModule,
  MatHint,
  MatInput,
  MatInputModule,
  MatLabel,
  MatOptgroup,
  MatOption,
  MatPrefix,
  MatPseudoCheckbox,
  MatRadioButton,
  MatRadioGroup,
  MatRadioModule,
  MatSelect,
  MatSelectModule,
  MatSelectTrigger,
  MatSuffix,
  _ErrorStateTracker,
  deepClone
} from "./chunk-FC5BHGL3.js";
import {
  NasaImagesFacade
} from "./chunk-7LTICA7K.js";
import {
  MatTooltip
} from "./chunk-MLQGNHCM.js";
import {
  NotificationConfigService,
  notificationStore
} from "./chunk-I5CKIEPU.js";
import {
  AbstractControl,
  ControlContainer,
  DefaultValueAccessor,
  FormControl,
  FormControlDirective,
  FormGroup,
  FormGroupDirective,
  FormsModule,
  NG_VALIDATORS,
  NG_VALUE_ACCESSOR,
  NgControl,
  NgControlStatus,
  NgControlStatusGroup,
  NgForm,
  NumberValueAccessor,
  ReactiveFormsModule,
  RequiredValidator,
  UntypedFormArray,
  UntypedFormControl,
  UntypedFormGroup,
  Validators,
  ɵNgNoValidate
} from "./chunk-3N4HGYRG.js";
import {
  Actions,
  BaseDataService,
  ENVIRONMENT_WITH_API,
  NavigationFilterService,
  activityStore,
  concatLatestFrom,
  createDataGetListServiceToken,
  createEffect,
  ofType,
  provideEffects,
  routerActions,
  selectRouteQueryParams
} from "./chunk-JJHABOTQ.js";
import "./chunk-LA7NMZJN.js";
import {
  MatButtonModule,
  MatIconButton
} from "./chunk-VE25V7C5.js";
import {
  LetDirective,
  PushPipe,
  Store,
  createActionGroup,
  createFeature,
  createReducer,
  createSelector,
  emptyProps,
  on,
  props,
  provideState,
  select
} from "./chunk-HISDQ7XE.js";
import "./chunk-74TXD5VX.js";
import {
  MatIcon,
  MatIconModule
} from "./chunk-RO5O472E.js";
import {
  CdkScrollableModule,
  FlexibleConnectedPositionStrategy,
  MatButton,
  MatRipple,
  OverlayConfig,
  OverlayModule,
  coerceStringArray,
  createBlockScrollStrategy,
  createFlexibleConnectedPositionStrategy,
  createGlobalPositionStrategy,
  createOverlayRef,
  createRepositionScrollStrategy
} from "./chunk-IBBCBALK.js";
import {
  BACKSPACE,
  CdkMonitorFocus,
  CdkPortalOutlet,
  CdkTrapFocus,
  ComponentPortal,
  DOWN_ARROW,
  END,
  ENTER,
  ESCAPE,
  FocusMonitor,
  HOME,
  LEFT_ARROW,
  LiveAnnouncer,
  PAGE_DOWN,
  PAGE_UP,
  RIGHT_ARROW,
  SPACE,
  TemplatePortal,
  UP_ARROW,
  _IdGenerator,
  _StructuralStylesLoader,
  _animationsDisabled,
  hasModifierKey
} from "./chunk-YWG4LIT7.js";
import {
  _VisuallyHiddenLoader
} from "./chunk-R7CSKSFK.js";
import {
  DomSanitizer,
  HttpClient,
  HttpParams
} from "./chunk-CWW5W2PD.js";
import "./chunk-WQT73U7Y.js";
import {
  _getFocusedElementPierceShadowDom
} from "./chunk-ED5K4YN3.js";
import {
  BidiModule,
  Directionality
} from "./chunk-JAC2726G.js";
import {
  TranslatePipe
} from "./chunk-HK6K5OSU.js";
import {
  toSignal
} from "./chunk-7D6G5AHV.js";
import {
  CdkTextareaAutosize
} from "./chunk-3TBJBZ3O.js";
import "./chunk-3CWM42VO.js";
import {
  _CdkPrivateStyleLoader
} from "./chunk-3EF2XVYZ.js";
import {
  Platform
} from "./chunk-NRFBIYWQ.js";
import {
  AsyncPipe,
  CommonModule,
  NgOptimizedImage,
  NgTemplateOutlet
} from "./chunk-6HAVBCGM.js";
import {
  BehaviorSubject,
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  ComponentRef$1,
  ContentChild,
  ContentChildren,
  DOCUMENT,
  DestroyRef,
  Directive,
  ElementRef,
  EventEmitter,
  HostAttributeToken,
  Inject,
  Injectable,
  InjectionToken,
  Injector,
  Input,
  LOCALE_ID,
  NO_ERRORS_SCHEMA,
  NgModule,
  NgZone,
  NoopNgZone,
  Observable,
  Optional,
  Output,
  PendingTasks,
  Pipe,
  Renderer2,
  ReplaySubject,
  Service,
  Subject,
  Subscription,
  TemplateRef,
  Type,
  VERSION,
  Version,
  ViewChild,
  ViewChildren,
  ViewContainerRef,
  ViewEncapsulation,
  __objRest,
  __restKey,
  __spreadProps,
  __spreadValues,
  afterNextRender,
  booleanAttribute,
  catchError,
  combineLatest,
  computed,
  debounceTime,
  defer,
  distinctUntilChanged,
  effect,
  exhaustMap,
  filter,
  finalize,
  forwardRef,
  inject,
  input,
  isDevMode,
  isObservable,
  isSignal,
  isWritableSignal,
  linkedSignal,
  makeEnvironmentProviders,
  map,
  merge,
  of,
  output,
  runInInjectionContext,
  scan,
  setClassMetadata,
  setClassMetadataAsync,
  share,
  signal,
  skip,
  startWith,
  switchMap,
  take,
  tap,
  timer,
  untracked,
  viewChild,
  ɵsetClassDebugInfo,
  ɵɵInheritDefinitionFeature,
  ɵɵNgOnChangesFeature,
  ɵɵProvidersFeature,
  ɵɵadvance,
  ɵɵariaProperty,
  ɵɵattribute,
  ɵɵclassMap,
  ɵɵclassProp,
  ɵɵconditional,
  ɵɵconditionalCreate,
  ɵɵcontentQuery,
  ɵɵcontrol,
  ɵɵcontrolCreate,
  ɵɵdeclareLet,
  ɵɵdefer,
  ɵɵdeferOnIdle,
  ɵɵdefineComponent,
  ɵɵdefineDirective,
  ɵɵdefineInjectable,
  ɵɵdefineInjector,
  ɵɵdefineNgModule,
  ɵɵdefinePipe,
  ɵɵdefineService,
  ɵɵdirectiveInject,
  ɵɵdomElement,
  ɵɵdomElementEnd,
  ɵɵdomElementStart,
  ɵɵdomListener,
  ɵɵdomProperty,
  ɵɵdomTemplate,
  ɵɵelement,
  ɵɵelementContainer,
  ɵɵelementContainerEnd,
  ɵɵelementContainerStart,
  ɵɵelementEnd,
  ɵɵelementStart,
  ɵɵgetCurrentView,
  ɵɵgetInheritedFactory,
  ɵɵinject,
  ɵɵinvalidFactory,
  ɵɵlistener,
  ɵɵloadQuery,
  ɵɵnamespaceHTML,
  ɵɵnamespaceSVG,
  ɵɵnextContext,
  ɵɵpipe,
  ɵɵpipeBind1,
  ɵɵpipeBind2,
  ɵɵprojection,
  ɵɵprojectionDef,
  ɵɵproperty,
  ɵɵpureFunction0,
  ɵɵpureFunction1,
  ɵɵpureFunction2,
  ɵɵpureFunction3,
  ɵɵqueryAdvance,
  ɵɵqueryRefresh,
  ɵɵreadContextLet,
  ɵɵreference,
  ɵɵrepeater,
  ɵɵrepeaterCreate,
  ɵɵrepeaterTrackByIndex,
  ɵɵresetView,
  ɵɵrestoreView,
  ɵɵsanitizeHtml,
  ɵɵstoreLet,
  ɵɵstyleProp,
  ɵɵtemplate,
  ɵɵtemplateRefExtractor,
  ɵɵtext,
  ɵɵtextInterpolate,
  ɵɵtextInterpolate1,
  ɵɵtextInterpolate2,
  ɵɵtwoWayBindingSet,
  ɵɵtwoWayListener,
  ɵɵtwoWayProperty,
  ɵɵviewQuery,
  ɵɵviewQuerySignal
} from "./chunk-66KNRHTA.js";

// libs/nasa-images/search/data-access/src/lib/+state/nasa-images.actions.ts
var nasaImagesPageActions = createActionGroup({
  source: "NasaImages/Page",
  events: {
    Load: props(),
    "Clean Up": emptyProps()
  }
});
var nasaImagesAPIActions = createActionGroup({
  source: "NasaImages/API",
  events: {
    "Load Success": props(),
    "Load Failure": props()
  }
});

// node_modules/@ngrx/entity/fesm2022/ngrx-entity.mjs
function getInitialEntityState() {
  return {
    ids: [],
    entities: {}
  };
}
function createInitialStateFactory() {
  function getInitialState(additionalState = {}) {
    return Object.assign(getInitialEntityState(), additionalState);
  }
  return { getInitialState };
}
function createSelectorsFactory() {
  function getSelectors(selectState) {
    const selectIds = (state) => state.ids;
    const selectEntities = (state) => state.entities;
    const selectAll = createSelector(selectIds, selectEntities, (ids, entities) => ids.map((id2) => entities[id2]));
    const selectTotal = createSelector(selectIds, (ids) => ids.length);
    if (!selectState) {
      return {
        selectIds,
        selectEntities,
        selectAll,
        selectTotal
      };
    }
    return {
      selectIds: createSelector(selectState, selectIds),
      selectEntities: createSelector(selectState, selectEntities),
      selectAll: createSelector(selectState, selectAll),
      selectTotal: createSelector(selectState, selectTotal)
    };
  }
  return { getSelectors };
}
var DidMutate;
(function(DidMutate2) {
  DidMutate2[DidMutate2["EntitiesOnly"] = 0] = "EntitiesOnly";
  DidMutate2[DidMutate2["Both"] = 1] = "Both";
  DidMutate2[DidMutate2["None"] = 2] = "None";
})(DidMutate || (DidMutate = {}));
function createStateOperator(mutator) {
  return function operation(arg, state) {
    const clonedEntityState = {
      ids: [...state.ids],
      entities: __spreadValues({}, state.entities)
    };
    const didMutate = mutator(arg, clonedEntityState);
    if (didMutate === DidMutate.Both) {
      return Object.assign({}, state, clonedEntityState);
    }
    if (didMutate === DidMutate.EntitiesOnly) {
      return __spreadProps(__spreadValues({}, state), {
        entities: clonedEntityState.entities
      });
    }
    return state;
  };
}
function selectIdValue(entity, selectId) {
  const key = selectId(entity);
  if (isDevMode() && key === void 0) {
    console.warn("@ngrx/entity: The entity passed to the `selectId` implementation returned undefined.", "You should probably provide your own `selectId` implementation.", "The entity that was passed:", entity, "The `selectId` implementation:", selectId.toString());
  }
  return key;
}
function createUnsortedStateAdapter(selectId) {
  function addOneMutably(entity, state) {
    const key = selectIdValue(entity, selectId);
    if (key in state.entities) {
      return DidMutate.None;
    }
    state.ids.push(key);
    state.entities[key] = entity;
    return DidMutate.Both;
  }
  function addManyMutably(entities, state) {
    let didMutate = false;
    for (const entity of entities) {
      didMutate = addOneMutably(entity, state) !== DidMutate.None || didMutate;
    }
    return didMutate ? DidMutate.Both : DidMutate.None;
  }
  function setAllMutably(entities, state) {
    state.ids = [];
    state.entities = {};
    addManyMutably(entities, state);
    return DidMutate.Both;
  }
  function setOneMutably(entity, state) {
    const key = selectIdValue(entity, selectId);
    if (key in state.entities) {
      state.entities[key] = entity;
      return DidMutate.EntitiesOnly;
    }
    state.ids.push(key);
    state.entities[key] = entity;
    return DidMutate.Both;
  }
  function setManyMutably(entities, state) {
    const didMutateSetOne = entities.map((entity) => setOneMutably(entity, state));
    switch (true) {
      case didMutateSetOne.some((didMutate) => didMutate === DidMutate.Both):
        return DidMutate.Both;
      case didMutateSetOne.some((didMutate) => didMutate === DidMutate.EntitiesOnly):
        return DidMutate.EntitiesOnly;
      default:
        return DidMutate.None;
    }
  }
  function removeOneMutably(key, state) {
    return removeManyMutably([key], state);
  }
  function removeManyMutably(keysOrPredicate, state) {
    const keys = keysOrPredicate instanceof Array ? keysOrPredicate : state.ids.filter((key) => keysOrPredicate(state.entities[key]));
    const didMutate = keys.filter((key) => key in state.entities).map((key) => delete state.entities[key]).length > 0;
    if (didMutate) {
      state.ids = state.ids.filter((id2) => id2 in state.entities);
    }
    return didMutate ? DidMutate.Both : DidMutate.None;
  }
  function removeAll(state) {
    return Object.assign({}, state, {
      ids: [],
      entities: {}
    });
  }
  function takeNewKey(keys, update, state) {
    const original = state.entities[update.id];
    const updated = Object.assign({}, original, update.changes);
    const newKey = selectIdValue(updated, selectId);
    const hasNewKey = newKey !== update.id;
    if (hasNewKey) {
      keys[update.id] = newKey;
      delete state.entities[update.id];
    }
    state.entities[newKey] = updated;
    return hasNewKey;
  }
  function updateOneMutably(update, state) {
    return updateManyMutably([update], state);
  }
  function updateManyMutably(updates, state) {
    const newKeys = {};
    updates = updates.filter((update) => update.id in state.entities);
    const didMutateEntities = updates.length > 0;
    if (didMutateEntities) {
      const didMutateIds = updates.filter((update) => takeNewKey(newKeys, update, state)).length > 0;
      if (didMutateIds) {
        state.ids = state.ids.map((id2) => newKeys[id2] || id2);
        return DidMutate.Both;
      } else {
        return DidMutate.EntitiesOnly;
      }
    }
    return DidMutate.None;
  }
  function mapMutably(map2, state) {
    const changes = state.ids.reduce((changes2, id2) => {
      const change = map2(state.entities[id2]);
      if (change !== state.entities[id2]) {
        changes2.push({ id: id2, changes: change });
      }
      return changes2;
    }, []);
    const updates = changes.filter(({ id: id2 }) => id2 in state.entities);
    return updateManyMutably(updates, state);
  }
  function mapOneMutably({ map: map2, id: id2 }, state) {
    const entity = state.entities[id2];
    if (!entity) {
      return DidMutate.None;
    }
    const updatedEntity = map2(entity);
    return updateOneMutably({
      id: id2,
      changes: updatedEntity
    }, state);
  }
  function upsertOneMutably(entity, state) {
    return upsertManyMutably([entity], state);
  }
  function upsertManyMutably(entities, state) {
    const added = [];
    const updated = [];
    for (const entity of entities) {
      const id2 = selectIdValue(entity, selectId);
      if (id2 in state.entities) {
        updated.push({ id: id2, changes: entity });
      } else {
        added.push(entity);
      }
    }
    const didMutateByUpdated = updateManyMutably(updated, state);
    const didMutateByAdded = addManyMutably(added, state);
    switch (true) {
      case (didMutateByAdded === DidMutate.None && didMutateByUpdated === DidMutate.None):
        return DidMutate.None;
      case (didMutateByAdded === DidMutate.Both || didMutateByUpdated === DidMutate.Both):
        return DidMutate.Both;
      default:
        return DidMutate.EntitiesOnly;
    }
  }
  return {
    removeAll,
    addOne: createStateOperator(addOneMutably),
    addMany: createStateOperator(addManyMutably),
    setAll: createStateOperator(setAllMutably),
    setOne: createStateOperator(setOneMutably),
    setMany: createStateOperator(setManyMutably),
    updateOne: createStateOperator(updateOneMutably),
    updateMany: createStateOperator(updateManyMutably),
    upsertOne: createStateOperator(upsertOneMutably),
    upsertMany: createStateOperator(upsertManyMutably),
    removeOne: createStateOperator(removeOneMutably),
    removeMany: createStateOperator(removeManyMutably),
    map: createStateOperator(mapMutably),
    mapOne: createStateOperator(mapOneMutably)
  };
}
function createSortedStateAdapter(selectId, sort) {
  const { removeOne, removeMany, removeAll } = createUnsortedStateAdapter(selectId);
  function addOneMutably(entity, state) {
    return addManyMutably([entity], state);
  }
  function addManyMutably(newModels, state) {
    const models = newModels.filter((model) => !(selectIdValue(model, selectId) in state.entities));
    if (models.length === 0) {
      return DidMutate.None;
    } else {
      merge2(models, state);
      return DidMutate.Both;
    }
  }
  function setAllMutably(models, state) {
    state.entities = {};
    state.ids = [];
    addManyMutably(models, state);
    return DidMutate.Both;
  }
  function setOneMutably(entity, state) {
    const id2 = selectIdValue(entity, selectId);
    if (id2 in state.entities) {
      state.ids = state.ids.filter((val) => val !== id2);
      merge2([entity], state);
      return DidMutate.Both;
    } else {
      return addOneMutably(entity, state);
    }
  }
  function setManyMutably(entities, state) {
    const didMutateSetOne = entities.map((entity) => setOneMutably(entity, state));
    switch (true) {
      case didMutateSetOne.some((didMutate) => didMutate === DidMutate.Both):
        return DidMutate.Both;
      case didMutateSetOne.some((didMutate) => didMutate === DidMutate.EntitiesOnly):
        return DidMutate.EntitiesOnly;
      default:
        return DidMutate.None;
    }
  }
  function updateOneMutably(update, state) {
    return updateManyMutably([update], state);
  }
  function takeUpdatedModel(models, update, state) {
    if (!(update.id in state.entities)) {
      return false;
    }
    const original = state.entities[update.id];
    const updated = Object.assign({}, original, update.changes);
    const newKey = selectIdValue(updated, selectId);
    delete state.entities[update.id];
    models.push(updated);
    return newKey !== update.id;
  }
  function updateManyMutably(updates, state) {
    const models = [];
    const didMutateIds = updates.filter((update) => takeUpdatedModel(models, update, state)).length > 0;
    if (models.length === 0) {
      return DidMutate.None;
    } else {
      const originalIds = state.ids;
      const updatedIndexes = [];
      state.ids = state.ids.filter((id2, index2) => {
        if (id2 in state.entities) {
          return true;
        } else {
          updatedIndexes.push(index2);
          return false;
        }
      });
      merge2(models, state);
      if (!didMutateIds && updatedIndexes.every((i) => state.ids[i] === originalIds[i])) {
        return DidMutate.EntitiesOnly;
      } else {
        return DidMutate.Both;
      }
    }
  }
  function mapMutably(updatesOrMap, state) {
    const updates = state.ids.reduce((changes, id2) => {
      const change = updatesOrMap(state.entities[id2]);
      if (change !== state.entities[id2]) {
        changes.push({ id: id2, changes: change });
      }
      return changes;
    }, []);
    return updateManyMutably(updates, state);
  }
  function mapOneMutably({ map: map2, id: id2 }, state) {
    const entity = state.entities[id2];
    if (!entity) {
      return DidMutate.None;
    }
    const updatedEntity = map2(entity);
    return updateOneMutably({
      id: id2,
      changes: updatedEntity
    }, state);
  }
  function upsertOneMutably(entity, state) {
    return upsertManyMutably([entity], state);
  }
  function upsertManyMutably(entities, state) {
    const added = [];
    const updated = [];
    for (const entity of entities) {
      const id2 = selectIdValue(entity, selectId);
      if (id2 in state.entities) {
        updated.push({ id: id2, changes: entity });
      } else {
        added.push(entity);
      }
    }
    const didMutateByUpdated = updateManyMutably(updated, state);
    const didMutateByAdded = addManyMutably(added, state);
    switch (true) {
      case (didMutateByAdded === DidMutate.None && didMutateByUpdated === DidMutate.None):
        return DidMutate.None;
      case (didMutateByAdded === DidMutate.Both || didMutateByUpdated === DidMutate.Both):
        return DidMutate.Both;
      default:
        return DidMutate.EntitiesOnly;
    }
  }
  function merge2(models, state) {
    models.sort(sort);
    const ids = [];
    let i = 0;
    let j = 0;
    while (i < models.length && j < state.ids.length) {
      const model = models[i];
      const modelId = selectIdValue(model, selectId);
      const entityId = state.ids[j];
      const entity = state.entities[entityId];
      if (sort(model, entity) <= 0) {
        ids.push(modelId);
        i++;
      } else {
        ids.push(entityId);
        j++;
      }
    }
    if (i < models.length) {
      state.ids = ids.concat(models.slice(i).map(selectId));
    } else {
      state.ids = ids.concat(state.ids.slice(j));
    }
    models.forEach((model, i2) => {
      state.entities[selectId(model)] = model;
    });
  }
  return {
    removeOne,
    removeMany,
    removeAll,
    addOne: createStateOperator(addOneMutably),
    updateOne: createStateOperator(updateOneMutably),
    upsertOne: createStateOperator(upsertOneMutably),
    setAll: createStateOperator(setAllMutably),
    setOne: createStateOperator(setOneMutably),
    setMany: createStateOperator(setManyMutably),
    addMany: createStateOperator(addManyMutably),
    updateMany: createStateOperator(updateManyMutably),
    upsertMany: createStateOperator(upsertManyMutably),
    map: createStateOperator(mapMutably),
    mapOne: createStateOperator(mapOneMutably)
  };
}
function createEntityAdapter(options = {}) {
  const { selectId, sortComparer } = {
    selectId: options.selectId ?? ((entity) => entity.id),
    sortComparer: options.sortComparer ?? false
  };
  const stateFactory = createInitialStateFactory();
  const selectorsFactory = createSelectorsFactory();
  const stateAdapter = sortComparer ? createSortedStateAdapter(selectId, sortComparer) : createUnsortedStateAdapter(selectId);
  return __spreadValues(__spreadValues(__spreadValues({
    selectId,
    sortComparer
  }, stateFactory), selectorsFactory), stateAdapter);
}

// libs/nasa-images/search/data-access/src/lib/+state/nasa-images.feature.ts
var NASA_IMAGES_FEATURE_KEY = "images";
var nasaMediaAdapter = createEntityAdapter();
var initialNasaImagesState = nasaMediaAdapter.getInitialState({
  count: 0,
  isActiveSearch: false,
  error: null,
  selectedId: null
});
var nasaImagesReducer = createReducer(initialNasaImagesState, on(nasaImagesPageActions.load, (state) => __spreadProps(__spreadValues({}, state), {
  error: null,
  isActiveSearch: false
})), on(nasaImagesAPIActions.loadSuccess, (state, { items, count }) => nasaMediaAdapter.setAll(items, __spreadProps(__spreadValues({}, state), { count, isActiveSearch: true }))), on(nasaImagesAPIActions.loadFailure, (state, { error }) => __spreadProps(__spreadValues({}, state), {
  error,
  isActiveSearch: false
})), on(nasaImagesPageActions.cleanUp, (state) => nasaMediaAdapter.removeAll(__spreadProps(__spreadValues({}, state), { count: 0, error: null, isActiveSearch: false }))));
var selectNasaImagesFeature = createFeature({
  name: NASA_IMAGES_FEATURE_KEY,
  reducer: nasaImagesReducer,
  extraSelectors: ({ selectImagesState, selectEntities, selectSelectedId }) => {
    return __spreadProps(__spreadValues({}, nasaMediaAdapter.getSelectors(selectImagesState)), {
      selectSelectedEntity: createSelector(selectEntities, selectSelectedId, (entities, id2) => entities && id2 ? entities[id2] : null)
    });
  }
});
var { name, reducer } = selectNasaImagesFeature;

// libs/nasa-images/search/data-access/src/lib/+state/nasa-images-search.facade.ts
var NasaImagesSearchFacade = class _NasaImagesSearchFacade extends NasaImagesFacade {
  images$ = this.store.pipe(select(selectNasaImagesFeature.selectAll));
  isActiveSearch$ = this.store.pipe(select(selectNasaImagesFeature.selectIsActiveSearch));
  search(params) {
    this.store.dispatch(routerActions.go({
      path: [],
      extras: {
        queryParams: __spreadProps(__spreadValues({}, params), { page: "1" }),
        queryParamsHandling: "merge"
      }
    }));
  }
  changePagination({ pageIndex }) {
    this.store.select(selectRouteQueryParams).pipe(take(1)).subscribe((queryParams) => {
      this.store.dispatch(routerActions.go({
        path: [],
        extras: {
          queryParams: __spreadProps(__spreadValues({}, queryParams), { page: ++pageIndex }),
          queryParamsHandling: "merge"
        }
      }));
    });
  }
  static \u0275fac = /* @__PURE__ */ (() => {
    let \u0275NasaImagesSearchFacade_BaseFactory;
    return function NasaImagesSearchFacade_Factory(__ngFactoryType__) {
      return (\u0275NasaImagesSearchFacade_BaseFactory || (\u0275NasaImagesSearchFacade_BaseFactory = \u0275\u0275getInheritedFactory(_NasaImagesSearchFacade)))(__ngFactoryType__ || _NasaImagesSearchFacade);
    };
  })();
  static \u0275prov = /* @__PURE__ */ \u0275\u0275defineInjectable({ token: _NasaImagesSearchFacade, factory: _NasaImagesSearchFacade.\u0275fac });
};
(() => {
  (typeof ngDevMode === "undefined" || ngDevMode) && setClassMetadata(NasaImagesSearchFacade, [{
    type: Injectable
  }], null, null);
})();

// libs/core/util/api-http/src/lib/http-crud.service.ts
var HttpCrudService = class extends BaseDataService {
  environment = inject(ENVIRONMENT_WITH_API);
  httpClient = inject(HttpClient);
  apiUrl;
  constructor() {
    super();
    this.apiUrl = `${this.getApiUrlFromEnvironment()}/${this.resourceUrlSegment()}`;
  }
  /**
   * @description Gets the API URL from the environment. Override if your environment uses a different property name.
   * @returns {string} The base API URL.
   */
  getApiUrlFromEnvironment() {
    return this.environment.baseApiUrl;
  }
  /**
   * @description Method to map the API list response with the inner typings before storing it in app.
   * Override this method in child classes when inheriting from ApiService with your custom API response structures.
   * @param { unknown } data The API response data as it is.
   * @returns { TListResult } The mapped API response.
   */
  mapListResponse(data) {
    return data;
  }
  /**
   * @description Method to map the API item response with the inner typings before storing it in app.
   * Override this method in child classes when inheriting from ApiService with your custom API response structures.
   * @param { unknown } data The API response data as it is.
   * @returns { TEntity } The mapped API response.
   */
  mapItemResponse(data) {
    return data;
  }
  /**
   * @description A GET method to retrieve a list of data.
   * @param { PARAMS } params  The http params to pass with the API call.
   * @returns { Observable<TListResult> } The API data response after mapping or an error catch.
   */
  getList(params) {
    return this.httpClient.get(this.apiUrl, { params: this.getHttpParams(params) }).pipe(map((data) => this.mapListResponse(data)), share({
      connector: () => new ReplaySubject(1),
      resetOnComplete: () => timer(this.cacheTime)
    }), catchError(this.handleError));
  }
  /**
   * @description Get a single record by ID.
   * @param {IdType<T>} id - The record ID.
   * @param {unknown} options - The record options.
   * @returns {Observable<T>} The single record.
   */
  getOne(id2, options) {
    void options;
    return this.httpClient.get(`${this.apiUrl}/${id2}`).pipe(map((response) => this.mapItemResponse(response)), catchError(this.handleError));
  }
  /**
   * @description Create a new record.
   * @param { Partial<T> } data The record data.
   * @param { unknown } options The record options.
   * @returns { Observable<T> } The created record.
   */
  create(data, options) {
    void options;
    return this.httpClient.post(this.apiUrl, data).pipe(map((response) => this.mapItemResponse(response)), catchError(this.handleError));
  }
  /**
   * @description Update an existing record.
   * @param {IdType<T>} id - The record ID.
   * @param {Partial<T>} data - The record data.
   * @param {unknown} options - The record options.
   * @returns {Observable<T>} The updated record.
   */
  update(id2, data, options) {
    void options;
    return this.httpClient.patch(`${this.apiUrl}/${id2}`, data).pipe(map((response) => this.mapItemResponse(response)), catchError(this.handleError));
  }
  /**
   * @description Delete a record.
   * @param {IdType<T>} id - The record ID.
   * @returns {Observable<boolean>} The deletion result.
   */
  delete(id2) {
    return this.httpClient.delete(`${this.apiUrl}/${id2}`).pipe(map(() => true), catchError(this.handleError));
  }
  /**
   * @description Helper to convert params object to HttpParams.
   * @param {PARAMS} params - The parameters to convert to HttpParams.
   * @returns {HttpParams} The converted HttpParams object.
   */
  getHttpParams(params) {
    let httpClientParams = new HttpParams();
    Object.entries(params || {}).forEach(([key, value]) => {
      if (value !== void 0 && value !== null) {
        httpClientParams = httpClientParams.set(key, `${value}`);
      }
    });
    return httpClientParams;
  }
};

// libs/core/util/api-http/src/lib/http-base.service.ts
var HttpBaseService = class extends BaseDataService {
  environment = inject(ENVIRONMENT_WITH_API);
  httpClient = inject(HttpClient);
  apiUrl;
  #injector = inject(Injector);
  constructor() {
    super();
    this.apiUrl = `${this.getApiUrlFromEnvironment()}/${this.resourceUrlSegment()}`;
  }
  /**
   * @description Gets the API URL from the environment. Override if your environment uses a different property name.
   * @returns {string} The base API URL.
   */
  getApiUrlFromEnvironment() {
    return this.environment.baseApiUrl;
  }
  /**
   * @description Method to map the API list response with the inner typings before storing it in app.
   * Override this method in child classes when inheriting from ApiService with your custom API response structures.
   * @param { unknown } data The API response data as it is.
   * @returns { unknown } The mapped API response.
   */
  mapListResponse(data) {
    return data;
  }
  /**
   * @description Method to map the API item response with the inner typings before storing it in app.
   * Override this method in child classes when inheriting from ApiService with your custom API response structures.
   * @param { unknown } data The API response data as it is.
   * @returns { unknown } The mapped API response.
   */
  mapItemResponse(data) {
    return data;
  }
  /**
   * @description Creates a HttpCrudService instance with the correct resource URL segment and mappers.
   * @returns {HttpCrudService} The service instance.
   * @private
   */
  createHttpCrudService() {
    const resourceUrlSegment = this.resourceUrlSegment();
    const mapListResponse = (data) => this.mapListResponse(data);
    const mapItemResponse = (data) => this.mapItemResponse(data);
    const env = this.environment;
    return runInInjectionContext(this.#injector, () => {
      const ServiceClass = class extends HttpCrudService {
        environment = env;
        resourceUrlSegment() {
          return resourceUrlSegment;
        }
        mapListResponse(data) {
          return mapListResponse(data);
        }
        mapItemResponse(data) {
          return mapItemResponse(data);
        }
      };
      return new ServiceClass();
    });
  }
};

// libs/core/util/api-http/src/lib/http-get-all.service.ts
var HttpGetAllService = class extends HttpBaseService {
  /**
   * @description A GET method to retrieve a list of data.
   * @template T, P
   * @param { P } params  The http params to pass with the API call.
   * @returns { Observable<P | never> } The API data response after mapping or an error catch.
   */
  getList(params) {
    const service = this.createHttpCrudService();
    return service.getList(params);
  }
};

// libs/shared/util/latinize/src/latinize.ts
var characters = {
  \u00C1: "A",
  \u0102: "A",
  \u1EAE: "A",
  \u1EB6: "A",
  \u1EB0: "A",
  \u1EB2: "A",
  \u1EB4: "A",
  \u01CD: "A",
  \u00C2: "A",
  \u1EA4: "A",
  \u1EAC: "A",
  \u1EA6: "A",
  \u1EA8: "A",
  \u1EAA: "A",
  \u00C4: "A",
  \u01DE: "A",
  \u0226: "A",
  \u01E0: "A",
  \u1EA0: "A",
  \u0200: "A",
  \u00C0: "A",
  \u1EA2: "A",
  \u0202: "A",
  \u0100: "A",
  \u0104: "A",
  \u00C5: "A",
  \u01FA: "A",
  \u1E00: "A",
  "\u023A": "A",
  \u00C3: "A",
  "\uA732": "AA",
  \u00C6: "AE",
  \u01FC: "AE",
  \u01E2: "AE",
  "\uA734": "AO",
  "\uA736": "AU",
  "\uA738": "AV",
  "\uA73A": "AV",
  "\uA73C": "AY",
  \u1E02: "B",
  \u1E04: "B",
  \u0181: "B",
  \u1E06: "B",
  "\u0243": "B",
  \u0182: "B",
  \u0106: "C",
  \u010C: "C",
  \u00C7: "C",
  \u1E08: "C",
  \u0108: "C",
  \u010A: "C",
  \u0187: "C",
  "\u023B": "C",
  \u010E: "D",
  \u1E10: "D",
  \u1E12: "D",
  \u1E0A: "D",
  \u1E0C: "D",
  \u018A: "D",
  \u1E0E: "D",
  \u01F2: "D",
  \u01C5: "D",
  \u0110: "D",
  \u00D0: "D",
  \u018B: "D",
  \u01F1: "DZ",
  \u01C4: "DZ",
  \u00C9: "E",
  \u0114: "E",
  \u011A: "E",
  \u0228: "E",
  \u1E1C: "E",
  \u00CA: "E",
  \u1EBE: "E",
  \u1EC6: "E",
  \u1EC0: "E",
  \u1EC2: "E",
  \u1EC4: "E",
  \u1E18: "E",
  \u00CB: "E",
  \u0116: "E",
  \u1EB8: "E",
  \u0204: "E",
  \u00C8: "E",
  \u1EBA: "E",
  \u0206: "E",
  \u0112: "E",
  \u1E16: "E",
  \u1E14: "E",
  \u0118: "E",
  "\u0246": "E",
  \u1EBC: "E",
  \u1E1A: "E",
  "\uA76A": "ET",
  \u1E1E: "F",
  \u0191: "F",
  \u01F4: "G",
  \u011E: "G",
  \u01E6: "G",
  \u0122: "G",
  \u011C: "G",
  \u0120: "G",
  \u0193: "G",
  \u1E20: "G",
  \u01E4: "G",
  \u1E2A: "H",
  \u021E: "H",
  \u1E28: "H",
  \u0124: "H",
  "\u2C67": "H",
  \u1E26: "H",
  \u1E22: "H",
  \u1E24: "H",
  \u0126: "H",
  \u00CD: "I",
  \u012C: "I",
  \u01CF: "I",
  \u00CE: "I",
  \u00CF: "I",
  \u1E2E: "I",
  \u0130: "I",
  \u1ECA: "I",
  \u0208: "I",
  \u00CC: "I",
  \u1EC8: "I",
  \u020A: "I",
  \u012A: "I",
  \u012E: "I",
  \u0197: "I",
  \u0128: "I",
  \u1E2C: "I",
  \u0406: "I",
  "\uA779": "D",
  "\uA77B": "F",
  "\uA77D": "G",
  "\uA782": "R",
  "\uA784": "S",
  "\uA786": "T",
  "\uA76C": "IS",
  \u0134: "J",
  "\u0248": "J",
  \u1E30: "K",
  \u01E8: "K",
  \u0136: "K",
  "\u2C69": "K",
  "\uA742": "K",
  \u1E32: "K",
  \u0198: "K",
  \u1E34: "K",
  "\uA740": "K",
  "\uA744": "K",
  \u0139: "L",
  "\u023D": "L",
  \u013D: "L",
  \u013B: "L",
  \u1E3C: "L",
  \u1E36: "L",
  \u1E38: "L",
  "\u2C60": "L",
  "\uA748": "L",
  \u1E3A: "L",
  \u013F: "L",
  "\u2C62": "L",
  \u01C8: "L",
  \u0141: "L",
  \u01C7: "LJ",
  \u1E3E: "M",
  \u1E40: "M",
  \u1E42: "M",
  "\u2C6E": "M",
  \u0143: "N",
  \u0147: "N",
  \u0145: "N",
  \u1E4A: "N",
  \u1E44: "N",
  \u1E46: "N",
  \u01F8: "N",
  \u019D: "N",
  \u1E48: "N",
  "\u0220": "N",
  \u01CB: "N",
  \u00D1: "N",
  \u01CA: "NJ",
  \u00D3: "O",
  \u014E: "O",
  \u01D1: "O",
  \u00D4: "O",
  \u1ED0: "O",
  \u1ED8: "O",
  \u1ED2: "O",
  \u1ED4: "O",
  \u1ED6: "O",
  \u00D6: "O",
  \u022A: "O",
  \u022E: "O",
  \u0230: "O",
  \u1ECC: "O",
  \u0150: "O",
  \u020C: "O",
  \u00D2: "O",
  \u1ECE: "O",
  \u01A0: "O",
  \u1EDA: "O",
  \u1EE2: "O",
  \u1EDC: "O",
  \u1EDE: "O",
  \u1EE0: "O",
  \u020E: "O",
  "\uA74A": "O",
  "\uA74C": "O",
  \u014C: "O",
  \u1E52: "O",
  \u1E50: "O",
  \u019F: "O",
  \u01EA: "O",
  \u01EC: "O",
  \u00D8: "O",
  \u01FE: "O",
  \u00D5: "O",
  \u1E4C: "O",
  \u1E4E: "O",
  \u022C: "O",
  \u01A2: "OI",
  "\uA74E": "OO",
  \u0190: "E",
  \u0186: "O",
  \u0222: "OU",
  \u1E54: "P",
  \u1E56: "P",
  "\uA752": "P",
  \u01A4: "P",
  "\uA754": "P",
  "\u2C63": "P",
  "\uA750": "P",
  "\uA758": "Q",
  "\uA756": "Q",
  \u0154: "R",
  \u0158: "R",
  \u0156: "R",
  \u1E58: "R",
  \u1E5A: "R",
  \u1E5C: "R",
  \u0210: "R",
  \u0212: "R",
  \u1E5E: "R",
  "\u024C": "R",
  "\u2C64": "R",
  "\uA73E": "C",
  \u018E: "E",
  \u015A: "S",
  \u1E64: "S",
  \u0160: "S",
  \u1E66: "S",
  \u015E: "S",
  \u015C: "S",
  \u0218: "S",
  \u1E60: "S",
  \u1E62: "S",
  \u1E68: "S",
  \u00DF: "ss",
  \u0164: "T",
  \u0162: "T",
  \u1E70: "T",
  \u021A: "T",
  "\u023E": "T",
  \u1E6A: "T",
  \u1E6C: "T",
  \u01AC: "T",
  \u1E6E: "T",
  \u01AE: "T",
  \u0166: "T",
  "\u2C6F": "A",
  "\uA780": "L",
  \u019C: "M",
  "\u0245": "V",
  "\uA728": "TZ",
  \u00DA: "U",
  \u016C: "U",
  \u01D3: "U",
  \u00DB: "U",
  \u1E76: "U",
  \u00DC: "U",
  \u01D7: "U",
  \u01D9: "U",
  \u01DB: "U",
  \u01D5: "U",
  \u1E72: "U",
  \u1EE4: "U",
  \u0170: "U",
  \u0214: "U",
  \u00D9: "U",
  \u1EE6: "U",
  \u01AF: "U",
  \u1EE8: "U",
  \u1EF0: "U",
  \u1EEA: "U",
  \u1EEC: "U",
  \u1EEE: "U",
  \u0216: "U",
  \u016A: "U",
  \u1E7A: "U",
  \u0172: "U",
  \u016E: "U",
  \u0168: "U",
  \u1E78: "U",
  \u1E74: "U",
  "\uA75E": "V",
  \u1E7E: "V",
  \u01B2: "V",
  \u1E7C: "V",
  "\uA760": "VY",
  \u1E82: "W",
  \u0174: "W",
  \u1E84: "W",
  \u1E86: "W",
  \u1E88: "W",
  \u1E80: "W",
  "\u2C72": "W",
  \u1E8C: "X",
  \u1E8A: "X",
  \u00DD: "Y",
  \u0176: "Y",
  \u0178: "Y",
  \u1E8E: "Y",
  \u1EF4: "Y",
  \u1EF2: "Y",
  \u01B3: "Y",
  \u1EF6: "Y",
  "\u1EFE": "Y",
  \u0232: "Y",
  "\u024E": "Y",
  \u1EF8: "Y",
  \u0407: "YI",
  \u0179: "Z",
  \u017D: "Z",
  \u1E90: "Z",
  "\u2C6B": "Z",
  \u017B: "Z",
  \u1E92: "Z",
  \u0224: "Z",
  \u1E94: "Z",
  \u01B5: "Z",
  \u00DE: "TH",
  \u0132: "IJ",
  \u0152: "OE",
  "\u1D00": "A",
  "\u1D01": "AE",
  \u0299: "B",
  "\u1D03": "B",
  "\u1D04": "C",
  "\u1D05": "D",
  "\u1D07": "E",
  "\uA730": "F",
  \u0262: "G",
  \u029B: "G",
  \u029C: "H",
  \u026A: "I",
  \u0281: "R",
  "\u1D0A": "J",
  "\u1D0B": "K",
  \u029F: "L",
  "\u1D0C": "L",
  "\u1D0D": "M",
  \u0274: "N",
  "\u1D0F": "O",
  \u0276: "OE",
  "\u1D10": "O",
  "\u1D15": "OU",
  "\u1D18": "P",
  \u0280: "R",
  "\u1D0E": "N",
  "\u1D19": "R",
  "\uA731": "S",
  "\u1D1B": "T",
  "\u2C7B": "E",
  "\u1D1A": "R",
  "\u1D1C": "U",
  "\u1D20": "V",
  "\u1D21": "W",
  \u028F: "Y",
  "\u1D22": "Z",
  \u00E1: "a",
  \u0103: "a",
  \u1EAF: "a",
  \u1EB7: "a",
  \u1EB1: "a",
  \u1EB3: "a",
  \u1EB5: "a",
  \u01CE: "a",
  \u00E2: "a",
  \u1EA5: "a",
  \u1EAD: "a",
  \u1EA7: "a",
  \u1EA9: "a",
  \u1EAB: "a",
  \u00E4: "a",
  \u01DF: "a",
  \u0227: "a",
  \u01E1: "a",
  \u1EA1: "a",
  \u0201: "a",
  \u00E0: "a",
  \u1EA3: "a",
  \u0203: "a",
  \u0101: "a",
  \u0105: "a",
  "\u1D8F": "a",
  \u1E9A: "a",
  \u00E5: "a",
  \u01FB: "a",
  \u1E01: "a",
  "\u2C65": "a",
  \u00E3: "a",
  "\uA733": "aa",
  \u00E6: "ae",
  \u01FD: "ae",
  \u01E3: "ae",
  "\uA735": "ao",
  "\uA737": "au",
  "\uA739": "av",
  "\uA73B": "av",
  "\uA73D": "ay",
  \u1E03: "b",
  \u1E05: "b",
  \u0253: "b",
  \u1E07: "b",
  "\u1D6C": "b",
  "\u1D80": "b",
  \u0180: "b",
  \u0183: "b",
  \u0275: "o",
  \u0107: "c",
  \u010D: "c",
  \u00E7: "c",
  \u1E09: "c",
  \u0109: "c",
  \u0255: "c",
  \u010B: "c",
  \u0188: "c",
  "\u023C": "c",
  \u010F: "d",
  \u1E11: "d",
  \u1E13: "d",
  "\u0221": "d",
  \u1E0B: "d",
  \u1E0D: "d",
  \u0257: "d",
  "\u1D91": "d",
  \u1E0F: "d",
  "\u1D6D": "d",
  "\u1D81": "d",
  \u0111: "d",
  \u0256: "d",
  \u018C: "d",
  \u00F0: "d",
  \u0131: "i",
  "\u0237": "j",
  \u025F: "j",
  \u0284: "j",
  \u01F3: "dz",
  \u01C6: "dz",
  \u00E9: "e",
  \u0115: "e",
  \u011B: "e",
  \u0229: "e",
  \u1E1D: "e",
  \u00EA: "e",
  \u1EBF: "e",
  \u1EC7: "e",
  \u1EC1: "e",
  \u1EC3: "e",
  \u1EC5: "e",
  \u1E19: "e",
  \u00EB: "e",
  \u0117: "e",
  \u1EB9: "e",
  \u0205: "e",
  \u00E8: "e",
  \u1EBB: "e",
  \u0207: "e",
  \u0113: "e",
  \u1E17: "e",
  \u1E15: "e",
  "\u2C78": "e",
  \u0119: "e",
  "\u1D92": "e",
  "\u0247": "e",
  \u1EBD: "e",
  \u1E1B: "e",
  "\uA76B": "et",
  \u1E1F: "f",
  \u0192: "f",
  "\u1D6E": "f",
  "\u1D82": "f",
  \u01F5: "g",
  \u011F: "g",
  \u01E7: "g",
  \u0123: "g",
  \u011D: "g",
  \u0121: "g",
  \u0260: "g",
  \u1E21: "g",
  "\u1D83": "g",
  \u01E5: "g",
  \u1E2B: "h",
  \u021F: "h",
  \u1E29: "h",
  \u0125: "h",
  "\u2C68": "h",
  \u1E27: "h",
  \u1E23: "h",
  \u1E25: "h",
  \u0266: "h",
  \u1E96: "h",
  \u0127: "h",
  \u0195: "hv",
  \u00ED: "i",
  \u012D: "i",
  \u01D0: "i",
  \u00EE: "i",
  \u00EF: "i",
  \u1E2F: "i",
  \u1ECB: "i",
  \u0209: "i",
  \u00EC: "i",
  \u1EC9: "i",
  \u020B: "i",
  \u012B: "i",
  \u012F: "i",
  "\u1D96": "i",
  \u0268: "i",
  \u0129: "i",
  \u1E2D: "i",
  \u0456: "i",
  "\uA77A": "d",
  "\uA77C": "f",
  "\u1D79": "g",
  "\uA783": "r",
  "\uA785": "s",
  "\uA787": "t",
  "\uA76D": "is",
  \u01F0: "j",
  \u0135: "j",
  \u029D: "j",
  "\u0249": "j",
  \u1E31: "k",
  \u01E9: "k",
  \u0137: "k",
  "\u2C6A": "k",
  "\uA743": "k",
  \u1E33: "k",
  \u0199: "k",
  \u1E35: "k",
  "\u1D84": "k",
  "\uA741": "k",
  "\uA745": "k",
  \u013A: "l",
  \u019A: "l",
  \u026C: "l",
  \u013E: "l",
  \u013C: "l",
  \u1E3D: "l",
  "\u0234": "l",
  \u1E37: "l",
  \u1E39: "l",
  "\u2C61": "l",
  "\uA749": "l",
  \u1E3B: "l",
  \u0140: "l",
  \u026B: "l",
  "\u1D85": "l",
  \u026D: "l",
  \u0142: "l",
  \u01C9: "lj",
  \u017F: "s",
  "\u1E9C": "s",
  \u1E9B: "s",
  "\u1E9D": "s",
  \u1E3F: "m",
  \u1E41: "m",
  \u1E43: "m",
  \u0271: "m",
  "\u1D6F": "m",
  "\u1D86": "m",
  \u0144: "n",
  \u0148: "n",
  \u0146: "n",
  \u1E4B: "n",
  "\u0235": "n",
  \u1E45: "n",
  \u1E47: "n",
  \u01F9: "n",
  \u0272: "n",
  \u1E49: "n",
  \u019E: "n",
  "\u1D70": "n",
  "\u1D87": "n",
  \u0273: "n",
  \u00F1: "n",
  \u01CC: "nj",
  \u00F3: "o",
  \u014F: "o",
  \u01D2: "o",
  \u00F4: "o",
  \u1ED1: "o",
  \u1ED9: "o",
  \u1ED3: "o",
  \u1ED5: "o",
  \u1ED7: "o",
  \u00F6: "o",
  \u022B: "o",
  \u022F: "o",
  \u0231: "o",
  \u1ECD: "o",
  \u0151: "o",
  \u020D: "o",
  \u00F2: "o",
  \u1ECF: "o",
  \u01A1: "o",
  \u1EDB: "o",
  \u1EE3: "o",
  \u1EDD: "o",
  \u1EDF: "o",
  \u1EE1: "o",
  \u020F: "o",
  "\uA74B": "o",
  "\uA74D": "o",
  "\u2C7A": "o",
  \u014D: "o",
  \u1E53: "o",
  \u1E51: "o",
  \u01EB: "o",
  \u01ED: "o",
  \u00F8: "o",
  \u01FF: "o",
  \u00F5: "o",
  \u1E4D: "o",
  \u1E4F: "o",
  \u022D: "o",
  \u01A3: "oi",
  "\uA74F": "oo",
  \u025B: "e",
  "\u1D93": "e",
  \u0254: "o",
  "\u1D97": "o",
  \u0223: "ou",
  \u1E55: "p",
  \u1E57: "p",
  "\uA753": "p",
  \u01A5: "p",
  "\u1D71": "p",
  "\u1D88": "p",
  "\uA755": "p",
  "\u1D7D": "p",
  "\uA751": "p",
  "\uA759": "q",
  \u02A0: "q",
  "\u024B": "q",
  "\uA757": "q",
  \u0155: "r",
  \u0159: "r",
  \u0157: "r",
  \u1E59: "r",
  \u1E5B: "r",
  \u1E5D: "r",
  \u0211: "r",
  \u027E: "r",
  "\u1D73": "r",
  \u0213: "r",
  \u1E5F: "r",
  \u027C: "r",
  "\u1D72": "r",
  "\u1D89": "r",
  "\u024D": "r",
  \u027D: "r",
  "\u2184": "c",
  "\uA73F": "c",
  \u0258: "e",
  \u027F: "r",
  \u015B: "s",
  \u1E65: "s",
  \u0161: "s",
  \u1E67: "s",
  \u015F: "s",
  \u015D: "s",
  \u0219: "s",
  \u1E61: "s",
  \u1E63: "s",
  \u1E69: "s",
  \u0282: "s",
  "\u1D74": "s",
  "\u1D8A": "s",
  "\u023F": "s",
  \u0261: "g",
  "\u1D11": "o",
  "\u1D13": "o",
  "\u1D1D": "u",
  \u0165: "t",
  \u0163: "t",
  \u1E71: "t",
  \u021B: "t",
  "\u0236": "t",
  \u1E97: "t",
  "\u2C66": "t",
  \u1E6B: "t",
  \u1E6D: "t",
  \u01AD: "t",
  \u1E6F: "t",
  "\u1D75": "t",
  \u01AB: "t",
  \u0288: "t",
  \u0167: "t",
  "\u1D7A": "th",
  \u0250: "a",
  "\u1D02": "ae",
  \u01DD: "e",
  "\u1D77": "g",
  \u0265: "h",
  "\u02AE": "h",
  "\u02AF": "h",
  "\u1D09": "i",
  \u029E: "k",
  "\uA781": "l",
  \u026F: "m",
  \u0270: "m",
  "\u1D14": "oe",
  \u0279: "r",
  \u027B: "r",
  \u027A: "r",
  "\u2C79": "r",
  \u0287: "t",
  \u028C: "v",
  \u028D: "w",
  \u028E: "y",
  "\uA729": "tz",
  \u00FA: "u",
  \u016D: "u",
  \u01D4: "u",
  \u00FB: "u",
  \u1E77: "u",
  \u00FC: "u",
  \u01D8: "u",
  \u01DA: "u",
  \u01DC: "u",
  \u01D6: "u",
  \u1E73: "u",
  \u1EE5: "u",
  \u0171: "u",
  \u0215: "u",
  \u00F9: "u",
  \u1EE7: "u",
  \u01B0: "u",
  \u1EE9: "u",
  \u1EF1: "u",
  \u1EEB: "u",
  \u1EED: "u",
  \u1EEF: "u",
  \u0217: "u",
  \u016B: "u",
  \u1E7B: "u",
  \u0173: "u",
  "\u1D99": "u",
  \u016F: "u",
  \u0169: "u",
  \u1E79: "u",
  \u1E75: "u",
  "\u1D6B": "ue",
  "\uA778": "um",
  "\u2C74": "v",
  "\uA75F": "v",
  \u1E7F: "v",
  \u028B: "v",
  "\u1D8C": "v",
  "\u2C71": "v",
  \u1E7D: "v",
  "\uA761": "vy",
  \u1E83: "w",
  \u0175: "w",
  \u1E85: "w",
  \u1E87: "w",
  \u1E89: "w",
  \u1E81: "w",
  "\u2C73": "w",
  \u1E98: "w",
  \u1E8D: "x",
  \u1E8B: "x",
  "\u1D8D": "x",
  \u00FD: "y",
  \u0177: "y",
  \u00FF: "y",
  \u1E8F: "y",
  \u1EF5: "y",
  \u1EF3: "y",
  \u01B4: "y",
  \u1EF7: "y",
  "\u1EFF": "y",
  \u0233: "y",
  \u1E99: "y",
  "\u024F": "y",
  \u1EF9: "y",
  \u0457: "yi",
  \u017A: "z",
  \u017E: "z",
  \u1E91: "z",
  \u0291: "z",
  "\u2C6C": "z",
  \u017C: "z",
  \u1E93: "z",
  \u0225: "z",
  \u1E95: "z",
  "\u1D76": "z",
  "\u1D8E": "z",
  \u0290: "z",
  \u01B6: "z",
  "\u0240": "z",
  \u00FE: "th",
  \uFB00: "ff",
  \uFB03: "ffi",
  \uFB04: "ffl",
  \uFB01: "fi",
  \uFB02: "fl",
  \u0133: "ij",
  \u0153: "oe",
  \uFB06: "st",
  "\u2090": "a",
  "\u2091": "e",
  "\u1D62": "i",
  "\u2C7C": "j",
  "\u2092": "o",
  "\u1D63": "r",
  "\u1D64": "u",
  "\u1D65": "v",
  "\u2093": "x",
  \u0401: "YO",
  \u0419: "I",
  \u0426: "TS",
  \u0423: "U",
  \u041A: "K",
  \u0415: "E",
  \u041D: "N",
  \u0413: "G",
  \u0490: "G",
  \u0428: "SH",
  \u0429: "SCH",
  \u0417: "Z",
  \u0425: "H",
  \u042A: "'",
  \u0451: "yo",
  \u0439: "i",
  \u0446: "ts",
  \u0443: "u",
  \u043A: "k",
  \u0435: "e",
  \u043D: "n",
  \u0433: "g",
  \u0491: "g",
  \u0448: "sh",
  \u0449: "sch",
  \u0437: "z",
  \u0445: "h",
  \u044A: "'",
  \u0424: "F",
  \u042B: "I",
  \u0412: "V",
  \u0410: "A",
  \u041F: "P",
  \u0420: "R",
  \u041E: "O",
  \u041B: "L",
  \u0414: "D",
  \u0416: "ZH",
  \u042D: "E",
  \u0444: "f",
  \u044B: "i",
  \u0432: "v",
  \u0430: "a",
  \u043F: "p",
  \u0440: "r",
  \u043E: "o",
  \u043B: "l",
  \u0434: "d",
  \u0436: "zh",
  \u044D: "e",
  \u042F: "YA",
  \u0427: "CH",
  \u0421: "S",
  \u041C: "M",
  \u0418: "I",
  \u0422: "T",
  \u042C: "'",
  \u0411: "B",
  \u042E: "YU",
  \u044F: "ya",
  \u0447: "ch",
  \u0441: "s",
  \u043C: "m",
  \u0438: "i",
  \u0442: "t",
  \u044C: "'",
  \u0431: "b",
  \u044E: "yu"
};
var NON_ASCII = /[^\x00-\x7F]/;
var NON_ASCII_GLOBAL = new RegExp(NON_ASCII, "g");
function latinize(str) {
  if (!NON_ASCII.test(str)) {
    return str;
  }
  return str.replace(NON_ASCII_GLOBAL, (x) => characters[x] || x);
}

// libs/nasa-images/search/data-access/src/lib/nasa-images-api.service.ts
var NasaImagesApiService = class _NasaImagesApiService extends HttpGetAllService {
  resourceUrlSegment() {
    return "search";
  }
  mapListResponse({ collection: { metadata: { total_hits: count }, items } }) {
    const mappedItems = items.map(({ data, links }) => {
      const { nasa_id: id2, title: name2, date_created, description: description2, keywords, center: center2, location, secondary_creator: creator2 } = data[0];
      return {
        id: id2,
        name: name2,
        normalizedName: latinize(name2).toLowerCase(),
        description: description2,
        keywords,
        dateCreated: new Date(date_created),
        thumbnail: links[0].href,
        center: center2,
        location,
        creator: creator2
      };
    });
    return {
      count,
      items: mappedItems
    };
  }
  static \u0275fac = /* @__PURE__ */ (() => {
    let \u0275NasaImagesApiService_BaseFactory;
    return function NasaImagesApiService_Factory(__ngFactoryType__) {
      return (\u0275NasaImagesApiService_BaseFactory || (\u0275NasaImagesApiService_BaseFactory = \u0275\u0275getInheritedFactory(_NasaImagesApiService)))(__ngFactoryType__ || _NasaImagesApiService);
    };
  })();
  static \u0275prov = /* @__PURE__ */ \u0275\u0275defineInjectable({ token: _NasaImagesApiService, factory: _NasaImagesApiService.\u0275fac, providedIn: "root" });
};
(() => {
  (typeof ngDevMode === "undefined" || ngDevMode) && setClassMetadata(NasaImagesApiService, [{
    type: Injectable,
    args: [{
      providedIn: "root"
    }]
  }], null, null);
})();

// libs/nasa-images/search/data-access/src/lib/nasa-images.tokens.ts
var NASA_IMAGES_DATA_LIST_TOKEN = createDataGetListServiceToken("NASA_IMAGES_DATA_LIST_TOKEN");
var NASA_IMAGES_PROVIDERS = [
  { provide: NASA_IMAGES_DATA_LIST_TOKEN, useExisting: NasaImagesApiService }
];

// libs/nasa-images/search/data-access/src/lib/+state/nasa-images.effects.ts
var NasaImagesEffects = class _NasaImagesEffects {
  #actions$ = inject(Actions);
  #apiService = inject(NASA_IMAGES_DATA_LIST_TOKEN);
  #navigationFilter = inject(NavigationFilterService);
  #notificationService = inject(NotificationConfigService);
  #store = inject(Store);
  #activityStore = inject(activityStore);
  #notificationStore = inject(notificationStore);
  #liveAnnouncer = inject(LiveAnnouncer);
  navigation$ = createEffect(() => {
    return this.#actions$.pipe(this.#navigationFilter.checkRouterNavigation("search"), concatLatestFrom(() => [this.#store.select(selectRouteQueryParams)]), map(([, queryParams]) => {
      if (!queryParams["q"]) {
        return nasaImagesPageActions.cleanUp();
      }
      return nasaImagesPageActions.load({
        params: __spreadValues(__spreadValues({}, queryParams), { media_type: "image" })
      });
    }));
  });
  activeOn$ = createEffect(() => {
    return this.#actions$.pipe(ofType(nasaImagesPageActions.load), map(() => this.#activityStore.setActivity(true)));
  }, { dispatch: false });
  load$ = createEffect(() => {
    return this.#actions$.pipe(ofType(nasaImagesPageActions.load), tap(({ params }) => this.#liveAnnouncer.announce(`searching for ${params.q}`, "assertive", 5e3)), exhaustMap(({ params }) => this.#apiService.getList(params).pipe(map(({ items, count }) => nasaImagesAPIActions.loadSuccess({ items, count })), catchError((error) => of(nasaImagesAPIActions.loadFailure({ error: error?.reason }))))));
  });
  loadSuccess$ = createEffect(() => {
    return this.#actions$.pipe(ofType(nasaImagesAPIActions.loadSuccess), tap(() => this.#liveAnnouncer.announce("Search completed successfully", "assertive", 5e3)));
  }, { dispatch: false });
  activeOff$ = createEffect(() => {
    return this.#actions$.pipe(ofType(nasaImagesAPIActions.loadSuccess, nasaImagesAPIActions.loadFailure), map(() => this.#activityStore.setActivity(false)));
  }, { dispatch: false });
  showNotification$ = createEffect(() => {
    return this.#actions$.pipe(ofType(nasaImagesAPIActions.loadFailure), map(({ error }) => {
      const message2 = error || "The request has failed. Please try it again.";
      this.#liveAnnouncer.announce(message2, "assertive", 5e3);
      this.#notificationStore.show(this.#notificationService.getInstance({
        type: "error",
        message: message2
      }));
    }));
  }, { dispatch: false });
  static \u0275fac = function NasaImagesEffects_Factory(__ngFactoryType__) {
    return new (__ngFactoryType__ || _NasaImagesEffects)();
  };
  static \u0275prov = /* @__PURE__ */ \u0275\u0275defineInjectable({ token: _NasaImagesEffects, factory: _NasaImagesEffects.\u0275fac });
};
(() => {
  (typeof ngDevMode === "undefined" || ngDevMode) && setClassMetadata(NasaImagesEffects, [{
    type: Injectable
  }], null, null);
})();

// node_modules/@ngx-formly/core/fesm2022/ngx-formly-core.mjs
function disableTreeValidityCall(form, callback) {
  const _updateTreeValidity = form._updateTreeValidity.bind(form);
  form._updateTreeValidity = () => {
  };
  try {
    callback();
  } finally {
    form._updateTreeValidity = _updateTreeValidity;
  }
}
function getFieldId(formId, field, index2) {
  if (field.id) return field.id;
  let type = field.type;
  if (!type && field.template) type = "template";
  if (type instanceof Type) type = type.prototype.constructor.name;
  return [
    formId,
    type,
    field.key,
    index2
  ].join("_");
}
function hasKey(field) {
  return !isNil(field.key) && field.key !== "" && (!Array.isArray(field.key) || field.key.length > 0);
}
function getKeyPath(field) {
  if (!hasKey(field)) return [];
  if (field._keyPath?.key !== field.key) {
    let path = [];
    if (typeof field.key === "string") {
      const key = field.key.indexOf("[") === -1 ? field.key : field.key.replace(/\[(\w+)\]/g, ".$1");
      path = key.indexOf(".") !== -1 ? key.split(".") : [key];
    } else if (Array.isArray(field.key)) path = field.key.slice(0);
    else path = [`${field.key}`];
    defineHiddenProp(field, "_keyPath", {
      key: field.key,
      path
    });
  }
  return field._keyPath.path.slice(0);
}
var FORMLY_VALIDATORS = [
  "required",
  "pattern",
  "minLength",
  "maxLength",
  "min",
  "max",
  "step"
];
function assignFieldValue(field, value) {
  let paths = getKeyPath(field);
  if (paths.length === 0) return;
  let root = field;
  while (root.parent) {
    root = root.parent;
    paths = [...getKeyPath(root), ...paths];
  }
  if (value === void 0 && field.resetOnHide) {
    const k = paths.pop();
    const m = paths.reduce((model, path) => model[path] || {}, root.model);
    delete m[k];
    return;
  }
  assignModelValue(root.model, paths, value);
}
function assignModelValue(model, paths, value) {
  for (let i = 0; i < paths.length - 1; i++) {
    const path = paths[i];
    if (!model[path] || !isObject(model[path])) model[path] = /^\d+$/.test(paths[i + 1]) ? [] : {};
    model = model[path];
  }
  model[paths[paths.length - 1]] = clone(value);
}
function getFieldValue(field) {
  let model = field.parent ? field.parent.model : field.model;
  for (const path of getKeyPath(field)) {
    if (!model) return model;
    model = model[path];
  }
  return model;
}
function reverseDeepMerge(dest, ...args) {
  args.forEach((src) => {
    for (const srcArg in src) if (isNil(dest[srcArg]) || isBlankString(dest[srcArg])) dest[srcArg] = clone(src[srcArg]);
    else if (objAndSameType(dest[srcArg], src[srcArg])) reverseDeepMerge(dest[srcArg], src[srcArg]);
  });
  return dest;
}
function isNil(value) {
  return value == null;
}
function isUndefined(value) {
  return value === void 0;
}
function isBlankString(value) {
  return value === "";
}
function isFunction(value) {
  return typeof value === "function";
}
function objAndSameType(obj1, obj2) {
  return isObject(obj1) && isObject(obj2) && Object.getPrototypeOf(obj1) === Object.getPrototypeOf(obj2) && !(Array.isArray(obj1) || Array.isArray(obj2));
}
function isObject(x) {
  return x != null && typeof x === "object";
}
function isPromise(obj) {
  return !!obj && typeof obj.then === "function";
}
function isKeptByReference(value) {
  return !isObject(value) || isObservable(value) || isPromise(value) || value instanceof TemplateRef || value.changingThisBreaksApplicationSecurity || [
    "RegExp",
    "FileList",
    "File",
    "Blob"
  ].indexOf(value.constructor?.name) !== -1;
}
function clone(value) {
  if (isKeptByReference(value)) return value;
  if (value instanceof Set) return new Set(value);
  if (value instanceof Map) return new Map(value);
  if (value instanceof Uint8Array) return new Uint8Array(value);
  if (value instanceof Uint16Array) return new Uint16Array(value);
  if (value instanceof Uint32Array) return new Uint32Array(value);
  if (value._isAMomentObject && isFunction(value.clone)) return value.clone();
  if (value instanceof AbstractControl) return null;
  if (value instanceof Date) return new Date(value.getTime());
  if (Array.isArray(value)) return value.slice(0).map((v) => clone(v));
  const proto = Object.getPrototypeOf(value);
  let c = Object.create(proto);
  c = Object.setPrototypeOf(c, proto);
  return Object.keys(value).reduce((newVal, prop) => {
    const propDesc = Object.getOwnPropertyDescriptor(value, prop);
    if (propDesc.get) Object.defineProperty(newVal, prop, propDesc);
    else newVal[prop] = clone(value[prop]);
    return newVal;
  }, c);
}
function isEqualValue(a, b) {
  if (Object.is(a, b)) return true;
  if (isKeptByReference(a) || isKeptByReference(b) || Object.getPrototypeOf(a) !== Object.getPrototypeOf(b)) return false;
  if (a instanceof Date) return Object.is(a.getTime(), b.getTime());
  if (a instanceof Map) return a.size === b.size && [...a].every(([k, v]) => b.has(k) && isEqualValue(v, b.get(k)));
  if (a instanceof Set) return a.size === b.size && [...a].every((v) => b.has(v));
  const keys = Object.keys(a);
  return keys.length === Object.keys(b).length && keys.every((k) => Object.prototype.hasOwnProperty.call(b, k) && isEqualValue(a[k], b[k]));
}
function defineHiddenProp(field, prop, defaultValue) {
  Object.defineProperty(field, prop, {
    enumerable: false,
    writable: true,
    configurable: true
  });
  field[prop] = defaultValue;
}
function observeDeep(source, paths, setFn) {
  let observers = [];
  const unsubscribe = () => {
    observers.forEach((observer2) => observer2());
    observers = [];
  };
  const observer = observe(source, paths, ({ firstChange, currentValue }) => {
    if (!firstChange) setFn();
    unsubscribe();
    if (isObject(currentValue) && currentValue.constructor.name === "Object") Object.keys(currentValue).forEach((prop) => {
      observers.push(observeDeep(source, [...paths, prop], setFn));
    });
  });
  return () => {
    observer.unsubscribe();
    unsubscribe();
  };
}
function observe(o, paths, setFn) {
  if (!o._observers) defineHiddenProp(o, "_observers", {});
  let target = o;
  for (let i = 0; i < paths.length - 1; i++) {
    if (!target[paths[i]] || !isObject(target[paths[i]])) target[paths[i]] = /^\d+$/.test(paths[i + 1]) ? [] : {};
    target = target[paths[i]];
  }
  const key = paths[paths.length - 1];
  const prop = paths.join(".");
  if (!o._observers[prop]) o._observers[prop] = {
    value: target[key],
    onChange: []
  };
  const state = o._observers[prop];
  if (target[key] !== state.value) state.value = target[key];
  if (setFn && state.onChange.indexOf(setFn) === -1) {
    state.onChange.push(setFn);
    setFn({
      currentValue: state.value,
      firstChange: true
    });
    if (state.onChange.length >= 1 && isObject(target)) {
      const { enumerable } = Object.getOwnPropertyDescriptor(target, key) || { enumerable: true };
      Object.defineProperty(target, key, {
        enumerable,
        configurable: true,
        get: () => state.value,
        set: (currentValue) => {
          if (currentValue !== state.value) {
            const previousValue = state.value;
            state.value = currentValue;
            state.onChange.forEach((changeFn) => changeFn({
              previousValue,
              currentValue,
              firstChange: false
            }));
          }
        }
      });
    }
  }
  return {
    setValue(currentValue, emitEvent = true) {
      if (currentValue === state.value) return;
      const previousValue = state.value;
      state.value = currentValue;
      state.onChange.forEach((changeFn) => {
        if (changeFn !== setFn && emitEvent) changeFn({
          previousValue,
          currentValue,
          firstChange: false
        });
      });
    },
    unsubscribe() {
      state.onChange = state.onChange.filter((changeFn) => changeFn !== setFn);
      if (state.onChange.length === 0) delete o._observers[prop];
    }
  };
}
function getField(f, key) {
  key = Array.isArray(key) ? key.join(".") : key;
  if (!f.fieldGroup) return;
  for (let i = 0, len = f.fieldGroup.length; i < len; i++) {
    const c = f.fieldGroup[i];
    const k = Array.isArray(c.key) ? c.key.join(".") : c.key;
    if (k === key) return c;
    if (c.fieldGroup && (isNil(k) || key.indexOf(`${k}.`) === 0)) {
      const field = getField(c, isNil(k) ? key : key.slice(k.length + 1));
      if (field) return field;
    }
  }
}
function markFieldForCheck(field) {
  field._componentRefs?.forEach((ref) => {
    if (ref instanceof ComponentRef$1) ref.injector.get(ChangeDetectorRef).markForCheck();
    else ref.markForCheck();
  });
}
function isNoopNgZone(ngZone) {
  return ngZone instanceof NoopNgZone;
}
function isHiddenField(field) {
  const isHidden = (f) => f.hide || f.expressions?.hide || f.hideExpression;
  let setDefaultValue = !field.resetOnHide || !isHidden(field);
  if (!isHidden(field) && field.resetOnHide) {
    let parent = field.parent;
    while (parent && !isHidden(parent)) parent = parent.parent;
    setDefaultValue = !parent || !isHidden(parent);
  }
  return !setDefaultValue;
}
function isSignalRequired() {
  return +VERSION.major > 18 || +VERSION.major >= 18 && +VERSION.minor >= 1;
}
function evalStringExpressionLegacy(expression, argNames) {
  try {
    return Function(...argNames, `return ${expression};`);
  } catch (error) {
    console.error(error);
  }
}
function evalExpression(expression, thisArg, argVal) {
  if (typeof expression === "function") return expression.apply(thisArg, argVal);
  else return expression ? true : false;
}
function unregisterControl(field, emitEvent = false) {
  if (!hasKey(field) && field.fieldGroup) {
    field.fieldGroup.forEach((f) => unregisterControl(f, emitEvent));
    return;
  }
  if (field.shareFormControl === false) field._controlActive = false;
  const control = field.formControl;
  const fieldIndex = control._fields ? control._fields.indexOf(field) : -1;
  if (fieldIndex !== -1) control._fields.splice(fieldIndex, 1);
  const form = control.parent;
  if (!form) return;
  const opts = { emitEvent };
  if (form instanceof UntypedFormArray) {
    const key = form.controls.findIndex((c) => c === control);
    if (key !== -1) form.removeAt(key, opts);
  } else if (form instanceof UntypedFormGroup) {
    const paths = getKeyPath(field);
    const key = paths[paths.length - 1];
    if (form.get([key]) === control) form.removeControl(key, opts);
  }
  control.setParent(null);
  if (form instanceof UntypedFormGroup && !Object.keys(form.controls).length && !form._fields?.some((f) => !f._hide) && form.parent) unregisterControl({
    key: Object.keys(form.parent.controls).find((key) => form.parent.get([key]) === form),
    formControl: form
  }, emitEvent);
}
function findControl(field) {
  if (field.formControl) return field.formControl;
  if (field.shareFormControl === false) return null;
  return findArrayControl(field.form, getKeyPath(field)) || field.form?.get(getKeyPath(field));
}
function findArrayControl(form, path) {
  for (const owner of form?._fields || []) {
    const target = owner.fieldArray && getField(owner, path);
    if (target?.formControl && target.shareFormControl !== false) return target.formControl;
  }
  return null;
}
function setControl(form, key, control, emitEvent) {
  const array = form._fields?.find((f) => f.fieldArray);
  if (form instanceof UntypedFormArray && array && control._fields?.every((f) => f.shareFormControl !== false)) {
    const registered = new Set(form.controls);
    if (!registered.has(control)) {
      const index2 = array.fieldGroup.slice(0, Number(key)).filter((row, index3) => {
        return registered.has((hasKey(row) ? row : getField(row, `${index3}`))?.formControl);
      }).length;
      form.insert(index2, control, { emitEvent });
    }
  } else if (form.get([key]) !== control) form.setControl(key, control, { emitEvent });
}
function registerControl(field, control, emitEvent = false) {
  control = control || field.formControl;
  if (field.shareFormControl === false && hasKey(field)) {
    if (!field.hasOwnProperty("_controlActive")) defineHiddenProp(field, "_controlActive", false);
    else field._controlActive = false;
  }
  if (!control._fields) defineHiddenProp(control, "_fields", []);
  if (control._fields.indexOf(field) === -1) control._fields.push(field);
  if (!field.formControl && control) {
    if (!Object.getOwnPropertyDescriptor(field, "formControl")?.set) {
      defineHiddenProp(field, "formControl", void 0);
      field.props.disabled = !!field.props.disabled;
      const disabledObserver = observe(field, ["props", "disabled"], ({ firstChange, currentValue }) => {
        if (!firstChange && field.formControl && field.cascadeDisabled !== false) {
          if (currentValue) field.formControl.disable();
          else field.formControl.enable();
        }
      });
      observe(field, ["formControl"], ({ previousValue, currentValue }) => {
        if (previousValue instanceof FormControl) previousValue._unregisterOnDisabledChange(disabledObserver.setValue);
        if (currentValue instanceof FormControl) currentValue.registerOnDisabledChange(disabledObserver.setValue);
      });
    }
    field.formControl = control;
    control.setValidators(null);
    control.setAsyncValidators(null);
  }
  if (!field.form || !hasKey(field)) return;
  let form = field.form;
  const paths = getKeyPath(field);
  const value = getFieldValue(field);
  if (!(isNil(control.value) && isNil(value)) && control.value !== value && control instanceof FormControl) control.patchValue(value, { emitEvent: field.shareFormControl !== false });
  if (field._hide) return;
  for (let i = 0; i < paths.length - 1; i++) {
    const path = paths[i];
    const child = findArrayControl(form, [path]) || form.get([path]) || new UntypedFormGroup({});
    setControl(form, path, child, emitEvent);
    form = child;
  }
  const key = paths[paths.length - 1];
  if (!field._hide && form.get([key]) !== control) {
    if (field.shareFormControl === false) {
      const previous = form.get([key]);
      previous?._fields?.forEach((f) => {
        if (f.shareFormControl === false) f._controlActive = false;
      });
      previous?.setParent(null);
    }
    setControl(form, key, control, emitEvent);
  }
  if (field.shareFormControl === false) {
    if (field.options?._formControlsForCheck) field.options._formControlsForCheck.add(field);
    else field._controlActive = !field._hide && form.get([key]) === control;
  }
}
function updateValidity(c, onlySelf = false) {
  const status = c.status;
  const value = c.value;
  c.updateValueAndValidity({
    emitEvent: false,
    onlySelf
  });
  if (status !== c.status) c.statusChanges.emit(c.status);
  if (value !== c.value) c.valueChanges.emit(c.value);
}
function clearControl(form) {
  delete form?._fields;
  form.setValidators(null);
  form.setAsyncValidators(null);
  if (form instanceof UntypedFormGroup || form instanceof UntypedFormArray) Object.values(form.controls).forEach((c) => clearControl(c));
}
var UNREADABLE = /* @__PURE__ */ Symbol("unreadable");
function snapshotReplacer(_key, value) {
  if (value instanceof Map) return { __map: [...value] };
  return value instanceof Set ? { __set: [...value] } : value;
}
function snapshot(value) {
  if (!(value instanceof Map || value instanceof Set)) return JSON.stringify(value);
  try {
    return JSON.stringify(value, snapshotReplacer);
  } catch {
    return JSON.stringify(value);
  }
}
var FieldExpressionExtension$1 = class {
  onPopulate(field) {
    if (field._expressions) return;
    defineHiddenProp(field, "_expressions", {});
    observe(field, ["hide"], ({ currentValue, firstChange }) => {
      defineHiddenProp(field, "_hide", !!currentValue);
      if (!firstChange || firstChange && currentValue === true) {
        field.props.hidden = currentValue;
        field.options._hiddenFieldsForCheck.push({ field });
      }
    });
    if (field.hideExpression) observe(field, ["hideExpression"], ({ currentValue: expr }) => {
      field._expressions.hide = this.parseExpressions(field, "hide", typeof expr === "boolean" ? () => expr : expr);
    });
    const evalExpr = (key, expr) => {
      if (isSignal(expr)) field._expressions[key] = __spreadProps(__spreadValues({}, this.parseExpressions(field, key, expr)), {
        value$: new Observable(() => {
          const ref = effect(() => {
            expr();
            untracked(() => field.options.detectChanges(field));
          }, __spreadProps(__spreadValues({}, ngDevMode ? { debugName: "ref" } : (
            /* istanbul ignore next */
            {}
          )), {
            injector: field.options._injector
          }));
          return () => ref.destroy();
        })
      });
      else if (typeof expr === "string" || isFunction(expr)) field._expressions[key] = this.parseExpressions(field, key, expr);
      else if (expr instanceof Observable) field._expressions[key] = { value$: expr.pipe(tap((v) => {
        if (["props.disabled", "templateOptions.disabled"].includes(key)) {
          field._expressions[key].callback = this.parseExpressions(field, key, () => v).callback;
          field._expressions[key].callback(true);
        } else {
          this.evalExpr(field, key, v);
          this.emitExpressionChanges(field, key, v);
        }
        field.options._detectChanges(field);
      })) };
    };
    field.expressions = field.expressions || {};
    for (const key of Object.keys(field.expressions)) observe(field, ["expressions", key], ({ currentValue: expr }) => {
      evalExpr(key, isFunction(expr) && !isSignal(expr) ? (...args) => expr(field, args[3]) : expr);
    });
    field.expressionProperties = field.expressionProperties || {};
    for (const key of Object.keys(field.expressionProperties)) observe(field, ["expressionProperties", key], ({ currentValue }) => evalExpr(key, currentValue));
  }
  postPopulate(field) {
    if (field.parent) return;
    if (!field.options.checkExpressions) {
      let checkLocked = false;
      field.options.checkExpressions = (f, ignoreCache) => {
        if (checkLocked) return;
        checkLocked = true;
        try {
          const maxPasses = Math.max(100, 2 * this.countFields(field));
          const options = field.options;
          const restoredDefaults = ignoreCache ? /* @__PURE__ */ new Set() : void 0;
          const fieldChanged = this.checkExpressions(f, ignoreCache) || options._hiddenFieldsForCheck.length > 0;
          let passes = 0;
          do {
            if (passes++ === maxPasses) {
              console.warn("[Formly] The form may be inconsistent. Check for circular hide expressions");
              throw new Error(`[Formly Error] Expressions did not settle after ${maxPasses} passes.`);
            }
            options._hiddenFieldsForCheck.sort((f2) => f2.field.hide ? -1 : 1).forEach((f2) => this.changeHideState(f2.field, f2.field.hide ?? f2.default, !ignoreCache, f2.emitEvent, restoredDefaults));
            options._hiddenFieldsForCheck = [];
            if (fieldChanged) this.checkExpressions(field);
          } while (options._hiddenFieldsForCheck.length > 0);
        } finally {
          checkLocked = false;
        }
      };
    }
  }
  parseExpressions(field, path, expr) {
    const isDisabledExpression = ["props.disabled", "templateOptions.disabled"].includes(path);
    let parentExpression;
    if (field.parent && (path === "hide" || isDisabledExpression)) parentExpression = () => {
      if (isDisabledExpression) {
        let root2 = field.parent;
        while (root2) {
          if (root2.cascadeDisabled === false) return false;
          if (root2.props?.disabled) return true;
          root2 = root2.parent;
        }
        return false;
      }
      let root = field.parent;
      while (root.parent && !root.hide) root = root.parent;
      return root.hide;
    };
    expr = expr || (() => false);
    if (typeof expr === "string") expr = this._evalStringExpression(expr, [
      "model",
      "formState",
      "field"
    ]);
    let currentValue;
    let currentValueSnapshot = null;
    let initialized = false;
    let appliedValue = UNREADABLE;
    return { callback: (ignoreCache) => {
      try {
        const exprValue = evalExpression(parentExpression ? (...args) => parentExpression(field) || expr(...args) : expr, { field }, [
          field.model,
          field.options.formState,
          field,
          ignoreCache
        ]);
        let valueChanged = currentValue !== exprValue && !(Number.isNaN(currentValue) && Number.isNaN(exprValue));
        let valueSnapshot = null;
        if ((ignoreCache || valueChanged) && isObject(exprValue) && !isObservable(exprValue)) try {
          valueSnapshot = snapshot(exprValue);
          valueChanged = valueSnapshot !== (ignoreCache && currentValueSnapshot !== null ? currentValueSnapshot : snapshot(currentValue));
        } catch (error) {
          if (!ignoreCache) throw error;
        }
        const needsDisabledSync = isDisabledExpression && (field.props.disabled !== !!exprValue || exprValue && field.cascadeDisabled !== false && hasKey(field) && field.formControl?.enabled);
        const liveValue = ignoreCache && initialized && !valueChanged ? this.readTarget(field, path) : UNREADABLE;
        const targetDrifted = liveValue !== UNREADABLE && appliedValue !== UNREADABLE && !Object.is(liveValue, appliedValue);
        if (ignoreCache || needsDisabledSync || valueChanged) {
          const emit = !ignoreCache || !initialized || valueChanged || needsDisabledSync || targetDrifted;
          this.evalExpr(field, path, exprValue);
          initialized = true;
          appliedValue = isObject(exprValue) ? UNREADABLE : this.readTarget(field, path);
          currentValue = exprValue;
          currentValueSnapshot = valueSnapshot;
          if (emit) this.emitExpressionChanges(field, path, exprValue);
          return true;
        }
        initialized = true;
        return false;
      } catch (error) {
        error.message = `[Formly Error] [Expression "${path}"] ${error.message}`;
        throw error;
      }
    } };
  }
  _evalStringExpression(expression, argNames) {
    return evalStringExpressionLegacy(expression, argNames);
  }
  countFields(field) {
    return field ? 1 + (field.fieldGroup?.reduce((count, f) => count + this.countFields(f), 0) ?? 0) : 0;
  }
  checkExpressions(field, ignoreCache = false) {
    if (!field) return false;
    let fieldChanged = false;
    if (field._expressions) {
      const hide = field.hide;
      for (const key of Object.keys(field._expressions)) if (field._expressions[key].callback?.(ignoreCache)) fieldChanged = true;
      if (ignoreCache && field._expressions.hide && hide === false && field.hide === false) {
        let parent = field.parent;
        while (parent && !parent.hide) parent = parent.parent;
        if (!parent) field.options._hiddenFieldsForCheck.push({
          field,
          emitEvent: false
        });
      }
    }
    field.fieldGroup?.forEach((f) => this.checkExpressions(f, ignoreCache) && (fieldChanged = true));
    return fieldChanged;
  }
  changeDisabledState(field, value) {
    if (field.fieldGroup && field.cascadeDisabled !== false) field.fieldGroup.filter((f) => !f._expressions.hasOwnProperty("props.disabled")).forEach((f) => this.changeDisabledState(f, value));
    if (hasKey(field) && field.props.disabled !== value) field.props.disabled = value;
  }
  changeHideState(field, hide, resetOnHide, emitEvent = true, restoredDefaults) {
    hide = field.hide || hide;
    if (field.fieldGroup) field.fieldGroup.filter((f) => f && !f._expressions.hide).forEach((f) => this.changeHideState(f, hide, resetOnHide, emitEvent, restoredDefaults));
    if (field.formControl && hasKey(field)) {
      defineHiddenProp(field, "_hide", !!(hide || field.hide));
      const c = field.formControl;
      if (c._fields?.length > 1) updateValidity(c);
      if (hide === true && (!c._fields || c._fields.every((f) => !!f._hide))) {
        unregisterControl(field, true);
        if ((resetOnHide || restoredDefaults?.has(c)) && field.resetOnHide) {
          assignFieldValue(field, void 0);
          restoredDefaults?.delete(c);
          field.formControl.reset({
            value: void 0,
            disabled: field.formControl.disabled
          });
          field.options.fieldChanges.next({
            value: void 0,
            field,
            type: "valueChanges"
          });
          if (field.fieldGroup && field.formControl instanceof UntypedFormArray) field.fieldGroup.length = 0;
        }
      } else if (hide === false) {
        if (field.resetOnHide && !isUndefined(field.defaultValue) && isUndefined(getFieldValue(field))) {
          assignFieldValue(field, field.defaultValue);
          restoredDefaults?.add(c);
        }
        registerControl(field, void 0, true);
        if (field.resetOnHide && field.fieldArray && field.fieldGroup?.length !== field.model?.length) field.options.build(field);
      }
    }
    if (emitEvent && field.options.fieldChanges) field.options.fieldChanges.next({
      field,
      type: "hidden",
      value: hide
    });
  }
  evalExpr(field, prop, value) {
    if (prop.indexOf("model.") === 0) {
      const key = prop.replace(/^model\./, ""), parent = field.fieldGroup ? field : field.parent;
      let control = field?.key === key ? field.formControl : field.form.get(key);
      if (!control && field.get(key)) control = field.get(key).formControl;
      assignFieldValue({
        key,
        parent,
        model: field.model
      }, value);
      if (control && !(isNil(control.value) && isNil(value)) && control.value !== value) control.patchValue(value);
    } else {
      try {
        let target = field;
        const paths = this._evalExpressionPath(field, prop);
        const lastIndex = paths.length - 1;
        for (let i = 0; i < lastIndex; i++) target = target[paths[i]];
        target[paths[lastIndex]] = value;
      } catch (error) {
        error.message = `[Formly Error] [Expression "${prop}"] ${error.message}`;
        throw error;
      }
      if (["templateOptions.disabled", "props.disabled"].includes(prop) && hasKey(field)) {
        if (value && field.cascadeDisabled !== false && field.formControl?.enabled) field.formControl.disable();
        this.changeDisabledState(field, value);
      }
    }
  }
  readTarget(field, prop) {
    if (prop.indexOf("model.") === 0) return UNREADABLE;
    try {
      let target = field;
      for (const path of this._evalExpressionPath(field, prop)) target = target[path];
      return target;
    } catch {
      return UNREADABLE;
    }
  }
  emitExpressionChanges(field, property, value) {
    if (!field.options.fieldChanges) return;
    field.options.fieldChanges.next({
      field,
      type: "expressionChanges",
      property,
      value
    });
  }
  _evalExpressionPath(field, prop) {
    if (field._expressions[prop] && field._expressions[prop].paths) return field._expressions[prop].paths;
    let paths = [];
    if (prop.indexOf("[") === -1) paths = prop.split(".");
    else prop.split(/[[\]]{1,2}/).filter((p) => p).forEach((path) => {
      const arrayPath = path.match(/['|"](.*?)['|"]/);
      if (arrayPath) paths.push(arrayPath[1]);
      else paths.push(...path.split(".").filter((p) => p));
    });
    if (field._expressions[prop]) field._expressions[prop].paths = paths;
    return paths;
  }
};
var TokenType;
(function(TokenType2) {
  TokenType2["IDENTIFIER"] = "IDENTIFIER";
  TokenType2["DOT"] = "DOT";
  TokenType2["OPTIONAL_DOT"] = "OPTIONAL_DOT";
  TokenType2["BRACKET_OPEN"] = "BRACKET_OPEN";
  TokenType2["BRACKET_CLOSE"] = "BRACKET_CLOSE";
  TokenType2["STRING"] = "STRING";
  TokenType2["NUMBER"] = "NUMBER";
  TokenType2["BOOLEAN"] = "BOOLEAN";
  TokenType2["NULL"] = "NULL";
  TokenType2["UNDEFINED"] = "UNDEFINED";
  TokenType2["OPERATOR"] = "OPERATOR";
  TokenType2["LOGICAL"] = "LOGICAL";
  TokenType2["NOT"] = "NOT";
  TokenType2["ARITHMETIC"] = "ARITHMETIC";
  TokenType2["PAREN_OPEN"] = "PAREN_OPEN";
  TokenType2["PAREN_CLOSE"] = "PAREN_CLOSE";
  TokenType2["TERNARY_QUESTION"] = "TERNARY_QUESTION";
  TokenType2["TERNARY_COLON"] = "TERNARY_COLON";
  TokenType2["EOF"] = "EOF";
})(TokenType || (TokenType = {}));
var Tokenizer = class {
  constructor(input2) {
    this.pos = 0;
    this.input = input2.trim();
  }
  tokenize() {
    const tokens = [];
    while (this.pos < this.input.length) {
      this.skipWhitespace();
      if (this.pos >= this.input.length) break;
      const char = this.input[this.pos];
      if (char === '"' || char === "'") tokens.push(this.readString());
      else if (/\d/.test(char)) tokens.push(this.readNumber());
      else if (/[a-zA-Z_$]/.test(char)) tokens.push(this.readIdentifier());
      else if (char === ".") {
        tokens.push({
          type: TokenType.DOT,
          value: "."
        });
        this.pos++;
      } else if (char === "[") {
        tokens.push({
          type: TokenType.BRACKET_OPEN,
          value: "["
        });
        this.pos++;
      } else if (char === "]") {
        tokens.push({
          type: TokenType.BRACKET_CLOSE,
          value: "]"
        });
        this.pos++;
      } else if (char === "(") {
        tokens.push({
          type: TokenType.PAREN_OPEN,
          value: "("
        });
        this.pos++;
      } else if (char === ")") {
        tokens.push({
          type: TokenType.PAREN_CLOSE,
          value: ")"
        });
        this.pos++;
      } else if (char === "?" && this.peek() === ".") {
        tokens.push({
          type: TokenType.OPTIONAL_DOT,
          value: "?."
        });
        this.pos += 2;
      } else if (char === "?") {
        tokens.push({
          type: TokenType.TERNARY_QUESTION,
          value: "?"
        });
        this.pos++;
      } else if (char === ":") {
        tokens.push({
          type: TokenType.TERNARY_COLON,
          value: ":"
        });
        this.pos++;
      } else if (char === "!") {
        if (this.peek() === "=") {
          if (this.input[this.pos + 2] === "=") {
            tokens.push({
              type: TokenType.OPERATOR,
              value: "!=="
            });
            this.pos += 3;
          } else {
            tokens.push({
              type: TokenType.OPERATOR,
              value: "!="
            });
            this.pos += 2;
          }
        } else {
          tokens.push({
            type: TokenType.NOT,
            value: "!"
          });
          this.pos++;
        }
      } else if (char === "=" || char === "<" || char === ">") tokens.push(this.readOperator());
      else if (char === "+" || char === "*" || char === "/" || char === "%") {
        tokens.push({
          type: TokenType.ARITHMETIC,
          value: char
        });
        this.pos++;
      } else if (char === "-") {
        const lastToken = tokens[tokens.length - 1];
        if ((tokens.length === 0 || lastToken?.type === TokenType.OPERATOR || lastToken?.type === TokenType.LOGICAL || lastToken?.type === TokenType.ARITHMETIC || lastToken?.type === TokenType.PAREN_OPEN || lastToken?.type === TokenType.TERNARY_QUESTION || lastToken?.type === TokenType.TERNARY_COLON) && this.peek() && /\d/.test(this.peek())) tokens.push(this.readNumber());
        else {
          tokens.push({
            type: TokenType.ARITHMETIC,
            value: "-"
          });
          this.pos++;
        }
      } else if (char === "&" && this.peek() === "&") {
        tokens.push({
          type: TokenType.LOGICAL,
          value: "&&"
        });
        this.pos += 2;
      } else if (char === "|" && this.peek() === "|") {
        tokens.push({
          type: TokenType.LOGICAL,
          value: "||"
        });
        this.pos += 2;
      } else throw new Error(`Unexpected character: ${char} at position ${this.pos}`);
    }
    tokens.push({
      type: TokenType.EOF,
      value: null
    });
    return tokens;
  }
  skipWhitespace() {
    while (this.pos < this.input.length && /\s/.test(this.input[this.pos])) this.pos++;
  }
  peek(offset = 1) {
    return this.input[this.pos + offset] || "";
  }
  readString() {
    const quote = this.input[this.pos];
    this.pos++;
    let value = "";
    while (this.pos < this.input.length && this.input[this.pos] !== quote) {
      if (this.input[this.pos] === "\\") {
        this.pos++;
        if (this.pos < this.input.length) {
          const escaped = this.input[this.pos];
          switch (escaped) {
            case "n":
              value += "\n";
              break;
            case "t":
              value += "	";
              break;
            case "r":
              value += "\r";
              break;
            default:
              value += escaped;
          }
        }
      } else value += this.input[this.pos];
      this.pos++;
    }
    this.pos++;
    return {
      type: TokenType.STRING,
      value
    };
  }
  readNumber() {
    let value = "";
    if (this.input[this.pos] === "-") {
      value += "-";
      this.pos++;
    }
    let hasDecimal = false;
    while (this.pos < this.input.length && /[\d.]/.test(this.input[this.pos])) {
      if (this.input[this.pos] === ".") {
        if (hasDecimal) throw new Error(`Invalid number format: multiple decimal points at position ${this.pos}`);
        hasDecimal = true;
      }
      value += this.input[this.pos];
      this.pos++;
    }
    const parsed = parseFloat(value);
    if (isNaN(parsed)) throw new Error(`Invalid number format: ${value}`);
    return {
      type: TokenType.NUMBER,
      value: parsed
    };
  }
  readIdentifier() {
    let value = "";
    while (this.pos < this.input.length && /[a-zA-Z0-9_$]/.test(this.input[this.pos])) {
      value += this.input[this.pos];
      this.pos++;
    }
    if (value === "true" || value === "false") return {
      type: TokenType.BOOLEAN,
      value: value === "true"
    };
    if (value === "null") return {
      type: TokenType.NULL,
      value: null
    };
    if (value === "undefined") return {
      type: TokenType.UNDEFINED,
      value: void 0
    };
    return {
      type: TokenType.IDENTIFIER,
      value
    };
  }
  readOperator() {
    let op = this.input[this.pos];
    this.pos++;
    if (this.pos < this.input.length) {
      const next = this.input[this.pos];
      if (op === "=" && next === "=" || op === "!" && next === "=" || op === "<" && next === "=" || op === ">" && next === "=") {
        op += next;
        this.pos++;
        if (this.pos < this.input.length && this.input[this.pos] === "=") {
          op += "=";
          this.pos++;
        }
      }
    }
    return {
      type: TokenType.OPERATOR,
      value: op
    };
  }
};
var ExpressionParser = class {
  constructor(tokens) {
    this.pos = 0;
    this.tokens = tokens;
  }
  parse() {
    const expr = this.parseTernary();
    this.consume(TokenType.EOF);
    return (context) => expr(context);
  }
  parseTernary() {
    const expr = this.parseLogicalOr();
    if (this.current().type === TokenType.TERNARY_QUESTION) {
      this.consume(TokenType.TERNARY_QUESTION);
      const trueExpr = this.parseLogicalOr();
      this.consume(TokenType.TERNARY_COLON);
      const falseExpr = this.parseTernary();
      return (context) => {
        return expr(context) ? trueExpr(context) : falseExpr(context);
      };
    }
    return expr;
  }
  parseLogicalOr() {
    let left = this.parseLogicalAnd();
    while (this.current().type === TokenType.LOGICAL && this.current().value === "||") {
      this.consume(TokenType.LOGICAL);
      const right = this.parseLogicalAnd();
      const prevLeft = left;
      left = (context) => prevLeft(context) || right(context);
    }
    return left;
  }
  parseLogicalAnd() {
    let left = this.parseComparison();
    while (this.current().type === TokenType.LOGICAL && this.current().value === "&&") {
      this.consume(TokenType.LOGICAL);
      const right = this.parseComparison();
      const prevLeft = left;
      left = (context) => prevLeft(context) && right(context);
    }
    return left;
  }
  parseComparison() {
    const left = this.parseAdditive();
    if (this.current().type === TokenType.OPERATOR) {
      const op = this.consume(TokenType.OPERATOR).value;
      const right = this.parseAdditive();
      return (context) => {
        const leftVal = left(context);
        const rightVal = right(context);
        switch (op) {
          case "===":
            return leftVal === rightVal;
          case "!==":
            return leftVal !== rightVal;
          case "==":
            return leftVal == rightVal;
          case "!=":
            return leftVal != rightVal;
          case "<":
            return leftVal < rightVal;
          case "<=":
            return leftVal <= rightVal;
          case ">":
            return leftVal > rightVal;
          case ">=":
            return leftVal >= rightVal;
          default:
            throw new Error(`Unknown operator: ${op}`);
        }
      };
    }
    return left;
  }
  parseAdditive() {
    let left = this.parseMultiplicative();
    while (this.current().type === TokenType.ARITHMETIC && (this.current().value === "+" || this.current().value === "-")) {
      const op = this.consume(TokenType.ARITHMETIC).value;
      const right = this.parseMultiplicative();
      const prevLeft = left;
      if (op === "+") left = (context) => prevLeft(context) + right(context);
      else left = (context) => prevLeft(context) - right(context);
    }
    return left;
  }
  parseMultiplicative() {
    let left = this.parseUnary();
    while (this.current().type === TokenType.ARITHMETIC && (this.current().value === "*" || this.current().value === "/" || this.current().value === "%")) {
      const op = this.consume(TokenType.ARITHMETIC).value;
      const right = this.parseUnary();
      const prevLeft = left;
      if (op === "*") left = (context) => prevLeft(context) * right(context);
      else if (op === "/") left = (context) => prevLeft(context) / right(context);
      else left = (context) => prevLeft(context) % right(context);
    }
    return left;
  }
  parseUnary() {
    if (this.current().type === TokenType.NOT) {
      this.consume(TokenType.NOT);
      const expr = this.parseUnary();
      return (context) => !expr(context);
    }
    return this.parsePrimary();
  }
  parsePrimary() {
    const token = this.current();
    if (token.type === TokenType.PAREN_OPEN) {
      this.consume(TokenType.PAREN_OPEN);
      const expr = this.parseTernary();
      this.consume(TokenType.PAREN_CLOSE);
      return expr;
    }
    if (token.type === TokenType.STRING || token.type === TokenType.NUMBER || token.type === TokenType.BOOLEAN || token.type === TokenType.NULL || token.type === TokenType.UNDEFINED) {
      const value = token.value;
      this.pos++;
      return () => value;
    }
    if (token.type === TokenType.IDENTIFIER) return this.parsePropertyAccess();
    throw new Error(`Unexpected token: ${JSON.stringify(token)}`);
  }
  parsePropertyAccess() {
    const path = [];
    path.push(this.consume(TokenType.IDENTIFIER).value);
    while (this.current().type === TokenType.DOT || this.current().type === TokenType.OPTIONAL_DOT || this.current().type === TokenType.BRACKET_OPEN) {
      const optional = this.current().type === TokenType.OPTIONAL_DOT;
      if (optional) this.consume(TokenType.OPTIONAL_DOT);
      if (this.current().type === TokenType.DOT || optional && this.current().type !== TokenType.BRACKET_OPEN) {
        if (!optional) this.consume(TokenType.DOT);
        path.push(this.consume(TokenType.IDENTIFIER).value);
      } else {
        this.consume(TokenType.BRACKET_OPEN);
        if (this.current().type === TokenType.STRING) path.push(this.consume(TokenType.STRING).value);
        else if (this.current().type === TokenType.NUMBER) path.push(String(this.consume(TokenType.NUMBER).value));
        else {
          const expr = this.parseTernary();
          path.push(expr);
        }
        this.consume(TokenType.BRACKET_CLOSE);
      }
    }
    return (context) => {
      let value = context;
      for (const segment of path) {
        if (value === null || value === void 0) return;
        if (typeof segment === "function") value = value[segment(context)];
        else value = value[segment];
      }
      return value;
    };
  }
  current() {
    return this.tokens[this.pos];
  }
  consume(expectedType) {
    const token = this.current();
    if (token.type !== expectedType) throw new Error(`Expected ${expectedType}, got ${token.type}`);
    this.pos++;
    return token;
  }
};
function parseExpression(expression, argNames) {
  try {
    const evaluator = new ExpressionParser(new Tokenizer(expression).tokenize()).parse();
    return (...args) => {
      const context = {};
      argNames.forEach((name2, i) => {
        context[name2] = args[i];
      });
      return evaluator(context);
    };
  } catch (error) {
    console.error("Expression parse error:", error);
    return;
  }
}
var CoreExtension = class {
  constructor(config) {
    this.config = config;
    this.formId = 0;
  }
  prePopulate(field) {
    const root = field.parent;
    this.initRootOptions(field);
    this.initFieldProps(field);
    if (root) {
      Object.defineProperty(field, "options", {
        get: () => root.options,
        configurable: true
      });
      Object.defineProperty(field, "model", {
        get: () => hasKey(field) && field.fieldGroup ? getFieldValue(field) : root.model,
        configurable: true
      });
    }
    Object.defineProperty(field, "get", {
      value: (key) => getField(field, key),
      configurable: true
    });
    this.getFieldComponentInstance(field).prePopulate?.(field);
  }
  onPopulate(field) {
    this.initFieldOptions(field);
    this.getFieldComponentInstance(field).onPopulate?.(field);
    if (field.fieldGroup) field.fieldGroup.forEach((f, index2) => {
      if (f) {
        Object.defineProperty(f, "parent", {
          get: () => field,
          configurable: true
        });
        Object.defineProperty(f, "index", {
          get: () => index2,
          configurable: true
        });
      }
      this.formId++;
    });
  }
  postPopulate(field) {
    this.getFieldComponentInstance(field).postPopulate?.(field);
  }
  initFieldProps(field) {
    field.props ??= field.templateOptions;
    Object.defineProperty(field, "templateOptions", {
      get: () => field.props,
      set: (props2) => field.props = props2,
      configurable: true
    });
  }
  initRootOptions(field) {
    if (field.parent) return;
    const options = field.options;
    field.options.formState = field.options.formState || {};
    if (!options.showError) options.showError = this.config.extras.showError;
    options.showValidation ??= this.config.extras.showValidation;
    if (!options.fieldChanges) defineHiddenProp(options, "fieldChanges", new Subject());
    if (!options._hiddenFieldsForCheck) options._hiddenFieldsForCheck = [];
    options._detectChanges = (f) => {
      if (f._componentRefs) markFieldForCheck(f);
      f.fieldGroup?.forEach((f2) => f2 && options._detectChanges(f2));
    };
    options.detectChanges = (f) => {
      f.options.checkExpressions?.(f);
      options._detectChanges(f);
    };
    options.resetModel = (model) => {
      model = clone(model ?? options._initialModel);
      if (field.model) {
        Object.keys(field.model).forEach((k) => delete field.model[k]);
        Object.assign(field.model, model || {});
      }
      if (!isSignalRequired()) observe(options, ["parentForm", "submitted"]).setValue(false, false);
      options.build(field);
      field.form.reset(field.model);
    };
    options.updateInitialValue = (model) => options._initialModel = clone(model ?? field.model);
    field.options.updateInitialValue();
  }
  initFieldOptions(field) {
    reverseDeepMerge(field, {
      id: getFieldId(`formly_${this.formId}`, field, field.index),
      hooks: {},
      modelOptions: {},
      validation: { messages: {} },
      props: !field.type || !hasKey(field) ? {} : {
        label: "",
        placeholder: "",
        disabled: false
      }
    });
    if (this.config.extras.resetFieldOnHide && field.resetOnHide !== false) field.resetOnHide = true;
    if (field.type !== "formly-template" && (field.template || field.expressions?.template || field.expressionProperties?.template)) field.type = "formly-template";
    if (!field.type && field.fieldGroup) field.type = "formly-group";
    if (field.type) this.config.getMergedField(field);
    if (hasKey(field) && !isUndefined(field.defaultValue) && isUndefined(getFieldValue(field)) && !isHiddenField(field)) assignFieldValue(field, field.defaultValue);
    field.wrappers = field.wrappers || [];
  }
  getFieldComponentInstance(field) {
    const componentRefInstance = () => {
      let componentRef = this.config.resolveFieldTypeRef(field);
      const fieldComponentRef = field._componentRefs?.slice(-1)[0];
      if (fieldComponentRef instanceof ComponentRef$1 && fieldComponentRef?.componentType === componentRef?.componentType) componentRef = fieldComponentRef;
      return componentRef?.instance;
    };
    if (!field._proxyInstance) defineHiddenProp(field, "_proxyInstance", new Proxy({}, {
      get: (_, prop) => componentRefInstance()?.[prop],
      set: (_, prop, value) => componentRefInstance()[prop] = value
    }));
    return field._proxyInstance;
  }
};
var FieldFormExtension = class {
  prePopulate(field) {
    if (!this.root) this.root = field;
    if (field.parent) Object.defineProperty(field, "form", {
      get: () => field.parent.formControl,
      configurable: true
    });
  }
  onPopulate(field) {
    if (field.hasOwnProperty("fieldGroup") && !hasKey(field)) defineHiddenProp(field, "formControl", field.form);
    else this.addFormControl(field);
  }
  postPopulate(field) {
    if (this.root !== field) return;
    this.root = null;
    if (this.setValidators(field) && field.parent) {
      let parent = field.parent;
      while (parent) {
        if (hasKey(parent) || !parent.parent) updateValidity(parent.formControl, true);
        parent = parent.parent;
      }
    }
  }
  addFormControl(field) {
    let control = findControl(field);
    if (field.fieldArray) return;
    if (!control) {
      const controlOptions = { updateOn: field.modelOptions.updateOn };
      if (field.fieldGroup) control = new UntypedFormGroup({}, controlOptions);
      else {
        const value = hasKey(field) ? getFieldValue(field) : field.defaultValue;
        control = new UntypedFormControl({
          value,
          disabled: !!field.props.disabled
        }, __spreadProps(__spreadValues({}, controlOptions), {
          initialValueIsDefault: true
        }));
      }
    } else if (control instanceof FormControl) {
      const value = hasKey(field) ? getFieldValue(field) : field.defaultValue;
      control.defaultValue = value;
    }
    registerControl(field, control);
  }
  setValidators(field, disabled = false) {
    if (disabled === false && field.cascadeDisabled !== false && hasKey(field) && field.props?.disabled) disabled = true;
    let markForCheck = false;
    field.fieldGroup?.forEach((f) => f && this.setValidators(f, field.cascadeDisabled === false ? false : disabled) && (markForCheck = true));
    if (hasKey(field) || !field.parent || !hasKey(field) && !field.fieldGroup) {
      const { formControl: c } = field;
      if (c) {
        if (hasKey(field) && c instanceof FormControl) {
          if (disabled && c.enabled) {
            c.disable({
              emitEvent: false,
              onlySelf: true
            });
            markForCheck = true;
          }
          if (!disabled && c.disabled) {
            c.enable({
              emitEvent: false,
              onlySelf: true
            });
            markForCheck = true;
          }
        }
        if (null === c.validator && this.hasValidators(field, "_validators")) {
          c.setValidators(() => {
            const v = Validators.compose(this.mergeValidators(field, "_validators"));
            return v ? v(c) : null;
          });
          markForCheck = true;
        }
        if (null === c.asyncValidator && this.hasValidators(field, "_asyncValidators")) {
          c.setAsyncValidators(() => {
            const v = Validators.composeAsync(this.mergeValidators(field, "_asyncValidators"));
            return v ? v(c) : of(null);
          });
          markForCheck = true;
        }
        if (markForCheck) {
          updateValidity(c, true);
          let parent = c.parent;
          for (let i = 1; i < getKeyPath(field).length; i++) if (parent) {
            updateValidity(parent, true);
            parent = parent.parent;
          }
        }
      }
    }
    return markForCheck;
  }
  hasValidators(field, type) {
    const c = field.formControl;
    if (c?._fields?.length > 1 && c._fields.some((f) => f[type].length > 0)) return true;
    else if (field[type].length > 0) return true;
    return field.fieldGroup?.some((f) => f?.fieldGroup && !hasKey(f) && this.hasValidators(f, type));
  }
  mergeValidators(field, type) {
    const validators = [];
    const c = field.formControl;
    if (hasKey(field) && c?._fields?.length === 1) field = c._fields[0];
    if (c?._fields?.length > 1) c._fields.filter((f) => !f._hide).forEach((f) => validators.push(...f[type]));
    else if (!field._hide && field[type]) validators.push(...field[type]);
    if (field.fieldGroup) field.fieldGroup.filter((f) => f?.fieldGroup && !hasKey(f)).forEach((f) => validators.push(...this.mergeValidators(f, type)));
    return validators;
  }
};
var FieldValidationExtension = class {
  constructor(config) {
    this.config = config;
  }
  onPopulate(field) {
    this.initFieldValidation(field, "validators");
    this.initFieldValidation(field, "asyncValidators");
  }
  initFieldValidation(field, type) {
    const validators = [];
    if (type === "validators" && !(field.hasOwnProperty("fieldGroup") && !hasKey(field))) validators.push(this.getPredefinedFieldValidation(field));
    if (field[type]) for (const validatorName of Object.keys(field[type])) if (validatorName === "validation") validators.push(...field[type].validation.map((v) => this.wrapNgValidatorFn(field, v)));
    else validators.push(this.wrapNgValidatorFn(field, field[type][validatorName], validatorName));
    defineHiddenProp(field, "_" + type, validators);
  }
  getPredefinedFieldValidation(field) {
    let VALIDATORS = [];
    FORMLY_VALIDATORS.forEach((opt) => observe(field, ["props", opt], ({ currentValue, firstChange }) => {
      VALIDATORS = VALIDATORS.filter((o) => o !== opt);
      if (opt === "required" && currentValue != null && typeof currentValue !== "boolean") console.warn(`Formly: Invalid prop 'required' of type '${typeof currentValue}', expected 'boolean' (Field:${field.key}).`);
      if (currentValue != null && currentValue !== false) VALIDATORS.push(opt);
      if (!firstChange && field.formControl) updateValidity(field.formControl);
    }));
    return (control) => {
      if (VALIDATORS.length === 0) return null;
      return Validators.compose(VALIDATORS.map((opt) => () => {
        const value = field.props[opt];
        switch (opt) {
          case "required":
            return Validators.required(control);
          case "pattern":
            return Validators.pattern(value)(control);
          case "minLength":
            const minLengthResult = Validators.minLength(value)(control);
            const minLengthKey = this.config.getValidatorMessage("minlength") || field.validation?.messages?.minlength ? "minlength" : "minLength";
            return minLengthResult ? { [minLengthKey]: minLengthResult.minlength } : null;
          case "maxLength":
            const maxLengthResult = Validators.maxLength(value)(control);
            const maxLengthKey = this.config.getValidatorMessage("maxlength") || field.validation?.messages?.maxlength ? "maxlength" : "maxLength";
            return maxLengthResult ? { [maxLengthKey]: maxLengthResult.maxlength } : null;
          case "min":
            return Validators.min(value)(control);
          case "max":
            return Validators.max(value)(control);
          case "step": {
            if (field.validators?.multipleOf || typeof control.value !== "number" || !Number.isFinite(value) || value <= 0) return null;
            const base = Number.isFinite(field.props.min) ? field.props.min : 0;
            const error = { step: {
              step: value,
              base,
              actual: control.value
            } };
            if (!Number.isFinite(control.value)) return error;
            const decimals = [
              control.value,
              value,
              base
            ].map((n) => {
              const [coefficient, exponent2 = "0"] = n.toString().split("e");
              const [integer, fraction = ""] = coefficient.split(".");
              return {
                digits: BigInt(integer + fraction),
                exponent: Number(exponent2) - fraction.length
              };
            });
            const exponent = Math.min(...decimals.map((n) => n.exponent));
            const [actual, step, start] = decimals.map((n) => n.digits * 10n ** BigInt(n.exponent - exponent));
            return (actual - start) % step === 0n ? null : error;
          }
          default:
            return null;
        }
      }))(control);
    };
  }
  wrapNgValidatorFn(field, validator, validatorName) {
    let validatorOption;
    if (typeof validator === "string") validatorOption = clone(this.config.getValidator(validator));
    if (typeof validator === "object" && validator.name) {
      validatorOption = clone(this.config.getValidator(validator.name));
      if (validator.options) validatorOption.options = validator.options;
    }
    if (typeof validator === "object" && "expression" in validator) {
      const _a = validator, { expression } = _a, options = __objRest(_a, ["expression"]);
      let validation = expression;
      if (typeof expression === "string") {
        const evaluate = parseExpression(expression, [
          "model",
          "formState",
          "field",
          "control"
        ]);
        if (!evaluate) throw new Error(`[Formly Error] Invalid validation expression for "${validatorName}": ${expression}`);
        validation = (control, field2) => evaluate(field2.model, field2.options.formState, field2, control);
      }
      validatorOption = {
        name: validatorName,
        validation,
        options: Object.keys(options).length > 0 ? options : null
      };
    }
    if (typeof validator === "function") validatorOption = {
      name: validatorName,
      validation: validator
    };
    return (control) => {
      const errors = validatorOption.validation(control, field, validatorOption.options);
      if (isPromise(errors)) return errors.then((v) => this.handleResult(field, validatorName ? !!v : v, validatorOption));
      if (isObservable(errors)) return errors.pipe(map((v) => this.handleResult(field, validatorName ? !!v : v, validatorOption)));
      return this.handleResult(field, validatorName ? !!errors : errors, validatorOption);
    };
  }
  handleResult(field, errors, { name: name2, options }) {
    if (typeof errors === "boolean") errors = errors ? null : { [name2]: options ? options : true };
    const ctrl = field.formControl;
    ctrl?._childrenErrors?.[name2]?.();
    if (isObject(errors)) Object.keys(errors).forEach((name3) => {
      const errorPath = errors[name3].errorPath ? errors[name3].errorPath : options?.errorPath;
      const childCtrl = errorPath ? field.formControl.get(errorPath) : null;
      if (childCtrl) {
        const _a = errors[name3], { errorPath: _errorPath } = _a, opts = __objRest(_a, ["errorPath"]);
        childCtrl.setErrors(__spreadProps(__spreadValues({}, childCtrl.errors || {}), {
          [name3]: opts
        }));
        if (!ctrl._childrenErrors) defineHiddenProp(ctrl, "_childrenErrors", {});
        ctrl._childrenErrors[name3] = () => {
          const _a2 = childCtrl.errors || {}, { [name3]: _toDelete } = _a2, childErrors = __objRest(_a2, [__restKey(name3)]);
          childCtrl.setErrors(Object.keys(childErrors).length === 0 ? null : childErrors);
        };
      }
    });
    return errors;
  }
};
var FieldType = class FieldType2 {
  constructor() {
    this.field = {};
  }
  set _formlyControls(controls) {
    const f = this.field;
    f._localFields = controls.map((c) => c.control._fields || []).flat().filter((f2) => f2.formControl !== this.field.formControl);
  }
  get model() {
    return this.field.model;
  }
  get form() {
    return this.field.form;
  }
  get options() {
    return this.field.options;
  }
  get key() {
    return this.field.key;
  }
  get formControl() {
    return this.field.formControl;
  }
  get props() {
    return this.field.props || {};
  }
  get to() {
    return this.props;
  }
  get showError() {
    return this.options.showError(this);
  }
  get showValidation() {
    return this.options.showValidation(this);
  }
  get id() {
    return this.field.id;
  }
  get formState() {
    return this.options?.formState || {};
  }
  static {
    this.\u0275fac = function FieldType_Factory(__ngFactoryType__) {
      return new (__ngFactoryType__ || FieldType2)();
    };
  }
  static {
    this.\u0275dir = /* @__PURE__ */ \u0275\u0275defineDirective({
      type: FieldType2,
      viewQuery: function FieldType_Query(rf, ctx) {
        if (rf & 1) {
          \u0275\u0275viewQuery(NgControl, 5);
        }
        if (rf & 2) {
          let _t = void 0;
          \u0275\u0275queryRefresh(_t = \u0275\u0275loadQuery()) && (ctx._formlyControls = _t);
        }
      },
      inputs: {
        field: "field"
      }
    });
  }
};
(() => {
  (typeof ngDevMode === "undefined" || ngDevMode) && setClassMetadata(FieldType, [{ type: Directive }], null, {
    _formlyControls: [{
      type: ViewChildren,
      args: [NgControl]
    }],
    field: [{ type: Input }]
  });
})();
var FormlyTemplateType = class FormlyTemplateType2 extends FieldType {
  get template() {
    if (this.field && this.field.template !== this.innerHtml.template) this.innerHtml = {
      template: this.field.template,
      content: this.props.safeHtml ? this.sanitizer.bypassSecurityTrustHtml(this.field.template) : this.field.template
    };
    return this.innerHtml.content;
  }
  constructor(sanitizer) {
    super();
    this.sanitizer = sanitizer;
    this.innerHtml = {};
  }
  static {
    this.\u0275fac = function FormlyTemplateType_Factory(__ngFactoryType__) {
      return new (__ngFactoryType__ || FormlyTemplateType2)(\u0275\u0275directiveInject(DomSanitizer));
    };
  }
  static {
    this.\u0275cmp = /* @__PURE__ */ \u0275\u0275defineComponent({
      type: FormlyTemplateType2,
      selectors: [["formly-template"]],
      standalone: false,
      features: [\u0275\u0275InheritDefinitionFeature],
      decls: 1,
      vars: 1,
      consts: [[3, "innerHtml"]],
      template: function FormlyTemplateType_Template(rf, ctx) {
        if (rf & 1) {
          \u0275\u0275element(0, "div", 0);
        }
        if (rf & 2) {
          \u0275\u0275property("innerHtml", ctx.template, \u0275\u0275sanitizeHtml);
        }
      },
      encapsulation: 2
    });
  }
};
(() => {
  (typeof ngDevMode === "undefined" || ngDevMode) && setClassMetadata(FormlyTemplateType, [{
    type: Component,
    args: [{
      selector: "formly-template",
      template: `<div [innerHtml]="template"></div>`,
      changeDetection: ChangeDetectionStrategy.OnPush,
      standalone: false
    }]
  }], () => [{ type: DomSanitizer }], null);
})();
function defaultShowValidation(field) {
  return field.formControl?.touched || field.options.parentForm?.submitted || !!field.field.validation?.show;
}
var FormlyConfig = class FormlyConfig2 {
  constructor() {
    this.types = {};
    this.validators = {};
    this.wrappers = {};
    this.messages = {};
    this.extras = {
      webMcp: false,
      checkExpressionOn: "modelChange",
      lazyRender: true,
      resetFieldOnHide: true,
      renderFormlyFieldElement: true,
      showError(field) {
        return field.formControl?.invalid && (field.options?.showValidation ?? defaultShowValidation)(field);
      },
      showValidation: defaultShowValidation
    };
    this.extensions = {};
    this.presets = {};
    this.extensionsByPriority = {};
    this.componentRefs = {};
  }
  addConfig(config) {
    if (Array.isArray(config)) {
      config.forEach((c) => this.addConfig(c));
      return;
    }
    if (config.types) config.types.forEach((type) => this.setType(type));
    if (config.validators) config.validators.forEach((validator) => this.setValidator(validator));
    if (config.wrappers) config.wrappers.forEach((wrapper) => this.setWrapper(wrapper));
    if (config.validationMessages) config.validationMessages.forEach((validation) => this.addValidatorMessage(validation.name, validation.message));
    if (config.extensions) this.setSortedExtensions(config.extensions);
    if (config.extras) this.extras = __spreadValues(__spreadValues({}, this.extras), config.extras);
    if (config.presets) this.presets = __spreadValues(__spreadValues({}, this.presets), config.presets.reduce((acc, curr) => __spreadProps(__spreadValues({}, acc), {
      [curr.name]: curr.config
    }), {}));
  }
  setType(options) {
    if (Array.isArray(options)) options.forEach((option) => this.setType(option));
    else {
      if (!this.types[options.name]) this.types[options.name] = { name: options.name };
      [
        "component",
        "extends",
        "defaultOptions",
        "wrappers"
      ].forEach((prop) => {
        if (options.hasOwnProperty(prop)) this.types[options.name][prop] = options[prop];
      });
    }
  }
  getType(name2, throwIfNotFound = false) {
    if (name2 instanceof Type) return {
      component: name2,
      name: name2.prototype.constructor.name
    };
    if (!this.types[name2]) {
      if (throwIfNotFound) throw new Error(`[Formly Error] The type "${name2}" could not be found. Please make sure that is registered through the FormlyModule declaration.`);
      return null;
    }
    this.mergeExtendedType(name2);
    return this.types[name2];
  }
  getMergedField(field = {}) {
    const type = this.getType(field.type);
    if (!type) return;
    if (type.defaultOptions) reverseDeepMerge(field, type.defaultOptions);
    const extendDefaults = type.extends && this.getType(type.extends).defaultOptions;
    if (extendDefaults) reverseDeepMerge(field, extendDefaults);
    if (field?.optionsTypes) field.optionsTypes.forEach((option) => {
      const defaultOptions2 = this.getType(option).defaultOptions;
      if (defaultOptions2) reverseDeepMerge(field, defaultOptions2);
    });
    const componentRef = this.resolveFieldTypeRef(field);
    if (componentRef?.instance?.defaultOptions) reverseDeepMerge(field, componentRef.instance.defaultOptions);
    if (!field.wrappers && type.wrappers) field.wrappers = [...type.wrappers];
  }
  resolveFieldTypeRef(field = {}) {
    const type = this.getType(field.type);
    if (!type) return null;
    if (!type.component) return null;
    if (!this.componentRefs[type.name]) {
      const { _viewContainerRef, _injector } = field.options;
      if (!_viewContainerRef || !_injector) return null;
      const componentRef = _viewContainerRef.createComponent(type.component, { injector: _injector });
      this.componentRefs[type.name] = componentRef;
      try {
        componentRef.destroy();
      } catch (e) {
        console.error(`An error occurred while destroying the Formly component type "${field.type}"`, e);
      }
    }
    return this.componentRefs[type.name];
  }
  clearRefs() {
    this.componentRefs = {};
  }
  setWrapper(options) {
    this.wrappers[options.name] = options;
    if (options.types) options.types.forEach((type) => {
      this.setTypeWrapper(type, options.name);
    });
  }
  getWrapper(name2) {
    if (name2 instanceof Type) return {
      component: name2,
      name: name2.prototype.constructor.name
    };
    if (!this.wrappers[name2]) throw new Error(`[Formly Error] The wrapper "${name2}" could not be found. Please make sure that is registered through the FormlyModule declaration.`);
    return this.wrappers[name2];
  }
  setTypeWrapper(type, name2) {
    if (!this.types[type]) this.types[type] = {};
    if (!this.types[type].wrappers) this.types[type].wrappers = [];
    if (this.types[type].wrappers.indexOf(name2) === -1) this.types[type].wrappers.push(name2);
  }
  setValidator(options) {
    this.validators[options.name] = options;
  }
  getValidator(name2) {
    if (!this.validators[name2]) throw new Error(`[Formly Error] The validator "${name2}" could not be found. Please make sure that is registered through the FormlyModule declaration.`);
    return this.validators[name2];
  }
  addValidatorMessage(name2, message2) {
    this.messages[name2] = message2;
    if (typeof ngDevMode === "undefined" || ngDevMode) {
      const deprecated = {
        minlength: "minLength",
        maxlength: "maxLength"
      };
      if (deprecated[name2]) {
        console.warn(`Formly deprecation: passing validation messages key '${name2}' is deprecated since v6.0, use '${deprecated[name2]}' instead.`);
        this.messages[deprecated[name2]] = message2;
      }
    }
  }
  getValidatorMessage(name2) {
    return this.messages[name2];
  }
  setSortedExtensions(extensionOptions) {
    extensionOptions.forEach((extensionOption) => {
      const priority = extensionOption.priority ?? 1;
      this.extensionsByPriority[priority] = __spreadProps(__spreadValues({}, this.extensionsByPriority[priority]), {
        [extensionOption.name]: extensionOption.extension
      });
    });
    this.extensions = Object.keys(this.extensionsByPriority).map(Number).sort((a, b) => a - b).reduce((acc, prio) => __spreadValues(__spreadValues({}, acc), this.extensionsByPriority[prio]), {});
  }
  mergeExtendedType(name2) {
    if (!this.types[name2].extends) return;
    const extendedType = this.getType(this.types[name2].extends);
    if (!this.types[name2].component) this.types[name2].component = extendedType.component;
    if (!this.types[name2].wrappers) this.types[name2].wrappers = extendedType.wrappers;
  }
  static {
    this.\u0275fac = function FormlyConfig_Factory(__ngFactoryType__) {
      return new (__ngFactoryType__ || FormlyConfig2)();
    };
  }
  static {
    this.\u0275prov = /* @__PURE__ */ \u0275\u0275defineInjectable({
      token: FormlyConfig2,
      factory: FormlyConfig2.\u0275fac,
      providedIn: "root"
    });
  }
};
(() => {
  (typeof ngDevMode === "undefined" || ngDevMode) && setClassMetadata(FormlyConfig, [{
    type: Injectable,
    args: [{ providedIn: "root" }]
  }], null, null);
})();
var FormlyTemplate = class FormlyTemplate2 {
  constructor(ref) {
    this.ref = ref;
  }
  ngOnChanges() {
    this.name = this.name || "formly-group";
  }
  static {
    this.\u0275fac = function FormlyTemplate_Factory(__ngFactoryType__) {
      return new (__ngFactoryType__ || FormlyTemplate2)(\u0275\u0275directiveInject(TemplateRef));
    };
  }
  static {
    this.\u0275dir = /* @__PURE__ */ \u0275\u0275defineDirective({
      type: FormlyTemplate2,
      selectors: [["", "formlyTemplate", ""]],
      inputs: {
        name: [0, "formlyTemplate", "name"]
      },
      features: [\u0275\u0275NgOnChangesFeature]
    });
  }
};
(() => {
  (typeof ngDevMode === "undefined" || ngDevMode) && setClassMetadata(FormlyTemplate, [{
    type: Directive,
    args: [{
      selector: "[formlyTemplate]",
      standalone: true
    }]
  }], () => [{ type: TemplateRef }], { name: [{
    type: Input,
    args: ["formlyTemplate"]
  }] });
})();
var LegacyFormlyTemplate = class LegacyFormlyTemplate2 extends FormlyTemplate {
  static {
    this.\u0275fac = /* @__PURE__ */ (() => {
      let \u0275LegacyFormlyTemplate_BaseFactory = void 0;
      return function LegacyFormlyTemplate_Factory(__ngFactoryType__) {
        return (\u0275LegacyFormlyTemplate_BaseFactory || (\u0275LegacyFormlyTemplate_BaseFactory = \u0275\u0275getInheritedFactory(LegacyFormlyTemplate2)))(__ngFactoryType__ || LegacyFormlyTemplate2);
      };
    })();
  }
  static {
    this.\u0275dir = /* @__PURE__ */ \u0275\u0275defineDirective({
      type: LegacyFormlyTemplate2,
      selectors: [["", "formlyTemplate", ""]],
      standalone: false,
      features: [\u0275\u0275InheritDefinitionFeature]
    });
  }
};
(() => {
  (typeof ngDevMode === "undefined" || ngDevMode) && setClassMetadata(LegacyFormlyTemplate, [{
    type: Directive,
    args: [{
      selector: "[formlyTemplate]",
      standalone: false
    }]
  }], null, null);
})();
var FormlyFieldTemplates = class FormlyFieldTemplates2 {
  static {
    this.\u0275fac = function FormlyFieldTemplates_Factory(__ngFactoryType__) {
      return new (__ngFactoryType__ || FormlyFieldTemplates2)();
    };
  }
  static {
    this.\u0275prov = /* @__PURE__ */ \u0275\u0275defineInjectable({
      token: FormlyFieldTemplates2,
      factory: FormlyFieldTemplates2.\u0275fac
    });
  }
};
(() => {
  (typeof ngDevMode === "undefined" || ngDevMode) && setClassMetadata(FormlyFieldTemplates, [{ type: Injectable }], null, null);
})();
var FormlyField = class FormlyField2 {
  get containerRef() {
    return this.config.extras.renderFormlyFieldElement ? this.viewContainerRef : this.hostContainerRef;
  }
  get elementRef() {
    if (this.config.extras.renderFormlyFieldElement) return this._elementRef;
    if (this.componentRefs?.[0] instanceof ComponentRef$1) return this.componentRefs[0].location;
    return null;
  }
  constructor(config, renderer, _elementRef, hostContainerRef, injector, form) {
    this.config = config;
    this.renderer = renderer;
    this._elementRef = _elementRef;
    this.hostContainerRef = hostContainerRef;
    this.injector = injector;
    this.form = form;
    this.hostObservers = [];
    this.componentRefs = [];
    this.hooksObservers = [];
    this.detectFieldBuild = false;
    this.valueChangesUnsubscribe = () => {
    };
  }
  ngAfterContentInit() {
    this.triggerHook("afterContentInit");
  }
  ngAfterViewInit() {
    this.triggerHook("afterViewInit");
  }
  ngDoCheck() {
    if (this.detectFieldBuild && this.field && this.field.options) this.render();
  }
  ngOnInit() {
    this.triggerHook("onInit");
  }
  ngOnChanges(changes) {
    this.triggerHook("onChanges", changes);
  }
  ngOnDestroy() {
    this.resetRefs(this.field);
    this.hostObservers.forEach((hostObserver) => hostObserver.unsubscribe());
    this.hooksObservers.forEach((unsubscribe) => unsubscribe());
    this.valueChangesUnsubscribe();
    this.triggerHook("onDestroy");
  }
  renderField(containerRef, f, wrappers = []) {
    if (this.containerRef === containerRef) {
      this.resetRefs(this.field);
      this.containerRef.clear();
      wrappers = this.field?.wrappers;
    }
    if (wrappers?.length > 0) {
      const [wrapper, ...wps] = wrappers;
      const { component } = this.config.getWrapper(wrapper);
      const ref = containerRef.createComponent(component);
      this.attachComponentRef(ref, f);
      observe(ref.instance, ["fieldComponent"], ({ currentValue, previousValue, firstChange }) => {
        if (currentValue) {
          if (previousValue && previousValue._lContainer === currentValue._lContainer) return;
          const viewRef = previousValue ? previousValue.detach() : null;
          if (viewRef && !viewRef.destroyed) currentValue.insert(viewRef);
          else this.renderField(currentValue, f, wps);
          if (!firstChange) ref.changeDetectorRef.detectChanges();
        }
      });
    } else if (f?.type) {
      const inlineType = this.form?.templates?.find((ref2) => ref2.name === f.type);
      let ref;
      if (inlineType) ref = containerRef.createEmbeddedView(inlineType.ref, { $implicit: f }, { injector: this.createFieldInjector() });
      else {
        const { component } = this.config.getType(f.type, true);
        ref = containerRef.createComponent(component);
      }
      this.attachComponentRef(ref, f);
    }
  }
  triggerHook(name2, changes) {
    if (name2 === "onInit" || name2 === "onChanges" && changes.field && !changes.field.firstChange) {
      this.valueChangesUnsubscribe();
      this.valueChangesUnsubscribe = this.fieldChanges(this.field);
    }
    if (this.field?.hooks?.[name2]) {
      if (!changes || changes.field) {
        const r = this.field.hooks[name2](this.field);
        if (isObservable(r) && [
          "onInit",
          "afterContentInit",
          "afterViewInit"
        ].indexOf(name2) !== -1) {
          const sub = r.subscribe();
          this.hooksObservers.push(() => sub.unsubscribe());
        }
      }
    }
    if (name2 === "onChanges" && changes.field) {
      this.resetRefs(changes.field.previousValue);
      this.render();
    }
  }
  attachLocalField(field, previousField) {
    const currentField = this.field;
    if (!currentField) return;
    const localFields = (currentField._localFields || []).filter((f) => f !== field && f !== previousField);
    if (field && field !== currentField) localFields.push(field);
    if (currentField._localFields) currentField._localFields = localFields;
    else if (localFields.length > 0) defineHiddenProp(currentField, "_localFields", localFields);
  }
  createFieldInjector() {
    return Injector.create({
      providers: [{
        provide: FormlyField2,
        useValue: this
      }],
      parent: this.injector
    });
  }
  attachComponentRef(ref, field) {
    this.componentRefs.push(ref);
    field._componentRefs.push(ref);
    if (ref instanceof ComponentRef$1) Object.assign(ref.instance, { field });
  }
  render() {
    if (!this.field) return;
    if (!this.field.options) {
      this.detectFieldBuild = true;
      return;
    }
    this.detectFieldBuild = false;
    this.hostObservers.forEach((hostObserver) => hostObserver.unsubscribe());
    this.hostObservers = [observe(this.field, ["hide"], ({ firstChange, currentValue }) => {
      const containerRef = this.containerRef;
      if (this.config.extras.lazyRender === false) {
        if (firstChange) this.renderField(containerRef, this.field);
        if (!firstChange || firstChange && currentValue) {
          if (this.elementRef) this.renderer.setStyle(this.elementRef.nativeElement, "display", currentValue ? "none" : "");
        }
      } else if (currentValue) {
        containerRef.clear();
        if (this.field.className) this.renderer.removeAttribute(this.elementRef.nativeElement, "class");
      } else {
        this.renderField(containerRef, this.field);
        if (this.field.className) this.renderer.setAttribute(this.elementRef.nativeElement, "class", this.field.className);
      }
      if (!firstChange) this.field.options.detectChanges(this.field);
    }), observe(this.field, ["className"], ({ firstChange, currentValue }) => {
      if ((!firstChange || firstChange && currentValue) && (!this.config.extras.lazyRender || this.field.hide !== true)) {
        if (this.elementRef) this.renderer.setAttribute(this.elementRef.nativeElement, "class", currentValue);
      }
    })];
    if (!isSignalRequired()) [
      "touched",
      "pristine",
      "status"
    ].forEach((prop) => this.hostObservers.push(observe(this.field, ["formControl", prop], ({ firstChange }) => !firstChange && markFieldForCheck(this.field))));
    else {
      let events;
      this.hostObservers.push(observe(this.field, ["formControl"], ({ currentValue }) => {
        events?.unsubscribe();
        events = currentValue?.events.subscribe(() => markFieldForCheck(this.field));
      }), new Subscription(() => events?.unsubscribe()));
    }
  }
  resetRefs(field) {
    if (field) {
      if (field._localFields) field._localFields = [];
      else defineHiddenProp(this.field, "_localFields", []);
      if (field._componentRefs) field._componentRefs = field._componentRefs.filter((ref) => this.componentRefs.indexOf(ref) === -1);
      else defineHiddenProp(this.field, "_componentRefs", []);
    }
    this.componentRefs = [];
  }
  fieldChanges(field) {
    if (!field) return () => {
    };
    const propsObserver = observeDeep(field, ["props"], () => field.options.detectChanges(field));
    const subscribes = [() => {
      propsObserver();
    }];
    for (const key of Object.keys(field._expressions || {})) {
      const expressionObserver = observe(field, ["_expressions", key], ({ currentValue, previousValue }) => {
        if (previousValue?.subscription) {
          previousValue.subscription.unsubscribe();
          previousValue.subscription = null;
        }
        if (isObservable(currentValue.value$)) currentValue.subscription = currentValue.value$.subscribe();
      });
      subscribes.push(() => {
        if (field._expressions[key]?.subscription) field._expressions[key].subscription.unsubscribe();
        expressionObserver.unsubscribe();
      });
    }
    for (const path of [
      ["focus"],
      ["template"],
      ["fieldGroupClassName"],
      ["validation", "show"]
    ]) {
      const fieldObserver = observe(field, path, ({ firstChange }) => !firstChange && field.options.detectChanges(field));
      subscribes.push(() => fieldObserver.unsubscribe());
    }
    if (!field.fieldGroup) {
      let unsubscribe = () => {
      };
      const controlObserver = observe(field, ["formControl"], ({ currentValue: control }) => {
        unsubscribe();
        unsubscribe = () => {
        };
        if (!control || field.fieldGroup) return;
        const independent = field.shareFormControl === false && hasKey(field);
        const subscribe = () => {
          let valueChanges = control.valueChanges.pipe(startWith(control.value), filter(() => !independent || !field._hide), map((value) => {
            field.parsers?.map((parserFn) => value = parserFn(value, field));
            if (!Object.is(value, control.value)) control.setValue(value, { emitEvent: !independent });
            return value;
          }), distinctUntilChanged((x, y) => {
            if (x !== y || Array.isArray(x) || isObject(x)) return false;
            return true;
          }), skip(independent ? 0 : 1));
          if (!independent && control.value !== getFieldValue(field)) valueChanges = valueChanges.pipe(startWith(control.value));
          const { updateOn, debounce } = field.modelOptions;
          if ((!updateOn || updateOn === "change") && debounce?.default > 0) valueChanges = valueChanges.pipe(debounceTime(debounce.default));
          if (independent) valueChanges = valueChanges.pipe(filter((value) => value !== getFieldValue(field) || Array.isArray(value) || isObject(value)));
          return valueChanges.subscribe((value) => {
            if (control._fields?.length > 1 && control instanceof FormControl) control.patchValue(value, {
              emitEvent: false,
              onlySelf: true
            });
            if (hasKey(field)) assignFieldValue(field, value);
            field.options.fieldChanges.next({
              value,
              field,
              type: "valueChanges"
            });
          });
        };
        if (independent) {
          let sub;
          const observer = observe(field, ["_controlActive"], ({ currentValue }) => {
            sub?.unsubscribe();
            sub = new Subscription();
            if (currentValue) sub.add(subscribe());
          });
          unsubscribe = () => {
            observer.unsubscribe();
            sub?.unsubscribe();
          };
        } else {
          const sub = subscribe();
          unsubscribe = () => sub.unsubscribe();
        }
      });
      subscribes.push(() => {
        controlObserver.unsubscribe();
        unsubscribe();
      });
    }
    let templateFieldsSubs = [];
    observe(field, ["_localFields"], ({ currentValue }) => {
      templateFieldsSubs.forEach((unsubscribe) => unsubscribe());
      templateFieldsSubs = (currentValue || []).map((f) => this.fieldChanges(f));
    });
    return () => {
      subscribes.forEach((unsubscribe) => unsubscribe());
      templateFieldsSubs.forEach((unsubscribe) => unsubscribe());
    };
  }
  static {
    this.\u0275fac = function FormlyField_Factory(__ngFactoryType__) {
      return new (__ngFactoryType__ || FormlyField2)(\u0275\u0275directiveInject(FormlyConfig), \u0275\u0275directiveInject(Renderer2), \u0275\u0275directiveInject(ElementRef), \u0275\u0275directiveInject(ViewContainerRef), \u0275\u0275directiveInject(Injector), \u0275\u0275directiveInject(FormlyFieldTemplates, 8));
    };
  }
  static {
    this.\u0275cmp = /* @__PURE__ */ (function() {
      const _c05 = ["container"];
      function FormlyField_ng_template_0_Template(rf, ctx) {
      }
      return /* @__PURE__ */ \u0275\u0275defineComponent({
        type: FormlyField2,
        selectors: [["formly-field"]],
        viewQuery: function FormlyField_Query(rf, ctx) {
          if (rf & 1) {
            \u0275\u0275viewQuery(_c05, 7, ViewContainerRef);
          }
          if (rf & 2) {
            let _t = void 0;
            \u0275\u0275queryRefresh(_t = \u0275\u0275loadQuery()) && (ctx.viewContainerRef = _t.first);
          }
        },
        inputs: {
          field: "field"
        },
        features: [\u0275\u0275NgOnChangesFeature],
        decls: 2,
        vars: 0,
        consts: [["container", ""]],
        template: function FormlyField_Template(rf, ctx) {
          if (rf & 1) {
            \u0275\u0275domTemplate(0, FormlyField_ng_template_0_Template, 0, 0, "ng-template", null, 0, \u0275\u0275templateRefExtractor);
          }
        },
        styles: ["[_nghost-%COMP%]:empty{display:none}"]
      });
    })();
  }
};
(() => {
  (typeof ngDevMode === "undefined" || ngDevMode) && setClassMetadata(FormlyField, [{
    type: Component,
    args: [{
      selector: "formly-field",
      template: "<ng-template #container></ng-template>",
      standalone: true,
      styles: [":host:empty{display:none}\n"]
    }]
  }], () => [
    { type: FormlyConfig },
    { type: Renderer2 },
    { type: ElementRef },
    { type: ViewContainerRef },
    { type: Injector },
    {
      type: FormlyFieldTemplates,
      decorators: [{ type: Optional }]
    }
  ], {
    field: [{ type: Input }],
    viewContainerRef: [{
      type: ViewChild,
      args: ["container", {
        read: ViewContainerRef,
        static: true
      }]
    }]
  });
})();
var LegacyFormlyField = class LegacyFormlyField2 extends FormlyField {
  static {
    this.\u0275fac = /* @__PURE__ */ (() => {
      let \u0275LegacyFormlyField_BaseFactory = void 0;
      return function LegacyFormlyField_Factory(__ngFactoryType__) {
        return (\u0275LegacyFormlyField_BaseFactory || (\u0275LegacyFormlyField_BaseFactory = \u0275\u0275getInheritedFactory(LegacyFormlyField2)))(__ngFactoryType__ || LegacyFormlyField2);
      };
    })();
  }
  static {
    this.\u0275cmp = /* @__PURE__ */ (function() {
      function LegacyFormlyField_ng_template_0_Template(rf, ctx) {
      }
      return /* @__PURE__ */ \u0275\u0275defineComponent({
        type: LegacyFormlyField2,
        selectors: [["formly-field"]],
        standalone: false,
        features: [\u0275\u0275InheritDefinitionFeature],
        decls: 2,
        vars: 0,
        consts: [["container", ""]],
        template: function LegacyFormlyField_Template(rf, ctx) {
          if (rf & 1) {
            \u0275\u0275template(0, LegacyFormlyField_ng_template_0_Template, 0, 0, "ng-template", null, 0, \u0275\u0275templateRefExtractor);
          }
        },
        styles: ["[_nghost-%COMP%]:empty{display:none}"]
      });
    })();
  }
};
(() => {
  (typeof ngDevMode === "undefined" || ngDevMode) && setClassMetadata(LegacyFormlyField, [{
    type: Component,
    args: [{
      selector: "formly-field",
      template: "<ng-template #container></ng-template>",
      standalone: false,
      styles: [":host:empty{display:none}\n"]
    }]
  }], null, null);
})();
var FormlyGroup = class FormlyGroup2 extends FieldType {
  static {
    this.\u0275fac = /* @__PURE__ */ (() => {
      let \u0275FormlyGroup_BaseFactory = void 0;
      return function FormlyGroup_Factory(__ngFactoryType__) {
        return (\u0275FormlyGroup_BaseFactory || (\u0275FormlyGroup_BaseFactory = \u0275\u0275getInheritedFactory(FormlyGroup2)))(__ngFactoryType__ || FormlyGroup2);
      };
    })();
  }
  static {
    this.\u0275cmp = /* @__PURE__ */ (function() {
      const _c05 = ["*"];
      function FormlyGroup_For_1_Template(rf, ctx) {
        if (rf & 1) {
          \u0275\u0275element(0, "formly-field", 0);
        }
        if (rf & 2) {
          const f_r1 = ctx.$implicit;
          \u0275\u0275property("field", f_r1);
        }
      }
      return /* @__PURE__ */ \u0275\u0275defineComponent({
        type: FormlyGroup2,
        selectors: [["formly-group"]],
        hostVars: 2,
        hostBindings: function FormlyGroup_HostBindings(rf, ctx) {
          if (rf & 2) {
            \u0275\u0275classMap(ctx.field.fieldGroupClassName || "");
          }
        },
        standalone: false,
        features: [\u0275\u0275InheritDefinitionFeature],
        ngContentSelectors: _c05,
        decls: 3,
        vars: 0,
        consts: [[3, "field"]],
        template: function FormlyGroup_Template(rf, ctx) {
          if (rf & 1) {
            \u0275\u0275projectionDef();
            \u0275\u0275repeaterCreate(0, FormlyGroup_For_1_Template, 1, 1, "formly-field", 0, \u0275\u0275repeaterTrackByIndex);
            \u0275\u0275projection(2);
          }
          if (rf & 2) {
            \u0275\u0275repeater(ctx.field.fieldGroup);
          }
        },
        dependencies: [LegacyFormlyField],
        encapsulation: 2
      });
    })();
  }
};
(() => {
  (typeof ngDevMode === "undefined" || ngDevMode) && setClassMetadata(FormlyGroup, [{
    type: Component,
    args: [{
      selector: "formly-group",
      template: `
    @for (f of field.fieldGroup; track $index) {
      <formly-field [field]="f"></formly-field>
    }
    <ng-content></ng-content>
  `,
      host: { "[class]": 'field.fieldGroupClassName || ""' },
      changeDetection: ChangeDetectionStrategy.OnPush,
      standalone: false
    }]
  }], null, null);
})();
var FORMLY_CONFIG = new InjectionToken("FORMLY_CONFIG");
function withDefaultConfig(config) {
  return {
    types: [{
      name: "formly-group",
      component: FormlyGroup
    }, {
      name: "formly-template",
      component: FormlyTemplateType
    }],
    extensions: [
      {
        name: "core",
        extension: new CoreExtension(config),
        priority: -250
      },
      {
        name: "field-validation",
        extension: new FieldValidationExtension(config),
        priority: -200
      },
      {
        name: "field-form",
        extension: new FieldFormExtension(),
        priority: -150
      },
      {
        name: "field-expression",
        extension: new FieldExpressionExtension$1(),
        priority: -100
      }
    ]
  };
}
var provideFormlyCore = (configs = []) => {
  return [
    FormlyConfig,
    {
      provide: FORMLY_CONFIG,
      multi: true,
      useFactory: withDefaultConfig,
      deps: [FormlyConfig]
    },
    provideFormlyConfig(configs)
  ];
};
var provideFormlyConfig = (configs = []) => {
  return {
    provide: FORMLY_CONFIG,
    multi: true,
    useFactory: () => {
      const currentConfig = inject(FORMLY_CONFIG, {
        skipSelf: true,
        optional: true
      });
      if (currentConfig && inject(FormlyConfig) === inject(FormlyConfig, {
        skipSelf: true,
        optional: true
      })) {
        configs = Array.isArray(configs) ? configs : [configs];
        currentConfig.push(...configs);
        return currentConfig;
      }
      return configs;
    }
  };
};
var FormlyFormBuilder = class FormlyFormBuilder2 {
  constructor(config, injector, viewContainerRef, parentForm, configs = []) {
    this.config = config;
    this.injector = injector;
    this.viewContainerRef = viewContainerRef;
    this.parentForm = parentForm;
    this.initializedForms = /* @__PURE__ */ new WeakSet();
    if (configs) configs.forEach((c) => config.addConfig(c));
  }
  buildForm(form, fieldGroup = [], model, options) {
    this.build({
      fieldGroup,
      model,
      form,
      options
    });
  }
  build(field) {
    if (!this.config.extensions.core) throw new Error("NgxFormly: missing `forRoot()` call. use `forRoot()` when registering the `FormlyModule`.");
    if (!field.parent) this._setOptions(field);
    const firstBuild = !field.parent && !this.initializedForms.has(field.form);
    let lastEmittedStatus;
    const subscription = firstBuild ? field.form.statusChanges.subscribe((status) => lastEmittedStatus = status) : void 0;
    if (firstBuild) this.initializedForms.add(field.form);
    const options = field.options;
    const controlsForCheck = options._formControlsForCheck;
    options._formControlsForCheck = controlsForCheck || /* @__PURE__ */ new Set();
    try {
      disableTreeValidityCall(field.form, () => {
        this._build(field);
        if (!field.parent || field.fieldArray) {
          if (field.parent && isHiddenField(field)) options._hiddenFieldsForCheck?.push({
            field,
            default: false
          });
          options.checkExpressions?.(field, true);
          options._detectChanges?.(field);
        }
      });
      if (!controlsForCheck) {
        const controls = options._formControlsForCheck;
        delete options._formControlsForCheck;
        controls.forEach((f) => f._controlActive = !f._hide && f.form.get(getKeyPath(f)) === f.formControl);
      }
    } catch (error) {
      if (firstBuild) this.initializedForms.delete(field.form);
      throw error;
    } finally {
      if (controlsForCheck) options._formControlsForCheck = controlsForCheck;
      else delete options._formControlsForCheck;
      subscription?.unsubscribe();
    }
    if (firstBuild && lastEmittedStatus !== field.form.status) field.form.statusChanges.emit(field.form.status);
    if (!controlsForCheck) options._afterBuild?.forEach((afterBuild) => afterBuild());
  }
  _build(field) {
    if (!field) return;
    const extensions = Object.values(this.config.extensions);
    extensions.forEach((extension) => extension.prePopulate?.(field));
    extensions.forEach((extension) => extension.onPopulate?.(field));
    field.fieldGroup?.forEach((f) => this._build(f));
    extensions.forEach((extension) => extension.postPopulate?.(field));
  }
  _setOptions(field) {
    field.form = field.form || new UntypedFormGroup({});
    field.model = field.model || {};
    field.options = field.options || {};
    const options = field.options;
    if (!options._viewContainerRef) defineHiddenProp(options, "_viewContainerRef", this.viewContainerRef);
    if (!options._injector) defineHiddenProp(options, "_injector", this.injector);
    if (!options.build) options.build = (f = field) => {
      this.build(f);
      return f;
    };
    if (!options.parentForm && this.parentForm) {
      defineHiddenProp(options, "parentForm", this.parentForm);
      if (!isSignalRequired()) observe(options, ["parentForm", "submitted"], ({ firstChange }) => {
        if (!firstChange) options.detectChanges(field);
      });
    }
  }
  static {
    this.\u0275fac = function FormlyFormBuilder_Factory(__ngFactoryType__) {
      return new (__ngFactoryType__ || FormlyFormBuilder2)(\u0275\u0275inject(FormlyConfig), \u0275\u0275inject(Injector), \u0275\u0275inject(ViewContainerRef, 8), \u0275\u0275inject(FormGroupDirective, 8), \u0275\u0275inject(FORMLY_CONFIG, 8));
    };
  }
  static {
    this.\u0275prov = /* @__PURE__ */ \u0275\u0275defineInjectable({
      token: FormlyFormBuilder2,
      factory: FormlyFormBuilder2.\u0275fac,
      providedIn: "root"
    });
  }
};
(() => {
  (typeof ngDevMode === "undefined" || ngDevMode) && setClassMetadata(FormlyFormBuilder, [{
    type: Injectable,
    args: [{ providedIn: "root" }]
  }], () => [
    { type: FormlyConfig },
    { type: Injector },
    {
      type: ViewContainerRef,
      decorators: [{ type: Optional }]
    },
    {
      type: FormGroupDirective,
      decorators: [{ type: Optional }]
    },
    {
      type: void 0,
      decorators: [{ type: Optional }, {
        type: Inject,
        args: [FORMLY_CONFIG]
      }]
    }
  ], null);
})();
var FORMLY_WEB_MCP = new InjectionToken("FORMLY_WEB_MCP");
var FormlyForm = class FormlyForm2 {
  set form(form) {
    this.field.form = form;
  }
  get form() {
    return this.field.form;
  }
  set model(model) {
    this.modelSignalEffect?.destroy();
    this.modelSignal = void 0;
    if (isWritableSignal(model)) {
      this.bindModelSignal(model);
      return;
    }
    if (this.config.extras.immutable && this._modelChangeValue === model) return;
    this.setField({ model });
  }
  get model() {
    return this.field.model;
  }
  set fields(fieldGroup) {
    this.setField({ fieldGroup });
  }
  get fields() {
    return this.field.fieldGroup;
  }
  set options(options) {
    this.field.options?._afterBuild?.delete(this.afterBuild);
    this.setField({ options });
  }
  get options() {
    return this.field.options;
  }
  set templates(templates) {
    this.fieldTemplates.templates = templates;
  }
  constructor(builder, config, ngZone, fieldTemplates) {
    this.builder = builder;
    this.config = config;
    this.ngZone = ngZone;
    this.fieldTemplates = fieldTemplates;
    this.modelChange = new EventEmitter();
    this.fieldChange = new EventEmitter();
    this.field = { type: "formly-group" };
    this.destroyRef = inject(DestroyRef);
    this.pendingTasks = inject(PendingTasks);
    this.injector = inject(Injector);
    this.webMcpLoader = inject(FORMLY_WEB_MCP, { optional: true });
    this.webMcpLoading = false;
    this._modelChangeValue = {};
    this.valueChangesUnsubscribe = () => {
    };
    this.afterBuild = () => {
      if (this.modelSignal) this.syncModelSignal(this.modelSignal);
      this.checkWebMcp();
    };
  }
  ngDoCheck() {
    if (this.config.extras.checkExpressionOn === "changeDetectionCheck") this.checkExpressionChange();
    this.checkWebMcp();
  }
  ngOnChanges(changes) {
    if (changes.fields && this.form) clearControl(this.form);
    if (changes.fields || changes.form || changes.options && this.webMcp || changes.model && this._modelChangeValue !== changes.model.currentValue) this.build();
    if (changes.fields || changes.form) this.pendingTasks.run(async () => {
      await Promise.resolve();
      if (!this.destroyRef.destroyed) this.fieldChange.emit({
        field: this.field,
        type: "build",
        value: this.form
      });
    });
  }
  ngOnDestroy() {
    this.webMcp?.destroy();
    this.valueChangesUnsubscribe();
    this.config.clearRefs();
    this.field.options?._afterBuild?.delete(this.afterBuild);
  }
  checkExpressionChange() {
    this.field.options.checkExpressions?.(this.field);
  }
  valueChanges() {
    this.valueChangesUnsubscribe();
    let formEvents = null;
    if (isSignalRequired()) {
      let submitted = this.options?.parentForm?.submitted;
      formEvents = this.form.events.subscribe(() => {
        if (submitted !== this.options?.parentForm?.submitted) {
          this.options.detectChanges(this.field);
          submitted = this.options?.parentForm?.submitted;
        }
      });
    }
    const fieldChangesDetection = [observeDeep(this.field.options, ["formState"], () => this.field.options.detectChanges(this.field))];
    const valueChanges = this.field.options.fieldChanges.pipe(filter(({ field, type }) => hasKey(field) && type === "valueChanges"), tap(() => {
      if (this.modelSignal) this.syncModelSignal(this.modelSignal);
    }), switchMap(() => isNoopNgZone(this.ngZone) ? of(null) : this.ngZone.onStable.asObservable().pipe(take(1)))).subscribe(() => this.ngZone.runGuarded(() => {
      this.checkExpressionChange();
      this._modelChangeValue = clone(this.model);
      if (this.modelSignal) this.syncModelSignal(this.modelSignal, this._modelChangeValue);
      this.modelChange.emit(this._modelChangeValue);
    }));
    return () => {
      fieldChangesDetection.forEach((fnc) => fnc());
      formEvents?.unsubscribe();
      valueChanges.unsubscribe();
    };
  }
  setField(field) {
    if (this.config.extras.immutable) this.field = __spreadValues(__spreadValues({}, this.field), clone(field));
    else Object.keys(field).forEach((p) => this.field[p] = field[p]);
  }
  build() {
    this.valueChangesUnsubscribe();
    const options = this.field.options ??= {};
    if (!options._afterBuild) defineHiddenProp(options, "_afterBuild", /* @__PURE__ */ new Set());
    options._afterBuild.add(this.afterBuild);
    this.builder.build(this.field);
    this.valueChangesUnsubscribe = this.valueChanges();
  }
  checkWebMcp() {
    if (!this.webMcpLoader || this.destroyRef.destroyed || !this.options?.fieldChanges) return;
    if (this.webMcp) {
      this.webMcp.refresh();
      return;
    }
    if (this.webMcpLoading || !this.webMcpLoader.canLoad(this.field, !!this.config.extras.webMcp)) return;
    this.webMcpLoading = true;
    this.ngZone.runOutsideAngular(() => {
      this.webMcpLoader.load().then(({ createWebMcp }) => {
        this.webMcpLoading = false;
        if (!this.destroyRef.destroyed && this.webMcpLoader.canLoad(this.field, !!this.config.extras.webMcp)) this.webMcp = createWebMcp(() => this.field, this.config, this.ngZone);
      }).catch(() => console.error("Formly could not load WebMCP support."));
    });
  }
  bindModelSignal(model) {
    this.modelSignal = model;
    this.modelSignalValue = model();
    this.useSignalValue(this.modelSignalValue);
    this.modelSignalEffect = effect(() => {
      const value = model();
      if (value === this.modelSignalValue) return;
      this.modelSignalValue = value;
      untracked(() => {
        this.useSignalValue(value);
        this.build();
      });
    }, __spreadProps(__spreadValues({}, ngDevMode ? { debugName: "modelSignalEffect" } : (
      /* istanbul ignore next */
      {}
    )), {
      injector: this.injector
    }));
  }
  syncModelSignal(modelSignal, copy) {
    const current = untracked(modelSignal);
    if (current !== this.modelSignalValue || isEqualValue(this.model, current ?? {})) return;
    modelSignal.set(copy ?? clone(this.model));
    this.modelSignalValue = untracked(modelSignal);
  }
  useSignalValue(model) {
    this.setField({ model: this.config.extras.immutable ? model : clone(model) });
  }
  static {
    this.\u0275fac = function FormlyForm_Factory(__ngFactoryType__) {
      return new (__ngFactoryType__ || FormlyForm2)(\u0275\u0275directiveInject(FormlyFormBuilder), \u0275\u0275directiveInject(FormlyConfig), \u0275\u0275directiveInject(NgZone), \u0275\u0275directiveInject(FormlyFieldTemplates));
    };
  }
  static {
    this.\u0275cmp = /* @__PURE__ */ \u0275\u0275defineComponent({
      type: FormlyForm2,
      selectors: [["formly-form"]],
      contentQueries: function FormlyForm_ContentQueries(rf, ctx, dirIndex) {
        if (rf & 1) {
          \u0275\u0275contentQuery(dirIndex, FormlyTemplate, 4);
        }
        if (rf & 2) {
          let _t = void 0;
          \u0275\u0275queryRefresh(_t = \u0275\u0275loadQuery()) && (ctx.templates = _t);
        }
      },
      inputs: {
        form: "form",
        model: "model",
        fields: "fields",
        options: "options"
      },
      outputs: {
        modelChange: "modelChange",
        fieldChange: "fieldChange"
      },
      features: [\u0275\u0275ProvidersFeature([FormlyFormBuilder, FormlyFieldTemplates]), \u0275\u0275NgOnChangesFeature],
      decls: 1,
      vars: 1,
      consts: [[3, "field"]],
      template: function FormlyForm_Template(rf, ctx) {
        if (rf & 1) {
          \u0275\u0275element(0, "formly-field", 0);
        }
        if (rf & 2) {
          \u0275\u0275property("field", ctx.field);
        }
      },
      dependencies: [FormlyField],
      encapsulation: 2
    });
  }
};
(() => {
  (typeof ngDevMode === "undefined" || ngDevMode) && setClassMetadata(FormlyForm, [{
    type: Component,
    args: [{
      selector: "formly-form",
      template: '<formly-field [field]="field"></formly-field>',
      providers: [FormlyFormBuilder, FormlyFieldTemplates],
      standalone: true,
      imports: [FormlyField],
      changeDetection: ChangeDetectionStrategy.OnPush
    }]
  }], () => [
    { type: FormlyFormBuilder },
    { type: FormlyConfig },
    { type: NgZone },
    { type: FormlyFieldTemplates }
  ], {
    form: [{ type: Input }],
    model: [{ type: Input }],
    fields: [{ type: Input }],
    options: [{ type: Input }],
    modelChange: [{ type: Output }],
    fieldChange: [{ type: Output }],
    templates: [{
      type: ContentChildren,
      args: [FormlyTemplate]
    }]
  });
})();
var LegacyFormlyForm = class LegacyFormlyForm2 extends FormlyForm {
  set templates(templates) {
    this.fieldTemplates.templates = templates;
  }
  static {
    this.\u0275fac = /* @__PURE__ */ (() => {
      let \u0275LegacyFormlyForm_BaseFactory = void 0;
      return function LegacyFormlyForm_Factory(__ngFactoryType__) {
        return (\u0275LegacyFormlyForm_BaseFactory || (\u0275LegacyFormlyForm_BaseFactory = \u0275\u0275getInheritedFactory(LegacyFormlyForm2)))(__ngFactoryType__ || LegacyFormlyForm2);
      };
    })();
  }
  static {
    this.\u0275cmp = /* @__PURE__ */ \u0275\u0275defineComponent({
      type: LegacyFormlyForm2,
      selectors: [["formly-form"]],
      contentQueries: function LegacyFormlyForm_ContentQueries(rf, ctx, dirIndex) {
        if (rf & 1) {
          \u0275\u0275contentQuery(dirIndex, LegacyFormlyTemplate, 4);
        }
        if (rf & 2) {
          let _t = void 0;
          \u0275\u0275queryRefresh(_t = \u0275\u0275loadQuery()) && (ctx.templates = _t);
        }
      },
      standalone: false,
      features: [\u0275\u0275ProvidersFeature([FormlyFormBuilder, FormlyFieldTemplates]), \u0275\u0275InheritDefinitionFeature],
      decls: 1,
      vars: 1,
      consts: [[3, "field"]],
      template: function LegacyFormlyForm_Template(rf, ctx) {
        if (rf & 1) {
          \u0275\u0275element(0, "formly-field", 0);
        }
        if (rf & 2) {
          \u0275\u0275property("field", ctx.field);
        }
      },
      dependencies: [LegacyFormlyField],
      encapsulation: 2
    });
  }
};
(() => {
  (typeof ngDevMode === "undefined" || ngDevMode) && setClassMetadata(LegacyFormlyForm, [{
    type: Component,
    args: [{
      selector: "formly-form",
      template: '<formly-field [field]="field"></formly-field>',
      providers: [FormlyFormBuilder, FormlyFieldTemplates],
      changeDetection: ChangeDetectionStrategy.OnPush,
      standalone: false
    }]
  }], null, { templates: [{
    type: ContentChildren,
    args: [LegacyFormlyTemplate]
  }] });
})();
var FormlyAttributes = class FormlyAttributes2 {
  get props() {
    return this.field.props || {};
  }
  get fieldAttrElements() {
    return this.field?.["_elementRefs"] || [];
  }
  constructor(renderer, elementRef, _document, formlyField) {
    this.renderer = renderer;
    this.elementRef = elementRef;
    this.formlyField = formlyField;
    this.uiAttributesCache = {};
    this.uiEvents = {
      listeners: [],
      events: [
        "click",
        "keyup",
        "keydown",
        "keypress",
        "focus",
        "blur",
        "change",
        "wheel"
      ],
      callback: (eventName, $event) => {
        switch (eventName) {
          case "focus":
            return this.onFocus($event);
          case "blur":
            return this.onBlur($event);
          case "change":
            return this.onChange($event);
          default:
            return this.props[eventName](this.field, $event);
        }
      }
    };
    this.document = _document;
  }
  ngOnChanges(changes) {
    if (changes.field) {
      if (this.field.name) this.setAttribute("name", this.field.name);
      this.uiEvents.listeners.forEach((listener) => listener());
      this.uiEvents.events.forEach((eventName) => {
        if (this.props?.[eventName] || [
          "focus",
          "blur",
          "change"
        ].indexOf(eventName) !== -1) this.uiEvents.listeners.push(this.renderer.listen(this.elementRef.nativeElement, eventName, (e) => this.uiEvents.callback(eventName, e)));
      });
      if (this.props?.attributes) observe(this.field, ["props", "attributes"], ({ currentValue, previousValue }) => {
        if (previousValue) Object.keys(previousValue).forEach((attr) => this.removeAttribute(attr));
        if (currentValue) Object.keys(currentValue).forEach((attr) => {
          if (currentValue[attr] != null) this.setAttribute(attr, currentValue[attr]);
        });
      });
      const previousField = changes.field.previousValue;
      this.detachElementRef(previousField);
      this.attachElementRef(changes.field.currentValue);
      this.formlyField?.attachLocalField(changes.field.currentValue, previousField?._elementRefs?.length ? void 0 : previousField);
      if (this.fieldAttrElements.length === 1) {
        if (!this.id && this.field.id) this.setAttribute("id", this.field.id);
        this.focusObserver = observe(this.field, ["focus"], ({ currentValue }) => {
          this.toggleFocus(currentValue);
        });
      }
    }
    if (changes.id) this.setAttribute("id", this.id);
  }
  ngDoCheck() {
    if (!this.uiAttributes) {
      const element = this.elementRef.nativeElement;
      this.uiAttributes = [
        ...FORMLY_VALIDATORS,
        "tabindex",
        "placeholder",
        "readonly",
        "disabled"
      ].filter((attr) => !element.hasAttribute || !element.hasAttribute(attr));
    }
    for (let i = 0; i < this.uiAttributes.length; i++) {
      const attr = this.uiAttributes[i];
      const value = this.props[attr];
      if (this.uiAttributesCache[attr] !== value && (!this.props.attributes || !this.props.attributes.hasOwnProperty(attr.toLowerCase()))) {
        this.uiAttributesCache[attr] = value;
        if (value || value === 0) this.setAttribute(attr, this.getSafeAttributeValue(attr, value));
        else this.removeAttribute(attr);
      }
    }
  }
  ngOnDestroy() {
    this.uiEvents.listeners.forEach((listener) => listener());
    this.detachElementRef(this.field);
    if (!this.field?._elementRefs?.length) this.formlyField?.attachLocalField(void 0, this.field);
    this.focusObserver?.unsubscribe();
  }
  toggleFocus(value) {
    const element = this.fieldAttrElements ? this.fieldAttrElements[0] : null;
    if (!element || !element.nativeElement.focus) return;
    const isFocused = !!this.document.activeElement && this.fieldAttrElements.some(({ nativeElement }) => this.document.activeElement === nativeElement || nativeElement.contains(this.document.activeElement));
    if (value && !isFocused) Promise.resolve().then(() => element.nativeElement.focus());
    else if (!value && isFocused) Promise.resolve().then(() => element.nativeElement.blur());
  }
  onFocus($event) {
    this.focusObserver?.setValue(true);
    this.props.focus?.(this.field, $event);
  }
  onBlur($event) {
    this.focusObserver?.setValue(false);
    this.props.blur?.(this.field, $event);
  }
  onHostChange($event) {
    if ($event instanceof Event) return;
    this.onChange($event);
  }
  onChange($event) {
    this.props.change?.(this.field, $event);
    this.field.formControl?.markAsDirty();
  }
  attachElementRef(f) {
    if (!f) return;
    if (f["_elementRefs"]?.indexOf(this.elementRef) === -1) f["_elementRefs"].push(this.elementRef);
    else defineHiddenProp(f, "_elementRefs", [this.elementRef]);
  }
  detachElementRef(f) {
    const elements = f?.["_elementRefs"] || [];
    const index2 = elements.indexOf(this.elementRef);
    if (index2 !== -1) elements.splice(index2, 1);
  }
  getSafeAttributeValue(attr, value) {
    if (attr === "pattern") {
      let pattern = value instanceof RegExp ? value.source : value;
      pattern = pattern.replace(/\\.|(\[(?:\\.|[^\]\\])*\])/g, (match2, characterClass) => {
        if (!characterClass) return match2;
        const prefix = characterClass.startsWith("[^") ? "[^" : "[";
        const tokens = characterClass.slice(prefix.length, -1).match(/\\(?:u\{[\da-f]+\}|u[\da-f]{4}|x[\da-f]{2}|c[a-z]|.)|[\s\S]/giu) || [];
        let result = prefix;
        for (let i = 0; i < tokens.length; i++) {
          result += tokens[i] === "-" ? "\\-" : tokens[i];
          if (tokens[i + 1] === "-" && tokens[i + 2]) {
            const separator = /^\\[dDsSwW]$/.test(tokens[i]) || /^\\[dDsSwW]$/.test(tokens[i + 2]) ? "\\-" : "-";
            result += `${separator}${tokens[i + 2] === "-" ? "\\-" : tokens[i + 2]}`;
            i += 2;
          }
        }
        return `${result}]`;
      });
      return pattern.replace(/^\^/, "").replace(/\$$/, "");
    }
    return value === true ? attr : `${value}`;
  }
  setAttribute(attr, value) {
    this.renderer.setAttribute(this.elementRef.nativeElement, attr, value);
  }
  removeAttribute(attr) {
    this.renderer.removeAttribute(this.elementRef.nativeElement, attr);
  }
  static {
    this.\u0275fac = function FormlyAttributes_Factory(__ngFactoryType__) {
      return new (__ngFactoryType__ || FormlyAttributes2)(\u0275\u0275directiveInject(Renderer2), \u0275\u0275directiveInject(ElementRef), \u0275\u0275directiveInject(DOCUMENT), \u0275\u0275directiveInject(FormlyField, 8));
    };
  }
  static {
    this.\u0275dir = /* @__PURE__ */ \u0275\u0275defineDirective({
      type: FormlyAttributes2,
      selectors: [["", "formlyAttributes", ""]],
      hostBindings: function FormlyAttributes_HostBindings(rf, ctx) {
        if (rf & 1) {
          \u0275\u0275listener("change", function FormlyAttributes_change_HostBindingHandler($event) {
            return ctx.onHostChange($event);
          });
        }
      },
      inputs: {
        field: [0, "formlyAttributes", "field"],
        id: "id"
      },
      features: [\u0275\u0275NgOnChangesFeature]
    });
  }
};
(() => {
  (typeof ngDevMode === "undefined" || ngDevMode) && setClassMetadata(FormlyAttributes, [{
    type: Directive,
    args: [{
      selector: "[formlyAttributes]",
      standalone: true,
      host: { "(change)": "onHostChange($event)" }
    }]
  }], () => [
    { type: Renderer2 },
    { type: ElementRef },
    {
      type: void 0,
      decorators: [{
        type: Inject,
        args: [DOCUMENT]
      }]
    },
    {
      type: FormlyField,
      decorators: [{ type: Optional }]
    }
  ], {
    field: [{
      type: Input,
      args: ["formlyAttributes"]
    }],
    id: [{ type: Input }]
  });
})();
var LegacyFormlyAttributes = class LegacyFormlyAttributes2 extends FormlyAttributes {
  static {
    this.\u0275fac = /* @__PURE__ */ (() => {
      let \u0275LegacyFormlyAttributes_BaseFactory = void 0;
      return function LegacyFormlyAttributes_Factory(__ngFactoryType__) {
        return (\u0275LegacyFormlyAttributes_BaseFactory || (\u0275LegacyFormlyAttributes_BaseFactory = \u0275\u0275getInheritedFactory(LegacyFormlyAttributes2)))(__ngFactoryType__ || LegacyFormlyAttributes2);
      };
    })();
  }
  static {
    this.\u0275dir = /* @__PURE__ */ \u0275\u0275defineDirective({
      type: LegacyFormlyAttributes2,
      selectors: [["", "formlyAttributes", ""]],
      hostBindings: function LegacyFormlyAttributes_HostBindings(rf, ctx) {
        if (rf & 1) {
          \u0275\u0275listener("change", function LegacyFormlyAttributes_change_HostBindingHandler($event) {
            return ctx.onHostChange($event);
          });
        }
      },
      standalone: false,
      features: [\u0275\u0275InheritDefinitionFeature]
    });
  }
};
(() => {
  (typeof ngDevMode === "undefined" || ngDevMode) && setClassMetadata(LegacyFormlyAttributes, [{
    type: Directive,
    args: [{
      selector: "[formlyAttributes]",
      host: { "(change)": "onHostChange($event)" },
      standalone: false
    }]
  }], null, null);
})();
function getValidationMessage(field, error, config) {
  const value = field.formControl.errors[error];
  let message2 = config.getValidatorMessage(error);
  if (isObject(value)) {
    if (value.errorPath) return;
    if (value.message) message2 = value.message;
  }
  if (field.validation?.messages?.[error]) message2 = field.validation.messages[error];
  if (field.validators?.[error]?.message) message2 = field.validators[error].message;
  if (field.asyncValidators?.[error]?.message) message2 = field.asyncValidators[error].message;
  return typeof message2 === "function" ? message2(value, field) : message2;
}
var FormlyValidationMessage = class FormlyValidationMessage2 {
  constructor(config) {
    this.config = config;
  }
  ngOnChanges() {
    const EXPR_VALIDATORS = FORMLY_VALIDATORS.map((v) => `templateOptions.${v}`);
    const controlChanges = new Observable((subscriber) => {
      const observer = observe(this.field, ["formControl"], ({ currentValue }) => subscriber.next(currentValue));
      return () => observer.unsubscribe();
    });
    const changes = merge(controlChanges.pipe(switchMap((control) => control ? control.statusChanges.pipe(startWith(null)) : of(null))), new Observable((subscriber) => {
      const options = this.field.options;
      if (!options) return;
      if (!options._afterBuild) defineHiddenProp(options, "_afterBuild", /* @__PURE__ */ new Set());
      const afterBuild = () => subscriber.next();
      options._afterBuild.add(afterBuild);
      return () => options._afterBuild.delete(afterBuild);
    }), !this.field.options ? of(null) : this.field.options.fieldChanges.pipe(filter(({ field, type, property }) => {
      return field === this.field && type === "expressionChanges" && (property.indexOf("validation") !== -1 || EXPR_VALIDATORS.indexOf(property) !== -1);
    })));
    this.errorMessage$ = defer(() => {
      const streams = /* @__PURE__ */ new Map();
      const activeSources = /* @__PURE__ */ new Map();
      const isCurrent = (source) => {
        const context = activeSources.get(source);
        const control = this.field.formControl;
        return context && context.control === control && Object.is(context.value, control?.value);
      };
      const observeMessage = (source) => {
        const control = this.field.formControl;
        const context = {
          control,
          value: control?.value
        };
        activeSources.set(source, context);
        return source.pipe(finalize(() => {
          if (activeSources.get(source) === context) activeSources.delete(source);
        }));
      };
      return changes.pipe(map(() => this.errorMessage), distinctUntilChanged((previous, current) => previous === current && (!isObservable(current) || isCurrent(current))), switchMap((message2) => {
        for (const [source, { subscription }] of streams) if (!isCurrent(source) || !(message2 instanceof CombinedMessages) || !message2.messages.includes(source)) {
          subscription.unsubscribe();
          streams.delete(source);
        }
        if (!(message2 instanceof CombinedMessages)) return isObservable(message2) ? observeMessage(message2) : of(message2);
        return message2.combine((source) => {
          if (!streams.has(source)) {
            const latest = new ReplaySubject(1);
            latest.next("");
            const subscription = new Subscription();
            streams.set(source, {
              latest,
              subscription
            });
            subscription.add(observeMessage(source).subscribe(latest));
          }
          return streams.get(source).latest;
        });
      }), finalize(() => streams.forEach(({ subscription }) => subscription.unsubscribe())));
    });
  }
  get errorMessage() {
    const errors = Object.keys(this.field.formControl?.errors || {});
    if (!this.field.validation?.showAllErrors) return errors.length ? getValidationMessage(this.field, errors[0], this.config) : void 0;
    const messages = errors.map((error) => getValidationMessage(this.field, error, this.config)).filter(Boolean);
    return messages.some(isObservable) ? new CombinedMessages(messages) : messages.join("\n");
  }
  static {
    this.\u0275fac = function FormlyValidationMessage_Factory(__ngFactoryType__) {
      return new (__ngFactoryType__ || FormlyValidationMessage2)(\u0275\u0275directiveInject(FormlyConfig));
    };
  }
  static {
    this.\u0275cmp = /* @__PURE__ */ \u0275\u0275defineComponent({
      type: FormlyValidationMessage2,
      selectors: [["formly-validation-message"]],
      hostVars: 2,
      hostBindings: function FormlyValidationMessage_HostBindings(rf, ctx) {
        if (rf & 2) {
          \u0275\u0275styleProp("white-space", ctx.field.validation?.showAllErrors ? "pre-line" : null);
        }
      },
      inputs: {
        field: "field"
      },
      features: [\u0275\u0275NgOnChangesFeature],
      decls: 2,
      vars: 3,
      template: function FormlyValidationMessage_Template(rf, ctx) {
        if (rf & 1) {
          \u0275\u0275text(0);
          \u0275\u0275pipe(1, "async");
        }
        if (rf & 2) {
          \u0275\u0275textInterpolate(\u0275\u0275pipeBind1(1, 1, ctx.errorMessage$));
        }
      },
      dependencies: [AsyncPipe],
      encapsulation: 2
    });
  }
};
(() => {
  (typeof ngDevMode === "undefined" || ngDevMode) && setClassMetadata(FormlyValidationMessage, [{
    type: Component,
    args: [{
      selector: "formly-validation-message",
      template: "{{ errorMessage$ | async }}",
      changeDetection: ChangeDetectionStrategy.OnPush,
      standalone: true,
      imports: [AsyncPipe],
      host: { "[style.white-space]": "field.validation?.showAllErrors ? 'pre-line' : null" }
    }]
  }], () => [{ type: FormlyConfig }], { field: [{ type: Input }] });
})();
var CombinedMessages = class extends Observable {
  constructor(messages) {
    super((subscriber) => this.combine((source) => source.pipe(startWith(""))).subscribe(subscriber));
    this.messages = messages;
  }
  combine(observe2) {
    return combineLatest(this.messages.map((message2) => isObservable(message2) ? observe2(message2) : of(message2))).pipe(map((values) => values.filter(Boolean).join("\n")));
  }
};
var LegacyFormlyValidationMessage = class LegacyFormlyValidationMessage2 extends FormlyValidationMessage {
  static {
    this.\u0275fac = /* @__PURE__ */ (() => {
      let \u0275LegacyFormlyValidationMessage_BaseFactory = void 0;
      return function LegacyFormlyValidationMessage_Factory(__ngFactoryType__) {
        return (\u0275LegacyFormlyValidationMessage_BaseFactory || (\u0275LegacyFormlyValidationMessage_BaseFactory = \u0275\u0275getInheritedFactory(LegacyFormlyValidationMessage2)))(__ngFactoryType__ || LegacyFormlyValidationMessage2);
      };
    })();
  }
  static {
    this.\u0275cmp = /* @__PURE__ */ \u0275\u0275defineComponent({
      type: LegacyFormlyValidationMessage2,
      selectors: [["formly-validation-message"]],
      standalone: false,
      features: [\u0275\u0275InheritDefinitionFeature],
      decls: 2,
      vars: 3,
      template: function LegacyFormlyValidationMessage_Template(rf, ctx) {
        if (rf & 1) {
          \u0275\u0275text(0);
          \u0275\u0275pipe(1, "async");
        }
        if (rf & 2) {
          \u0275\u0275textInterpolate(\u0275\u0275pipeBind1(1, 1, ctx.errorMessage$));
        }
      },
      dependencies: [AsyncPipe],
      encapsulation: 2
    });
  }
};
(() => {
  (typeof ngDevMode === "undefined" || ngDevMode) && setClassMetadata(LegacyFormlyValidationMessage, [{
    type: Component,
    args: [{
      selector: "formly-validation-message",
      template: "{{ errorMessage$ | async }}",
      changeDetection: ChangeDetectionStrategy.OnPush,
      standalone: false
    }]
  }], null, null);
})();
var FormlyValidationMessagesPipe = class FormlyValidationMessagesPipe2 {
  constructor(config) {
    this.config = config;
  }
  transform(fields) {
    const roots = Array.isArray(fields) ? fields : [fields];
    return new Observable((subscriber) => {
      const subscriptions = /* @__PURE__ */ new Map();
      const messages = /* @__PURE__ */ new Map();
      let currentFields = [];
      let watchedFields;
      let refreshing = false;
      const emit = () => {
        if (refreshing || subscriber.closed) return;
        const seen = /* @__PURE__ */ new Map();
        const entries = currentFields.flatMap((field) => Object.keys(field.formControl?.errors || {}).map((error) => messages.get(field)?.get(error)?.entry));
        subscriber.next(entries.filter((entry) => {
          if (!entry?.message || seen.get(entry.field.formControl)?.has(entry.error)) return false;
          const { field, error } = entry;
          if (!seen.has(field.formControl)) seen.set(field.formControl, /* @__PURE__ */ new Set());
          seen.get(field.formControl).add(error);
          return true;
        }));
      };
      const refresh = () => {
        if (subscriber.closed) return;
        refreshing = true;
        currentFields = this.getFields(roots);
        watchedFields = new Set(currentFields);
        messages.forEach((fieldMessages, field) => {
          if (!watchedFields.has(field) || !this.isVisible(field)) {
            fieldMessages.forEach((state) => state.subscription.unsubscribe());
            messages.delete(field);
          }
        });
        currentFields.forEach((field) => {
          for (let parent = field.parent; parent && !watchedFields.has(parent); parent = parent.parent) watchedFields.add(parent);
        });
        const sources = /* @__PURE__ */ new Set();
        watchedFields.forEach((field) => {
          if (field.formControl) sources.add(field.formControl.statusChanges);
          if (field.options?.fieldChanges) sources.add(field.options.fieldChanges);
          if (field.options) sources.add(field.options);
        });
        subscriptions.forEach((subscription, source) => {
          if (!sources.has(source)) {
            subscription.unsubscribe();
            subscriptions.delete(source);
          }
        });
        sources.forEach((source) => {
          if (!subscriber.closed && !subscriptions.has(source)) {
            if (!isObservable(source)) {
              if (!source._afterBuild) defineHiddenProp(source, "_afterBuild", /* @__PURE__ */ new Set());
              source._afterBuild.add(refresh);
              subscriptions.set(source, new Subscription(() => source._afterBuild.delete(refresh)));
              return;
            }
            subscriptions.set(source, source.subscribe({
              next: (event) => {
                if (typeof event === "string" || event.type === "valueChanges" || watchedFields.has(event.field) && ["expressionChanges", "hidden"].includes(event.type)) refresh();
              },
              error: (error) => subscriber.error(error)
            }));
          }
        });
        currentFields.forEach((field) => {
          if (subscriber.closed || !this.isVisible(field)) return;
          if (!messages.has(field)) messages.set(field, /* @__PURE__ */ new Map());
          const fieldMessages = messages.get(field);
          const errors = new Set(Object.keys(field.formControl.errors || {}));
          fieldMessages.forEach((state, error) => {
            if (state.control !== field.formControl || !errors.has(error)) {
              state.subscription.unsubscribe();
              fieldMessages.delete(error);
            }
          });
          errors.forEach((error) => {
            if (subscriber.closed) return;
            let message2;
            try {
              message2 = getValidationMessage(field, error, this.config);
            } catch (error2) {
              subscriber.error(error2);
              return;
            }
            const previous = fieldMessages.get(error);
            if (previous?.message === message2) return;
            previous?.subscription.unsubscribe();
            fieldMessages.delete(error);
            if (!message2) return;
            const state = {
              control: field.formControl,
              message: message2,
              entry: null,
              subscription: new Subscription()
            };
            fieldMessages.set(error, state);
            state.subscription.add((isObservable(message2) ? message2 : of(message2)).subscribe({
              next: (message3) => {
                state.entry = {
                  field,
                  error,
                  message: message3
                };
                emit();
              },
              error: (error2) => subscriber.error(error2)
            }));
          });
        });
        refreshing = false;
        emit();
      };
      subscriber.add(() => {
        subscriptions.forEach((subscription) => subscription.unsubscribe());
        messages.forEach((fieldMessages) => fieldMessages.forEach((state) => state.subscription.unsubscribe()));
      });
      refresh();
    });
  }
  getFields(roots) {
    const fields = /* @__PURE__ */ new Set();
    const visit = (field) => {
      if (!field || fields.has(field)) return;
      fields.add(field);
      field.fieldGroup?.forEach(visit);
    };
    roots.forEach(visit);
    return Array.from(fields);
  }
  isVisible(field) {
    if (!field.formControl || field.formControl.disabled) return false;
    for (let parent = field; parent; parent = parent.parent) if (parent.hide) return false;
    return true;
  }
  static {
    this.\u0275fac = function FormlyValidationMessagesPipe_Factory(__ngFactoryType__) {
      return new (__ngFactoryType__ || FormlyValidationMessagesPipe2)(\u0275\u0275directiveInject(FormlyConfig, 16));
    };
  }
  static {
    this.\u0275pipe = /* @__PURE__ */ \u0275\u0275definePipe({
      name: "validationMessages",
      type: FormlyValidationMessagesPipe2,
      pure: true
    });
  }
};
(() => {
  (typeof ngDevMode === "undefined" || ngDevMode) && setClassMetadata(FormlyValidationMessagesPipe, [{
    type: Pipe,
    args: [{
      name: "validationMessages",
      standalone: true
    }]
  }], () => [{ type: FormlyConfig }], null);
})();
var FieldArrayType = class FieldArrayType2 extends FieldType {
  onPopulate(field) {
    if (hasKey(field)) {
      const control = findControl(field);
      registerControl(field, control ? control : new UntypedFormArray([], { updateOn: field.modelOptions.updateOn }));
    }
    field.fieldGroup = field.fieldGroup || [];
    const length = Array.isArray(field.model) ? field.model.length : 0;
    if (field.fieldGroup.length > length) for (let i = field.fieldGroup.length - 1; i >= length; --i) {
      unregisterControl(field.fieldGroup[i], true);
      field.fieldGroup.splice(i, 1);
    }
    for (let i = field.fieldGroup.length; i < length; i++) this.addArrayElement(field, i);
  }
  add(i, initialModel, { markAsDirty } = { markAsDirty: true }) {
    if (markAsDirty) this.formControl.markAsDirty();
    i = i == null ? this.field.fieldGroup.length : i;
    if (!this.model) assignFieldValue(this.field, []);
    i = Math.trunc(i) || 0;
    i = i < 0 ? Math.max(this.model.length + i, 0) : Math.min(i, this.model.length);
    this.model.splice(i, 0, initialModel ? clone(initialModel) : void 0);
    const fields = hasKey(this.field) ? this.field.formControl._fields.filter((f) => f === this.field || f.fieldArray) : [this.field];
    if (fields.some((field) => field.props.trackByIndex)) {
      this._build();
      return;
    }
    const fixedFields = this.detachFixedFields(fields);
    fields.forEach((field) => {
      this.addArrayElement(field, i);
      field.fieldGroup.forEach((f, key) => this.updateArrayElementKey(f, `${key}`));
    });
    const formControl = this.formControl;
    if (formControl instanceof UntypedFormArray) for (let key = formControl.length - 1; key >= i; key--) formControl.removeAt(key, { emitEvent: false });
    else for (let key = this.field.fieldGroup.length - 2; key >= i; key--) formControl.removeControl(`${key}`, { emitEvent: false });
    this._build(fixedFields);
  }
  remove(i, { markAsDirty } = { markAsDirty: true }) {
    if (markAsDirty) this.formControl.markAsDirty();
    this.model.splice(i, 1);
    const fields = hasKey(this.field) ? this.field.formControl._fields.filter((f) => f === this.field || f.fieldArray) : [this.field];
    const trackByIndex = fields.some((field) => field.props.trackByIndex);
    const fixedFields = trackByIndex ? [] : this.detachFixedFields(fields);
    fields.forEach((field) => {
      const index2 = trackByIndex ? field.fieldGroup.length - 1 : i;
      const [removed] = field.fieldGroup.splice(index2, 1);
      field.fieldGroup.forEach((f, key) => this.updateArrayElementKey(f, `${key}`));
      unregisterControl(removed, true);
    });
    this._build(fixedFields);
  }
  _build(fixedFields = []) {
    const fields = this.field.formControl._fields ?? [this.field];
    fields.forEach((f) => this.options.build(f));
    const getPath = (field) => {
      const path = [];
      for (let parent = field; parent; parent = parent.parent) path.unshift(...getKeyPath(parent));
      return path;
    };
    fixedFields.forEach((field) => {
      const path = getPath(field).slice(getPath(this.field).length);
      const array = fields.find((f) => getField(f, path)) || this.field;
      const target = path.length ? getField(array, path) : array;
      if (target?.formControl) registerControl(field, target.formControl);
    });
    fixedFields.forEach((field) => {
      this.options.build(field);
      this.options.detectChanges(field);
    });
    this.options.fieldChanges.next({
      field: this.field,
      value: getFieldValue(this.field),
      type: "valueChanges"
    });
  }
  detachFixedFields(arrays) {
    const fixedFields = /* @__PURE__ */ new Set();
    const visited = /* @__PURE__ */ new Set();
    const visit = (control) => {
      if (!control || visited.has(control)) return;
      visited.add(control);
      if (control instanceof UntypedFormArray || control instanceof UntypedFormGroup) Object.values(control.controls).forEach(visit);
    };
    visit(this.formControl);
    const visitField = (field) => {
      visit(field.formControl);
      field.fieldGroup?.forEach(visitField);
    };
    arrays.forEach(visitField);
    const visitFixedFields = (field) => {
      if (arrays.includes(field) || field.shareFormControl === false) return;
      if (hasKey(field) && visited.has(field.formControl)) fixedFields.add(field);
      field.fieldGroup?.forEach(visitFixedFields);
    };
    let root = this.field;
    while (root.parent) root = root.parent;
    visitFixedFields(root);
    fixedFields.forEach((field) => {
      const control = field.formControl;
      const index2 = control._fields?.indexOf(field) ?? -1;
      if (index2 !== -1) control._fields.splice(index2, 1);
      control.setValidators(null);
      control.setAsyncValidators(null);
      field.formControl = null;
    });
    return [...fixedFields];
  }
  addArrayElement(field, index2) {
    const tail = field.fieldGroup.splice(index2);
    try {
      const f = __spreadValues({}, clone(typeof field.fieldArray === "function" ? field.fieldArray(field) : field.fieldArray));
      if (f.key !== null) f.key = `${index2}`;
      field.fieldGroup.push(f);
    } finally {
      field.fieldGroup.push(...tail);
    }
  }
  updateArrayElementKey(f, newKey) {
    if (hasKey(f)) {
      f.key = newKey;
      return;
    }
    if (!f.fieldGroup?.length) return;
    for (let i = 0; i < f.fieldGroup.length; i++) this.updateArrayElementKey(f.fieldGroup[i], newKey);
  }
  static {
    this.\u0275fac = /* @__PURE__ */ (() => {
      let \u0275FieldArrayType_BaseFactory = void 0;
      return function FieldArrayType_Factory(__ngFactoryType__) {
        return (\u0275FieldArrayType_BaseFactory || (\u0275FieldArrayType_BaseFactory = \u0275\u0275getInheritedFactory(FieldArrayType2)))(__ngFactoryType__ || FieldArrayType2);
      };
    })();
  }
  static {
    this.\u0275dir = /* @__PURE__ */ \u0275\u0275defineDirective({
      type: FieldArrayType2,
      features: [\u0275\u0275InheritDefinitionFeature]
    });
  }
};
(() => {
  (typeof ngDevMode === "undefined" || ngDevMode) && setClassMetadata(FieldArrayType, [{ type: Directive }], null, null);
})();
var FieldWrapper = class FieldWrapper2 extends FieldType {
  set _formlyControls(_) {
  }
  set _staticContent(content) {
    this.fieldComponent = content;
  }
  static {
    this.\u0275fac = /* @__PURE__ */ (() => {
      let \u0275FieldWrapper_BaseFactory = void 0;
      return function FieldWrapper_Factory(__ngFactoryType__) {
        return (\u0275FieldWrapper_BaseFactory || (\u0275FieldWrapper_BaseFactory = \u0275\u0275getInheritedFactory(FieldWrapper2)))(__ngFactoryType__ || FieldWrapper2);
      };
    })();
  }
  static {
    this.\u0275dir = /* @__PURE__ */ (function() {
      const _c05 = ["fieldComponent"];
      return /* @__PURE__ */ \u0275\u0275defineDirective({
        type: FieldWrapper2,
        viewQuery: function FieldWrapper_Query(rf, ctx) {
          if (rf & 1) {
            \u0275\u0275viewQuery(_c05, 5, ViewContainerRef)(_c05, 7, ViewContainerRef);
          }
          if (rf & 2) {
            let _t = void 0;
            \u0275\u0275queryRefresh(_t = \u0275\u0275loadQuery()) && (ctx.fieldComponent = _t.first);
            \u0275\u0275queryRefresh(_t = \u0275\u0275loadQuery()) && (ctx._staticContent = _t.first);
          }
        },
        features: [\u0275\u0275InheritDefinitionFeature]
      });
    })();
  }
};
(() => {
  (typeof ngDevMode === "undefined" || ngDevMode) && setClassMetadata(FieldWrapper, [{ type: Directive }], null, {
    fieldComponent: [{
      type: ViewChild,
      args: ["fieldComponent", { read: ViewContainerRef }]
    }],
    _staticContent: [{
      type: ViewChild,
      args: ["fieldComponent", {
        read: ViewContainerRef,
        static: true
      }]
    }]
  });
})();
var FormlyModule = class FormlyModule2 {
  static forRoot(config = {}) {
    return {
      ngModule: FormlyModule2,
      providers: [
        {
          provide: FORMLY_CONFIG,
          multi: true,
          useFactory: withDefaultConfig,
          deps: [FormlyConfig]
        },
        provideFormlyConfig(config),
        FormlyConfig,
        FormlyFormBuilder
      ]
    };
  }
  static forChild(config = {}) {
    return {
      ngModule: FormlyModule2,
      providers: [
        {
          provide: FORMLY_CONFIG,
          multi: true,
          useFactory: withDefaultConfig,
          deps: [FormlyConfig]
        },
        provideFormlyConfig(config),
        FormlyFormBuilder
      ]
    };
  }
  static {
    this.\u0275fac = function FormlyModule_Factory(__ngFactoryType__) {
      return new (__ngFactoryType__ || FormlyModule2)();
    };
  }
  static {
    this.\u0275mod = /* @__PURE__ */ \u0275\u0275defineNgModule({
      type: FormlyModule2,
      declarations: [LegacyFormlyTemplate, LegacyFormlyForm, LegacyFormlyField, LegacyFormlyAttributes, LegacyFormlyValidationMessage, FormlyGroup, FormlyTemplateType],
      imports: [CommonModule, FormlyValidationMessagesPipe],
      exports: [FormlyValidationMessagesPipe, LegacyFormlyTemplate, LegacyFormlyForm, LegacyFormlyField, LegacyFormlyAttributes, LegacyFormlyValidationMessage, FormlyGroup]
    });
  }
  static {
    this.\u0275inj = /* @__PURE__ */ \u0275\u0275defineInjector({
      imports: [CommonModule]
    });
  }
};
(() => {
  (typeof ngDevMode === "undefined" || ngDevMode) && setClassMetadata(FormlyModule, [{
    type: NgModule,
    args: [{
      declarations: [
        LegacyFormlyTemplate,
        LegacyFormlyForm,
        LegacyFormlyField,
        LegacyFormlyAttributes,
        LegacyFormlyValidationMessage,
        FormlyGroup,
        FormlyTemplateType
      ],
      exports: [
        FormlyValidationMessagesPipe,
        LegacyFormlyTemplate,
        LegacyFormlyForm,
        LegacyFormlyField,
        LegacyFormlyAttributes,
        LegacyFormlyValidationMessage,
        FormlyGroup
      ],
      imports: [CommonModule, FormlyValidationMessagesPipe]
    }]
  }], null, null);
})();

// libs/shared/form/util/src/addons-extension.ts
function addonsExtension(field) {
  if (!field.props || field.wrappers && field.wrappers.indexOf("addons") !== -1) {
    return;
  }
  if (field.props["addonLeft"] || field.props["addonRight"]) {
    field.wrappers = [...field.wrappers || [], "addons"];
  }
}

// libs/shared/form/util/src/addons-wrapper/formly-addons-wrapper.component.ts
var _c0 = ["matPrefix"];
var _c1 = ["matSuffix"];
var _c2 = (a0, a1) => ({ $implicit: a0, direction: "left", clickHandler: a1 });
var _c3 = (a0, a1) => ({ $implicit: a0, direction: "right", clickHandler: a1 });
function FormlyAddonsWrapperComponent_ng_template_0_Conditional_0_Template(rf, ctx) {
  if (rf & 1) {
    const _r1 = \u0275\u0275getCurrentView();
    \u0275\u0275elementStart(0, "button", 8);
    \u0275\u0275listener("click", function FormlyAddonsWrapperComponent_ng_template_0_Conditional_0_Template_button_click_0_listener($event) {
      \u0275\u0275restoreView(_r1);
      const clickHandler_r2 = \u0275\u0275nextContext().clickHandler;
      return \u0275\u0275resetView(clickHandler_r2($event));
    });
    \u0275\u0275elementStart(1, "span");
    \u0275\u0275text(2);
    \u0275\u0275elementEnd()();
  }
  if (rf & 2) {
    const addon_r3 = \u0275\u0275nextContext().$implicit;
    \u0275\u0275classMap(addon_r3.classes);
    \u0275\u0275styleProp("cursor", addon_r3.onClick ? "pointer" : "inherit");
    \u0275\u0275attribute("aria-label", addon_r3["aria"] || "")("tabindex", !addon_r3["onClick"] ? "-1" : "0");
    \u0275\u0275advance(2);
    \u0275\u0275textInterpolate(addon_r3.text);
  }
}
function FormlyAddonsWrapperComponent_ng_template_0_Conditional_1_Template(rf, ctx) {
  if (rf & 1) {
    const _r4 = \u0275\u0275getCurrentView();
    \u0275\u0275elementStart(0, "button", 9);
    \u0275\u0275listener("click", function FormlyAddonsWrapperComponent_ng_template_0_Conditional_1_Template_button_click_0_listener($event) {
      \u0275\u0275restoreView(_r4);
      const clickHandler_r2 = \u0275\u0275nextContext().clickHandler;
      return \u0275\u0275resetView(clickHandler_r2($event));
    });
    \u0275\u0275elementStart(1, "mat-icon");
    \u0275\u0275text(2);
    \u0275\u0275elementEnd()();
  }
  if (rf & 2) {
    const addon_r3 = \u0275\u0275nextContext().$implicit;
    \u0275\u0275classMap(addon_r3.classes);
    \u0275\u0275styleProp("cursor", addon_r3.onClick ? "pointer" : "inherit");
    \u0275\u0275attribute("aria-label", addon_r3["aria"] || "")("tabindex", !addon_r3["onClick"] ? "-1" : "0");
    \u0275\u0275advance(2);
    \u0275\u0275textInterpolate(addon_r3.icon);
  }
}
function FormlyAddonsWrapperComponent_ng_template_0_Conditional_2_Template(rf, ctx) {
  if (rf & 1) {
    \u0275\u0275elementStart(0, "span");
    \u0275\u0275text(1);
    \u0275\u0275elementEnd();
  }
  if (rf & 2) {
    const ctx_r4 = \u0275\u0275nextContext();
    const addon_r3 = ctx_r4.$implicit;
    const direction_r6 = ctx_r4.$implicit;
    \u0275\u0275classMap(direction_r6 === "left" ? "ml-2" : "mr-2");
    \u0275\u0275advance();
    \u0275\u0275textInterpolate(addon_r3.text);
  }
}
function FormlyAddonsWrapperComponent_ng_template_0_Conditional_3_Template(rf, ctx) {
  if (rf & 1) {
    \u0275\u0275elementStart(0, "mat-icon");
    \u0275\u0275text(1);
    \u0275\u0275elementEnd();
  }
  if (rf & 2) {
    const ctx_r4 = \u0275\u0275nextContext();
    const addon_r3 = ctx_r4.$implicit;
    const direction_r6 = ctx_r4.$implicit;
    \u0275\u0275classMap(addon_r3.classes);
    \u0275\u0275classProp("ml-2", direction_r6 === "left")("mr-2", direction_r6 !== "left");
    \u0275\u0275attribute("aria-hidden", addon_r3.ariaHidden || true);
    \u0275\u0275advance();
    \u0275\u0275textInterpolate1(" ", addon_r3.icon, " ");
  }
}
function FormlyAddonsWrapperComponent_ng_template_0_Template(rf, ctx) {
  if (rf & 1) {
    \u0275\u0275conditionalCreate(0, FormlyAddonsWrapperComponent_ng_template_0_Conditional_0_Template, 3, 7, "button", 4);
    \u0275\u0275conditionalCreate(1, FormlyAddonsWrapperComponent_ng_template_0_Conditional_1_Template, 3, 7, "button", 5);
    \u0275\u0275conditionalCreate(2, FormlyAddonsWrapperComponent_ng_template_0_Conditional_2_Template, 2, 3, "span", 6);
    \u0275\u0275conditionalCreate(3, FormlyAddonsWrapperComponent_ng_template_0_Conditional_3_Template, 2, 8, "mat-icon", 7);
  }
  if (rf & 2) {
    const addon_r3 = ctx.$implicit;
    \u0275\u0275conditional(addon_r3.type === "button" && addon_r3.text ? 0 : -1);
    \u0275\u0275advance();
    \u0275\u0275conditional(addon_r3.type === "button" && addon_r3.icon ? 1 : -1);
    \u0275\u0275advance();
    \u0275\u0275conditional(addon_r3.type === "text" ? 2 : -1);
    \u0275\u0275advance();
    \u0275\u0275conditional(addon_r3.type === "icon" ? 3 : -1);
  }
}
function FormlyAddonsWrapperComponent_ng_template_2_Conditional_0_ng_container_0_Template(rf, ctx) {
  if (rf & 1) {
    \u0275\u0275elementContainer(0);
  }
}
function FormlyAddonsWrapperComponent_ng_template_2_Conditional_0_Template(rf, ctx) {
  if (rf & 1) {
    \u0275\u0275template(0, FormlyAddonsWrapperComponent_ng_template_2_Conditional_0_ng_container_0_Template, 1, 0, "ng-container", 10);
  }
  if (rf & 2) {
    const ctx_r6 = \u0275\u0275nextContext(2);
    const addonTemplate_r8 = \u0275\u0275reference(1);
    \u0275\u0275property("ngTemplateOutlet", addonTemplate_r8)("ngTemplateOutletContext", \u0275\u0275pureFunction2(2, _c2, ctx_r6.props["addonLeft"], ctx_r6.addonLeftClick.bind(ctx_r6)));
  }
}
function FormlyAddonsWrapperComponent_ng_template_2_Template(rf, ctx) {
  if (rf & 1) {
    \u0275\u0275conditionalCreate(0, FormlyAddonsWrapperComponent_ng_template_2_Conditional_0_Template, 1, 5, "ng-container");
  }
  if (rf & 2) {
    const ctx_r6 = \u0275\u0275nextContext();
    \u0275\u0275conditional(ctx_r6.props["addonLeft"] ? 0 : -1);
  }
}
function FormlyAddonsWrapperComponent_ng_template_6_Conditional_0_ng_container_0_Template(rf, ctx) {
  if (rf & 1) {
    \u0275\u0275elementContainer(0);
  }
}
function FormlyAddonsWrapperComponent_ng_template_6_Conditional_0_Template(rf, ctx) {
  if (rf & 1) {
    \u0275\u0275template(0, FormlyAddonsWrapperComponent_ng_template_6_Conditional_0_ng_container_0_Template, 1, 0, "ng-container", 10);
  }
  if (rf & 2) {
    const ctx_r6 = \u0275\u0275nextContext(2);
    const addonTemplate_r8 = \u0275\u0275reference(1);
    \u0275\u0275property("ngTemplateOutlet", addonTemplate_r8)("ngTemplateOutletContext", \u0275\u0275pureFunction2(2, _c3, ctx_r6.props["addonRight"], ctx_r6.addonRightClick.bind(ctx_r6)));
  }
}
function FormlyAddonsWrapperComponent_ng_template_6_Template(rf, ctx) {
  if (rf & 1) {
    \u0275\u0275conditionalCreate(0, FormlyAddonsWrapperComponent_ng_template_6_Conditional_0_Template, 1, 5, "ng-container");
  }
  if (rf & 2) {
    const ctx_r6 = \u0275\u0275nextContext();
    \u0275\u0275conditional(ctx_r6.props["addonRight"] ? 0 : -1);
  }
}
var FormlyAddonsWrapperComponent = class _FormlyAddonsWrapperComponent extends FieldWrapper {
  matPrefix = viewChild("matPrefix", __spreadProps(__spreadValues({}, ngDevMode ? { debugName: "matPrefix" } : (
    /* istanbul ignore next */
    {}
  )), { read: TemplateRef }));
  matSuffix = viewChild("matSuffix", __spreadProps(__spreadValues({}, ngDevMode ? { debugName: "matSuffix" } : (
    /* istanbul ignore next */
    {}
  )), { read: TemplateRef }));
  constructor() {
    super();
    effect(() => {
      const prefix = this.matPrefix();
      if (prefix && this.props["addonLeft"]) {
        this.props["prefix"] = prefix;
      }
      const suffix = this.matSuffix();
      if (suffix && this.props["addonRight"]) {
        this.props["suffix"] = suffix;
      }
    });
  }
  addonRightClick(event) {
    event.stopPropagation();
    if (this.props["addonRight"].onClick) {
      this.props["addonRight"].onClick(this.field, this.props, this.options);
    }
  }
  addonLeftClick(event) {
    event.stopPropagation();
    if (this.props["addonLeft"].onClick) {
      this.props["addonLeft"].onClick(this.field, this.props, this.options);
    }
  }
  static \u0275fac = function FormlyAddonsWrapperComponent_Factory(__ngFactoryType__) {
    return new (__ngFactoryType__ || _FormlyAddonsWrapperComponent)();
  };
  static \u0275cmp = /* @__PURE__ */ \u0275\u0275defineComponent({ type: _FormlyAddonsWrapperComponent, selectors: [["plastik-formly-addons-wrapper"]], viewQuery: function FormlyAddonsWrapperComponent_Query(rf, ctx) {
    if (rf & 1) {
      \u0275\u0275viewQuerySignal(ctx.matPrefix, _c0, 5, TemplateRef)(ctx.matSuffix, _c1, 5, TemplateRef);
    }
    if (rf & 2) {
      \u0275\u0275queryAdvance(2);
    }
  }, features: [\u0275\u0275InheritDefinitionFeature], decls: 8, vars: 0, consts: [["addonTemplate", ""], ["matPrefix", ""], ["fieldComponent", ""], ["matSuffix", ""], ["matButton", "", "type", "button", 3, "class", "cursor"], ["matIconButton", "", "type", "button", 3, "class", "cursor"], [3, "class"], [3, "class", "ml-2", "mr-2"], ["matButton", "", "type", "button", 3, "click"], ["matIconButton", "", "type", "button", 3, "click"], [4, "ngTemplateOutlet", "ngTemplateOutletContext"]], template: function FormlyAddonsWrapperComponent_Template(rf, ctx) {
    if (rf & 1) {
      \u0275\u0275template(0, FormlyAddonsWrapperComponent_ng_template_0_Template, 4, 4, "ng-template", null, 0, \u0275\u0275templateRefExtractor)(2, FormlyAddonsWrapperComponent_ng_template_2_Template, 1, 1, "ng-template", null, 1, \u0275\u0275templateRefExtractor);
      \u0275\u0275elementContainer(4, null, 2);
      \u0275\u0275template(6, FormlyAddonsWrapperComponent_ng_template_6_Template, 1, 1, "ng-template", null, 3, \u0275\u0275templateRefExtractor);
    }
  }, dependencies: [MatIconModule, MatIcon, MatButtonModule, MatButton, MatIconButton, NgTemplateOutlet], styles: ["/* libs/shared/form/util/src/addons-wrapper/formly-addons-wrapper.component.scss */\n.mat-mdc-form-field .mdc-notched-outline__notch {\n  border-right-width: 0;\n  border-right-color: transparent;\n}\n/*# sourceMappingURL=formly-addons-wrapper.component.css.map */\n"], encapsulation: 2 });
};
(() => {
  (typeof ngDevMode === "undefined" || ngDevMode) && setClassMetadata(FormlyAddonsWrapperComponent, [{
    type: Component,
    args: [{ selector: "plastik-formly-addons-wrapper", imports: [MatIconModule, MatButtonModule, NgTemplateOutlet], encapsulation: ViewEncapsulation.None, changeDetection: ChangeDetectionStrategy.OnPush, template: `<ng-template #addonTemplate let-addon let-clickHandler="clickHandler" let-direction>
  @if (addon.type === 'button' && addon.text) {
    <!-- Text button -->
    <button
      matButton
      type="button"
      [attr.aria-label]="addon['aria'] || ''"
      [attr.tabindex]="!addon['onClick'] ? '-1' : '0'"
      [class]="addon.classes"
      [style.cursor]="addon.onClick ? 'pointer' : 'inherit'"
      (click)="clickHandler($event)">
      <span>{{ addon.text }}</span>
    </button>
  }
  @if (addon.type === 'button' && addon.icon) {
    <!-- Icon button -->
    <button
      matIconButton
      type="button"
      [attr.aria-label]="addon['aria'] || ''"
      [attr.tabindex]="!addon['onClick'] ? '-1' : '0'"
      [class]="addon.classes"
      [style.cursor]="addon.onClick ? 'pointer' : 'inherit'"
      (click)="clickHandler($event)">
      <mat-icon>{{ addon.icon }}</mat-icon>
    </button>
  }
  @if (addon.type === 'text') {
    <!-- Decorative Text -->
    <span [class]="direction === 'left' ? 'ml-2' : 'mr-2'">{{ addon.text }}</span>
  }
  @if (addon.type === 'icon') {
    <!-- Decorative Icon -->
    <!-- The classes of the addon are bound on their own: inside a list Angular drops, in silence, any entry holding more than one class. -->
    <mat-icon
      [attr.aria-hidden]="addon.ariaHidden || true"
      [class]="addon.classes"
      [class.ml-2]="direction === 'left'"
      [class.mr-2]="direction !== 'left'">
      {{ addon.icon }}
    </mat-icon>
  }
</ng-template>

<ng-template #matPrefix>
  @if (props['addonLeft']) {
    <ng-container
      *ngTemplateOutlet="
        addonTemplate;
        context: {
          $implicit: props['addonLeft'],
          direction: 'left',
          clickHandler: addonLeftClick.bind(this),
        }
      " />
  }
</ng-template>

<ng-container #fieldComponent />

<ng-template #matSuffix>
  @if (props['addonRight']) {
    <ng-container
      *ngTemplateOutlet="
        addonTemplate;
        context: {
          $implicit: props['addonRight'],
          direction: 'right',
          clickHandler: addonRightClick.bind(this),
        }
      " />
  }
</ng-template>
`, styles: ["/* libs/shared/form/util/src/addons-wrapper/formly-addons-wrapper.component.scss */\n.mat-mdc-form-field .mdc-notched-outline__notch {\n  border-right-width: 0;\n  border-right-color: transparent;\n}\n/*# sourceMappingURL=formly-addons-wrapper.component.css.map */\n"] }]
  }], () => [], { matPrefix: [{ type: ViewChild, args: ["matPrefix", __spreadProps(__spreadValues({}, { read: TemplateRef }), { isSignal: true })] }], matSuffix: [{ type: ViewChild, args: ["matSuffix", __spreadProps(__spreadValues({}, { read: TemplateRef }), { isSignal: true })] }] });
})();
(() => {
  (typeof ngDevMode === "undefined" || ngDevMode) && \u0275setClassDebugInfo(FormlyAddonsWrapperComponent, { className: "FormlyAddonsWrapperComponent", filePath: "libs/shared/form/util/src/addons-wrapper/formly-addons-wrapper.component.ts", lineNumber: 22 });
})();

// node_modules/@ngx-formly/material/fesm2022/ngx-formly-material-form-field.mjs
var FormlyWrapperFormField = class FormlyWrapperFormField2 extends FieldWrapper {
  constructor(renderer, elementRef, focusMonitor) {
    super();
    this.renderer = renderer;
    this.elementRef = elementRef;
    this.focusMonitor = focusMonitor;
  }
  ngOnInit() {
    defineHiddenProp(this.field, "_formField", this.formField);
    this.focusMonitor.monitor(this.elementRef, true).subscribe((origin) => {
      if (!origin && this.field.focus) this.field.focus = false;
    });
  }
  ngAfterViewInit() {
    if (this.formField.appearance !== "outline" && this.props.hideFieldUnderline === true) {
      const underlineElement = this.formField._elementRef.nativeElement.querySelector(".mat-form-field-underline");
      if (underlineElement) this.renderer.removeChild(underlineElement.parentNode, underlineElement);
    }
  }
  ngOnDestroy() {
    delete this.field._formField;
    this.focusMonitor.stopMonitoring(this.elementRef);
  }
  static {
    this.\u0275fac = function FormlyWrapperFormField_Factory(__ngFactoryType__) {
      return new (__ngFactoryType__ || FormlyWrapperFormField2)(\u0275\u0275directiveInject(Renderer2), \u0275\u0275directiveInject(ElementRef), \u0275\u0275directiveInject(FocusMonitor));
    };
  }
  static {
    this.\u0275cmp = /* @__PURE__ */ (function() {
      const _c05 = (a0) => ({
        field: a0
      });
      const _c15 = (a0, a1) => ({
        content: a0,
        allowHtml: a1
      });
      const _c24 = (a0) => ({
        content: a0
      });
      function FormlyWrapperFormField_Conditional_3_Conditional_1_Template(rf, ctx) {
        if (rf & 1) {
          \u0275\u0275element(0, "span", 9);
        }
        if (rf & 2) {
          const ctx_r0 = \u0275\u0275nextContext(2);
          \u0275\u0275property("innerHTML", ctx_r0.props.label, \u0275\u0275sanitizeHtml);
        }
      }
      function FormlyWrapperFormField_Conditional_3_Conditional_2_Template(rf, ctx) {
        if (rf & 1) {
          \u0275\u0275text(0);
        }
        if (rf & 2) {
          const ctx_r0 = \u0275\u0275nextContext(2);
          \u0275\u0275textInterpolate1(" ", ctx_r0.props.label, " ");
        }
      }
      function FormlyWrapperFormField_Conditional_3_Conditional_3_Template(rf, ctx) {
        if (rf & 1) {
          \u0275\u0275elementStart(0, "span", 10);
          \u0275\u0275text(1, "*");
          \u0275\u0275elementEnd();
        }
      }
      function FormlyWrapperFormField_Conditional_3_Template(rf, ctx) {
        if (rf & 1) {
          \u0275\u0275elementStart(0, "mat-label");
          \u0275\u0275conditionalCreate(1, FormlyWrapperFormField_Conditional_3_Conditional_1_Template, 1, 1, "span", 9)(2, FormlyWrapperFormField_Conditional_3_Conditional_2_Template, 1, 1);
          \u0275\u0275conditionalCreate(3, FormlyWrapperFormField_Conditional_3_Conditional_3_Template, 2, 0, "span", 10);
          \u0275\u0275elementEnd();
        }
        if (rf & 2) {
          const ctx_r0 = \u0275\u0275nextContext();
          \u0275\u0275advance();
          \u0275\u0275conditional(ctx_r0.props.allowHtml ? 1 : 2);
          \u0275\u0275advance(2);
          \u0275\u0275conditional(ctx_r0.props.required && ctx_r0.props.hideRequiredMarker !== true ? 3 : -1);
        }
      }
      function FormlyWrapperFormField_Conditional_4_Template(rf, ctx) {
        if (rf & 1) {
          \u0275\u0275elementContainer(0, 3);
        }
        if (rf & 2) {
          const ctx_r0 = \u0275\u0275nextContext();
          \u0275\u0275property("ngTemplateOutlet", ctx_r0.props.textPrefix)("ngTemplateOutletContext", \u0275\u0275pureFunction1(2, _c05, ctx_r0.field));
        }
      }
      function FormlyWrapperFormField_Conditional_5_Template(rf, ctx) {
        if (rf & 1) {
          \u0275\u0275elementContainer(0, 4);
        }
        if (rf & 2) {
          const ctx_r0 = \u0275\u0275nextContext();
          \u0275\u0275property("ngTemplateOutlet", ctx_r0.props.prefix)("ngTemplateOutletContext", \u0275\u0275pureFunction1(2, _c05, ctx_r0.field));
        }
      }
      function FormlyWrapperFormField_Conditional_6_Template(rf, ctx) {
        if (rf & 1) {
          \u0275\u0275elementContainer(0, 5);
        }
        if (rf & 2) {
          const ctx_r0 = \u0275\u0275nextContext();
          \u0275\u0275property("ngTemplateOutlet", ctx_r0.props.textSuffix)("ngTemplateOutletContext", \u0275\u0275pureFunction1(2, _c05, ctx_r0.field));
        }
      }
      function FormlyWrapperFormField_Conditional_7_Template(rf, ctx) {
        if (rf & 1) {
          \u0275\u0275elementContainer(0, 6);
        }
        if (rf & 2) {
          const ctx_r0 = \u0275\u0275nextContext();
          \u0275\u0275property("ngTemplateOutlet", ctx_r0.props.suffix)("ngTemplateOutletContext", \u0275\u0275pureFunction1(2, _c05, ctx_r0.field));
        }
      }
      function FormlyWrapperFormField_Conditional_10_Template(rf, ctx) {
        if (rf & 1) {
          \u0275\u0275elementStart(0, "mat-hint");
          \u0275\u0275elementContainer(1, 11);
          \u0275\u0275elementEnd();
        }
        if (rf & 2) {
          const ctx_r0 = \u0275\u0275nextContext();
          const stringOrTemplate_r2 = \u0275\u0275reference(13);
          \u0275\u0275advance();
          \u0275\u0275property("ngTemplateOutlet", stringOrTemplate_r2)("ngTemplateOutletContext", \u0275\u0275pureFunction2(2, _c15, ctx, ctx_r0.props.allowHtml && !!ctx_r0.props.description));
        }
      }
      function FormlyWrapperFormField_Conditional_11_Template(rf, ctx) {
        if (rf & 1) {
          \u0275\u0275elementStart(0, "mat-hint", 8);
          \u0275\u0275elementContainer(1, 11);
          \u0275\u0275elementEnd();
        }
        if (rf & 2) {
          \u0275\u0275nextContext();
          const stringOrTemplate_r2 = \u0275\u0275reference(13);
          \u0275\u0275advance();
          \u0275\u0275property("ngTemplateOutlet", stringOrTemplate_r2)("ngTemplateOutletContext", \u0275\u0275pureFunction1(2, _c24, ctx));
        }
      }
      function FormlyWrapperFormField_ng_template_12_Conditional_0_Conditional_0_Template(rf, ctx) {
        if (rf & 1) {
          \u0275\u0275element(0, "span", 9);
        }
        if (rf & 2) {
          const content_r3 = \u0275\u0275nextContext(2).content;
          \u0275\u0275property("innerHTML", content_r3, \u0275\u0275sanitizeHtml);
        }
      }
      function FormlyWrapperFormField_ng_template_12_Conditional_0_Conditional_1_Template(rf, ctx) {
        if (rf & 1) {
          \u0275\u0275elementContainerStart(0);
          \u0275\u0275text(1);
          \u0275\u0275elementContainerEnd();
        }
        if (rf & 2) {
          const content_r3 = \u0275\u0275nextContext(2).content;
          \u0275\u0275advance();
          \u0275\u0275textInterpolate(content_r3);
        }
      }
      function FormlyWrapperFormField_ng_template_12_Conditional_0_Template(rf, ctx) {
        if (rf & 1) {
          \u0275\u0275conditionalCreate(0, FormlyWrapperFormField_ng_template_12_Conditional_0_Conditional_0_Template, 1, 1, "span", 9)(1, FormlyWrapperFormField_ng_template_12_Conditional_0_Conditional_1_Template, 2, 1, "ng-container");
        }
        if (rf & 2) {
          const allowHtml_r4 = \u0275\u0275nextContext().allowHtml;
          \u0275\u0275conditional(allowHtml_r4 ? 0 : 1);
        }
      }
      function FormlyWrapperFormField_ng_template_12_Conditional_1_Template(rf, ctx) {
        if (rf & 1) {
          \u0275\u0275elementContainer(0, 11);
        }
        if (rf & 2) {
          const content_r3 = \u0275\u0275nextContext().content;
          const ctx_r0 = \u0275\u0275nextContext();
          \u0275\u0275property("ngTemplateOutlet", content_r3)("ngTemplateOutletContext", \u0275\u0275pureFunction1(2, _c05, ctx_r0.field));
        }
      }
      function FormlyWrapperFormField_ng_template_12_Template(rf, ctx) {
        if (rf & 1) {
          \u0275\u0275conditionalCreate(0, FormlyWrapperFormField_ng_template_12_Conditional_0_Template, 2, 1)(1, FormlyWrapperFormField_ng_template_12_Conditional_1_Template, 1, 4, "ng-container", 11);
        }
        if (rf & 2) {
          const content_r3 = ctx.content;
          \u0275\u0275conditional(!content_r3.createEmbeddedView ? 0 : 1);
        }
      }
      return /* @__PURE__ */ \u0275\u0275defineComponent({
        type: FormlyWrapperFormField2,
        selectors: [["formly-wrapper-mat-form-field"]],
        viewQuery: function FormlyWrapperFormField_Query(rf, ctx) {
          if (rf & 1) {
            \u0275\u0275viewQuery(MatFormField, 7);
          }
          if (rf & 2) {
            let _t = void 0;
            \u0275\u0275queryRefresh(_t = \u0275\u0275loadQuery()) && (ctx.formField = _t.first);
          }
        },
        standalone: false,
        features: [\u0275\u0275InheritDefinitionFeature],
        decls: 14,
        vars: 13,
        consts: [["fieldComponent", ""], ["stringOrTemplate", ""], [3, "hideRequiredMarker", "floatLabel", "appearance", "subscriptSizing", "color"], ["matTextPrefix", "", 3, "ngTemplateOutlet", "ngTemplateOutletContext"], ["matPrefix", "", 3, "ngTemplateOutlet", "ngTemplateOutletContext"], ["matTextSuffix", "", 3, "ngTemplateOutlet", "ngTemplateOutletContext"], ["matSuffix", "", 3, "ngTemplateOutlet", "ngTemplateOutletContext"], [3, "field"], ["align", "end"], [3, "innerHTML"], ["aria-hidden", "true", 1, "mat-form-field-required-marker", "mat-mdc-form-field-required-marker"], [3, "ngTemplateOutlet", "ngTemplateOutletContext"]],
        template: function FormlyWrapperFormField_Template(rf, ctx) {
          if (rf & 1) {
            \u0275\u0275elementStart(0, "mat-form-field", 2);
            \u0275\u0275elementContainer(1, null, 0);
            \u0275\u0275conditionalCreate(3, FormlyWrapperFormField_Conditional_3_Template, 4, 2, "mat-label");
            \u0275\u0275conditionalCreate(4, FormlyWrapperFormField_Conditional_4_Template, 1, 4, "ng-container", 3);
            \u0275\u0275conditionalCreate(5, FormlyWrapperFormField_Conditional_5_Template, 1, 4, "ng-container", 4);
            \u0275\u0275conditionalCreate(6, FormlyWrapperFormField_Conditional_6_Template, 1, 4, "ng-container", 5);
            \u0275\u0275conditionalCreate(7, FormlyWrapperFormField_Conditional_7_Template, 1, 4, "ng-container", 6);
            \u0275\u0275elementStart(8, "mat-error");
            \u0275\u0275element(9, "formly-validation-message", 7);
            \u0275\u0275elementEnd();
            \u0275\u0275conditionalCreate(10, FormlyWrapperFormField_Conditional_10_Template, 2, 5, "mat-hint");
            \u0275\u0275conditionalCreate(11, FormlyWrapperFormField_Conditional_11_Template, 2, 4, "mat-hint", 8);
            \u0275\u0275elementEnd();
            \u0275\u0275template(12, FormlyWrapperFormField_ng_template_12_Template, 2, 1, "ng-template", null, 1, \u0275\u0275templateRefExtractor);
          }
          if (rf & 2) {
            let tmp_13_0 = void 0;
            let tmp_14_0 = void 0;
            \u0275\u0275property("hideRequiredMarker", true)("floatLabel", ctx.props.floatLabel)("appearance", ctx.props.appearance)("subscriptSizing", ctx.props.subscriptSizing ?? (ctx.field.validation?.showAllErrors ? "dynamic" : void 0))("color", ctx.props.color ?? "primary");
            \u0275\u0275advance(3);
            \u0275\u0275conditional(ctx.props.label && ctx.props.hideLabel !== true ? 3 : -1);
            \u0275\u0275advance();
            \u0275\u0275conditional(ctx.props.textPrefix ? 4 : -1);
            \u0275\u0275advance();
            \u0275\u0275conditional(ctx.props.prefix ? 5 : -1);
            \u0275\u0275advance();
            \u0275\u0275conditional(ctx.props.textSuffix ? 6 : -1);
            \u0275\u0275advance();
            \u0275\u0275conditional(ctx.props.suffix ? 7 : -1);
            \u0275\u0275advance(2);
            \u0275\u0275property("field", ctx.field);
            \u0275\u0275advance();
            \u0275\u0275conditional((tmp_13_0 = ctx.props.description || ctx.props.hintStart) ? 10 : -1, tmp_13_0);
            \u0275\u0275advance();
            \u0275\u0275conditional((tmp_14_0 = ctx.props.hintEnd) ? 11 : -1, tmp_14_0);
          }
        },
        dependencies: [NgTemplateOutlet, MatFormField, MatLabel, MatHint, MatError, MatPrefix, MatSuffix, LegacyFormlyValidationMessage],
        styles: ["formly-wrapper-mat-form-field .mat-mdc-form-field,formly-wrapper-mat-form-field .mat-form-field{width:100%}\n"],
        encapsulation: 2
      });
    })();
  }
};
(() => {
  (typeof ngDevMode === "undefined" || ngDevMode) && setClassMetadata(FormlyWrapperFormField, [{
    type: Component,
    args: [{
      selector: "formly-wrapper-mat-form-field",
      template: `
    <!-- fix https://github.com/angular/material2/pull/7083 by setting width to 100% -->
    <mat-form-field
      [hideRequiredMarker]="true"
      [floatLabel]="props.floatLabel"
      [appearance]="props.appearance"
      [subscriptSizing]="props.subscriptSizing ?? (field.validation?.showAllErrors ? 'dynamic' : undefined)"
      [color]="props.color ?? 'primary'"
    >
      <ng-container #fieldComponent></ng-container>
      @if (props.label && props.hideLabel !== true) {
        <mat-label>
          @if (props.allowHtml) {
            <span [innerHTML]="props.label"></span>
          } @else {
            {{ props.label }}
          }
          @if (props.required && props.hideRequiredMarker !== true) {
            <span aria-hidden="true" class="mat-form-field-required-marker mat-mdc-form-field-required-marker">*</span>
          }
        </mat-label>
      }

      @if (props.textPrefix) {
        <ng-container
          matTextPrefix
          [ngTemplateOutlet]="props.textPrefix"
          [ngTemplateOutletContext]="{ field: field }"
        ></ng-container>
      }

      @if (props.prefix) {
        <ng-container
          matPrefix
          [ngTemplateOutlet]="props.prefix"
          [ngTemplateOutletContext]="{ field: field }"
        ></ng-container>
      }

      @if (props.textSuffix) {
        <ng-container
          matTextSuffix
          [ngTemplateOutlet]="props.textSuffix"
          [ngTemplateOutletContext]="{ field: field }"
        ></ng-container>
      }

      @if (props.suffix) {
        <ng-container
          matSuffix
          [ngTemplateOutlet]="props.suffix"
          [ngTemplateOutletContext]="{ field: field }"
        ></ng-container>
      }

      <mat-error>
        <formly-validation-message [field]="field"></formly-validation-message>
      </mat-error>

      @if (props.description || props.hintStart; as hint) {
        <mat-hint>
          <ng-container
            [ngTemplateOutlet]="stringOrTemplate"
            [ngTemplateOutletContext]="{ content: hint, allowHtml: props.allowHtml && !!props.description }"
          >
          </ng-container>
        </mat-hint>
      }

      @if (props.hintEnd; as hintEnd) {
        <mat-hint align="end">
          <ng-container [ngTemplateOutlet]="stringOrTemplate" [ngTemplateOutletContext]="{ content: hintEnd }">
          </ng-container>
        </mat-hint>
      }
    </mat-form-field>

    <ng-template #stringOrTemplate let-content="content" let-allowHtml="allowHtml">
      @if (!content.createEmbeddedView) {
        @if (allowHtml) {
          <span [innerHTML]="content"></span>
        } @else {
          <ng-container>{{ content }}</ng-container>
        }
      } @else {
        <ng-container [ngTemplateOutlet]="content" [ngTemplateOutletContext]="{ field: field }"></ng-container>
      }
    </ng-template>
  `,
      encapsulation: ViewEncapsulation.None,
      standalone: false,
      styles: ["formly-wrapper-mat-form-field .mat-mdc-form-field,formly-wrapper-mat-form-field .mat-form-field{width:100%}\n"]
    }]
  }], () => [
    { type: Renderer2 },
    { type: ElementRef },
    { type: FocusMonitor }
  ], { formField: [{
    type: ViewChild,
    args: [MatFormField, { static: true }]
  }] });
})();
function withFormlyFormField() {
  return { wrappers: [{
    name: "form-field",
    component: FormlyWrapperFormField
  }] };
}
var FormlyMatFormFieldModule = class FormlyMatFormFieldModule2 {
  static {
    this.\u0275fac = function FormlyMatFormFieldModule_Factory(__ngFactoryType__) {
      return new (__ngFactoryType__ || FormlyMatFormFieldModule2)();
    };
  }
  static {
    this.\u0275mod = /* @__PURE__ */ \u0275\u0275defineNgModule({
      type: FormlyMatFormFieldModule2,
      declarations: [FormlyWrapperFormField],
      imports: [CommonModule, ReactiveFormsModule, MatFormFieldModule, FormlyModule]
    });
  }
  static {
    this.\u0275inj = /* @__PURE__ */ \u0275\u0275defineInjector({
      imports: [CommonModule, ReactiveFormsModule, MatFormFieldModule, FormlyModule.forChild(withFormlyFormField())]
    });
  }
};
(() => {
  (typeof ngDevMode === "undefined" || ngDevMode) && setClassMetadata(FormlyMatFormFieldModule, [{
    type: NgModule,
    args: [{
      declarations: [FormlyWrapperFormField],
      imports: [
        CommonModule,
        ReactiveFormsModule,
        MatFormFieldModule,
        FormlyModule.forChild(withFormlyFormField())
      ],
      schemas: [NO_ERRORS_SCHEMA]
    }]
  }], null, null);
})();
var FieldType3 = class FieldType4 extends FieldType {
  constructor() {
    super(...arguments);
    this.errorStateMatcher = { isErrorState: () => this.field && this.showError };
    this.stateChanges = new Subject();
    this._errorState = false;
    this._focused = false;
  }
  set matPrefix(prefix) {
    if (prefix) this.props.prefix = prefix;
  }
  set matTextPrefix(textPrefix) {
    if (textPrefix) this.props.textPrefix = textPrefix;
  }
  set matSuffix(suffix) {
    if (suffix) this.props.suffix = suffix;
  }
  set matTextSuffix(textSuffix) {
    if (textSuffix) this.props.textSuffix = textSuffix;
  }
  set _controls(controls) {
    this.attachControl(controls.length === 1 ? controls.first : this);
  }
  ngOnDestroy() {
    delete this.formField?._control;
    this.stateChanges.complete();
  }
  setDescribedByIds(_ids) {
  }
  onContainerClick(_event) {
    this.field.focus = true;
    this.stateChanges.next();
  }
  get errorState() {
    const showError = this.options.showError(this);
    if (showError !== this._errorState) {
      this._errorState = showError;
      this.stateChanges.next();
    }
    return showError;
  }
  get controlType() {
    if (this.props.type) return this.props.type;
    const type = this.field.type;
    return type instanceof Type ? type.prototype.constructor.name : type;
  }
  get focused() {
    const focused = !!this.field.focus && !this.disabled;
    if (focused !== this._focused) {
      this._focused = focused;
      this.stateChanges.next();
    }
    return focused;
  }
  get disabled() {
    return !!this.props.disabled;
  }
  get required() {
    return !!this.props.required;
  }
  get placeholder() {
    return this.props.placeholder || "";
  }
  get shouldPlaceholderFloat() {
    return this.shouldLabelFloat;
  }
  get value() {
    return this.formControl?.value;
  }
  set value(value) {
    this.formControl?.patchValue(value);
  }
  get ngControl() {
    return this.formControl;
  }
  get empty() {
    return this.value == null || this.value === "";
  }
  get shouldLabelFloat() {
    return this.focused || !this.empty;
  }
  get formField() {
    return this.field?._formField;
  }
  attachControl(control) {
    if (this.formField && control !== this.formField._control) {
      this.formField._control = control;
      const ngControl = control?.ngControl;
      if (ngControl?.valueAccessor?.hasOwnProperty("_formField")) ngControl.valueAccessor["_formField"] = this.formField;
      if (ngControl?.valueAccessor?.hasOwnProperty("_parentFormField")) ngControl.valueAccessor["_parentFormField"] = this.formField;
      [
        "prefix",
        "suffix",
        "textPrefix",
        "textSuffix"
      ].forEach((type) => observe(this.field, ["props", type], ({ currentValue }) => currentValue && Promise.resolve().then(() => {
        this.options.detectChanges(this.field);
      })));
      const setDescribedByIds = control.setDescribedByIds.bind(control);
      control.setDescribedByIds = (ids) => {
        setTimeout(() => setDescribedByIds(ids));
      };
    }
  }
  static {
    this.\u0275fac = /* @__PURE__ */ (() => {
      let \u0275FieldType_BaseFactory = void 0;
      return function FieldType_Factory(__ngFactoryType__) {
        return (\u0275FieldType_BaseFactory || (\u0275FieldType_BaseFactory = \u0275\u0275getInheritedFactory(FieldType4)))(__ngFactoryType__ || FieldType4);
      };
    })();
  }
  static {
    this.\u0275dir = /* @__PURE__ */ (function() {
      const _c05 = ["matPrefix"];
      const _c15 = ["matTextPrefix"];
      const _c24 = ["matSuffix"];
      const _c33 = ["matTextSuffix"];
      return /* @__PURE__ */ \u0275\u0275defineDirective({
        type: FieldType4,
        viewQuery: function FieldType_Query(rf, ctx) {
          if (rf & 1) {
            \u0275\u0275viewQuery(_c05, 5)(_c15, 5)(_c24, 5)(_c33, 5)(MatFormFieldControl, 5);
          }
          if (rf & 2) {
            let _t = void 0;
            \u0275\u0275queryRefresh(_t = \u0275\u0275loadQuery()) && (ctx.matPrefix = _t.first);
            \u0275\u0275queryRefresh(_t = \u0275\u0275loadQuery()) && (ctx.matTextPrefix = _t.first);
            \u0275\u0275queryRefresh(_t = \u0275\u0275loadQuery()) && (ctx.matSuffix = _t.first);
            \u0275\u0275queryRefresh(_t = \u0275\u0275loadQuery()) && (ctx.matTextSuffix = _t.first);
            \u0275\u0275queryRefresh(_t = \u0275\u0275loadQuery()) && (ctx._controls = _t);
          }
        },
        features: [\u0275\u0275InheritDefinitionFeature]
      });
    })();
  }
};
(() => {
  (typeof ngDevMode === "undefined" || ngDevMode) && setClassMetadata(FieldType3, [{ type: Directive }], null, {
    matPrefix: [{
      type: ViewChild,
      args: ["matPrefix"]
    }],
    matTextPrefix: [{
      type: ViewChild,
      args: ["matTextPrefix"]
    }],
    matSuffix: [{
      type: ViewChild,
      args: ["matSuffix"]
    }],
    matTextSuffix: [{
      type: ViewChild,
      args: ["matTextSuffix"]
    }],
    _controls: [{
      type: ViewChildren,
      args: [MatFormFieldControl]
    }]
  });
})();

// node_modules/@ngx-formly/material/fesm2022/ngx-formly-material-input.mjs
var FormlyFieldInput = class FormlyFieldInput2 extends FieldType3 {
  get type() {
    return this.props.type || "text";
  }
  static {
    this.\u0275fac = /* @__PURE__ */ (() => {
      let \u0275FormlyFieldInput_BaseFactory = void 0;
      return function FormlyFieldInput_Factory(__ngFactoryType__) {
        return (\u0275FormlyFieldInput_BaseFactory || (\u0275FormlyFieldInput_BaseFactory = \u0275\u0275getInheritedFactory(FormlyFieldInput2)))(__ngFactoryType__ || FormlyFieldInput2);
      };
    })();
  }
  static {
    this.\u0275cmp = /* @__PURE__ */ (function() {
      function FormlyFieldInput_Conditional_0_Template(rf, ctx) {
        if (rf & 1) {
          \u0275\u0275elementStart(0, "input", 0);
          \u0275\u0275controlCreate();
          \u0275\u0275elementEnd();
        }
        if (rf & 2) {
          const ctx_r0 = \u0275\u0275nextContext();
          \u0275\u0275property("id", ctx_r0.id)("name", ctx_r0.field.name)("type", ctx_r0.type || "text")("readonly", ctx_r0.props.readonly)("required", ctx_r0.required)("errorStateMatcher", ctx_r0.errorStateMatcher)("formControl", ctx_r0.formControl)("formlyAttributes", ctx_r0.field)("tabIndex", ctx_r0.props.tabindex)("placeholder", ctx_r0.props.placeholder);
          \u0275\u0275control();
        }
      }
      function FormlyFieldInput_Conditional_1_Template(rf, ctx) {
        if (rf & 1) {
          \u0275\u0275elementStart(0, "input", 1);
          \u0275\u0275controlCreate();
          \u0275\u0275elementEnd();
        }
        if (rf & 2) {
          const ctx_r0 = \u0275\u0275nextContext();
          \u0275\u0275property("id", ctx_r0.id)("name", ctx_r0.field.name)("readonly", ctx_r0.props.readonly)("required", ctx_r0.required)("errorStateMatcher", ctx_r0.errorStateMatcher)("formControl", ctx_r0.formControl)("formlyAttributes", ctx_r0.field)("tabIndex", ctx_r0.props.tabindex)("placeholder", ctx_r0.props.placeholder);
          \u0275\u0275control();
        }
      }
      return /* @__PURE__ */ \u0275\u0275defineComponent({
        type: FormlyFieldInput2,
        selectors: [["formly-field-mat-input"]],
        standalone: false,
        features: [\u0275\u0275InheritDefinitionFeature],
        decls: 2,
        vars: 1,
        consts: [["matInput", "", 3, "id", "name", "type", "readonly", "required", "errorStateMatcher", "formControl", "formlyAttributes", "tabIndex", "placeholder"], ["matInput", "", "type", "number", 3, "id", "name", "readonly", "required", "errorStateMatcher", "formControl", "formlyAttributes", "tabIndex", "placeholder"]],
        template: function FormlyFieldInput_Template(rf, ctx) {
          if (rf & 1) {
            \u0275\u0275conditionalCreate(0, FormlyFieldInput_Conditional_0_Template, 1, 10, "input", 0)(1, FormlyFieldInput_Conditional_1_Template, 1, 9, "input", 1);
          }
          if (rf & 2) {
            \u0275\u0275conditional(ctx.type !== "number" ? 0 : 1);
          }
        },
        dependencies: [DefaultValueAccessor, NumberValueAccessor, NgControlStatus, RequiredValidator, FormControlDirective, MatInput, LegacyFormlyAttributes],
        encapsulation: 2
      });
    })();
  }
};
(() => {
  (typeof ngDevMode === "undefined" || ngDevMode) && setClassMetadata(FormlyFieldInput, [{
    type: Component,
    args: [{
      selector: "formly-field-mat-input",
      template: `
    @if (type !== 'number') {
      <input
        matInput
        [id]="id"
        [name]="field.name"
        [type]="type || 'text'"
        [readonly]="props.readonly"
        [required]="required"
        [errorStateMatcher]="errorStateMatcher"
        [formControl]="formControl"
        [formlyAttributes]="field"
        [tabIndex]="props.tabindex"
        [placeholder]="props.placeholder"
      />
    } @else {
      <input
        matInput
        [id]="id"
        [name]="field.name"
        type="number"
        [readonly]="props.readonly"
        [required]="required"
        [errorStateMatcher]="errorStateMatcher"
        [formControl]="formControl"
        [formlyAttributes]="field"
        [tabIndex]="props.tabindex"
        [placeholder]="props.placeholder"
      />
    }
  `,
      changeDetection: ChangeDetectionStrategy.OnPush,
      standalone: false
    }]
  }], null, null);
})();
function withFormlyFieldInput() {
  return { types: [
    {
      name: "input",
      component: FormlyFieldInput,
      wrappers: ["form-field"]
    },
    {
      name: "string",
      extends: "input"
    },
    {
      name: "number",
      extends: "input",
      defaultOptions: { props: { type: "number" } }
    },
    {
      name: "integer",
      extends: "input",
      defaultOptions: { props: { type: "number" } }
    }
  ] };
}
var FormlyMatInputModule = class FormlyMatInputModule2 {
  static {
    this.\u0275fac = function FormlyMatInputModule_Factory(__ngFactoryType__) {
      return new (__ngFactoryType__ || FormlyMatInputModule2)();
    };
  }
  static {
    this.\u0275mod = /* @__PURE__ */ \u0275\u0275defineNgModule({
      type: FormlyMatInputModule2,
      declarations: [FormlyFieldInput],
      imports: [CommonModule, ReactiveFormsModule, MatInputModule, FormlyMatFormFieldModule, FormlyModule]
    });
  }
  static {
    this.\u0275inj = /* @__PURE__ */ \u0275\u0275defineInjector({
      imports: [CommonModule, ReactiveFormsModule, MatInputModule, FormlyMatFormFieldModule, FormlyModule.forChild(withFormlyFieldInput())]
    });
  }
};
(() => {
  (typeof ngDevMode === "undefined" || ngDevMode) && setClassMetadata(FormlyMatInputModule, [{
    type: NgModule,
    args: [{
      declarations: [FormlyFieldInput],
      imports: [
        CommonModule,
        ReactiveFormsModule,
        MatInputModule,
        FormlyMatFormFieldModule,
        FormlyModule.forChild(withFormlyFieldInput())
      ]
    }]
  }], null, null);
})();

// libs/shared/form/util/src/providers/with-select-panel-width.ts
function withSelectPanelWidth() {
  return {
    types: [{ name: "select", defaultOptions: { props: { panelWidth: "auto" } } }]
  };
}

// libs/shared/form/util/src/tokens/form-disable.token.ts
var FORM_DISABLE_TOKEN = new InjectionToken("FORM_DISABLE_TOKEN", {
  providedIn: "root",
  factory: () => signal(false)
});

// libs/shared/form/util/src/validations/validators/phone.validator.ts
function phoneValidator(control) {
  const phoneRegex = /^[6-9]\d{8}$/;
  return !control.value || phoneRegex.test(control.value) ? null : { phone: true };
}

// libs/shared/form/util/src/validations/validators/url.validator.ts
function urlValidator(control) {
  const urlRegex = /^(?:http(s)?:\/\/)?[\w.-]+(?:\.[\w.-]+)+[\w\-._~:/?#[\]@!$&'()*+,;=.]+$/;
  return !control.value || urlRegex.test(control.value) ? null : { url: true };
}

// libs/shared/form/util/src/validations/validators-message.ts
function registerValidatorsMessageExtension() {
  const locale = inject(LOCALE_ID);
  return {
    validationMessages: [
      {
        name: "required",
        message() {
          switch (locale) {
            case "ca-ES":
              return "camp obligatori";
            case "es-ES":
              return "campo obligatorio";
            default:
              return "required field";
          }
        }
      },
      {
        name: "email",
        message() {
          switch (locale) {
            case "ca-ES":
              return "email no v\xE0lid";
            case "es-ES":
              return "email no v\xE1lido";
            default:
              return "invalid email";
          }
        }
      },
      {
        name: "minLength",
        message(_, config) {
          switch (locale) {
            case "ca-ES":
              return `m\xEDnim ${config.props?.minLength} car\xE0cters`;
            case "es-ES":
              return `m\xEDnimo ${config.props?.minLength} caracteres`;
            default:
              return `minimum ${config.props?.minLength} characters`;
          }
        }
      },
      {
        name: "maxLength",
        message(_, config) {
          switch (locale) {
            case "ca-ES":
              return `m\xE0xim ${config.props?.maxLength} car\xE0cters`;
            case "es-ES":
              return `m\xE1ximo ${config.props?.maxLength} caracteres`;
            default:
              return `maximum ${config.props?.maxLength} characters`;
          }
        }
      },
      {
        name: "min",
        message(_, config) {
          switch (locale) {
            case "ca-ES":
              return `valor m\xEDnim ${config.props?.min}`;
            case "es-ES":
              return `valor m\xEDnimo ${config.props?.min}`;
            default:
              return `minimum value ${config.props?.min}`;
          }
        }
      },
      {
        name: "max",
        message(_, config) {
          switch (locale) {
            case "ca-ES":
              return `valor m\xE0xim ${config.props?.max}`;
            case "es-ES":
              return `valor m\xE1ximo ${config.props?.max}`;
            default:
              return `maximum value ${config.props?.max}`;
          }
        }
      },
      {
        name: "url",
        message() {
          switch (locale) {
            case "ca-ES":
              return `URL no v\xE0lida`;
            case "es-ES":
              return `URL no v\xE1lida`;
            default:
              return `invalid URL`;
          }
        }
      },
      {
        name: "phone",
        message() {
          switch (locale) {
            case "ca-ES":
              return `tel\xE8fon no v\xE0lid`;
            case "es-ES":
              return `tel\xE9fono no v\xE1lido`;
            default:
              return `invalid phone`;
          }
        }
      }
    ]
  };
}

// libs/shared/form/feature/src/lib/shared-form-feature.component.ts
var _c02 = [[["", 8, "extra-links"]]];
var _c12 = [".extra-links"];
var SharedFormFeatureComponent = class _SharedFormFeatureComponent {
  fields = input.required(
    ...ngDevMode ? [{ debugName: "fields" }] : (
      /* istanbul ignore next */
      []
    )
  );
  model = input(
    null,
    ...ngDevMode ? [{ debugName: "model" }] : (
      /* istanbul ignore next */
      []
    )
  );
  submitConfig = input(
    null,
    ...ngDevMode ? [{ debugName: "submitConfig" }] : (
      /* istanbul ignore next */
      []
    )
  );
  autoFocus = input(
    false,
    ...ngDevMode ? [{ debugName: "autoFocus" }] : (
      /* istanbul ignore next */
      []
    )
  );
  disableForm = input(
    false,
    ...ngDevMode ? [{ debugName: "disableForm" }] : (
      /* istanbul ignore next */
      []
    )
  );
  // Truthy value forces a full form + model reset; bind a counter to re-trigger on demand.
  resetForm = input(
    false,
    ...ngDevMode ? [{ debugName: "resetForm" }] : (
      /* istanbul ignore next */
      []
    )
  );
  changeEvent = output();
  temporaryChangeEvent = output();
  pendingChangesEvent = output();
  validChange = output();
  #submitted = signal(
    false,
    ...ngDevMode ? [{ debugName: "#submitted" }] : (
      /* istanbul ignore next */
      []
    )
  );
  formSubmitConfig = linkedSignal(__spreadProps(__spreadValues({}, ngDevMode ? { debugName: "formSubmitConfig" } : (
    /* istanbul ignore next */
    {}
  )), {
    source: this.submitConfig,
    computation: (newConfig) => {
      return __spreadValues({
        emitOnChange: false,
        submitAvailable: true,
        disableOnSubmit: false
      }, newConfig);
    }
  }));
  // Clone incoming model to avoid mutating a readonly object provided by callers (e.g., store/state)
  mutableModel = linkedSignal(__spreadProps(__spreadValues({}, ngDevMode ? { debugName: "mutableModel" } : (
    /* istanbul ignore next */
    {}
  )), {
    source: this.model,
    computation: (m) => m ? deepClone(m) : m
  }));
  form = new FormGroup({});
  options = {};
  #elementRef = inject(ElementRef);
  #formDisableToken = inject(FORM_DISABLE_TOKEN);
  #firstInput = signal(
    null,
    ...ngDevMode ? [{ debugName: "#firstInput" }] : (
      /* istanbul ignore next */
      []
    )
  );
  formGroupDirective = viewChild(
    FormGroupDirective,
    ...ngDevMode ? [{ debugName: "formGroupDirective" }] : (
      /* istanbul ignore next */
      []
    )
  );
  #statusChangesSubscription;
  resetFormEffect = effect(
    () => {
      if (this.resetForm()) {
        this.#resetFormStatus(true);
      }
    },
    ...ngDevMode ? [{ debugName: "resetFormEffect" }] : (
      /* istanbul ignore next */
      []
    )
  );
  constructor() {
    effect(() => {
      const isDisabled = this.#formDisableToken() || this.disableForm();
      const autoFocusEnabled = this.autoFocus();
      const firstInput = this.#firstInput();
      if (isDisabled) {
        this.form.disable({ emitEvent: false });
      } else {
        this.form.enable({ emitEvent: false });
        if (autoFocusEnabled && firstInput) {
          setTimeout(() => {
            firstInput.focus();
            this.#resetFormStatus();
          }, 0);
        }
      }
    });
  }
  ngAfterViewInit() {
    this.#resetFormStatus();
    this.#submitted.set(false);
    this.#firstInput.set(this.#elementRef.nativeElement.querySelector('input:not([type="hidden"]):not([readonly])'));
    this.validChange.emit(this.form.valid);
    this.#statusChangesSubscription = this.form.statusChanges.subscribe(() => {
      this.validChange.emit(this.form.valid);
    });
  }
  onSubmit(event) {
    event.preventDefault();
    event.stopPropagation();
    if (this.form.invalid && !this.formSubmitConfig().emitInvalid) {
      this.#revealErrors();
      return;
    }
    this.#emitChange(this.form.value);
  }
  ngOnDestroy() {
    this.#statusChangesSubscription?.unsubscribe();
  }
  onModelChange(model) {
    if (this.#submitted()) {
      return;
    }
    this.pendingChangesEvent.emit(this.form.dirty);
    if (!this.formSubmitConfig().submitAvailable) {
      this.#emitChange(model ?? this.form.value);
    }
    if (this.formSubmitConfig().emitOnChange && (this.form.valid || this.formSubmitConfig().emitInvalid)) {
      this.temporaryChangeEvent.emit(model);
    }
  }
  submitDisabled() {
    return this.form.invalid || !this.formSubmitConfig().enabledByDefault && this.form.untouched;
  }
  #emitChange(model) {
    if (this.form.valid || this.formSubmitConfig().emitInvalid) {
      if (this.formSubmitConfig().disableOnSubmit) {
        this.form.disable({ emitEvent: false });
        this.#submitted.set(true);
      }
      this.pendingChangesEvent.emit(false);
      this.changeEvent.emit(model ?? this.form.value);
      this.#submitted.set(false);
      this.#resetFormStatus();
    }
  }
  /**
   * Shows the message of every invalid field and moves the focus to the first one.
   * A submit that cannot go through then says why where the user is looking.
   */
  #revealErrors() {
    this.form.markAllAsTouched();
    this.#elementRef.nativeElement.querySelector("input.ng-invalid, textarea.ng-invalid, select.ng-invalid")?.focus();
  }
  #resetFormStatus(forceReset = false) {
    this.form.markAsUntouched();
    this.form.markAsPristine();
    if (this.form.disabled) {
      this.form.enable();
    }
    if (forceReset || this.formSubmitConfig().resetOnSubmit) {
      this.mutableModel.set(null);
      const formGroupDirective = this.formGroupDirective();
      if (formGroupDirective) {
        formGroupDirective.resetForm({});
      } else {
        this.form.reset({});
      }
    }
  }
  static \u0275fac = function SharedFormFeatureComponent_Factory(__ngFactoryType__) {
    return new (__ngFactoryType__ || _SharedFormFeatureComponent)();
  };
  static \u0275cmp = /* @__PURE__ */ \u0275\u0275defineComponent({ type: _SharedFormFeatureComponent, selectors: [["plastik-shared-form-feature"]], viewQuery: function SharedFormFeatureComponent_Query(rf, ctx) {
    if (rf & 1) {
      \u0275\u0275viewQuerySignal(ctx.formGroupDirective, FormGroupDirective, 5);
    }
    if (rf & 2) {
      \u0275\u0275queryAdvance();
    }
  }, hostAttrs: [1, "w-full"], inputs: { fields: [1, "fields"], model: [1, "model"], submitConfig: [1, "submitConfig"], autoFocus: [1, "autoFocus"], disableForm: [1, "disableForm"], resetForm: [1, "resetForm"] }, outputs: { changeEvent: "changeEvent", temporaryChangeEvent: "temporaryChangeEvent", pendingChangesEvent: "pendingChangesEvent", validChange: "validChange" }, ngContentSelectors: _c12, decls: 7, vars: 16, consts: [["novalidate", "", 1, "mt-4", "flex", "w-full", "flex-col", "gap-1", 3, "ngSubmit", "formGroup"], [1, "form-container", 3, "modelChange", "fields", "form", "model", "options"], ["mat-flat-button", "", "type", "submit", "data-test", "submit-button", "title", "Submit", 3, "disabled"]], template: function SharedFormFeatureComponent_Template(rf, ctx) {
    if (rf & 1) {
      \u0275\u0275projectionDef(_c02);
      \u0275\u0275elementStart(0, "form", 0);
      \u0275\u0275listener("ngSubmit", function SharedFormFeatureComponent_Template_form_ngSubmit_0_listener($event) {
        return ctx.onSubmit($event);
      });
      \u0275\u0275elementStart(1, "formly-form", 1);
      \u0275\u0275listener("modelChange", function SharedFormFeatureComponent_Template_formly_form_modelChange_1_listener($event) {
        return ctx.onModelChange($event);
      });
      \u0275\u0275elementEnd();
      \u0275\u0275projection(2);
      \u0275\u0275elementStart(3, "button", 2);
      \u0275\u0275pipe(4, "translate");
      \u0275\u0275text(5);
      \u0275\u0275pipe(6, "translate");
      \u0275\u0275elementEnd()();
    }
    if (rf & 2) {
      \u0275\u0275property("formGroup", ctx.form);
      \u0275\u0275advance();
      \u0275\u0275property("fields", ctx.fields())("form", ctx.form)("model", ctx.mutableModel())("options", ctx.options);
      \u0275\u0275advance(2);
      \u0275\u0275classMap(`w-full sm:w-auto ${ctx.formSubmitConfig().buttonStyle}`);
      \u0275\u0275classProp("sr-only", !ctx.formSubmitConfig().submitAvailable);
      \u0275\u0275property("disabled", !ctx.formSubmitConfig().alwaysEnabled && !ctx.form.valid);
      \u0275\u0275attribute("aria-label", \u0275\u0275pipeBind1(4, 12, ctx.formSubmitConfig().label) || "Submit");
      \u0275\u0275advance(2);
      \u0275\u0275textInterpolate1(" ", \u0275\u0275pipeBind1(6, 14, ctx.formSubmitConfig().label) || "Submit", " ");
    }
  }, dependencies: [ReactiveFormsModule, \u0275NgNoValidate, NgControlStatusGroup, FormGroupDirective, FormlyModule, LegacyFormlyForm, MatButtonModule, MatButton, MatIconModule, TranslatePipe], styles: ["\n.shared-form--%NS%extraLinks-container[_ngcontent-%COMP%]     > .extraLinks {\n  font-size: 13px;\n  gap: var(--%NS%sub);\n  display: flex;\n  align-items: center;\n  justify-content: space-between;\n  flex-direction: column;\n}\n/*# sourceMappingURL=shared-form-feature.component.css.map */"] });
};
(() => {
  (typeof ngDevMode === "undefined" || ngDevMode) && setClassMetadata(SharedFormFeatureComponent, [{
    type: Component,
    args: [{ selector: "plastik-shared-form-feature", imports: [ReactiveFormsModule, FormlyModule, MatButtonModule, MatIconModule, TranslatePipe], host: {
      class: "w-full"
    }, changeDetection: ChangeDetectionStrategy.OnPush, template: `<form
  class="mt-4 flex w-full flex-col gap-1"
  novalidate
  [formGroup]="form"
  (ngSubmit)="onSubmit($event)">
  <!-- form -->
  <formly-form
    class="form-container"
    [fields]="fields()"
    [form]="form"
    [model]="mutableModel()"
    [options]="options"
    (modelChange)="onModelChange($event)" />

  <ng-content select=".extra-links" />

  <button
    mat-flat-button
    type="submit"
    data-test="submit-button"
    title="Submit"
    [class]="\`w-full sm:w-auto \${formSubmitConfig().buttonStyle}\`"
    [class.sr-only]="!formSubmitConfig().submitAvailable"
    [disabled]="!formSubmitConfig().alwaysEnabled && !form.valid"
    [attr.aria-label]="(formSubmitConfig().label | translate) || 'Submit'">
    {{ (formSubmitConfig().label | translate) || 'Submit' }}
  </button>
</form>
`, styles: ["/* libs/shared/form/feature/src/lib/shared-form-feature.component.scss */\n.shared-form--extraLinks-container ::ng-deep > .extraLinks {\n  font-size: 13px;\n  gap: var(--sub);\n  display: flex;\n  align-items: center;\n  justify-content: space-between;\n  flex-direction: column;\n}\n/*# sourceMappingURL=shared-form-feature.component.css.map */\n"] }]
  }], () => [], { fields: [{ type: Input, args: [{ isSignal: true, alias: "fields", required: true }] }], model: [{ type: Input, args: [{ isSignal: true, alias: "model", required: false }] }], submitConfig: [{ type: Input, args: [{ isSignal: true, alias: "submitConfig", required: false }] }], autoFocus: [{ type: Input, args: [{ isSignal: true, alias: "autoFocus", required: false }] }], disableForm: [{ type: Input, args: [{ isSignal: true, alias: "disableForm", required: false }] }], resetForm: [{ type: Input, args: [{ isSignal: true, alias: "resetForm", required: false }] }], changeEvent: [{ type: Output, args: ["changeEvent"] }], temporaryChangeEvent: [{ type: Output, args: ["temporaryChangeEvent"] }], pendingChangesEvent: [{ type: Output, args: ["pendingChangesEvent"] }], validChange: [{ type: Output, args: ["validChange"] }], formGroupDirective: [{ type: ViewChild, args: [forwardRef(() => FormGroupDirective), { isSignal: true }] }] });
})();
(() => {
  (typeof ngDevMode === "undefined" || ngDevMode) && \u0275setClassDebugInfo(SharedFormFeatureComponent, { className: "SharedFormFeatureComponent", filePath: "libs/shared/form/feature/src/lib/shared-form-feature.component.ts", lineNumber: 36 });
})();

// libs/shared/form/feature/src/lib/shared-form-feature.module.ts
var SharedFormFeatureModule = class _SharedFormFeatureModule {
  static \u0275fac = function SharedFormFeatureModule_Factory(__ngFactoryType__) {
    return new (__ngFactoryType__ || _SharedFormFeatureModule)();
  };
  static \u0275mod = /* @__PURE__ */ \u0275\u0275defineNgModule({ type: _SharedFormFeatureModule });
  static \u0275inj = /* @__PURE__ */ \u0275\u0275defineInjector({ imports: [SharedFormFeatureComponent, FormlyModule] });
};
(() => {
  (typeof ngDevMode === "undefined" || ngDevMode) && setClassMetadata(SharedFormFeatureModule, [{
    type: NgModule,
    args: [{
      imports: [SharedFormFeatureComponent, FormlyModule],
      exports: [SharedFormFeatureComponent]
    }]
  }], null, null);
})();

// node_modules/@ngx-formly/material/fesm2022/ngx-formly-material-textarea.mjs
var FormlyFieldTextArea = class FormlyFieldTextArea2 extends FieldType3 {
  constructor() {
    super(...arguments);
    this.defaultOptions = { props: {
      cols: 1,
      rows: 1
    } };
  }
  static {
    this.\u0275fac = /* @__PURE__ */ (() => {
      let \u0275FormlyFieldTextArea_BaseFactory = void 0;
      return function FormlyFieldTextArea_Factory(__ngFactoryType__) {
        return (\u0275FormlyFieldTextArea_BaseFactory || (\u0275FormlyFieldTextArea_BaseFactory = \u0275\u0275getInheritedFactory(FormlyFieldTextArea2)))(__ngFactoryType__ || FormlyFieldTextArea2);
      };
    })();
  }
  static {
    this.\u0275cmp = /* @__PURE__ */ \u0275\u0275defineComponent({
      type: FormlyFieldTextArea2,
      selectors: [["formly-field-mat-textarea"]],
      standalone: false,
      features: [\u0275\u0275ProvidersFeature([{
        provide: MAT_INPUT_VALUE_ACCESSOR,
        useExisting: FormlyFieldTextArea2
      }]), \u0275\u0275InheritDefinitionFeature],
      decls: 1,
      vars: 16,
      consts: [["matInput", "", 3, "id", "name", "readonly", "required", "formControl", "errorStateMatcher", "cols", "rows", "formlyAttributes", "placeholder", "tabindex", "cdkTextareaAutosize", "cdkAutosizeMinRows", "cdkAutosizeMaxRows"]],
      template: function FormlyFieldTextArea_Template(rf, ctx) {
        if (rf & 1) {
          \u0275\u0275elementStart(0, "textarea", 0);
          \u0275\u0275controlCreate();
          \u0275\u0275elementEnd();
        }
        if (rf & 2) {
          \u0275\u0275classProp("cdk-textarea-autosize", ctx.props.autosize);
          \u0275\u0275property("id", ctx.id)("name", ctx.field.name)("readonly", ctx.props.readonly)("required", ctx.required)("formControl", ctx.formControl)("errorStateMatcher", ctx.errorStateMatcher)("cols", ctx.props.cols)("rows", ctx.props.rows)("formlyAttributes", ctx.field)("placeholder", ctx.props.placeholder)("tabindex", ctx.props.tabindex)("cdkTextareaAutosize", ctx.props.autosize)("cdkAutosizeMinRows", ctx.props.autosizeMinRows)("cdkAutosizeMaxRows", ctx.props.autosizeMaxRows);
          \u0275\u0275control();
        }
      },
      dependencies: [DefaultValueAccessor, NgControlStatus, RequiredValidator, FormControlDirective, MatInput, CdkTextareaAutosize, LegacyFormlyAttributes],
      encapsulation: 2
    });
  }
};
(() => {
  (typeof ngDevMode === "undefined" || ngDevMode) && setClassMetadata(FormlyFieldTextArea, [{
    type: Component,
    args: [{
      selector: "formly-field-mat-textarea",
      template: `
    <textarea
      matInput
      [id]="id"
      [name]="field.name"
      [readonly]="props.readonly"
      [required]="required"
      [formControl]="formControl"
      [errorStateMatcher]="errorStateMatcher"
      [cols]="props.cols"
      [rows]="props.rows"
      [formlyAttributes]="field"
      [placeholder]="props.placeholder"
      [tabindex]="props.tabindex"
      [cdkTextareaAutosize]="props.autosize"
      [cdkAutosizeMinRows]="props.autosizeMinRows"
      [cdkAutosizeMaxRows]="props.autosizeMaxRows"
      [class.cdk-textarea-autosize]="props.autosize"
    ></textarea>
  `,
      providers: [{
        provide: MAT_INPUT_VALUE_ACCESSOR,
        useExisting: FormlyFieldTextArea
      }],
      changeDetection: ChangeDetectionStrategy.OnPush,
      standalone: false
    }]
  }], null, null);
})();
function withFormlyFieldTextArea() {
  return { types: [{
    name: "textarea",
    component: FormlyFieldTextArea,
    wrappers: ["form-field"]
  }] };
}
var FormlyMatTextAreaModule = class FormlyMatTextAreaModule2 {
  static {
    this.\u0275fac = function FormlyMatTextAreaModule_Factory(__ngFactoryType__) {
      return new (__ngFactoryType__ || FormlyMatTextAreaModule2)();
    };
  }
  static {
    this.\u0275mod = /* @__PURE__ */ \u0275\u0275defineNgModule({
      type: FormlyMatTextAreaModule2,
      declarations: [FormlyFieldTextArea],
      imports: [CommonModule, ReactiveFormsModule, MatInputModule, FormlyMatFormFieldModule, FormlyModule]
    });
  }
  static {
    this.\u0275inj = /* @__PURE__ */ \u0275\u0275defineInjector({
      imports: [CommonModule, ReactiveFormsModule, MatInputModule, FormlyMatFormFieldModule, FormlyModule.forChild(withFormlyFieldTextArea())]
    });
  }
};
(() => {
  (typeof ngDevMode === "undefined" || ngDevMode) && setClassMetadata(FormlyMatTextAreaModule, [{
    type: NgModule,
    args: [{
      declarations: [FormlyFieldTextArea],
      imports: [
        CommonModule,
        ReactiveFormsModule,
        MatInputModule,
        FormlyMatFormFieldModule,
        FormlyModule.forChild(withFormlyFieldTextArea())
      ]
    }]
  }], null, null);
})();

// node_modules/@ngx-formly/core/fesm2022/ngx-formly-core-select.mjs
var optionSources = /* @__PURE__ */ new WeakMap();
var FormlySelectOptionsPipe = class FormlySelectOptionsPipe2 {
  static \u0275getOptionSources(options) {
    return optionSources.get(options) ?? options;
  }
  transform(options, field) {
    if (isObservable(options)) {
      this.dispose();
      return options.pipe(map((value) => this.transformOptions(value, field)));
    }
    return this.observableOf(options, field).pipe(scan((previous, value) => {
      const mapped = this.transformOptions(value, field);
      if ((field?.props || field?.templateOptions)?.mapProp) {
        const sources = [];
        value?.forEach((option) => sources.push(option));
        optionSources.set(mapped, new Set(sources).size === sources.length ? sources.slice() : sources.map((_, i) => i));
        return mapped;
      }
      return mapped.map((option, i) => sameOption(previous[i], option) ? previous[i] : option);
    }, []));
  }
  ngOnDestroy() {
    this.dispose();
  }
  transformOptions(options, field) {
    const to = this.transformSelectProps(field);
    const opts = [];
    const groups = {};
    options?.forEach((option) => {
      if (to.mapProp) {
        const mapped = to.mapProp(option);
        opts.push(mapped);
      } else {
        const o = this.transformOption(option, to);
        if (o.group) {
          const id2 = groups[o.label];
          if (id2 === void 0) groups[o.label] = opts.push(o) - 1;
          else o.group.forEach((o2) => opts[id2].group.push(o2));
        } else opts.push(o);
      }
    });
    return opts;
  }
  transformOption(option, props2) {
    const group = props2.groupProp(option);
    if (Array.isArray(group)) return {
      label: props2.labelProp(option),
      group: group.map((opt) => this.transformOption(opt, props2))
    };
    const result = {
      label: props2.labelProp(option),
      value: props2.valueProp(option),
      disabled: !!props2.disabledProp(option)
    };
    if (group) return {
      label: group,
      group: [result]
    };
    return result;
  }
  transformSelectProps(field) {
    const props2 = field?.props || field?.templateOptions || {};
    const selectPropFn = (prop) => typeof prop === "function" ? prop : (o) => o[prop];
    return {
      groupProp: selectPropFn(props2.groupProp || "group"),
      labelProp: selectPropFn(props2.labelProp || "label"),
      valueProp: selectPropFn(props2.valueProp || "value"),
      disabledProp: selectPropFn(props2.disabledProp || "disabled"),
      mapProp: props2.mapProp
    };
  }
  dispose() {
    if (this._options) {
      this._options.complete();
      this._options = null;
    }
    if (this._subscription) {
      this._subscription.unsubscribe();
      this._subscription = null;
    }
  }
  observableOf(options, f) {
    this.dispose();
    if (f && f.options && f.options.fieldChanges) {
      const formOptions = f.options;
      const usesFieldOptions = options === f.props?.options;
      const refresh = () => {
        const current = usesFieldOptions ? f.props?.options : options;
        if (Array.isArray(current)) this._options.next(current);
      };
      this._subscription = formOptions.fieldChanges.pipe(filter(({ property, type, field }) => {
        return type === "expressionChanges" && (property.indexOf("templateOptions.options") === 0 || property.indexOf("props.options") === 0) && field === f && !("_formControlsForCheck" in formOptions) && !!this._options;
      }), tap(refresh)).subscribe();
      if (!formOptions._afterBuild) defineHiddenProp(formOptions, "_afterBuild", /* @__PURE__ */ new Set());
      formOptions._afterBuild.add(refresh);
      this._subscription.add(() => formOptions._afterBuild.delete(refresh));
    }
    this._options = new BehaviorSubject(options);
    return this._options.asObservable();
  }
  static {
    this.\u0275fac = function FormlySelectOptionsPipe_Factory(__ngFactoryType__) {
      return new (__ngFactoryType__ || FormlySelectOptionsPipe2)();
    };
  }
  static {
    this.\u0275pipe = /* @__PURE__ */ \u0275\u0275definePipe({
      name: "formlySelectOptions",
      type: FormlySelectOptionsPipe2,
      pure: true
    });
  }
};
(() => {
  (typeof ngDevMode === "undefined" || ngDevMode) && setClassMetadata(FormlySelectOptionsPipe, [{
    type: Pipe,
    args: [{
      name: "formlySelectOptions",
      standalone: true
    }]
  }], null, null);
})();
function sameOption(previous, next) {
  return !!previous && previous.label === next.label && previous.disabled === next.disabled && Object.is(previous.value, next.value) && (previous.group === next.group || previous.group?.length === next.group?.length && previous.group.every((option, i) => sameOption(option, next.group[i])));
}
var LegacyFormlySelectOptionsPipe = class LegacyFormlySelectOptionsPipe2 extends FormlySelectOptionsPipe {
  static {
    this.\u0275fac = /* @__PURE__ */ (() => {
      let \u0275LegacyFormlySelectOptionsPipe_BaseFactory = void 0;
      return function LegacyFormlySelectOptionsPipe_Factory(__ngFactoryType__) {
        return (\u0275LegacyFormlySelectOptionsPipe_BaseFactory || (\u0275LegacyFormlySelectOptionsPipe_BaseFactory = \u0275\u0275getInheritedFactory(LegacyFormlySelectOptionsPipe2)))(__ngFactoryType__ || LegacyFormlySelectOptionsPipe2);
      };
    })();
  }
  static {
    this.\u0275pipe = /* @__PURE__ */ \u0275\u0275definePipe({
      name: "formlySelectOptions",
      type: LegacyFormlySelectOptionsPipe2,
      pure: true,
      standalone: false
    });
  }
};
(() => {
  (typeof ngDevMode === "undefined" || ngDevMode) && setClassMetadata(LegacyFormlySelectOptionsPipe, [{
    type: Pipe,
    args: [{
      name: "formlySelectOptions",
      standalone: false
    }]
  }], null, null);
})();
var FormlySelectModule = class FormlySelectModule2 {
  static {
    this.\u0275fac = function FormlySelectModule_Factory(__ngFactoryType__) {
      return new (__ngFactoryType__ || FormlySelectModule2)();
    };
  }
  static {
    this.\u0275mod = /* @__PURE__ */ \u0275\u0275defineNgModule({
      type: FormlySelectModule2,
      declarations: [LegacyFormlySelectOptionsPipe],
      exports: [LegacyFormlySelectOptionsPipe]
    });
  }
  static {
    this.\u0275inj = /* @__PURE__ */ \u0275\u0275defineInjector({});
  }
};
(() => {
  (typeof ngDevMode === "undefined" || ngDevMode) && setClassMetadata(FormlySelectModule, [{
    type: NgModule,
    args: [{
      declarations: [LegacyFormlySelectOptionsPipe],
      exports: [LegacyFormlySelectOptionsPipe]
    }]
  }], null, null);
})();

// node_modules/@ngx-formly/material/fesm2022/ngx-formly-material-radio.mjs
var FormlyFieldRadio = class FormlyFieldRadio2 extends FieldType3 {
  constructor() {
    super(...arguments);
    this.defaultOptions = { props: {
      hideFieldUnderline: true,
      floatLabel: "always",
      tabindex: -1
    } };
  }
  ngAfterViewInit() {
    this.focusObserver = observe(this.field, ["focus"], ({ currentValue }) => {
      if (this.props.tabindex === -1 && currentValue && this.radioGroup._radios.length > 0) setTimeout(() => {
        (this.radioGroup.selected ? this.radioGroup.selected : this.radioGroup._radios.first).focus();
      });
    });
  }
  onContainerClick() {
  }
  ngOnDestroy() {
    super.ngOnDestroy();
    if (this.focusObserver) this.focusObserver.unsubscribe();
  }
  static {
    this.\u0275fac = /* @__PURE__ */ (() => {
      let \u0275FormlyFieldRadio_BaseFactory = void 0;
      return function FormlyFieldRadio_Factory(__ngFactoryType__) {
        return (\u0275FormlyFieldRadio_BaseFactory || (\u0275FormlyFieldRadio_BaseFactory = \u0275\u0275getInheritedFactory(FormlyFieldRadio2)))(__ngFactoryType__ || FormlyFieldRadio2);
      };
    })();
  }
  static {
    this.\u0275cmp = /* @__PURE__ */ (function() {
      function FormlyFieldRadio_Conditional_0_Template(rf, ctx) {
        if (rf & 1) {
          \u0275\u0275element(0, "span", 0);
        }
        if (rf & 2) {
          const ctx_r0 = \u0275\u0275nextContext();
          \u0275\u0275property("id", ctx_r0.id + "-label")("innerHTML", ctx_r0.props.label, \u0275\u0275sanitizeHtml);
        }
      }
      function FormlyFieldRadio_For_3_Template(rf, ctx) {
        if (rf & 1) {
          \u0275\u0275elementStart(0, "mat-radio-button", 2);
          \u0275\u0275text(1);
          \u0275\u0275elementEnd();
        }
        if (rf & 2) {
          const option_r2 = ctx.$implicit;
          const \u0275$index_6_r3 = ctx.$index;
          const ctx_r0 = \u0275\u0275nextContext();
          \u0275\u0275property("id", ctx_r0.id + "_" + \u0275$index_6_r3)("color", ctx_r0.props.color)("labelPosition", ctx_r0.props.labelPosition)("disabled", option_r2.disabled)("value", option_r2.value);
          \u0275\u0275advance();
          \u0275\u0275textInterpolate1(" ", option_r2.label, " ");
        }
      }
      return /* @__PURE__ */ \u0275\u0275defineComponent({
        type: FormlyFieldRadio2,
        selectors: [["formly-field-mat-radio"]],
        viewQuery: function FormlyFieldRadio_Query(rf, ctx) {
          if (rf & 1) {
            \u0275\u0275viewQuery(MatRadioGroup, 7);
          }
          if (rf & 2) {
            let _t = void 0;
            \u0275\u0275queryRefresh(_t = \u0275\u0275loadQuery()) && (ctx.radioGroup = _t.first);
          }
        },
        standalone: false,
        features: [\u0275\u0275InheritDefinitionFeature],
        decls: 6,
        vars: 12,
        consts: [["hidden", "", 3, "id", "innerHTML"], [3, "formControl", "formlyAttributes", "required", "tabindex"], [3, "id", "color", "labelPosition", "disabled", "value"]],
        template: function FormlyFieldRadio_Template(rf, ctx) {
          if (rf & 1) {
            \u0275\u0275conditionalCreate(0, FormlyFieldRadio_Conditional_0_Template, 1, 2, "span", 0);
            \u0275\u0275elementStart(1, "mat-radio-group", 1);
            \u0275\u0275controlCreate();
            \u0275\u0275repeaterCreate(2, FormlyFieldRadio_For_3_Template, 2, 6, "mat-radio-button", 2, \u0275\u0275repeaterTrackByIndex);
            \u0275\u0275pipe(4, "formlySelectOptions");
            \u0275\u0275pipe(5, "async");
            \u0275\u0275elementEnd();
          }
          if (rf & 2) {
            \u0275\u0275conditional(ctx.props.allowHtml ? 0 : -1);
            \u0275\u0275advance();
            \u0275\u0275property("formControl", ctx.formControl)("formlyAttributes", ctx.field)("required", ctx.required)("tabindex", ctx.props.tabindex);
            \u0275\u0275attribute("aria-label", ctx.props.allowHtml ? null : ctx.props.label)("aria-labelledby", ctx.props.allowHtml ? ctx.id + "-label" : null);
            \u0275\u0275control();
            \u0275\u0275advance();
            \u0275\u0275repeater(\u0275\u0275pipeBind1(5, 10, \u0275\u0275pipeBind2(4, 7, ctx.props.options, ctx.field)));
          }
        },
        dependencies: [NgControlStatus, RequiredValidator, FormControlDirective, MatRadioGroup, MatRadioButton, LegacyFormlyAttributes, AsyncPipe, LegacyFormlySelectOptionsPipe],
        encapsulation: 2
      });
    })();
  }
};
(() => {
  (typeof ngDevMode === "undefined" || ngDevMode) && setClassMetadata(FormlyFieldRadio, [{
    type: Component,
    args: [{
      selector: "formly-field-mat-radio",
      template: `
    @if (props.allowHtml) {
      <span [id]="id + '-label'" hidden [innerHTML]="props.label"></span>
    }
    <mat-radio-group
      [formControl]="formControl"
      [formlyAttributes]="field"
      [required]="required"
      [tabindex]="props.tabindex"
      [attr.aria-label]="props.allowHtml ? null : props.label"
      [attr.aria-labelledby]="props.allowHtml ? id + '-label' : null"
    >
      @for (option of props.options | formlySelectOptions: field | async; track $index; let i = $index) {
        <mat-radio-button
          [id]="id + '_' + i"
          [color]="props.color"
          [labelPosition]="props.labelPosition"
          [disabled]="option.disabled"
          [value]="option.value"
        >
          {{ option.label }}
        </mat-radio-button>
      }
    </mat-radio-group>
  `,
      changeDetection: ChangeDetectionStrategy.OnPush,
      standalone: false
    }]
  }], null, { radioGroup: [{
    type: ViewChild,
    args: [MatRadioGroup, { static: true }]
  }] });
})();
function withFormlyFieldRadio() {
  return { types: [{
    name: "radio",
    component: FormlyFieldRadio,
    wrappers: ["form-field"]
  }] };
}
var FormlyMatRadioModule = class FormlyMatRadioModule2 {
  static {
    this.\u0275fac = function FormlyMatRadioModule_Factory(__ngFactoryType__) {
      return new (__ngFactoryType__ || FormlyMatRadioModule2)();
    };
  }
  static {
    this.\u0275mod = /* @__PURE__ */ \u0275\u0275defineNgModule({
      type: FormlyMatRadioModule2,
      declarations: [FormlyFieldRadio],
      imports: [CommonModule, ReactiveFormsModule, MatRadioModule, FormlyMatFormFieldModule, FormlySelectModule, FormlyModule]
    });
  }
  static {
    this.\u0275inj = /* @__PURE__ */ \u0275\u0275defineInjector({
      imports: [CommonModule, ReactiveFormsModule, MatRadioModule, FormlyMatFormFieldModule, FormlySelectModule, FormlyModule.forChild(withFormlyFieldRadio())]
    });
  }
};
(() => {
  (typeof ngDevMode === "undefined" || ngDevMode) && setClassMetadata(FormlyMatRadioModule, [{
    type: NgModule,
    args: [{
      declarations: [FormlyFieldRadio],
      imports: [
        CommonModule,
        ReactiveFormsModule,
        MatRadioModule,
        FormlyMatFormFieldModule,
        FormlySelectModule,
        FormlyModule.forChild(withFormlyFieldRadio())
      ]
    }]
  }], null, null);
})();

// node_modules/@ngx-formly/material/fesm2022/ngx-formly-material-checkbox.mjs
var FormlyFieldCheckbox = class FormlyFieldCheckbox2 extends FieldType3 {
  constructor(renderer, focusMonitor) {
    super();
    this.renderer = renderer;
    this.focusMonitor = focusMonitor;
    this.defaultOptions = { props: {
      hideFieldUnderline: true,
      indeterminate: true,
      floatLabel: "always",
      hideLabel: true,
      color: "accent"
    } };
  }
  onContainerClick(event) {
    this.checkbox.focus();
    super.onContainerClick(event);
  }
  ngAfterViewInit() {
    if (this.checkbox) this.focusMonitor.monitor(this.checkbox._inputElement, true).subscribe((focusOrigin) => {
      this.field.focus = !!focusOrigin;
      this.stateChanges.next();
      if (focusOrigin) {
        if (this.props.focus) this.props.focus(this.field);
      } else if (this.props.blur) this.props.blur(this.field);
    });
  }
  ngAfterViewChecked() {
    if (this.required !== this._required && this.checkbox && this.checkbox._inputElement) {
      this._required = this.required;
      const inputElement = this.checkbox._inputElement.nativeElement;
      if (this.required) this.renderer.setAttribute(inputElement, "required", "required");
      else this.renderer.removeAttribute(inputElement, "required");
    }
  }
  ngOnDestroy() {
    super.ngOnDestroy();
    if (this.checkbox) this.focusMonitor.stopMonitoring(this.checkbox._inputElement);
  }
  static {
    this.\u0275fac = function FormlyFieldCheckbox_Factory(__ngFactoryType__) {
      return new (__ngFactoryType__ || FormlyFieldCheckbox2)(\u0275\u0275directiveInject(Renderer2), \u0275\u0275directiveInject(FocusMonitor));
    };
  }
  static {
    this.\u0275cmp = /* @__PURE__ */ (function() {
      function FormlyFieldCheckbox_Conditional_1_Template(rf, ctx) {
        if (rf & 1) {
          \u0275\u0275element(0, "span", 1);
        }
        if (rf & 2) {
          const ctx_r0 = \u0275\u0275nextContext();
          \u0275\u0275property("innerHTML", ctx_r0.props.label, \u0275\u0275sanitizeHtml);
        }
      }
      function FormlyFieldCheckbox_Conditional_2_Template(rf, ctx) {
        if (rf & 1) {
          \u0275\u0275text(0);
        }
        if (rf & 2) {
          const ctx_r0 = \u0275\u0275nextContext();
          \u0275\u0275textInterpolate1(" ", ctx_r0.props.label, " ");
        }
      }
      function FormlyFieldCheckbox_Conditional_3_Template(rf, ctx) {
        if (rf & 1) {
          \u0275\u0275elementStart(0, "span", 2);
          \u0275\u0275text(1, "*");
          \u0275\u0275elementEnd();
        }
      }
      return /* @__PURE__ */ \u0275\u0275defineComponent({
        type: FormlyFieldCheckbox2,
        selectors: [["formly-field-mat-checkbox"]],
        viewQuery: function FormlyFieldCheckbox_Query(rf, ctx) {
          if (rf & 1) {
            \u0275\u0275viewQuery(MatCheckbox, 7);
          }
          if (rf & 2) {
            let _t = void 0;
            \u0275\u0275queryRefresh(_t = \u0275\u0275loadQuery()) && (ctx.checkbox = _t.first);
          }
        },
        standalone: false,
        features: [\u0275\u0275InheritDefinitionFeature],
        decls: 4,
        vars: 10,
        consts: [[3, "formControl", "id", "name", "formlyAttributes", "tabIndex", "indeterminate", "color", "labelPosition"], [3, "innerHTML"], ["aria-hidden", "true", 1, "mat-form-field-required-marker", "mat-mdc-form-field-required-marker"]],
        template: function FormlyFieldCheckbox_Template(rf, ctx) {
          if (rf & 1) {
            \u0275\u0275elementStart(0, "mat-checkbox", 0);
            \u0275\u0275controlCreate();
            \u0275\u0275conditionalCreate(1, FormlyFieldCheckbox_Conditional_1_Template, 1, 1, "span", 1)(2, FormlyFieldCheckbox_Conditional_2_Template, 1, 1);
            \u0275\u0275conditionalCreate(3, FormlyFieldCheckbox_Conditional_3_Template, 2, 0, "span", 2);
            \u0275\u0275elementEnd();
          }
          if (rf & 2) {
            \u0275\u0275property("formControl", ctx.formControl)("id", ctx.id)("name", ctx.field.name)("formlyAttributes", ctx.field)("tabIndex", ctx.props.tabindex)("indeterminate", ctx.props.indeterminate && ctx.formControl.value == null)("color", ctx.props.color)("labelPosition", ctx.props.labelPosition);
            \u0275\u0275control();
            \u0275\u0275advance();
            \u0275\u0275conditional(ctx.props.allowHtml ? 1 : 2);
            \u0275\u0275advance(2);
            \u0275\u0275conditional(ctx.props.required && ctx.props.hideRequiredMarker !== true ? 3 : -1);
          }
        },
        dependencies: [NgControlStatus, FormControlDirective, MatCheckbox, LegacyFormlyAttributes],
        encapsulation: 2
      });
    })();
  }
};
(() => {
  (typeof ngDevMode === "undefined" || ngDevMode) && setClassMetadata(FormlyFieldCheckbox, [{
    type: Component,
    args: [{
      selector: "formly-field-mat-checkbox",
      template: `
    <mat-checkbox
      [formControl]="formControl"
      [id]="id"
      [name]="field.name"
      [formlyAttributes]="field"
      [tabIndex]="props.tabindex"
      [indeterminate]="props.indeterminate && formControl.value == null"
      [color]="props.color"
      [labelPosition]="props.labelPosition"
    >
      @if (props.allowHtml) {
        <span [innerHTML]="props.label"></span>
      } @else {
        {{ props.label }}
      }
      @if (props.required && props.hideRequiredMarker !== true) {
        <span aria-hidden="true" class="mat-form-field-required-marker mat-mdc-form-field-required-marker">*</span>
      }
    </mat-checkbox>
  `,
      changeDetection: ChangeDetectionStrategy.OnPush,
      standalone: false
    }]
  }], () => [{ type: Renderer2 }, { type: FocusMonitor }], { checkbox: [{
    type: ViewChild,
    args: [MatCheckbox, { static: true }]
  }] });
})();
function withFormlyFieldCheckbox() {
  return { types: [{
    name: "checkbox",
    component: FormlyFieldCheckbox,
    wrappers: ["form-field"]
  }, {
    name: "boolean",
    extends: "checkbox"
  }] };
}
var FormlyMatCheckboxModule = class FormlyMatCheckboxModule2 {
  static {
    this.\u0275fac = function FormlyMatCheckboxModule_Factory(__ngFactoryType__) {
      return new (__ngFactoryType__ || FormlyMatCheckboxModule2)();
    };
  }
  static {
    this.\u0275mod = /* @__PURE__ */ \u0275\u0275defineNgModule({
      type: FormlyMatCheckboxModule2,
      declarations: [FormlyFieldCheckbox],
      imports: [CommonModule, ReactiveFormsModule, MatCheckboxModule, FormlyMatFormFieldModule, FormlyModule]
    });
  }
  static {
    this.\u0275inj = /* @__PURE__ */ \u0275\u0275defineInjector({
      imports: [CommonModule, ReactiveFormsModule, MatCheckboxModule, FormlyMatFormFieldModule, FormlyModule.forChild(withFormlyFieldCheckbox())]
    });
  }
};
(() => {
  (typeof ngDevMode === "undefined" || ngDevMode) && setClassMetadata(FormlyMatCheckboxModule, [{
    type: NgModule,
    args: [{
      declarations: [FormlyFieldCheckbox],
      imports: [
        CommonModule,
        ReactiveFormsModule,
        MatCheckboxModule,
        FormlyMatFormFieldModule,
        FormlyModule.forChild(withFormlyFieldCheckbox())
      ]
    }]
  }], null, null);
})();

// node_modules/@ngx-formly/material/fesm2022/ngx-formly-material-multicheckbox.mjs
var FormlyFieldMultiCheckbox = class FormlyFieldMultiCheckbox2 extends FieldType3 {
  constructor() {
    super(...arguments);
    this.defaultOptions = { props: {
      hideFieldUnderline: true,
      floatLabel: "always",
      color: "accent"
    } };
  }
  onChange(value, checked) {
    this.formControl.markAsDirty();
    if (this.props.type === "array") this.formControl.patchValue(checked ? [...this.formControl.value || [], value] : [...this.formControl.value || []].filter((o) => o !== value));
    else this.formControl.patchValue(__spreadProps(__spreadValues({}, this.formControl.value), {
      [value]: checked
    }));
    this.formControl.markAsTouched();
  }
  onContainerClick() {
  }
  isChecked(option) {
    const value = this.formControl.value;
    return value && (this.props.type === "array" ? value.indexOf(option.value) !== -1 : value[option.value]);
  }
  static {
    this.\u0275fac = /* @__PURE__ */ (() => {
      let \u0275FormlyFieldMultiCheckbox_BaseFactory = void 0;
      return function FormlyFieldMultiCheckbox_Factory(__ngFactoryType__) {
        return (\u0275FormlyFieldMultiCheckbox_BaseFactory || (\u0275FormlyFieldMultiCheckbox_BaseFactory = \u0275\u0275getInheritedFactory(FormlyFieldMultiCheckbox2)))(__ngFactoryType__ || FormlyFieldMultiCheckbox2);
      };
    })();
  }
  static {
    this.\u0275cmp = /* @__PURE__ */ (function() {
      function FormlyFieldMultiCheckbox_For_1_Template(rf, ctx) {
        if (rf & 1) {
          const _r1 = \u0275\u0275getCurrentView();
          \u0275\u0275elementStart(0, "mat-checkbox", 1);
          \u0275\u0275listener("change", function FormlyFieldMultiCheckbox_For_1_Template_mat_checkbox_change_0_listener($event) {
            const option_r2 = \u0275\u0275restoreView(_r1).$implicit;
            const ctx_r2 = \u0275\u0275nextContext();
            return \u0275\u0275resetView(ctx_r2.onChange(option_r2.value, $event.checked));
          });
          \u0275\u0275text(1);
          \u0275\u0275elementEnd();
        }
        if (rf & 2) {
          const option_r2 = ctx.$implicit;
          const \u0275$index_1_r4 = ctx.$index;
          const ctx_r2 = \u0275\u0275nextContext();
          \u0275\u0275property("id", ctx_r2.id + "_" + \u0275$index_1_r4)("formlyAttributes", ctx_r2.field)("tabIndex", ctx_r2.props.tabindex)("color", ctx_r2.props.color)("labelPosition", ctx_r2.props.labelPosition)("checked", ctx_r2.isChecked(option_r2))("disabled", ctx_r2.formControl.disabled || option_r2.disabled);
          \u0275\u0275advance();
          \u0275\u0275textInterpolate1(" ", option_r2.label, " ");
        }
      }
      return /* @__PURE__ */ \u0275\u0275defineComponent({
        type: FormlyFieldMultiCheckbox2,
        selectors: [["formly-field-mat-multicheckbox"]],
        viewQuery: function FormlyFieldMultiCheckbox_Query(rf, ctx) {
          if (rf & 1) {
            \u0275\u0275viewQuery(MatCheckbox, 5);
          }
          if (rf & 2) {
            let _t = void 0;
            \u0275\u0275queryRefresh(_t = \u0275\u0275loadQuery()) && (ctx.checkboxes = _t);
          }
        },
        hostVars: 1,
        hostBindings: function FormlyFieldMultiCheckbox_HostBindings(rf, ctx) {
          if (rf & 2) {
            \u0275\u0275domProperty("id", ctx.id);
          }
        },
        standalone: false,
        features: [\u0275\u0275InheritDefinitionFeature],
        decls: 4,
        vars: 5,
        consts: [[3, "id", "formlyAttributes", "tabIndex", "color", "labelPosition", "checked", "disabled"], [3, "change", "id", "formlyAttributes", "tabIndex", "color", "labelPosition", "checked", "disabled"]],
        template: function FormlyFieldMultiCheckbox_Template(rf, ctx) {
          if (rf & 1) {
            \u0275\u0275repeaterCreate(0, FormlyFieldMultiCheckbox_For_1_Template, 2, 8, "mat-checkbox", 0, \u0275\u0275repeaterTrackByIndex);
            \u0275\u0275pipe(2, "formlySelectOptions");
            \u0275\u0275pipe(3, "async");
          }
          if (rf & 2) {
            \u0275\u0275repeater(\u0275\u0275pipeBind1(3, 3, \u0275\u0275pipeBind2(2, 0, ctx.props.options, ctx.field)));
          }
        },
        dependencies: [MatCheckbox, LegacyFormlyAttributes, AsyncPipe, LegacyFormlySelectOptionsPipe],
        encapsulation: 2
      });
    })();
  }
};
(() => {
  (typeof ngDevMode === "undefined" || ngDevMode) && setClassMetadata(FormlyFieldMultiCheckbox, [{
    type: Component,
    args: [{
      selector: "formly-field-mat-multicheckbox",
      template: `
    @for (option of props.options | formlySelectOptions: field | async; track $index; let i = $index) {
      <mat-checkbox
        [id]="id + '_' + i"
        [formlyAttributes]="field"
        [tabIndex]="props.tabindex"
        [color]="props.color"
        [labelPosition]="props.labelPosition"
        [checked]="isChecked(option)"
        [disabled]="formControl.disabled || option.disabled"
        (change)="onChange(option.value, $event.checked)"
      >
        {{ option.label }}
      </mat-checkbox>
    }
  `,
      changeDetection: ChangeDetectionStrategy.OnPush,
      host: { "[id]": "id" },
      standalone: false
    }]
  }], null, { checkboxes: [{
    type: ViewChildren,
    args: [MatCheckbox]
  }] });
})();
function withFormlyFieldMultiCheckbox() {
  return { types: [{
    name: "multicheckbox",
    component: FormlyFieldMultiCheckbox,
    wrappers: ["form-field"]
  }] };
}
var FormlyMatMultiCheckboxModule = class FormlyMatMultiCheckboxModule2 {
  static {
    this.\u0275fac = function FormlyMatMultiCheckboxModule_Factory(__ngFactoryType__) {
      return new (__ngFactoryType__ || FormlyMatMultiCheckboxModule2)();
    };
  }
  static {
    this.\u0275mod = /* @__PURE__ */ \u0275\u0275defineNgModule({
      type: FormlyMatMultiCheckboxModule2,
      declarations: [FormlyFieldMultiCheckbox],
      imports: [CommonModule, ReactiveFormsModule, MatCheckboxModule, FormlyMatFormFieldModule, FormlySelectModule, FormlyModule]
    });
  }
  static {
    this.\u0275inj = /* @__PURE__ */ \u0275\u0275defineInjector({
      imports: [CommonModule, ReactiveFormsModule, MatCheckboxModule, FormlyMatFormFieldModule, FormlySelectModule, FormlyModule.forChild(withFormlyFieldMultiCheckbox())]
    });
  }
};
(() => {
  (typeof ngDevMode === "undefined" || ngDevMode) && setClassMetadata(FormlyMatMultiCheckboxModule, [{
    type: NgModule,
    args: [{
      declarations: [FormlyFieldMultiCheckbox],
      imports: [
        CommonModule,
        ReactiveFormsModule,
        MatCheckboxModule,
        FormlyMatFormFieldModule,
        FormlySelectModule,
        FormlyModule.forChild(withFormlyFieldMultiCheckbox())
      ]
    }]
  }], null, null);
})();

// node_modules/@angular/material/fesm2022/_date-formats-chunk.mjs
var MAT_DATE_LOCALE = new InjectionToken("MAT_DATE_LOCALE", {
  providedIn: "root",
  factory: () => inject(LOCALE_ID)
});
var NOT_IMPLEMENTED = "Method not implemented";
var DateAdapter = class {
  locale;
  _localeChanges = new Subject();
  localeChanges = this._localeChanges;
  setTime(target, hours, minutes, seconds) {
    throw new Error(NOT_IMPLEMENTED);
  }
  getHours(date) {
    throw new Error(NOT_IMPLEMENTED);
  }
  getMinutes(date) {
    throw new Error(NOT_IMPLEMENTED);
  }
  getSeconds(date) {
    throw new Error(NOT_IMPLEMENTED);
  }
  parseTime(value, parseFormat) {
    throw new Error(NOT_IMPLEMENTED);
  }
  addSeconds(date, amount) {
    throw new Error(NOT_IMPLEMENTED);
  }
  getValidDateOrNull(obj) {
    return this.isDateInstance(obj) && this.isValid(obj) ? obj : null;
  }
  deserialize(value) {
    if (value == null || this.isDateInstance(value) && this.isValid(value)) {
      return value;
    }
    return this.invalid();
  }
  setLocale(locale) {
    this.locale = locale;
    this._localeChanges.next();
  }
  compareDate(first, second) {
    return this.getYear(first) - this.getYear(second) || this.getMonth(first) - this.getMonth(second) || this.getDate(first) - this.getDate(second);
  }
  compareTime(first, second) {
    return this.getHours(first) - this.getHours(second) || this.getMinutes(first) - this.getMinutes(second) || this.getSeconds(first) - this.getSeconds(second);
  }
  sameDate(first, second) {
    if (first && second) {
      let firstValid = this.isValid(first);
      let secondValid = this.isValid(second);
      if (firstValid && secondValid) {
        return !this.compareDate(first, second);
      }
      return firstValid == secondValid;
    }
    return first == second;
  }
  sameTime(first, second) {
    if (first && second) {
      const firstValid = this.isValid(first);
      const secondValid = this.isValid(second);
      if (firstValid && secondValid) {
        return !this.compareTime(first, second);
      }
      return firstValid == secondValid;
    }
    return first == second;
  }
  clampDate(date, min, max) {
    if (min && this.compareDate(date, min) < 0) {
      return min;
    }
    if (max && this.compareDate(date, max) > 0) {
      return max;
    }
    return date;
  }
};
var MAT_DATE_FORMATS = new InjectionToken("mat-date-formats");

// node_modules/@angular/material/fesm2022/core.mjs
var VERSION2 = new Version("22.3.5");
var ISO_8601_REGEX = /^\d{4}-\d{2}-\d{2}(?:T\d{2}:\d{2}:\d{2}(?:\.\d+)?(?:Z|(?:(?:\+|-)\d{2}:\d{2}))?)?$/;
var TIME_REGEX = /^(\d?\d)[:.](\d?\d)(?:[:.](\d?\d))?\s*(AM|PM)?$/i;
function range(length, valueFunction) {
  const valuesArray = Array(length);
  for (let i = 0; i < length; i++) {
    valuesArray[i] = valueFunction(i);
  }
  return valuesArray;
}
var NativeDateAdapter = class _NativeDateAdapter extends DateAdapter {
  _matDateLocale = inject(MAT_DATE_LOCALE, {
    optional: true
  });
  constructor() {
    super();
    const matDateLocale = inject(MAT_DATE_LOCALE, {
      optional: true
    });
    if (matDateLocale !== void 0) {
      this._matDateLocale = matDateLocale;
    }
    super.setLocale(this._matDateLocale);
  }
  getYear(date) {
    return date.getFullYear();
  }
  getMonth(date) {
    return date.getMonth();
  }
  getDate(date) {
    return date.getDate();
  }
  getDayOfWeek(date) {
    return date.getDay();
  }
  getMonthNames(style) {
    const dtf = new Intl.DateTimeFormat(this.locale, {
      month: style,
      timeZone: "utc"
    });
    return range(12, (i) => this._format(dtf, new Date(2017, i, 1)));
  }
  getDateNames() {
    const dtf = new Intl.DateTimeFormat(this.locale, {
      day: "numeric",
      timeZone: "utc"
    });
    return range(31, (i) => this._format(dtf, new Date(2017, 0, i + 1)));
  }
  getDayOfWeekNames(style) {
    const dtf = new Intl.DateTimeFormat(this.locale, {
      weekday: style,
      timeZone: "utc"
    });
    return range(7, (i) => this._format(dtf, new Date(2017, 0, i + 1)));
  }
  getYearName(date) {
    const dtf = new Intl.DateTimeFormat(this.locale, {
      year: "numeric",
      timeZone: "utc"
    });
    return this._format(dtf, date);
  }
  getFirstDayOfWeek() {
    if (typeof Intl !== "undefined" && Intl.Locale) {
      const locale = new Intl.Locale(this.locale);
      const firstDay = (locale.getWeekInfo?.() || locale.weekInfo)?.firstDay ?? 0;
      return firstDay === 7 ? 0 : firstDay;
    }
    return 0;
  }
  getNumDaysInMonth(date) {
    return this.getDate(this._createDateWithOverflow(this.getYear(date), this.getMonth(date) + 1, 0));
  }
  clone(date) {
    return new Date(date.getTime());
  }
  createDate(year, month, date) {
    if (typeof ngDevMode === "undefined" || ngDevMode) {
      if (month < 0 || month > 11) {
        throw Error(`Invalid month index "${month}". Month index has to be between 0 and 11.`);
      }
      if (date < 1) {
        throw Error(`Invalid date "${date}". Date has to be greater than 0.`);
      }
    }
    let result = this._createDateWithOverflow(year, month, date);
    if (result.getMonth() != month && (typeof ngDevMode === "undefined" || ngDevMode)) {
      throw Error(`Invalid date "${date}" for month with index "${month}".`);
    }
    return result;
  }
  today() {
    return /* @__PURE__ */ new Date();
  }
  parse(value, parseFormat) {
    if (typeof value == "number") {
      return new Date(value);
    }
    return value ? new Date(Date.parse(value)) : null;
  }
  format(date, displayFormat) {
    if (!this.isValid(date)) {
      throw Error("NativeDateAdapter: Cannot format invalid date.");
    }
    const dtf = new Intl.DateTimeFormat(this.locale, __spreadProps(__spreadValues({}, displayFormat), {
      timeZone: "utc"
    }));
    return this._format(dtf, date);
  }
  addCalendarYears(date, years) {
    return this.addCalendarMonths(date, years * 12);
  }
  addCalendarMonths(date, months) {
    let newDate = this._createDateWithOverflow(this.getYear(date), this.getMonth(date) + months, this.getDate(date));
    if (this.getMonth(newDate) != ((this.getMonth(date) + months) % 12 + 12) % 12) {
      newDate = this._createDateWithOverflow(this.getYear(newDate), this.getMonth(newDate), 0);
    }
    return newDate;
  }
  addCalendarDays(date, days) {
    return this._createDateWithOverflow(this.getYear(date), this.getMonth(date), this.getDate(date) + days);
  }
  toIso8601(date) {
    return [date.getUTCFullYear(), this._2digit(date.getUTCMonth() + 1), this._2digit(date.getUTCDate())].join("-");
  }
  deserialize(value) {
    if (typeof value === "string") {
      if (!value) {
        return null;
      }
      if (ISO_8601_REGEX.test(value)) {
        let date = new Date(value);
        if (this.isValid(date)) {
          return date;
        }
      }
    }
    return super.deserialize(value);
  }
  isDateInstance(obj) {
    return obj instanceof Date;
  }
  isValid(date) {
    return !isNaN(date.getTime());
  }
  invalid() {
    return /* @__PURE__ */ new Date(NaN);
  }
  setTime(target, hours, minutes, seconds) {
    if (typeof ngDevMode === "undefined" || ngDevMode) {
      if (!inRange(hours, 0, 23)) {
        throw Error(`Invalid hours "${hours}". Hours value must be between 0 and 23.`);
      }
      if (!inRange(minutes, 0, 59)) {
        throw Error(`Invalid minutes "${minutes}". Minutes value must be between 0 and 59.`);
      }
      if (!inRange(seconds, 0, 59)) {
        throw Error(`Invalid seconds "${seconds}". Seconds value must be between 0 and 59.`);
      }
    }
    const clone2 = this.clone(target);
    clone2.setHours(hours, minutes, seconds, 0);
    return clone2;
  }
  getHours(date) {
    return date.getHours();
  }
  getMinutes(date) {
    return date.getMinutes();
  }
  getSeconds(date) {
    return date.getSeconds();
  }
  parseTime(userValue, parseFormat) {
    if (typeof userValue !== "string") {
      return userValue instanceof Date ? new Date(userValue.getTime()) : null;
    }
    const value = userValue.trim();
    if (value.length === 0) {
      return null;
    }
    let result = this._parseTimeString(value);
    if (result === null) {
      const withoutExtras = value.replace(/[^0-9:(AM|PM)]/gi, "").trim();
      if (withoutExtras.length > 0) {
        result = this._parseTimeString(withoutExtras);
      }
    }
    return result || this.invalid();
  }
  addSeconds(date, amount) {
    return new Date(date.getTime() + amount * 1e3);
  }
  _createDateWithOverflow(year, month, date) {
    const d = /* @__PURE__ */ new Date();
    d.setFullYear(year, month, date);
    d.setHours(0, 0, 0, 0);
    return d;
  }
  _2digit(n) {
    return ("00" + n).slice(-2);
  }
  _format(dtf, date) {
    const d = /* @__PURE__ */ new Date();
    d.setUTCFullYear(date.getFullYear(), date.getMonth(), date.getDate());
    d.setUTCHours(date.getHours(), date.getMinutes(), date.getSeconds(), date.getMilliseconds());
    return dtf.format(d);
  }
  _parseTimeString(value) {
    const parsed = value.toUpperCase().match(TIME_REGEX);
    if (parsed) {
      let hours = parseInt(parsed[1]);
      const minutes = parseInt(parsed[2]);
      let seconds = parsed[3] == null ? void 0 : parseInt(parsed[3]);
      const amPm = parsed[4];
      if (amPm && hours > 12) {
        return null;
      }
      if (hours === 12) {
        hours = amPm === "AM" ? 0 : hours;
      } else if (amPm === "PM") {
        hours += 12;
      }
      if (inRange(hours, 0, 23) && inRange(minutes, 0, 59) && (seconds == null || inRange(seconds, 0, 59))) {
        return this.setTime(this.today(), hours, minutes, seconds || 0);
      }
    }
    return null;
  }
  static \u0275fac = function NativeDateAdapter_Factory(__ngFactoryType__) {
    return new (__ngFactoryType__ || _NativeDateAdapter)();
  };
  static \u0275prov = /* @__PURE__ */ \u0275\u0275defineService({
    token: _NativeDateAdapter,
    factory: _NativeDateAdapter.\u0275fac,
    autoProvided: false
  });
};
(() => {
  (typeof ngDevMode === "undefined" || ngDevMode) && setClassMetadata(NativeDateAdapter, [{
    type: Service,
    args: [{
      autoProvided: false
    }]
  }], () => [], null);
})();
function inRange(value, min, max) {
  return !isNaN(value) && value >= min && value <= max;
}
var MAT_NATIVE_DATE_FORMATS = {
  parse: {
    dateInput: null,
    timeInput: null
  },
  display: {
    dateInput: {
      year: "numeric",
      month: "numeric",
      day: "numeric"
    },
    timeInput: {
      hour: "numeric",
      minute: "numeric"
    },
    monthYearLabel: {
      year: "numeric",
      month: "short"
    },
    dateA11yLabel: {
      year: "numeric",
      month: "long",
      day: "numeric"
    },
    monthYearA11yLabel: {
      year: "numeric",
      month: "long"
    },
    timeOptionLabel: {
      hour: "numeric",
      minute: "numeric"
    }
  }
};
var NativeDateModule = class _NativeDateModule {
  static \u0275fac = function NativeDateModule_Factory(__ngFactoryType__) {
    return new (__ngFactoryType__ || _NativeDateModule)();
  };
  static \u0275mod = /* @__PURE__ */ \u0275\u0275defineNgModule({
    type: _NativeDateModule
  });
  static \u0275inj = /* @__PURE__ */ \u0275\u0275defineInjector({
    providers: [{
      provide: DateAdapter,
      useClass: NativeDateAdapter
    }]
  });
};
(() => {
  (typeof ngDevMode === "undefined" || ngDevMode) && setClassMetadata(NativeDateModule, [{
    type: NgModule,
    args: [{
      providers: [{
        provide: DateAdapter,
        useClass: NativeDateAdapter
      }]
    }]
  }], null, null);
})();
var MatNativeDateModule = class _MatNativeDateModule {
  static \u0275fac = function MatNativeDateModule_Factory(__ngFactoryType__) {
    return new (__ngFactoryType__ || _MatNativeDateModule)();
  };
  static \u0275mod = /* @__PURE__ */ \u0275\u0275defineNgModule({
    type: _MatNativeDateModule
  });
  static \u0275inj = /* @__PURE__ */ \u0275\u0275defineInjector({
    providers: [provideNativeDateAdapter()]
  });
};
(() => {
  (typeof ngDevMode === "undefined" || ngDevMode) && setClassMetadata(MatNativeDateModule, [{
    type: NgModule,
    args: [{
      providers: [provideNativeDateAdapter()]
    }]
  }], null, null);
})();
function provideNativeDateAdapter(formats = MAT_NATIVE_DATE_FORMATS) {
  return [{
    provide: DateAdapter,
    useClass: NativeDateAdapter
  }, {
    provide: MAT_DATE_FORMATS,
    useValue: formats
  }];
}
var MatRippleModule = class _MatRippleModule {
  static \u0275fac = function MatRippleModule_Factory(__ngFactoryType__) {
    return new (__ngFactoryType__ || _MatRippleModule)();
  };
  static \u0275mod = /* @__PURE__ */ \u0275\u0275defineNgModule({
    type: _MatRippleModule,
    imports: [MatRipple],
    exports: [MatRipple, BidiModule]
  });
  static \u0275inj = /* @__PURE__ */ \u0275\u0275defineInjector({
    imports: [BidiModule]
  });
};
(() => {
  (typeof ngDevMode === "undefined" || ngDevMode) && setClassMetadata(MatRippleModule, [{
    type: NgModule,
    args: [{
      imports: [MatRipple],
      exports: [MatRipple, BidiModule]
    }]
  }], null, null);
})();
var MatPseudoCheckboxModule = class _MatPseudoCheckboxModule {
  static \u0275fac = function MatPseudoCheckboxModule_Factory(__ngFactoryType__) {
    return new (__ngFactoryType__ || _MatPseudoCheckboxModule)();
  };
  static \u0275mod = /* @__PURE__ */ \u0275\u0275defineNgModule({
    type: _MatPseudoCheckboxModule,
    imports: [MatPseudoCheckbox],
    exports: [MatPseudoCheckbox, BidiModule]
  });
  static \u0275inj = /* @__PURE__ */ \u0275\u0275defineInjector({
    imports: [BidiModule]
  });
};
(() => {
  (typeof ngDevMode === "undefined" || ngDevMode) && setClassMetadata(MatPseudoCheckboxModule, [{
    type: NgModule,
    args: [{
      imports: [MatPseudoCheckbox],
      exports: [MatPseudoCheckbox, BidiModule]
    }]
  }], null, null);
})();

// node_modules/@ngx-formly/material/fesm2022/ngx-formly-material-select.mjs
var FormlyFieldSelect = class FormlyFieldSelect2 extends FieldType3 {
  constructor() {
    super(...arguments);
    this.defaultOptions = { props: { compareWith(o1, o2) {
      return o1 === o2;
    } } };
  }
  set select(select2) {
    observe(select2, ["_parentFormField", "_textField"], ({ currentValue }) => {
      if (currentValue) select2._preferredOverlayOrigin = select2["_parentFormField"].getConnectedOverlayOrigin();
    });
  }
  get triggerLabel() {
    const { triggerLabel, multiple } = this.props;
    if (this.empty || multiple && this.value.length === 0) return "";
    if (typeof triggerLabel === "function") return triggerLabel(this.value);
    return multiple ? this.value.map((value) => value?.[triggerLabel]).join(", ") : this.value?.[triggerLabel];
  }
  getSelectAllState(options) {
    if (this.empty || this.value.length === 0) return null;
    return this.value.length !== this.getSelectAllValue(options).length ? "indeterminate" : "checked";
  }
  toggleSelectAll(options) {
    const selectAllValue = this.getSelectAllValue(options);
    this.formControl.markAsDirty();
    this.formControl.setValue(!this.value || this.value.length !== selectAllValue.length ? selectAllValue : []);
  }
  change($event) {
    this.props.change?.(this.field, $event);
  }
  _getAriaLabelledby() {
    if (this.props.attributes?.["aria-labelledby"]) return this.props.attributes["aria-labelledby"];
    return this.formField?._labelId;
  }
  _getAriaLabel() {
    return this.props.attributes?.["aria-label"];
  }
  getSelectAllValue(options) {
    if (!this.selectAllValue || options !== this.selectAllValue.options) {
      const flatOptions = [];
      options.forEach((o) => o.group ? flatOptions.push(...o.group) : flatOptions.push(o));
      this.selectAllValue = {
        options,
        value: flatOptions.filter((o) => !o.disabled).map((o) => o.value)
      };
    }
    return this.selectAllValue.value;
  }
  static {
    this.\u0275fac = /* @__PURE__ */ (() => {
      let \u0275FormlyFieldSelect_BaseFactory = void 0;
      return function FormlyFieldSelect_Factory(__ngFactoryType__) {
        return (\u0275FormlyFieldSelect_BaseFactory || (\u0275FormlyFieldSelect_BaseFactory = \u0275\u0275getInheritedFactory(FormlyFieldSelect2)))(__ngFactoryType__ || FormlyFieldSelect2);
      };
    })();
  }
  static {
    this.\u0275cmp = /* @__PURE__ */ (function() {
      const _c05 = (a0) => ({
        selectOptions: a0
      });
      function FormlyFieldSelect_ng_template_0_Template(rf, ctx) {
        if (rf & 1) {
          const _r1 = \u0275\u0275getCurrentView();
          \u0275\u0275elementStart(0, "mat-option", 2);
          \u0275\u0275listener("click", function FormlyFieldSelect_ng_template_0_Template_mat_option_click_0_listener() {
            const selectOptions_r2 = \u0275\u0275restoreView(_r1).selectOptions;
            const ctx_r2 = \u0275\u0275nextContext();
            return \u0275\u0275resetView(ctx_r2.toggleSelectAll(selectOptions_r2));
          });
          \u0275\u0275element(1, "mat-pseudo-checkbox", 3);
          \u0275\u0275text(2);
          \u0275\u0275elementEnd();
        }
        if (rf & 2) {
          const selectOptions_r2 = ctx.selectOptions;
          const ctx_r2 = \u0275\u0275nextContext();
          \u0275\u0275advance();
          \u0275\u0275property("state", ctx_r2.getSelectAllState(selectOptions_r2));
          \u0275\u0275advance();
          \u0275\u0275textInterpolate1(" ", ctx_r2.props.selectAllOption, " ");
        }
      }
      function FormlyFieldSelect_Conditional_3_Template(rf, ctx) {
        if (rf & 1) {
          \u0275\u0275elementStart(0, "mat-select-trigger");
          \u0275\u0275text(1);
          \u0275\u0275elementEnd();
        }
        if (rf & 2) {
          const ctx_r2 = \u0275\u0275nextContext();
          \u0275\u0275advance();
          \u0275\u0275textInterpolate(ctx_r2.triggerLabel);
        }
      }
      function FormlyFieldSelect_Conditional_4_Conditional_0_Template(rf, ctx) {
        if (rf & 1) {
          \u0275\u0275elementContainer(0, 4);
        }
        if (rf & 2) {
          const selectOptions_r4 = \u0275\u0275nextContext();
          \u0275\u0275nextContext();
          const selectAll_r5 = \u0275\u0275reference(1);
          \u0275\u0275property("ngTemplateOutlet", selectAll_r5)("ngTemplateOutletContext", \u0275\u0275pureFunction1(2, _c05, selectOptions_r4));
        }
      }
      function FormlyFieldSelect_Conditional_4_For_2_Conditional_0_For_2_Template(rf, ctx) {
        if (rf & 1) {
          \u0275\u0275elementStart(0, "mat-option", 6);
          \u0275\u0275text(1);
          \u0275\u0275elementEnd();
        }
        if (rf & 2) {
          const child_r6 = ctx.$implicit;
          \u0275\u0275property("value", child_r6.value)("disabled", child_r6.disabled);
          \u0275\u0275advance();
          \u0275\u0275textInterpolate1(" ", child_r6.label, " ");
        }
      }
      function FormlyFieldSelect_Conditional_4_For_2_Conditional_0_Template(rf, ctx) {
        if (rf & 1) {
          \u0275\u0275elementStart(0, "mat-optgroup", 5);
          \u0275\u0275repeaterCreate(1, FormlyFieldSelect_Conditional_4_For_2_Conditional_0_For_2_Template, 2, 3, "mat-option", 6, \u0275\u0275repeaterTrackByIndex);
          \u0275\u0275elementEnd();
        }
        if (rf & 2) {
          const item_r7 = \u0275\u0275nextContext().$implicit;
          \u0275\u0275property("label", item_r7.label);
          \u0275\u0275advance();
          \u0275\u0275repeater(item_r7.group);
        }
      }
      function FormlyFieldSelect_Conditional_4_For_2_Conditional_1_Template(rf, ctx) {
        if (rf & 1) {
          \u0275\u0275elementStart(0, "mat-option", 6);
          \u0275\u0275text(1);
          \u0275\u0275elementEnd();
        }
        if (rf & 2) {
          const item_r7 = \u0275\u0275nextContext().$implicit;
          \u0275\u0275property("value", item_r7.value)("disabled", item_r7.disabled);
          \u0275\u0275advance();
          \u0275\u0275textInterpolate(item_r7.label);
        }
      }
      function FormlyFieldSelect_Conditional_4_For_2_Template(rf, ctx) {
        if (rf & 1) {
          \u0275\u0275conditionalCreate(0, FormlyFieldSelect_Conditional_4_For_2_Conditional_0_Template, 3, 1, "mat-optgroup", 5)(1, FormlyFieldSelect_Conditional_4_For_2_Conditional_1_Template, 2, 3, "mat-option", 6);
        }
        if (rf & 2) {
          const item_r7 = ctx.$implicit;
          \u0275\u0275conditional(item_r7.group ? 0 : 1);
        }
      }
      function FormlyFieldSelect_Conditional_4_Template(rf, ctx) {
        if (rf & 1) {
          \u0275\u0275conditionalCreate(0, FormlyFieldSelect_Conditional_4_Conditional_0_Template, 1, 4, "ng-container", 4);
          \u0275\u0275repeaterCreate(1, FormlyFieldSelect_Conditional_4_For_2_Template, 2, 1, null, null, \u0275\u0275repeaterTrackByIndex);
        }
        if (rf & 2) {
          const ctx_r2 = \u0275\u0275nextContext();
          \u0275\u0275conditional(ctx_r2.props.multiple && ctx_r2.props.selectAllOption ? 0 : -1);
          \u0275\u0275advance();
          \u0275\u0275repeater(ctx);
        }
      }
      return /* @__PURE__ */ \u0275\u0275defineComponent({
        type: FormlyFieldSelect2,
        selectors: [["formly-field-mat-select"]],
        viewQuery: function FormlyFieldSelect_Query(rf, ctx) {
          if (rf & 1) {
            \u0275\u0275viewQuery(MatSelect, 7);
          }
          if (rf & 2) {
            let _t = void 0;
            \u0275\u0275queryRefresh(_t = \u0275\u0275loadQuery()) && (ctx.select = _t.first);
          }
        },
        standalone: false,
        features: [\u0275\u0275InheritDefinitionFeature],
        decls: 7,
        vars: 22,
        consts: [["selectAll", ""], [3, "selectionChange", "id", "formControl", "formlyAttributes", "placeholder", "tabIndex", "required", "compareWith", "multiple", "errorStateMatcher", "aria-label", "aria-labelledby", "disableOptionCentering", "typeaheadDebounceInterval", "panelClass", "panelWidth"], [3, "click"], [1, "mat-option-pseudo-checkbox", 3, "state"], [3, "ngTemplateOutlet", "ngTemplateOutletContext"], [3, "label"], [3, "value", "disabled"]],
        template: function FormlyFieldSelect_Template(rf, ctx) {
          if (rf & 1) {
            \u0275\u0275template(0, FormlyFieldSelect_ng_template_0_Template, 3, 2, "ng-template", null, 0, \u0275\u0275templateRefExtractor);
            \u0275\u0275elementStart(2, "mat-select", 1);
            \u0275\u0275controlCreate();
            \u0275\u0275listener("selectionChange", function FormlyFieldSelect_Template_mat_select_selectionChange_2_listener($event) {
              return ctx.change($event);
            });
            \u0275\u0275conditionalCreate(3, FormlyFieldSelect_Conditional_3_Template, 2, 1, "mat-select-trigger");
            \u0275\u0275conditionalCreate(4, FormlyFieldSelect_Conditional_4_Template, 3, 1);
            \u0275\u0275pipe(5, "formlySelectOptions");
            \u0275\u0275pipe(6, "async");
            \u0275\u0275elementEnd();
          }
          if (rf & 2) {
            let tmp_18_0 = void 0;
            \u0275\u0275advance(2);
            \u0275\u0275property("id", ctx.id)("formControl", ctx.formControl)("formlyAttributes", ctx.field)("placeholder", ctx.props.placeholder)("tabIndex", ctx.props.tabindex)("required", ctx.required)("compareWith", ctx.props.compareWith)("multiple", ctx.props.multiple)("errorStateMatcher", ctx.errorStateMatcher);
            \u0275\u0275ariaProperty("aria-label", ctx._getAriaLabel())("aria-labelledby", ctx._getAriaLabelledby());
            \u0275\u0275property("disableOptionCentering", ctx.props.disableOptionCentering)("typeaheadDebounceInterval", ctx.props.typeaheadDebounceInterval)("panelClass", ctx.props.panelClass)("panelWidth", ctx.props.panelWidth);
            \u0275\u0275control();
            \u0275\u0275advance();
            \u0275\u0275conditional(ctx.props.triggerLabel != null ? 3 : -1);
            \u0275\u0275advance();
            \u0275\u0275conditional((tmp_18_0 = \u0275\u0275pipeBind1(6, 20, \u0275\u0275pipeBind2(5, 17, ctx.props.options, ctx.field))) ? 4 : -1, tmp_18_0);
          }
        },
        dependencies: [NgTemplateOutlet, NgControlStatus, RequiredValidator, FormControlDirective, MatSelect, MatSelectTrigger, MatOption, MatOptgroup, MatPseudoCheckbox, LegacyFormlyAttributes, AsyncPipe, LegacyFormlySelectOptionsPipe],
        encapsulation: 2
      });
    })();
  }
};
(() => {
  (typeof ngDevMode === "undefined" || ngDevMode) && setClassMetadata(FormlyFieldSelect, [{
    type: Component,
    args: [{
      selector: "formly-field-mat-select",
      template: `
    <ng-template #selectAll let-selectOptions="selectOptions">
      <mat-option (click)="toggleSelectAll(selectOptions)">
        <mat-pseudo-checkbox class="mat-option-pseudo-checkbox" [state]="getSelectAllState(selectOptions)">
        </mat-pseudo-checkbox>
        {{ props.selectAllOption }}
      </mat-option>
    </ng-template>

    <mat-select
      [id]="id"
      [formControl]="formControl"
      [formlyAttributes]="field"
      [placeholder]="props.placeholder"
      [tabIndex]="props.tabindex"
      [required]="required"
      [compareWith]="props.compareWith"
      [multiple]="props.multiple"
      (selectionChange)="change($event)"
      [errorStateMatcher]="errorStateMatcher"
      [aria-label]="_getAriaLabel()"
      [aria-labelledby]="_getAriaLabelledby()"
      [disableOptionCentering]="props.disableOptionCentering"
      [typeaheadDebounceInterval]="props.typeaheadDebounceInterval"
      [panelClass]="props.panelClass"
      [panelWidth]="props.panelWidth"
    >
      @if (props.triggerLabel != null) {
        <mat-select-trigger>{{ triggerLabel }}</mat-select-trigger>
      }
      @if (props.options | formlySelectOptions: field | async; as selectOptions) {
        @if (props.multiple && props.selectAllOption) {
          <ng-container [ngTemplateOutlet]="selectAll" [ngTemplateOutletContext]="{ selectOptions: selectOptions }">
          </ng-container>
        }
        @for (item of selectOptions; track $index) {
          @if (item.group) {
            <mat-optgroup [label]="item.label">
              @for (child of item.group; track $index) {
                <mat-option [value]="child.value" [disabled]="child.disabled">
                  {{ child.label }}
                </mat-option>
              }
            </mat-optgroup>
          } @else {
            <mat-option [value]="item.value" [disabled]="item.disabled">{{ item.label }}</mat-option>
          }
        }
      }
    </mat-select>
  `,
      changeDetection: ChangeDetectionStrategy.OnPush,
      standalone: false
    }]
  }], null, { select: [{
    type: ViewChild,
    args: [MatSelect, { static: true }]
  }] });
})();
function withFormlyFieldSelect() {
  return { types: [{
    name: "select",
    component: FormlyFieldSelect,
    wrappers: ["form-field"]
  }, {
    name: "enum",
    extends: "select"
  }] };
}
var FormlyMatSelectModule = class FormlyMatSelectModule2 {
  static {
    this.\u0275fac = function FormlyMatSelectModule_Factory(__ngFactoryType__) {
      return new (__ngFactoryType__ || FormlyMatSelectModule2)();
    };
  }
  static {
    this.\u0275mod = /* @__PURE__ */ \u0275\u0275defineNgModule({
      type: FormlyMatSelectModule2,
      declarations: [FormlyFieldSelect],
      imports: [CommonModule, ReactiveFormsModule, MatSelectModule, MatPseudoCheckboxModule, FormlyMatFormFieldModule, FormlySelectModule, FormlyModule]
    });
  }
  static {
    this.\u0275inj = /* @__PURE__ */ \u0275\u0275defineInjector({
      imports: [CommonModule, ReactiveFormsModule, MatSelectModule, MatPseudoCheckboxModule, FormlyMatFormFieldModule, FormlySelectModule, FormlyModule.forChild(withFormlyFieldSelect())]
    });
  }
};
(() => {
  (typeof ngDevMode === "undefined" || ngDevMode) && setClassMetadata(FormlyMatSelectModule, [{
    type: NgModule,
    args: [{
      declarations: [FormlyFieldSelect],
      imports: [
        CommonModule,
        ReactiveFormsModule,
        MatSelectModule,
        MatPseudoCheckboxModule,
        FormlyMatFormFieldModule,
        FormlySelectModule,
        FormlyModule.forChild(withFormlyFieldSelect())
      ]
    }]
  }], null, null);
})();

// node_modules/@ngx-formly/material/fesm2022/ngx-formly-material.mjs
function withFormlyMaterial() {
  return [
    withFormlyFormField(),
    withFormlyFieldInput(),
    withFormlyFieldTextArea(),
    withFormlyFieldRadio(),
    withFormlyFieldCheckbox(),
    withFormlyFieldMultiCheckbox(),
    withFormlyFieldSelect()
  ];
}
var FormlyMaterialModule = class FormlyMaterialModule2 {
  static {
    this.\u0275fac = function FormlyMaterialModule_Factory(__ngFactoryType__) {
      return new (__ngFactoryType__ || FormlyMaterialModule2)();
    };
  }
  static {
    this.\u0275mod = /* @__PURE__ */ \u0275\u0275defineNgModule({
      type: FormlyMaterialModule2,
      imports: [FormlyMatFormFieldModule, FormlyMatInputModule, FormlyMatTextAreaModule, FormlyMatRadioModule, FormlyMatCheckboxModule, FormlyMatMultiCheckboxModule, FormlyMatSelectModule]
    });
  }
  static {
    this.\u0275inj = /* @__PURE__ */ \u0275\u0275defineInjector({
      imports: [FormlyMatFormFieldModule, FormlyMatInputModule, FormlyMatTextAreaModule, FormlyMatRadioModule, FormlyMatCheckboxModule, FormlyMatMultiCheckboxModule, FormlyMatSelectModule]
    });
  }
};
(() => {
  (typeof ngDevMode === "undefined" || ngDevMode) && setClassMetadata(FormlyMaterialModule, [{
    type: NgModule,
    args: [{ imports: [
      FormlyMatFormFieldModule,
      FormlyMatInputModule,
      FormlyMatTextAreaModule,
      FormlyMatRadioModule,
      FormlyMatCheckboxModule,
      FormlyMatMultiCheckboxModule,
      FormlyMatSelectModule
    ] }]
  }], null, null);
})();

// libs/shared/form/feature/src/lib/shared-form-feature.providers.ts
function provideFormlyConfig2() {
  return makeEnvironmentProviders([
    provideFormlyCore([
      {
        wrappers: [{ name: "addons", component: FormlyAddonsWrapperComponent }],
        extensions: [{ name: "addons", extension: { onPopulate: addonsExtension } }],
        validators: [
          { name: "url", validation: urlValidator },
          { name: "phone", validation: phoneValidator }
        ]
      },
      ...withFormlyMaterial(),
      withSelectPanelWidth()
    ]),
    {
      provide: FORMLY_CONFIG,
      useFactory: registerValidatorsMessageExtension,
      multi: true
    }
  ]);
}

// libs/nasa-images/search/feature/src/lib/nasa-images-search-feature-route-title.service.ts
var NasaImagesSearchSearchRouterTitleService = class _NasaImagesSearchSearchRouterTitleService {
  #store = inject(Store);
  /**
   * @description Sets the title for the search nasa images route.
   * @returns { Observable<string> } The string to show in the head title based in the search param (q) and the page number (page).
   */
  resolve() {
    return this.#store.select(selectRouteQueryParams).pipe(map((params) => {
      const validSearchTitle = `search by "${params?.["q"]}" (pag. ${params?.["page"]})`;
      return params["q"] ? validSearchTitle : "search";
    }));
  }
  static \u0275fac = function NasaImagesSearchSearchRouterTitleService_Factory(__ngFactoryType__) {
    return new (__ngFactoryType__ || _NasaImagesSearchSearchRouterTitleService)();
  };
  static \u0275prov = /* @__PURE__ */ \u0275\u0275defineInjectable({ token: _NasaImagesSearchSearchRouterTitleService, factory: _NasaImagesSearchSearchRouterTitleService.\u0275fac, providedIn: "root" });
};
(() => {
  (typeof ngDevMode === "undefined" || ngDevMode) && setClassMetadata(NasaImagesSearchSearchRouterTitleService, [{
    type: Injectable,
    args: [{
      providedIn: "root"
    }]
  }], null, null);
})();

// node_modules/date-fns/locale/_lib/buildFormatLongFn.js
function buildFormatLongFn(args) {
  return (options = {}) => {
    const width = options.width ? String(options.width) : args.defaultWidth;
    const format2 = args.formats[width] || args.formats[args.defaultWidth];
    return format2;
  };
}

// node_modules/date-fns/locale/_lib/buildLocalizeFn.js
function buildLocalizeFn(args) {
  return (value, options) => {
    const context = options?.context ? String(options.context) : "standalone";
    let valuesArray;
    if (context === "formatting" && args.formattingValues) {
      const defaultWidth = args.defaultFormattingWidth || args.defaultWidth;
      const width = options?.width ? String(options.width) : defaultWidth;
      valuesArray = args.formattingValues[width] || args.formattingValues[defaultWidth];
    } else {
      const defaultWidth = args.defaultWidth;
      const width = options?.width ? String(options.width) : args.defaultWidth;
      valuesArray = args.values[width] || args.values[defaultWidth];
    }
    const index2 = args.argumentCallback ? args.argumentCallback(value) : value;
    return valuesArray[index2];
  };
}

// node_modules/date-fns/locale/_lib/buildMatchFn.js
function buildMatchFn(args) {
  return (string, options = {}) => {
    const width = options.width;
    const matchPattern = width && args.matchPatterns[width] || args.matchPatterns[args.defaultMatchWidth];
    const matchResult = string.match(matchPattern);
    if (!matchResult) {
      return null;
    }
    const matchedString = matchResult[0];
    const parsePatterns = width && args.parsePatterns[width] || args.parsePatterns[args.defaultParseWidth];
    const key = Array.isArray(parsePatterns) ? findIndex(parsePatterns, (pattern) => pattern.test(matchedString)) : (
      // [TODO] -- I challenge you to fix the type
      findKey(parsePatterns, (pattern) => pattern.test(matchedString))
    );
    let value;
    value = args.valueCallback ? args.valueCallback(key) : key;
    value = options.valueCallback ? (
      // [TODO] -- I challenge you to fix the type
      options.valueCallback(value)
    ) : value;
    const rest = string.slice(matchedString.length);
    return { value, rest };
  };
}
function findKey(object, predicate) {
  for (const key in object) {
    if (Object.prototype.hasOwnProperty.call(object, key) && predicate(object[key])) {
      return key;
    }
  }
  return void 0;
}
function findIndex(array, predicate) {
  for (let key = 0; key < array.length; key++) {
    if (predicate(array[key])) {
      return key;
    }
  }
  return void 0;
}

// node_modules/date-fns/locale/_lib/buildMatchPatternFn.js
function buildMatchPatternFn(args) {
  return (string, options = {}) => {
    const matchResult = string.match(args.matchPattern);
    if (!matchResult) return null;
    const matchedString = matchResult[0];
    const parseResult = string.match(args.parsePattern);
    if (!parseResult) return null;
    let value = args.valueCallback ? args.valueCallback(parseResult[0]) : parseResult[0];
    value = options.valueCallback ? options.valueCallback(value) : value;
    const rest = string.slice(matchedString.length);
    return { value, rest };
  };
}

// node_modules/date-fns/constants.js
var daysInYear = 365.2425;
var maxTime = Math.pow(10, 8) * 24 * 60 * 60 * 1e3;
var minTime = -maxTime;
var millisecondsInWeek = 6048e5;
var millisecondsInDay = 864e5;
var millisecondsInMinute = 6e4;
var millisecondsInHour = 36e5;
var millisecondsInSecond = 1e3;
var secondsInHour = 3600;
var secondsInDay = secondsInHour * 24;
var secondsInWeek = secondsInDay * 7;
var secondsInYear = secondsInDay * daysInYear;
var secondsInMonth = secondsInYear / 12;
var secondsInQuarter = secondsInMonth * 3;
var constructFromSymbol = /* @__PURE__ */ Symbol.for("constructDateFrom");

// node_modules/date-fns/constructFrom.js
function constructFrom(date, value) {
  if (typeof date === "function") return date(value);
  if (date && typeof date === "object" && constructFromSymbol in date)
    return date[constructFromSymbol](value);
  if (date instanceof Date) return new date.constructor(value);
  return new Date(value);
}

// node_modules/date-fns/_lib/normalizeDates.js
function normalizeDates(context, ...dates) {
  const normalize = constructFrom.bind(
    null,
    context || dates.find((date) => typeof date === "object")
  );
  return dates.map(normalize);
}

// node_modules/date-fns/_lib/defaultOptions.js
var defaultOptions = {};
function getDefaultOptions() {
  return defaultOptions;
}

// node_modules/date-fns/toDate.js
function toDate(argument, context) {
  return constructFrom(context || argument, argument);
}

// node_modules/date-fns/startOfWeek.js
function startOfWeek(date, options) {
  const defaultOptions2 = getDefaultOptions();
  const weekStartsOn = options?.weekStartsOn ?? options?.locale?.options?.weekStartsOn ?? defaultOptions2.weekStartsOn ?? defaultOptions2.locale?.options?.weekStartsOn ?? 0;
  const _date = toDate(date, options?.in);
  const day = _date.getDay();
  const diff = (day < weekStartsOn ? 7 : 0) + day - weekStartsOn;
  _date.setDate(_date.getDate() - diff);
  _date.setHours(0, 0, 0, 0);
  return _date;
}

// node_modules/date-fns/locale/en-US/_lib/formatDistance.js
var formatDistanceLocale = {
  lessThanXSeconds: {
    one: "less than a second",
    other: "less than {{count}} seconds"
  },
  xSeconds: {
    one: "1 second",
    other: "{{count}} seconds"
  },
  halfAMinute: "half a minute",
  lessThanXMinutes: {
    one: "less than a minute",
    other: "less than {{count}} minutes"
  },
  xMinutes: {
    one: "1 minute",
    other: "{{count}} minutes"
  },
  aboutXHours: {
    one: "about 1 hour",
    other: "about {{count}} hours"
  },
  xHours: {
    one: "1 hour",
    other: "{{count}} hours"
  },
  xDays: {
    one: "1 day",
    other: "{{count}} days"
  },
  aboutXWeeks: {
    one: "about 1 week",
    other: "about {{count}} weeks"
  },
  xWeeks: {
    one: "1 week",
    other: "{{count}} weeks"
  },
  aboutXMonths: {
    one: "about 1 month",
    other: "about {{count}} months"
  },
  xMonths: {
    one: "1 month",
    other: "{{count}} months"
  },
  aboutXYears: {
    one: "about 1 year",
    other: "about {{count}} years"
  },
  xYears: {
    one: "1 year",
    other: "{{count}} years"
  },
  overXYears: {
    one: "over 1 year",
    other: "over {{count}} years"
  },
  almostXYears: {
    one: "almost 1 year",
    other: "almost {{count}} years"
  }
};
var formatDistance = (token, count, options) => {
  let result;
  const tokenValue = formatDistanceLocale[token];
  if (typeof tokenValue === "string") {
    result = tokenValue;
  } else if (count === 1) {
    result = tokenValue.one;
  } else {
    result = tokenValue.other.replace("{{count}}", count.toString());
  }
  if (options?.addSuffix) {
    if (options.comparison && options.comparison > 0) {
      return "in " + result;
    } else {
      return result + " ago";
    }
  }
  return result;
};

// node_modules/date-fns/locale/en-US/_lib/formatRelative.js
var formatRelativeLocale = {
  lastWeek: "'last' eeee 'at' p",
  yesterday: "'yesterday at' p",
  today: "'today at' p",
  tomorrow: "'tomorrow at' p",
  nextWeek: "eeee 'at' p",
  other: "P"
};
var formatRelative = (token, _date, _baseDate, _options) => formatRelativeLocale[token];

// node_modules/date-fns/locale/en-US/_lib/localize.js
var eraValues = {
  narrow: ["B", "A"],
  abbreviated: ["BC", "AD"],
  wide: ["Before Christ", "Anno Domini"]
};
var quarterValues = {
  narrow: ["1", "2", "3", "4"],
  abbreviated: ["Q1", "Q2", "Q3", "Q4"],
  wide: ["1st quarter", "2nd quarter", "3rd quarter", "4th quarter"]
};
var monthValues = {
  narrow: ["J", "F", "M", "A", "M", "J", "J", "A", "S", "O", "N", "D"],
  abbreviated: [
    "Jan",
    "Feb",
    "Mar",
    "Apr",
    "May",
    "Jun",
    "Jul",
    "Aug",
    "Sep",
    "Oct",
    "Nov",
    "Dec"
  ],
  wide: [
    "January",
    "February",
    "March",
    "April",
    "May",
    "June",
    "July",
    "August",
    "September",
    "October",
    "November",
    "December"
  ]
};
var dayValues = {
  narrow: ["S", "M", "T", "W", "T", "F", "S"],
  short: ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"],
  abbreviated: ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"],
  wide: [
    "Sunday",
    "Monday",
    "Tuesday",
    "Wednesday",
    "Thursday",
    "Friday",
    "Saturday"
  ]
};
var dayPeriodValues = {
  narrow: {
    am: "a",
    pm: "p",
    midnight: "mi",
    noon: "n",
    morning: "morning",
    afternoon: "afternoon",
    evening: "evening",
    night: "night"
  },
  abbreviated: {
    am: "AM",
    pm: "PM",
    midnight: "midnight",
    noon: "noon",
    morning: "morning",
    afternoon: "afternoon",
    evening: "evening",
    night: "night"
  },
  wide: {
    am: "a.m.",
    pm: "p.m.",
    midnight: "midnight",
    noon: "noon",
    morning: "morning",
    afternoon: "afternoon",
    evening: "evening",
    night: "night"
  }
};
var formattingDayPeriodValues = {
  narrow: {
    am: "a",
    pm: "p",
    midnight: "mi",
    noon: "n",
    morning: "in the morning",
    afternoon: "in the afternoon",
    evening: "in the evening",
    night: "at night"
  },
  abbreviated: {
    am: "AM",
    pm: "PM",
    midnight: "midnight",
    noon: "noon",
    morning: "in the morning",
    afternoon: "in the afternoon",
    evening: "in the evening",
    night: "at night"
  },
  wide: {
    am: "a.m.",
    pm: "p.m.",
    midnight: "midnight",
    noon: "noon",
    morning: "in the morning",
    afternoon: "in the afternoon",
    evening: "in the evening",
    night: "at night"
  }
};
var ordinalNumber = (dirtyNumber, _options) => {
  const number = Number(dirtyNumber);
  const rem100 = number % 100;
  if (rem100 > 20 || rem100 < 10) {
    switch (rem100 % 10) {
      case 1:
        return number + "st";
      case 2:
        return number + "nd";
      case 3:
        return number + "rd";
    }
  }
  return number + "th";
};
var localize = {
  ordinalNumber,
  era: buildLocalizeFn({
    values: eraValues,
    defaultWidth: "wide"
  }),
  quarter: buildLocalizeFn({
    values: quarterValues,
    defaultWidth: "wide",
    argumentCallback: (quarter) => quarter - 1
  }),
  month: buildLocalizeFn({
    values: monthValues,
    defaultWidth: "wide"
  }),
  day: buildLocalizeFn({
    values: dayValues,
    defaultWidth: "wide"
  }),
  dayPeriod: buildLocalizeFn({
    values: dayPeriodValues,
    defaultWidth: "wide",
    formattingValues: formattingDayPeriodValues,
    defaultFormattingWidth: "wide"
  })
};

// node_modules/date-fns/locale/en-US/_lib/match.js
var matchOrdinalNumberPattern = /^(\d+)(th|st|nd|rd)?/i;
var parseOrdinalNumberPattern = /\d+/i;
var matchEraPatterns = {
  narrow: /^(b|a)/i,
  abbreviated: /^(b\.?\s?c\.?|b\.?\s?c\.?\s?e\.?|a\.?\s?d\.?|c\.?\s?e\.?)/i,
  wide: /^(before christ|before common era|anno domini|common era)/i
};
var parseEraPatterns = {
  any: [/^b/i, /^(a|c)/i]
};
var matchQuarterPatterns = {
  narrow: /^[1234]/i,
  abbreviated: /^q[1234]/i,
  wide: /^[1234](th|st|nd|rd)? quarter/i
};
var parseQuarterPatterns = {
  any: [/1/i, /2/i, /3/i, /4/i]
};
var matchMonthPatterns = {
  narrow: /^[jfmasond]/i,
  abbreviated: /^(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)/i,
  wide: /^(january|february|march|april|may|june|july|august|september|october|november|december)/i
};
var parseMonthPatterns = {
  narrow: [
    /^j/i,
    /^f/i,
    /^m/i,
    /^a/i,
    /^m/i,
    /^j/i,
    /^j/i,
    /^a/i,
    /^s/i,
    /^o/i,
    /^n/i,
    /^d/i
  ],
  any: [
    /^ja/i,
    /^f/i,
    /^mar/i,
    /^ap/i,
    /^may/i,
    /^jun/i,
    /^jul/i,
    /^au/i,
    /^s/i,
    /^o/i,
    /^n/i,
    /^d/i
  ]
};
var matchDayPatterns = {
  narrow: /^[smtwf]/i,
  short: /^(su|mo|tu|we|th|fr|sa)/i,
  abbreviated: /^(sun|mon|tue|wed|thu|fri|sat)/i,
  wide: /^(sunday|monday|tuesday|wednesday|thursday|friday|saturday)/i
};
var parseDayPatterns = {
  narrow: [/^s/i, /^m/i, /^t/i, /^w/i, /^t/i, /^f/i, /^s/i],
  any: [/^su/i, /^m/i, /^tu/i, /^w/i, /^th/i, /^f/i, /^sa/i]
};
var matchDayPeriodPatterns = {
  narrow: /^(a|p|mi|n|(in the|at) (morning|afternoon|evening|night))/i,
  any: /^([ap]\.?\s?m\.?|midnight|noon|(in the|at) (morning|afternoon|evening|night))/i
};
var parseDayPeriodPatterns = {
  any: {
    am: /^a/i,
    pm: /^p/i,
    midnight: /^mi/i,
    noon: /^no/i,
    morning: /morning/i,
    afternoon: /afternoon/i,
    evening: /evening/i,
    night: /night/i
  }
};
var match = {
  ordinalNumber: buildMatchPatternFn({
    matchPattern: matchOrdinalNumberPattern,
    parsePattern: parseOrdinalNumberPattern,
    valueCallback: (value) => parseInt(value, 10)
  }),
  era: buildMatchFn({
    matchPatterns: matchEraPatterns,
    defaultMatchWidth: "wide",
    parsePatterns: parseEraPatterns,
    defaultParseWidth: "any"
  }),
  quarter: buildMatchFn({
    matchPatterns: matchQuarterPatterns,
    defaultMatchWidth: "wide",
    parsePatterns: parseQuarterPatterns,
    defaultParseWidth: "any",
    valueCallback: (index2) => index2 + 1
  }),
  month: buildMatchFn({
    matchPatterns: matchMonthPatterns,
    defaultMatchWidth: "wide",
    parsePatterns: parseMonthPatterns,
    defaultParseWidth: "any"
  }),
  day: buildMatchFn({
    matchPatterns: matchDayPatterns,
    defaultMatchWidth: "wide",
    parsePatterns: parseDayPatterns,
    defaultParseWidth: "any"
  }),
  dayPeriod: buildMatchFn({
    matchPatterns: matchDayPeriodPatterns,
    defaultMatchWidth: "any",
    parsePatterns: parseDayPeriodPatterns,
    defaultParseWidth: "any"
  })
};

// node_modules/date-fns/locale/en-US/_lib/formatLong.js
var dateFormats = {
  full: "EEEE, MMMM do, y",
  long: "MMMM do, y",
  medium: "MMM d, y",
  short: "MM/dd/yyyy"
};
var timeFormats = {
  full: "h:mm:ss a zzzz",
  long: "h:mm:ss a z",
  medium: "h:mm:ss a",
  short: "h:mm a"
};
var dateTimeFormats = {
  full: "{{date}} 'at' {{time}}",
  long: "{{date}} 'at' {{time}}",
  medium: "{{date}}, {{time}}",
  short: "{{date}}, {{time}}"
};
var formatLong = {
  date: buildFormatLongFn({
    formats: dateFormats,
    defaultWidth: "full"
  }),
  time: buildFormatLongFn({
    formats: timeFormats,
    defaultWidth: "full"
  }),
  dateTime: buildFormatLongFn({
    formats: dateTimeFormats,
    defaultWidth: "full"
  })
};

// node_modules/date-fns/locale/en-US.js
var enUS = {
  code: "en-US",
  formatDistance,
  formatLong,
  formatRelative,
  localize,
  match,
  options: {
    weekStartsOn: 0,
    firstWeekContainsDate: 1
  }
};

// node_modules/date-fns/addDays.js
function addDays(date, amount, options) {
  const _date = toDate(date, options?.in);
  if (isNaN(amount)) return constructFrom(options?.in || date, NaN);
  if (!amount) return _date;
  _date.setDate(_date.getDate() + amount);
  return _date;
}

// node_modules/date-fns/addMonths.js
function addMonths(date, amount, options) {
  const _date = toDate(date, options?.in);
  if (isNaN(amount)) return constructFrom(options?.in || date, NaN);
  if (!amount) {
    return _date;
  }
  const dayOfMonth = _date.getDate();
  const endOfDesiredMonth = constructFrom(options?.in || date, _date.getTime());
  endOfDesiredMonth.setMonth(_date.getMonth() + amount + 1, 0);
  const daysInMonth = endOfDesiredMonth.getDate();
  if (dayOfMonth >= daysInMonth) {
    return endOfDesiredMonth;
  } else {
    _date.setFullYear(
      endOfDesiredMonth.getFullYear(),
      endOfDesiredMonth.getMonth(),
      dayOfMonth
    );
    return _date;
  }
}

// node_modules/date-fns/addMilliseconds.js
function addMilliseconds(date, amount, options) {
  return constructFrom(options?.in || date, +toDate(date) + amount);
}

// node_modules/date-fns/startOfISOWeek.js
function startOfISOWeek(date, options) {
  return startOfWeek(date, __spreadProps(__spreadValues({}, options), { weekStartsOn: 1 }));
}

// node_modules/date-fns/getISOWeekYear.js
function getISOWeekYear(date, options) {
  const _date = toDate(date, options?.in);
  const year = _date.getFullYear();
  const fourthOfJanuaryOfNextYear = constructFrom(_date, 0);
  fourthOfJanuaryOfNextYear.setFullYear(year + 1, 0, 4);
  fourthOfJanuaryOfNextYear.setHours(0, 0, 0, 0);
  const startOfNextYear = startOfISOWeek(fourthOfJanuaryOfNextYear);
  const fourthOfJanuaryOfThisYear = constructFrom(_date, 0);
  fourthOfJanuaryOfThisYear.setFullYear(year, 0, 4);
  fourthOfJanuaryOfThisYear.setHours(0, 0, 0, 0);
  const startOfThisYear = startOfISOWeek(fourthOfJanuaryOfThisYear);
  if (_date.getTime() >= startOfNextYear.getTime()) {
    return year + 1;
  } else if (_date.getTime() >= startOfThisYear.getTime()) {
    return year;
  } else {
    return year - 1;
  }
}

// node_modules/date-fns/_lib/getTimezoneOffsetInMilliseconds.js
function getTimezoneOffsetInMilliseconds(date) {
  const _date = toDate(date);
  const utcDate = new Date(
    Date.UTC(
      _date.getFullYear(),
      _date.getMonth(),
      _date.getDate(),
      _date.getHours(),
      _date.getMinutes(),
      _date.getSeconds(),
      _date.getMilliseconds()
    )
  );
  utcDate.setUTCFullYear(_date.getFullYear());
  return +date - +utcDate;
}

// node_modules/date-fns/startOfDay.js
function startOfDay(date, options) {
  const _date = toDate(date, options?.in);
  _date.setHours(0, 0, 0, 0);
  return _date;
}

// node_modules/date-fns/differenceInCalendarDays.js
function differenceInCalendarDays(laterDate, earlierDate, options) {
  const [laterDate_, earlierDate_] = normalizeDates(
    options?.in,
    laterDate,
    earlierDate
  );
  const laterStartOfDay = startOfDay(laterDate_);
  const earlierStartOfDay = startOfDay(earlierDate_);
  const laterTimestamp = +laterStartOfDay - getTimezoneOffsetInMilliseconds(laterStartOfDay);
  const earlierTimestamp = +earlierStartOfDay - getTimezoneOffsetInMilliseconds(earlierStartOfDay);
  return Math.round((laterTimestamp - earlierTimestamp) / millisecondsInDay);
}

// node_modules/date-fns/startOfISOWeekYear.js
function startOfISOWeekYear(date, options) {
  const year = getISOWeekYear(date, options);
  const fourthOfJanuary = constructFrom(options?.in || date, 0);
  fourthOfJanuary.setFullYear(year, 0, 4);
  fourthOfJanuary.setHours(0, 0, 0, 0);
  return startOfISOWeek(fourthOfJanuary);
}

// node_modules/date-fns/addSeconds.js
function addSeconds(date, amount, options) {
  return addMilliseconds(date, amount * 1e3, options);
}

// node_modules/date-fns/addYears.js
function addYears(date, amount, options) {
  return addMonths(date, amount * 12, options);
}

// node_modules/date-fns/isDate.js
function isDate(value) {
  return value instanceof Date || typeof value === "object" && Object.prototype.toString.call(value) === "[object Date]";
}

// node_modules/date-fns/isValid.js
function isValid(date) {
  return !(!isDate(date) && typeof date !== "number" || isNaN(+toDate(date)));
}

// node_modules/date-fns/startOfYear.js
function startOfYear(date, options) {
  const date_ = toDate(date, options?.in);
  date_.setFullYear(date_.getFullYear(), 0, 1);
  date_.setHours(0, 0, 0, 0);
  return date_;
}

// node_modules/date-fns/getDayOfYear.js
function getDayOfYear(date, options) {
  const _date = toDate(date, options?.in);
  const diff = differenceInCalendarDays(_date, startOfYear(_date));
  const dayOfYear = diff + 1;
  return dayOfYear;
}

// node_modules/date-fns/getISOWeek.js
function getISOWeek(date, options) {
  const _date = toDate(date, options?.in);
  const diff = +startOfISOWeek(_date) - +startOfISOWeekYear(_date);
  return Math.round(diff / millisecondsInWeek) + 1;
}

// node_modules/date-fns/getWeekYear.js
function getWeekYear(date, options) {
  const _date = toDate(date, options?.in);
  const year = _date.getFullYear();
  const defaultOptions2 = getDefaultOptions();
  const firstWeekContainsDate = options?.firstWeekContainsDate ?? options?.locale?.options?.firstWeekContainsDate ?? defaultOptions2.firstWeekContainsDate ?? defaultOptions2.locale?.options?.firstWeekContainsDate ?? 1;
  const firstWeekOfNextYear = constructFrom(options?.in || date, 0);
  firstWeekOfNextYear.setFullYear(year + 1, 0, firstWeekContainsDate);
  firstWeekOfNextYear.setHours(0, 0, 0, 0);
  const startOfNextYear = startOfWeek(firstWeekOfNextYear, options);
  const firstWeekOfThisYear = constructFrom(options?.in || date, 0);
  firstWeekOfThisYear.setFullYear(year, 0, firstWeekContainsDate);
  firstWeekOfThisYear.setHours(0, 0, 0, 0);
  const startOfThisYear = startOfWeek(firstWeekOfThisYear, options);
  if (+_date >= +startOfNextYear) {
    return year + 1;
  } else if (+_date >= +startOfThisYear) {
    return year;
  } else {
    return year - 1;
  }
}

// node_modules/date-fns/startOfWeekYear.js
function startOfWeekYear(date, options) {
  const defaultOptions2 = getDefaultOptions();
  const firstWeekContainsDate = options?.firstWeekContainsDate ?? options?.locale?.options?.firstWeekContainsDate ?? defaultOptions2.firstWeekContainsDate ?? defaultOptions2.locale?.options?.firstWeekContainsDate ?? 1;
  const year = getWeekYear(date, options);
  const firstWeek = constructFrom(options?.in || date, 0);
  firstWeek.setFullYear(year, 0, firstWeekContainsDate);
  firstWeek.setHours(0, 0, 0, 0);
  const _date = startOfWeek(firstWeek, options);
  return _date;
}

// node_modules/date-fns/getWeek.js
function getWeek(date, options) {
  const _date = toDate(date, options?.in);
  const diff = +startOfWeek(_date, options) - +startOfWeekYear(_date, options);
  return Math.round(diff / millisecondsInWeek) + 1;
}

// node_modules/date-fns/_lib/addLeadingZeros.js
function addLeadingZeros(number, targetLength) {
  const sign = number < 0 ? "-" : "";
  const output2 = Math.abs(number).toString().padStart(targetLength, "0");
  return sign + output2;
}

// node_modules/date-fns/_lib/format/lightFormatters.js
var lightFormatters = {
  // Year
  y(date, token) {
    const signedYear = date.getFullYear();
    const year = signedYear > 0 ? signedYear : 1 - signedYear;
    return addLeadingZeros(token === "yy" ? year % 100 : year, token.length);
  },
  // Month
  M(date, token) {
    const month = date.getMonth();
    return token === "M" ? String(month + 1) : addLeadingZeros(month + 1, 2);
  },
  // Day of the month
  d(date, token) {
    return addLeadingZeros(date.getDate(), token.length);
  },
  // AM or PM
  a(date, token) {
    const dayPeriodEnumValue = date.getHours() / 12 >= 1 ? "pm" : "am";
    switch (token) {
      case "a":
      case "aa":
        return dayPeriodEnumValue.toUpperCase();
      case "aaa":
        return dayPeriodEnumValue;
      case "aaaaa":
        return dayPeriodEnumValue[0];
      case "aaaa":
      default:
        return dayPeriodEnumValue === "am" ? "a.m." : "p.m.";
    }
  },
  // Hour [1-12]
  h(date, token) {
    return addLeadingZeros(date.getHours() % 12 || 12, token.length);
  },
  // Hour [0-23]
  H(date, token) {
    return addLeadingZeros(date.getHours(), token.length);
  },
  // Minute
  m(date, token) {
    return addLeadingZeros(date.getMinutes(), token.length);
  },
  // Second
  s(date, token) {
    return addLeadingZeros(date.getSeconds(), token.length);
  },
  // Fraction of second
  S(date, token) {
    const numberOfDigits = token.length;
    const milliseconds = date.getMilliseconds();
    const fractionalSeconds = Math.trunc(
      milliseconds * Math.pow(10, numberOfDigits - 3)
    );
    return addLeadingZeros(fractionalSeconds, token.length);
  }
};

// node_modules/date-fns/_lib/format/formatters.js
var dayPeriodEnum = {
  am: "am",
  pm: "pm",
  midnight: "midnight",
  noon: "noon",
  morning: "morning",
  afternoon: "afternoon",
  evening: "evening",
  night: "night"
};
var formatters = {
  // Era
  G: function(date, token, localize2) {
    const era = date.getFullYear() > 0 ? 1 : 0;
    switch (token) {
      // AD, BC
      case "G":
      case "GG":
      case "GGG":
        return localize2.era(era, { width: "abbreviated" });
      // A, B
      case "GGGGG":
        return localize2.era(era, { width: "narrow" });
      // Anno Domini, Before Christ
      case "GGGG":
      default:
        return localize2.era(era, { width: "wide" });
    }
  },
  // Year
  y: function(date, token, localize2) {
    if (token === "yo") {
      const signedYear = date.getFullYear();
      const year = signedYear > 0 ? signedYear : 1 - signedYear;
      return localize2.ordinalNumber(year, { unit: "year" });
    }
    return lightFormatters.y(date, token);
  },
  // Local week-numbering year
  Y: function(date, token, localize2, options) {
    const signedWeekYear = getWeekYear(date, options);
    const weekYear = signedWeekYear > 0 ? signedWeekYear : 1 - signedWeekYear;
    if (token === "YY") {
      const twoDigitYear = weekYear % 100;
      return addLeadingZeros(twoDigitYear, 2);
    }
    if (token === "Yo") {
      return localize2.ordinalNumber(weekYear, { unit: "year" });
    }
    return addLeadingZeros(weekYear, token.length);
  },
  // ISO week-numbering year
  R: function(date, token) {
    const isoWeekYear = getISOWeekYear(date);
    return addLeadingZeros(isoWeekYear, token.length);
  },
  // Extended year. This is a single number designating the year of this calendar system.
  // The main difference between `y` and `u` localizers are B.C. years:
  // | Year | `y` | `u` |
  // |------|-----|-----|
  // | AC 1 |   1 |   1 |
  // | BC 1 |   1 |   0 |
  // | BC 2 |   2 |  -1 |
  // Also `yy` always returns the last two digits of a year,
  // while `uu` pads single digit years to 2 characters and returns other years unchanged.
  u: function(date, token) {
    const year = date.getFullYear();
    return addLeadingZeros(year, token.length);
  },
  // Quarter
  Q: function(date, token, localize2) {
    const quarter = Math.ceil((date.getMonth() + 1) / 3);
    switch (token) {
      // 1, 2, 3, 4
      case "Q":
        return String(quarter);
      // 01, 02, 03, 04
      case "QQ":
        return addLeadingZeros(quarter, 2);
      // 1st, 2nd, 3rd, 4th
      case "Qo":
        return localize2.ordinalNumber(quarter, { unit: "quarter" });
      // Q1, Q2, Q3, Q4
      case "QQQ":
        return localize2.quarter(quarter, {
          width: "abbreviated",
          context: "formatting"
        });
      // 1, 2, 3, 4 (narrow quarter; could be not numerical)
      case "QQQQQ":
        return localize2.quarter(quarter, {
          width: "narrow",
          context: "formatting"
        });
      // 1st quarter, 2nd quarter, ...
      case "QQQQ":
      default:
        return localize2.quarter(quarter, {
          width: "wide",
          context: "formatting"
        });
    }
  },
  // Stand-alone quarter
  q: function(date, token, localize2) {
    const quarter = Math.ceil((date.getMonth() + 1) / 3);
    switch (token) {
      // 1, 2, 3, 4
      case "q":
        return String(quarter);
      // 01, 02, 03, 04
      case "qq":
        return addLeadingZeros(quarter, 2);
      // 1st, 2nd, 3rd, 4th
      case "qo":
        return localize2.ordinalNumber(quarter, { unit: "quarter" });
      // Q1, Q2, Q3, Q4
      case "qqq":
        return localize2.quarter(quarter, {
          width: "abbreviated",
          context: "standalone"
        });
      // 1, 2, 3, 4 (narrow quarter; could be not numerical)
      case "qqqqq":
        return localize2.quarter(quarter, {
          width: "narrow",
          context: "standalone"
        });
      // 1st quarter, 2nd quarter, ...
      case "qqqq":
      default:
        return localize2.quarter(quarter, {
          width: "wide",
          context: "standalone"
        });
    }
  },
  // Month
  M: function(date, token, localize2) {
    const month = date.getMonth();
    switch (token) {
      case "M":
      case "MM":
        return lightFormatters.M(date, token);
      // 1st, 2nd, ..., 12th
      case "Mo":
        return localize2.ordinalNumber(month + 1, { unit: "month" });
      // Jan, Feb, ..., Dec
      case "MMM":
        return localize2.month(month, {
          width: "abbreviated",
          context: "formatting"
        });
      // J, F, ..., D
      case "MMMMM":
        return localize2.month(month, {
          width: "narrow",
          context: "formatting"
        });
      // January, February, ..., December
      case "MMMM":
      default:
        return localize2.month(month, { width: "wide", context: "formatting" });
    }
  },
  // Stand-alone month
  L: function(date, token, localize2) {
    const month = date.getMonth();
    switch (token) {
      // 1, 2, ..., 12
      case "L":
        return String(month + 1);
      // 01, 02, ..., 12
      case "LL":
        return addLeadingZeros(month + 1, 2);
      // 1st, 2nd, ..., 12th
      case "Lo":
        return localize2.ordinalNumber(month + 1, { unit: "month" });
      // Jan, Feb, ..., Dec
      case "LLL":
        return localize2.month(month, {
          width: "abbreviated",
          context: "standalone"
        });
      // J, F, ..., D
      case "LLLLL":
        return localize2.month(month, {
          width: "narrow",
          context: "standalone"
        });
      // January, February, ..., December
      case "LLLL":
      default:
        return localize2.month(month, { width: "wide", context: "standalone" });
    }
  },
  // Local week of year
  w: function(date, token, localize2, options) {
    const week = getWeek(date, options);
    if (token === "wo") {
      return localize2.ordinalNumber(week, { unit: "week" });
    }
    return addLeadingZeros(week, token.length);
  },
  // ISO week of year
  I: function(date, token, localize2) {
    const isoWeek = getISOWeek(date);
    if (token === "Io") {
      return localize2.ordinalNumber(isoWeek, { unit: "week" });
    }
    return addLeadingZeros(isoWeek, token.length);
  },
  // Day of the month
  d: function(date, token, localize2) {
    if (token === "do") {
      return localize2.ordinalNumber(date.getDate(), { unit: "date" });
    }
    return lightFormatters.d(date, token);
  },
  // Day of year
  D: function(date, token, localize2) {
    const dayOfYear = getDayOfYear(date);
    if (token === "Do") {
      return localize2.ordinalNumber(dayOfYear, { unit: "dayOfYear" });
    }
    return addLeadingZeros(dayOfYear, token.length);
  },
  // Day of week
  E: function(date, token, localize2) {
    const dayOfWeek = date.getDay();
    switch (token) {
      // Tue
      case "E":
      case "EE":
      case "EEE":
        return localize2.day(dayOfWeek, {
          width: "abbreviated",
          context: "formatting"
        });
      // T
      case "EEEEE":
        return localize2.day(dayOfWeek, {
          width: "narrow",
          context: "formatting"
        });
      // Tu
      case "EEEEEE":
        return localize2.day(dayOfWeek, {
          width: "short",
          context: "formatting"
        });
      // Tuesday
      case "EEEE":
      default:
        return localize2.day(dayOfWeek, {
          width: "wide",
          context: "formatting"
        });
    }
  },
  // Local day of week
  e: function(date, token, localize2, options) {
    const dayOfWeek = date.getDay();
    const localDayOfWeek = (dayOfWeek - options.weekStartsOn + 8) % 7 || 7;
    switch (token) {
      // Numerical value (Nth day of week with current locale or weekStartsOn)
      case "e":
        return String(localDayOfWeek);
      // Padded numerical value
      case "ee":
        return addLeadingZeros(localDayOfWeek, 2);
      // 1st, 2nd, ..., 7th
      case "eo":
        return localize2.ordinalNumber(localDayOfWeek, { unit: "day" });
      case "eee":
        return localize2.day(dayOfWeek, {
          width: "abbreviated",
          context: "formatting"
        });
      // T
      case "eeeee":
        return localize2.day(dayOfWeek, {
          width: "narrow",
          context: "formatting"
        });
      // Tu
      case "eeeeee":
        return localize2.day(dayOfWeek, {
          width: "short",
          context: "formatting"
        });
      // Tuesday
      case "eeee":
      default:
        return localize2.day(dayOfWeek, {
          width: "wide",
          context: "formatting"
        });
    }
  },
  // Stand-alone local day of week
  c: function(date, token, localize2, options) {
    const dayOfWeek = date.getDay();
    const localDayOfWeek = (dayOfWeek - options.weekStartsOn + 8) % 7 || 7;
    switch (token) {
      // Numerical value (same as in `e`)
      case "c":
        return String(localDayOfWeek);
      // Padded numerical value
      case "cc":
        return addLeadingZeros(localDayOfWeek, token.length);
      // 1st, 2nd, ..., 7th
      case "co":
        return localize2.ordinalNumber(localDayOfWeek, { unit: "day" });
      case "ccc":
        return localize2.day(dayOfWeek, {
          width: "abbreviated",
          context: "standalone"
        });
      // T
      case "ccccc":
        return localize2.day(dayOfWeek, {
          width: "narrow",
          context: "standalone"
        });
      // Tu
      case "cccccc":
        return localize2.day(dayOfWeek, {
          width: "short",
          context: "standalone"
        });
      // Tuesday
      case "cccc":
      default:
        return localize2.day(dayOfWeek, {
          width: "wide",
          context: "standalone"
        });
    }
  },
  // ISO day of week
  i: function(date, token, localize2) {
    const dayOfWeek = date.getDay();
    const isoDayOfWeek = dayOfWeek === 0 ? 7 : dayOfWeek;
    switch (token) {
      // 2
      case "i":
        return String(isoDayOfWeek);
      // 02
      case "ii":
        return addLeadingZeros(isoDayOfWeek, token.length);
      // 2nd
      case "io":
        return localize2.ordinalNumber(isoDayOfWeek, { unit: "day" });
      // Tue
      case "iii":
        return localize2.day(dayOfWeek, {
          width: "abbreviated",
          context: "formatting"
        });
      // T
      case "iiiii":
        return localize2.day(dayOfWeek, {
          width: "narrow",
          context: "formatting"
        });
      // Tu
      case "iiiiii":
        return localize2.day(dayOfWeek, {
          width: "short",
          context: "formatting"
        });
      // Tuesday
      case "iiii":
      default:
        return localize2.day(dayOfWeek, {
          width: "wide",
          context: "formatting"
        });
    }
  },
  // AM or PM
  a: function(date, token, localize2) {
    const hours = date.getHours();
    const dayPeriodEnumValue = hours / 12 >= 1 ? "pm" : "am";
    switch (token) {
      case "a":
      case "aa":
        return localize2.dayPeriod(dayPeriodEnumValue, {
          width: "abbreviated",
          context: "formatting"
        });
      case "aaa":
        return localize2.dayPeriod(dayPeriodEnumValue, {
          width: "abbreviated",
          context: "formatting"
        }).toLowerCase();
      case "aaaaa":
        return localize2.dayPeriod(dayPeriodEnumValue, {
          width: "narrow",
          context: "formatting"
        });
      case "aaaa":
      default:
        return localize2.dayPeriod(dayPeriodEnumValue, {
          width: "wide",
          context: "formatting"
        });
    }
  },
  // AM, PM, midnight, noon
  b: function(date, token, localize2) {
    const hours = date.getHours();
    let dayPeriodEnumValue;
    if (hours === 12) {
      dayPeriodEnumValue = dayPeriodEnum.noon;
    } else if (hours === 0) {
      dayPeriodEnumValue = dayPeriodEnum.midnight;
    } else {
      dayPeriodEnumValue = hours / 12 >= 1 ? "pm" : "am";
    }
    switch (token) {
      case "b":
      case "bb":
        return localize2.dayPeriod(dayPeriodEnumValue, {
          width: "abbreviated",
          context: "formatting"
        });
      case "bbb":
        return localize2.dayPeriod(dayPeriodEnumValue, {
          width: "abbreviated",
          context: "formatting"
        }).toLowerCase();
      case "bbbbb":
        return localize2.dayPeriod(dayPeriodEnumValue, {
          width: "narrow",
          context: "formatting"
        });
      case "bbbb":
      default:
        return localize2.dayPeriod(dayPeriodEnumValue, {
          width: "wide",
          context: "formatting"
        });
    }
  },
  // in the morning, in the afternoon, in the evening, at night
  B: function(date, token, localize2) {
    const hours = date.getHours();
    let dayPeriodEnumValue;
    if (hours >= 17) {
      dayPeriodEnumValue = dayPeriodEnum.evening;
    } else if (hours >= 12) {
      dayPeriodEnumValue = dayPeriodEnum.afternoon;
    } else if (hours >= 4) {
      dayPeriodEnumValue = dayPeriodEnum.morning;
    } else {
      dayPeriodEnumValue = dayPeriodEnum.night;
    }
    switch (token) {
      case "B":
      case "BB":
      case "BBB":
        return localize2.dayPeriod(dayPeriodEnumValue, {
          width: "abbreviated",
          context: "formatting"
        });
      case "BBBBB":
        return localize2.dayPeriod(dayPeriodEnumValue, {
          width: "narrow",
          context: "formatting"
        });
      case "BBBB":
      default:
        return localize2.dayPeriod(dayPeriodEnumValue, {
          width: "wide",
          context: "formatting"
        });
    }
  },
  // Hour [1-12]
  h: function(date, token, localize2) {
    if (token === "ho") {
      let hours = date.getHours() % 12;
      if (hours === 0) hours = 12;
      return localize2.ordinalNumber(hours, { unit: "hour" });
    }
    return lightFormatters.h(date, token);
  },
  // Hour [0-23]
  H: function(date, token, localize2) {
    if (token === "Ho") {
      return localize2.ordinalNumber(date.getHours(), { unit: "hour" });
    }
    return lightFormatters.H(date, token);
  },
  // Hour [0-11]
  K: function(date, token, localize2) {
    const hours = date.getHours() % 12;
    if (token === "Ko") {
      return localize2.ordinalNumber(hours, { unit: "hour" });
    }
    return addLeadingZeros(hours, token.length);
  },
  // Hour [1-24]
  k: function(date, token, localize2) {
    let hours = date.getHours();
    if (hours === 0) hours = 24;
    if (token === "ko") {
      return localize2.ordinalNumber(hours, { unit: "hour" });
    }
    return addLeadingZeros(hours, token.length);
  },
  // Minute
  m: function(date, token, localize2) {
    if (token === "mo") {
      return localize2.ordinalNumber(date.getMinutes(), { unit: "minute" });
    }
    return lightFormatters.m(date, token);
  },
  // Second
  s: function(date, token, localize2) {
    if (token === "so") {
      return localize2.ordinalNumber(date.getSeconds(), { unit: "second" });
    }
    return lightFormatters.s(date, token);
  },
  // Fraction of second
  S: function(date, token) {
    return lightFormatters.S(date, token);
  },
  // Timezone (ISO-8601. If offset is 0, output is always `'Z'`)
  X: function(date, token, _localize) {
    const timezoneOffset = date.getTimezoneOffset();
    if (timezoneOffset === 0) {
      return "Z";
    }
    switch (token) {
      // Hours and optional minutes
      case "X":
        return formatTimezoneWithOptionalMinutes(timezoneOffset);
      // Hours, minutes and optional seconds without `:` delimiter
      // Note: neither ISO-8601 nor JavaScript supports seconds in timezone offsets
      // so this token always has the same output as `XX`
      case "XXXX":
      case "XX":
        return formatTimezone(timezoneOffset);
      // Hours, minutes and optional seconds with `:` delimiter
      // Note: neither ISO-8601 nor JavaScript supports seconds in timezone offsets
      // so this token always has the same output as `XXX`
      case "XXXXX":
      case "XXX":
      // Hours and minutes with `:` delimiter
      default:
        return formatTimezone(timezoneOffset, ":");
    }
  },
  // Timezone (ISO-8601. If offset is 0, output is `'+00:00'` or equivalent)
  x: function(date, token, _localize) {
    const timezoneOffset = date.getTimezoneOffset();
    switch (token) {
      // Hours and optional minutes
      case "x":
        return formatTimezoneWithOptionalMinutes(timezoneOffset);
      // Hours, minutes and optional seconds without `:` delimiter
      // Note: neither ISO-8601 nor JavaScript supports seconds in timezone offsets
      // so this token always has the same output as `xx`
      case "xxxx":
      case "xx":
        return formatTimezone(timezoneOffset);
      // Hours, minutes and optional seconds with `:` delimiter
      // Note: neither ISO-8601 nor JavaScript supports seconds in timezone offsets
      // so this token always has the same output as `xxx`
      case "xxxxx":
      case "xxx":
      // Hours and minutes with `:` delimiter
      default:
        return formatTimezone(timezoneOffset, ":");
    }
  },
  // Timezone (GMT)
  O: function(date, token, _localize) {
    const timezoneOffset = date.getTimezoneOffset();
    switch (token) {
      // Short
      case "O":
      case "OO":
      case "OOO":
        return "GMT" + formatTimezoneShort(timezoneOffset, ":");
      // Long
      case "OOOO":
      default:
        return "GMT" + formatTimezone(timezoneOffset, ":");
    }
  },
  // Timezone (specific non-location)
  z: function(date, token, _localize) {
    const timezoneOffset = date.getTimezoneOffset();
    switch (token) {
      // Short
      case "z":
      case "zz":
      case "zzz":
        return "GMT" + formatTimezoneShort(timezoneOffset, ":");
      // Long
      case "zzzz":
      default:
        return "GMT" + formatTimezone(timezoneOffset, ":");
    }
  },
  // Seconds timestamp
  t: function(date, token, _localize) {
    const timestamp = Math.trunc(+date / 1e3);
    return addLeadingZeros(timestamp, token.length);
  },
  // Milliseconds timestamp
  T: function(date, token, _localize) {
    return addLeadingZeros(+date, token.length);
  }
};
function formatTimezoneShort(offset, delimiter = "") {
  const sign = offset > 0 ? "-" : "+";
  const absOffset = Math.abs(offset);
  const hours = Math.trunc(absOffset / 60);
  const minutes = absOffset % 60;
  if (minutes === 0) {
    return sign + String(hours);
  }
  return sign + String(hours) + delimiter + addLeadingZeros(minutes, 2);
}
function formatTimezoneWithOptionalMinutes(offset, delimiter) {
  if (offset % 60 === 0) {
    const sign = offset > 0 ? "-" : "+";
    return sign + addLeadingZeros(Math.abs(offset) / 60, 2);
  }
  return formatTimezone(offset, delimiter);
}
function formatTimezone(offset, delimiter = "") {
  const sign = offset > 0 ? "-" : "+";
  const absOffset = Math.abs(offset);
  const hours = addLeadingZeros(Math.trunc(absOffset / 60), 2);
  const minutes = addLeadingZeros(absOffset % 60, 2);
  return sign + hours + delimiter + minutes;
}

// node_modules/date-fns/_lib/format/longFormatters.js
var dateLongFormatter = (pattern, formatLong2) => {
  switch (pattern) {
    case "P":
      return formatLong2.date({ width: "short" });
    case "PP":
      return formatLong2.date({ width: "medium" });
    case "PPP":
      return formatLong2.date({ width: "long" });
    case "PPPP":
    default:
      return formatLong2.date({ width: "full" });
  }
};
var timeLongFormatter = (pattern, formatLong2) => {
  switch (pattern) {
    case "p":
      return formatLong2.time({ width: "short" });
    case "pp":
      return formatLong2.time({ width: "medium" });
    case "ppp":
      return formatLong2.time({ width: "long" });
    case "pppp":
    default:
      return formatLong2.time({ width: "full" });
  }
};
var dateTimeLongFormatter = (pattern, formatLong2) => {
  const matchResult = pattern.match(/(P+)(p+)?/) || [];
  const datePattern = matchResult[1];
  const timePattern = matchResult[2];
  if (!timePattern) {
    return dateLongFormatter(pattern, formatLong2);
  }
  let dateTimeFormat;
  switch (datePattern) {
    case "P":
      dateTimeFormat = formatLong2.dateTime({ width: "short" });
      break;
    case "PP":
      dateTimeFormat = formatLong2.dateTime({ width: "medium" });
      break;
    case "PPP":
      dateTimeFormat = formatLong2.dateTime({ width: "long" });
      break;
    case "PPPP":
    default:
      dateTimeFormat = formatLong2.dateTime({ width: "full" });
      break;
  }
  return dateTimeFormat.replace("{{date}}", dateLongFormatter(datePattern, formatLong2)).replace("{{time}}", timeLongFormatter(timePattern, formatLong2));
};
var longFormatters = {
  p: timeLongFormatter,
  P: dateTimeLongFormatter
};

// node_modules/date-fns/_lib/protectedTokens.js
var dayOfYearTokenRE = /^D+$/;
var weekYearTokenRE = /^Y+$/;
var throwTokens = ["D", "DD", "YY", "YYYY"];
function isProtectedDayOfYearToken(token) {
  return dayOfYearTokenRE.test(token);
}
function isProtectedWeekYearToken(token) {
  return weekYearTokenRE.test(token);
}
function warnOrThrowProtectedError(token, format2, input2) {
  const _message = message(token, format2, input2);
  console.warn(_message);
  if (throwTokens.includes(token)) throw new RangeError(_message);
}
function message(token, format2, input2) {
  const subject = token[0] === "Y" ? "years" : "days of the month";
  return `Use \`${token.toLowerCase()}\` instead of \`${token}\` (in \`${format2}\`) for formatting ${subject} to the input \`${input2}\`; see: https://github.com/date-fns/date-fns/blob/master/docs/unicodeTokens.md`;
}

// node_modules/date-fns/format.js
var formattingTokensRegExp = /[yYQqMLwIdDecihHKkms]o|(\w)\1*|''|'(''|[^'])+('|$)|./g;
var longFormattingTokensRegExp = /P+p+|P+|p+|''|'(''|[^'])+('|$)|./g;
var escapedStringRegExp = /^'([^]*?)'?$/;
var doubleQuoteRegExp = /''/g;
var unescapedLatinCharacterRegExp = /[a-zA-Z]/;
function format(date, formatStr, options) {
  const defaultOptions2 = getDefaultOptions();
  const locale = options?.locale ?? defaultOptions2.locale ?? enUS;
  const firstWeekContainsDate = options?.firstWeekContainsDate ?? options?.locale?.options?.firstWeekContainsDate ?? defaultOptions2.firstWeekContainsDate ?? defaultOptions2.locale?.options?.firstWeekContainsDate ?? 1;
  const weekStartsOn = options?.weekStartsOn ?? options?.locale?.options?.weekStartsOn ?? defaultOptions2.weekStartsOn ?? defaultOptions2.locale?.options?.weekStartsOn ?? 0;
  const originalDate = toDate(date, options?.in);
  if (!isValid(originalDate)) {
    throw new RangeError("Invalid time value");
  }
  let parts = formatStr.match(longFormattingTokensRegExp).map((substring) => {
    const firstCharacter = substring[0];
    if (firstCharacter === "p" || firstCharacter === "P") {
      const longFormatter = longFormatters[firstCharacter];
      return longFormatter(substring, locale.formatLong);
    }
    return substring;
  }).join("").match(formattingTokensRegExp).map((substring) => {
    if (substring === "''") {
      return { isToken: false, value: "'" };
    }
    const firstCharacter = substring[0];
    if (firstCharacter === "'") {
      return { isToken: false, value: cleanEscapedString(substring) };
    }
    if (formatters[firstCharacter]) {
      return { isToken: true, value: substring };
    }
    if (firstCharacter.match(unescapedLatinCharacterRegExp)) {
      throw new RangeError(
        "Format string contains an unescaped latin alphabet character `" + firstCharacter + "`"
      );
    }
    return { isToken: false, value: substring };
  });
  if (locale.localize.preprocessor) {
    parts = locale.localize.preprocessor(originalDate, parts);
  }
  const formatterOptions = {
    firstWeekContainsDate,
    weekStartsOn,
    locale
  };
  return parts.map((part) => {
    if (!part.isToken) return part.value;
    const token = part.value;
    if (!options?.useAdditionalWeekYearTokens && isProtectedWeekYearToken(token) || !options?.useAdditionalDayOfYearTokens && isProtectedDayOfYearToken(token)) {
      warnOrThrowProtectedError(token, formatStr, String(date));
    }
    const formatter = formatters[token[0]];
    return formatter(originalDate, token, locale.localize, formatterOptions);
  }).join("");
}
function cleanEscapedString(input2) {
  const matched = input2.match(escapedStringRegExp);
  if (!matched) {
    return input2;
  }
  return matched[1].replace(doubleQuoteRegExp, "'");
}

// node_modules/date-fns/formatISO.js
function formatISO(date, options) {
  const date_ = toDate(date, options?.in);
  if (isNaN(+date_)) {
    throw new RangeError("Invalid time value");
  }
  const format2 = options?.format ?? "extended";
  const representation = options?.representation ?? "complete";
  let result = "";
  let tzOffset = "";
  const dateDelimiter = format2 === "extended" ? "-" : "";
  const timeDelimiter = format2 === "extended" ? ":" : "";
  if (representation !== "time") {
    const day = addLeadingZeros(date_.getDate(), 2);
    const month = addLeadingZeros(date_.getMonth() + 1, 2);
    const year = addLeadingZeros(date_.getFullYear(), 4);
    result = `${year}${dateDelimiter}${month}${dateDelimiter}${day}`;
  }
  if (representation !== "date") {
    const offset = date_.getTimezoneOffset();
    if (offset !== 0) {
      const absoluteOffset = Math.abs(offset);
      const hourOffset = addLeadingZeros(Math.trunc(absoluteOffset / 60), 2);
      const minuteOffset = addLeadingZeros(absoluteOffset % 60, 2);
      const sign = offset < 0 ? "+" : "-";
      tzOffset = `${sign}${hourOffset}:${minuteOffset}`;
    } else {
      tzOffset = "Z";
    }
    const hour = addLeadingZeros(date_.getHours(), 2);
    const minute = addLeadingZeros(date_.getMinutes(), 2);
    const second = addLeadingZeros(date_.getSeconds(), 2);
    const separator = result === "" ? "" : "T";
    const time = [hour, minute, second].join(timeDelimiter);
    result = `${result}${separator}${time}${tzOffset}`;
  }
  return result;
}

// node_modules/date-fns/getDate.js
function getDate(date, options) {
  return toDate(date, options?.in).getDate();
}

// node_modules/date-fns/getDay.js
function getDay(date, options) {
  return toDate(date, options?.in).getDay();
}

// node_modules/date-fns/getDaysInMonth.js
function getDaysInMonth(date, options) {
  const _date = toDate(date, options?.in);
  const year = _date.getFullYear();
  const monthIndex = _date.getMonth();
  const lastDayOfMonth = constructFrom(_date, 0);
  lastDayOfMonth.setFullYear(year, monthIndex + 1, 0);
  lastDayOfMonth.setHours(0, 0, 0, 0);
  return lastDayOfMonth.getDate();
}

// node_modules/date-fns/getDefaultOptions.js
function getDefaultOptions2() {
  return Object.assign({}, getDefaultOptions());
}

// node_modules/date-fns/getHours.js
function getHours(date, options) {
  return toDate(date, options?.in).getHours();
}

// node_modules/date-fns/getISODay.js
function getISODay(date, options) {
  const day = toDate(date, options?.in).getDay();
  return day === 0 ? 7 : day;
}

// node_modules/date-fns/getMinutes.js
function getMinutes(date, options) {
  return toDate(date, options?.in).getMinutes();
}

// node_modules/date-fns/getMonth.js
function getMonth(date, options) {
  return toDate(date, options?.in).getMonth();
}

// node_modules/date-fns/getSeconds.js
function getSeconds(date) {
  return toDate(date).getSeconds();
}

// node_modules/date-fns/getYear.js
function getYear(date, options) {
  return toDate(date, options?.in).getFullYear();
}

// node_modules/date-fns/transpose.js
function transpose(date, constructor) {
  const date_ = isConstructor(constructor) ? new constructor(0) : constructFrom(constructor, 0);
  date_.setFullYear(date.getFullYear(), date.getMonth(), date.getDate());
  date_.setHours(
    date.getHours(),
    date.getMinutes(),
    date.getSeconds(),
    date.getMilliseconds()
  );
  return date_;
}
function isConstructor(constructor) {
  return typeof constructor === "function" && constructor.prototype?.constructor === constructor;
}

// node_modules/date-fns/parse/_lib/Setter.js
var TIMEZONE_UNIT_PRIORITY = 10;
var Setter = class {
  subPriority = 0;
  validate(_utcDate, _options) {
    return true;
  }
};
var ValueSetter = class extends Setter {
  constructor(value, validateValue, setValue, priority, subPriority) {
    super();
    this.value = value;
    this.validateValue = validateValue;
    this.setValue = setValue;
    this.priority = priority;
    if (subPriority) {
      this.subPriority = subPriority;
    }
  }
  validate(date, options) {
    return this.validateValue(date, this.value, options);
  }
  set(date, flags, options) {
    return this.setValue(date, flags, this.value, options);
  }
};
var DateTimezoneSetter = class extends Setter {
  priority = TIMEZONE_UNIT_PRIORITY;
  subPriority = -1;
  constructor(context, reference) {
    super();
    this.context = context || ((date) => constructFrom(reference, date));
  }
  set(date, flags) {
    if (flags.timestampIsSet) return date;
    return constructFrom(date, transpose(date, this.context));
  }
};

// node_modules/date-fns/parse/_lib/Parser.js
var Parser = class {
  run(dateString, token, match2, options) {
    const result = this.parse(dateString, token, match2, options);
    if (!result) {
      return null;
    }
    return {
      setter: new ValueSetter(
        result.value,
        this.validate,
        this.set,
        this.priority,
        this.subPriority
      ),
      rest: result.rest
    };
  }
  validate(_utcDate, _value, _options) {
    return true;
  }
};

// node_modules/date-fns/parse/_lib/parsers/EraParser.js
var EraParser = class extends Parser {
  priority = 140;
  parse(dateString, token, match2) {
    switch (token) {
      // AD, BC
      case "G":
      case "GG":
      case "GGG":
        return match2.era(dateString, { width: "abbreviated" }) || match2.era(dateString, { width: "narrow" });
      // A, B
      case "GGGGG":
        return match2.era(dateString, { width: "narrow" });
      // Anno Domini, Before Christ
      case "GGGG":
      default:
        return match2.era(dateString, { width: "wide" }) || match2.era(dateString, { width: "abbreviated" }) || match2.era(dateString, { width: "narrow" });
    }
  }
  set(date, flags, value) {
    flags.era = value;
    date.setFullYear(value, 0, 1);
    date.setHours(0, 0, 0, 0);
    return date;
  }
  incompatibleTokens = ["R", "u", "t", "T"];
};

// node_modules/date-fns/parse/_lib/constants.js
var numericPatterns = {
  month: /^(1[0-2]|0?\d)/,
  // 0 to 12
  date: /^(3[0-1]|[0-2]?\d)/,
  // 0 to 31
  dayOfYear: /^(36[0-6]|3[0-5]\d|[0-2]?\d?\d)/,
  // 0 to 366
  week: /^(5[0-3]|[0-4]?\d)/,
  // 0 to 53
  hour23h: /^(2[0-3]|[0-1]?\d)/,
  // 0 to 23
  hour24h: /^(2[0-4]|[0-1]?\d)/,
  // 0 to 24
  hour11h: /^(1[0-1]|0?\d)/,
  // 0 to 11
  hour12h: /^(1[0-2]|0?\d)/,
  // 0 to 12
  minute: /^[0-5]?\d/,
  // 0 to 59
  second: /^[0-5]?\d/,
  // 0 to 59
  singleDigit: /^\d/,
  // 0 to 9
  twoDigits: /^\d{1,2}/,
  // 0 to 99
  threeDigits: /^\d{1,3}/,
  // 0 to 999
  fourDigits: /^\d{1,4}/,
  // 0 to 9999
  anyDigitsSigned: /^-?\d+/,
  singleDigitSigned: /^-?\d/,
  // 0 to 9, -0 to -9
  twoDigitsSigned: /^-?\d{1,2}/,
  // 0 to 99, -0 to -99
  threeDigitsSigned: /^-?\d{1,3}/,
  // 0 to 999, -0 to -999
  fourDigitsSigned: /^-?\d{1,4}/
  // 0 to 9999, -0 to -9999
};
var timezonePatterns = {
  basicOptionalMinutes: /^([+-])(\d{2})(\d{2})?|Z/,
  basic: /^([+-])(\d{2})(\d{2})|Z/,
  basicOptionalSeconds: /^([+-])(\d{2})(\d{2})((\d{2}))?|Z/,
  extended: /^([+-])(\d{2}):(\d{2})|Z/,
  extendedOptionalSeconds: /^([+-])(\d{2}):(\d{2})(:(\d{2}))?|Z/
};

// node_modules/date-fns/parse/_lib/utils.js
function mapValue(parseFnResult, mapFn) {
  if (!parseFnResult) {
    return parseFnResult;
  }
  return {
    value: mapFn(parseFnResult.value),
    rest: parseFnResult.rest
  };
}
function parseNumericPattern(pattern, dateString) {
  const matchResult = dateString.match(pattern);
  if (!matchResult) {
    return null;
  }
  return {
    value: parseInt(matchResult[0], 10),
    rest: dateString.slice(matchResult[0].length)
  };
}
function parseTimezonePattern(pattern, dateString) {
  const matchResult = dateString.match(pattern);
  if (!matchResult) {
    return null;
  }
  if (matchResult[0] === "Z") {
    return {
      value: 0,
      rest: dateString.slice(1)
    };
  }
  const sign = matchResult[1] === "+" ? 1 : -1;
  const hours = matchResult[2] ? parseInt(matchResult[2], 10) : 0;
  const minutes = matchResult[3] ? parseInt(matchResult[3], 10) : 0;
  const seconds = matchResult[5] ? parseInt(matchResult[5], 10) : 0;
  return {
    value: sign * (hours * millisecondsInHour + minutes * millisecondsInMinute + seconds * millisecondsInSecond),
    rest: dateString.slice(matchResult[0].length)
  };
}
function parseAnyDigitsSigned(dateString) {
  return parseNumericPattern(numericPatterns.anyDigitsSigned, dateString);
}
function parseNDigits(n, dateString) {
  switch (n) {
    case 1:
      return parseNumericPattern(numericPatterns.singleDigit, dateString);
    case 2:
      return parseNumericPattern(numericPatterns.twoDigits, dateString);
    case 3:
      return parseNumericPattern(numericPatterns.threeDigits, dateString);
    case 4:
      return parseNumericPattern(numericPatterns.fourDigits, dateString);
    default:
      return parseNumericPattern(new RegExp("^\\d{1," + n + "}"), dateString);
  }
}
function parseNDigitsSigned(n, dateString) {
  switch (n) {
    case 1:
      return parseNumericPattern(numericPatterns.singleDigitSigned, dateString);
    case 2:
      return parseNumericPattern(numericPatterns.twoDigitsSigned, dateString);
    case 3:
      return parseNumericPattern(numericPatterns.threeDigitsSigned, dateString);
    case 4:
      return parseNumericPattern(numericPatterns.fourDigitsSigned, dateString);
    default:
      return parseNumericPattern(new RegExp("^-?\\d{1," + n + "}"), dateString);
  }
}
function dayPeriodEnumToHours(dayPeriod) {
  switch (dayPeriod) {
    case "morning":
      return 4;
    case "evening":
      return 17;
    case "pm":
    case "noon":
    case "afternoon":
      return 12;
    case "am":
    case "midnight":
    case "night":
    default:
      return 0;
  }
}
function normalizeTwoDigitYear(twoDigitYear, currentYear) {
  const isCommonEra = currentYear > 0;
  const absCurrentYear = isCommonEra ? currentYear : 1 - currentYear;
  let result;
  if (absCurrentYear <= 50) {
    result = twoDigitYear || 100;
  } else {
    const rangeEnd = absCurrentYear + 50;
    const rangeEndCentury = Math.trunc(rangeEnd / 100) * 100;
    const isPreviousCentury = twoDigitYear >= rangeEnd % 100;
    result = twoDigitYear + rangeEndCentury - (isPreviousCentury ? 100 : 0);
  }
  return isCommonEra ? result : 1 - result;
}
function isLeapYearIndex(year) {
  return year % 400 === 0 || year % 4 === 0 && year % 100 !== 0;
}

// node_modules/date-fns/parse/_lib/parsers/YearParser.js
var YearParser = class extends Parser {
  priority = 130;
  incompatibleTokens = ["Y", "R", "u", "w", "I", "i", "e", "c", "t", "T"];
  parse(dateString, token, match2) {
    const valueCallback = (year) => ({
      year,
      isTwoDigitYear: token === "yy"
    });
    switch (token) {
      case "y":
        return mapValue(parseNDigits(4, dateString), valueCallback);
      case "yo":
        return mapValue(
          match2.ordinalNumber(dateString, {
            unit: "year"
          }),
          valueCallback
        );
      default:
        return mapValue(parseNDigits(token.length, dateString), valueCallback);
    }
  }
  validate(_date, value) {
    return value.isTwoDigitYear || value.year > 0;
  }
  set(date, flags, value) {
    const currentYear = date.getFullYear();
    if (value.isTwoDigitYear) {
      const normalizedTwoDigitYear = normalizeTwoDigitYear(
        value.year,
        currentYear
      );
      date.setFullYear(normalizedTwoDigitYear, 0, 1);
      date.setHours(0, 0, 0, 0);
      return date;
    }
    const year = !("era" in flags) || flags.era === 1 ? value.year : 1 - value.year;
    date.setFullYear(year, 0, 1);
    date.setHours(0, 0, 0, 0);
    return date;
  }
};

// node_modules/date-fns/parse/_lib/parsers/LocalWeekYearParser.js
var LocalWeekYearParser = class extends Parser {
  priority = 130;
  parse(dateString, token, match2) {
    const valueCallback = (year) => ({
      year,
      isTwoDigitYear: token === "YY"
    });
    switch (token) {
      case "Y":
        return mapValue(parseNDigits(4, dateString), valueCallback);
      case "Yo":
        return mapValue(
          match2.ordinalNumber(dateString, {
            unit: "year"
          }),
          valueCallback
        );
      default:
        return mapValue(parseNDigits(token.length, dateString), valueCallback);
    }
  }
  validate(_date, value) {
    return value.isTwoDigitYear || value.year > 0;
  }
  set(date, flags, value, options) {
    const currentYear = getWeekYear(date, options);
    if (value.isTwoDigitYear) {
      const normalizedTwoDigitYear = normalizeTwoDigitYear(
        value.year,
        currentYear
      );
      date.setFullYear(
        normalizedTwoDigitYear,
        0,
        options.firstWeekContainsDate
      );
      date.setHours(0, 0, 0, 0);
      return startOfWeek(date, options);
    }
    const year = !("era" in flags) || flags.era === 1 ? value.year : 1 - value.year;
    date.setFullYear(year, 0, options.firstWeekContainsDate);
    date.setHours(0, 0, 0, 0);
    return startOfWeek(date, options);
  }
  incompatibleTokens = [
    "y",
    "R",
    "u",
    "Q",
    "q",
    "M",
    "L",
    "I",
    "d",
    "D",
    "i",
    "t",
    "T"
  ];
};

// node_modules/date-fns/parse/_lib/parsers/ISOWeekYearParser.js
var ISOWeekYearParser = class extends Parser {
  priority = 130;
  parse(dateString, token) {
    if (token === "R") {
      return parseNDigitsSigned(4, dateString);
    }
    return parseNDigitsSigned(token.length, dateString);
  }
  set(date, _flags, value) {
    const firstWeekOfYear = constructFrom(date, 0);
    firstWeekOfYear.setFullYear(value, 0, 4);
    firstWeekOfYear.setHours(0, 0, 0, 0);
    return startOfISOWeek(firstWeekOfYear);
  }
  incompatibleTokens = [
    "G",
    "y",
    "Y",
    "u",
    "Q",
    "q",
    "M",
    "L",
    "w",
    "d",
    "D",
    "e",
    "c",
    "t",
    "T"
  ];
};

// node_modules/date-fns/parse/_lib/parsers/ExtendedYearParser.js
var ExtendedYearParser = class extends Parser {
  priority = 130;
  parse(dateString, token) {
    if (token === "u") {
      return parseNDigitsSigned(4, dateString);
    }
    return parseNDigitsSigned(token.length, dateString);
  }
  set(date, _flags, value) {
    date.setFullYear(value, 0, 1);
    date.setHours(0, 0, 0, 0);
    return date;
  }
  incompatibleTokens = ["G", "y", "Y", "R", "w", "I", "i", "e", "c", "t", "T"];
};

// node_modules/date-fns/parse/_lib/parsers/QuarterParser.js
var QuarterParser = class extends Parser {
  priority = 120;
  parse(dateString, token, match2) {
    switch (token) {
      // 1, 2, 3, 4
      case "Q":
      case "QQ":
        return parseNDigits(token.length, dateString);
      // 1st, 2nd, 3rd, 4th
      case "Qo":
        return match2.ordinalNumber(dateString, { unit: "quarter" });
      // Q1, Q2, Q3, Q4
      case "QQQ":
        return match2.quarter(dateString, {
          width: "abbreviated",
          context: "formatting"
        }) || match2.quarter(dateString, {
          width: "narrow",
          context: "formatting"
        });
      // 1, 2, 3, 4 (narrow quarter; could be not numerical)
      case "QQQQQ":
        return match2.quarter(dateString, {
          width: "narrow",
          context: "formatting"
        });
      // 1st quarter, 2nd quarter, ...
      case "QQQQ":
      default:
        return match2.quarter(dateString, {
          width: "wide",
          context: "formatting"
        }) || match2.quarter(dateString, {
          width: "abbreviated",
          context: "formatting"
        }) || match2.quarter(dateString, {
          width: "narrow",
          context: "formatting"
        });
    }
  }
  validate(_date, value) {
    return value >= 1 && value <= 4;
  }
  set(date, _flags, value) {
    date.setMonth((value - 1) * 3, 1);
    date.setHours(0, 0, 0, 0);
    return date;
  }
  incompatibleTokens = [
    "Y",
    "R",
    "q",
    "M",
    "L",
    "w",
    "I",
    "d",
    "D",
    "i",
    "e",
    "c",
    "t",
    "T"
  ];
};

// node_modules/date-fns/parse/_lib/parsers/StandAloneQuarterParser.js
var StandAloneQuarterParser = class extends Parser {
  priority = 120;
  parse(dateString, token, match2) {
    switch (token) {
      // 1, 2, 3, 4
      case "q":
      case "qq":
        return parseNDigits(token.length, dateString);
      // 1st, 2nd, 3rd, 4th
      case "qo":
        return match2.ordinalNumber(dateString, { unit: "quarter" });
      // Q1, Q2, Q3, Q4
      case "qqq":
        return match2.quarter(dateString, {
          width: "abbreviated",
          context: "standalone"
        }) || match2.quarter(dateString, {
          width: "narrow",
          context: "standalone"
        });
      // 1, 2, 3, 4 (narrow quarter; could be not numerical)
      case "qqqqq":
        return match2.quarter(dateString, {
          width: "narrow",
          context: "standalone"
        });
      // 1st quarter, 2nd quarter, ...
      case "qqqq":
      default:
        return match2.quarter(dateString, {
          width: "wide",
          context: "standalone"
        }) || match2.quarter(dateString, {
          width: "abbreviated",
          context: "standalone"
        }) || match2.quarter(dateString, {
          width: "narrow",
          context: "standalone"
        });
    }
  }
  validate(_date, value) {
    return value >= 1 && value <= 4;
  }
  set(date, _flags, value) {
    date.setMonth((value - 1) * 3, 1);
    date.setHours(0, 0, 0, 0);
    return date;
  }
  incompatibleTokens = [
    "Y",
    "R",
    "Q",
    "M",
    "L",
    "w",
    "I",
    "d",
    "D",
    "i",
    "e",
    "c",
    "t",
    "T"
  ];
};

// node_modules/date-fns/parse/_lib/parsers/MonthParser.js
var MonthParser = class extends Parser {
  incompatibleTokens = [
    "Y",
    "R",
    "q",
    "Q",
    "L",
    "w",
    "I",
    "D",
    "i",
    "e",
    "c",
    "t",
    "T"
  ];
  priority = 110;
  parse(dateString, token, match2) {
    const valueCallback = (value) => value - 1;
    switch (token) {
      // 1, 2, ..., 12
      case "M":
        return mapValue(
          parseNumericPattern(numericPatterns.month, dateString),
          valueCallback
        );
      // 01, 02, ..., 12
      case "MM":
        return mapValue(parseNDigits(2, dateString), valueCallback);
      // 1st, 2nd, ..., 12th
      case "Mo":
        return mapValue(
          match2.ordinalNumber(dateString, {
            unit: "month"
          }),
          valueCallback
        );
      // Jan, Feb, ..., Dec
      case "MMM":
        return match2.month(dateString, {
          width: "abbreviated",
          context: "formatting"
        }) || match2.month(dateString, { width: "narrow", context: "formatting" });
      // J, F, ..., D
      case "MMMMM":
        return match2.month(dateString, {
          width: "narrow",
          context: "formatting"
        });
      // January, February, ..., December
      case "MMMM":
      default:
        return match2.month(dateString, { width: "wide", context: "formatting" }) || match2.month(dateString, {
          width: "abbreviated",
          context: "formatting"
        }) || match2.month(dateString, { width: "narrow", context: "formatting" });
    }
  }
  validate(_date, value) {
    return value >= 0 && value <= 11;
  }
  set(date, _flags, value) {
    date.setMonth(value, 1);
    date.setHours(0, 0, 0, 0);
    return date;
  }
};

// node_modules/date-fns/parse/_lib/parsers/StandAloneMonthParser.js
var StandAloneMonthParser = class extends Parser {
  priority = 110;
  parse(dateString, token, match2) {
    const valueCallback = (value) => value - 1;
    switch (token) {
      // 1, 2, ..., 12
      case "L":
        return mapValue(
          parseNumericPattern(numericPatterns.month, dateString),
          valueCallback
        );
      // 01, 02, ..., 12
      case "LL":
        return mapValue(parseNDigits(2, dateString), valueCallback);
      // 1st, 2nd, ..., 12th
      case "Lo":
        return mapValue(
          match2.ordinalNumber(dateString, {
            unit: "month"
          }),
          valueCallback
        );
      // Jan, Feb, ..., Dec
      case "LLL":
        return match2.month(dateString, {
          width: "abbreviated",
          context: "standalone"
        }) || match2.month(dateString, { width: "narrow", context: "standalone" });
      // J, F, ..., D
      case "LLLLL":
        return match2.month(dateString, {
          width: "narrow",
          context: "standalone"
        });
      // January, February, ..., December
      case "LLLL":
      default:
        return match2.month(dateString, { width: "wide", context: "standalone" }) || match2.month(dateString, {
          width: "abbreviated",
          context: "standalone"
        }) || match2.month(dateString, { width: "narrow", context: "standalone" });
    }
  }
  validate(_date, value) {
    return value >= 0 && value <= 11;
  }
  set(date, _flags, value) {
    date.setMonth(value, 1);
    date.setHours(0, 0, 0, 0);
    return date;
  }
  incompatibleTokens = [
    "Y",
    "R",
    "q",
    "Q",
    "M",
    "w",
    "I",
    "D",
    "i",
    "e",
    "c",
    "t",
    "T"
  ];
};

// node_modules/date-fns/setWeek.js
function setWeek(date, week, options) {
  const date_ = toDate(date, options?.in);
  const diff = getWeek(date_, options) - week;
  date_.setDate(date_.getDate() - diff * 7);
  return toDate(date_, options?.in);
}

// node_modules/date-fns/parse/_lib/parsers/LocalWeekParser.js
var LocalWeekParser = class extends Parser {
  priority = 100;
  parse(dateString, token, match2) {
    switch (token) {
      case "w":
        return parseNumericPattern(numericPatterns.week, dateString);
      case "wo":
        return match2.ordinalNumber(dateString, { unit: "week" });
      default:
        return parseNDigits(token.length, dateString);
    }
  }
  validate(_date, value) {
    return value >= 1 && value <= 53;
  }
  set(date, _flags, value, options) {
    return startOfWeek(setWeek(date, value, options), options);
  }
  incompatibleTokens = [
    "y",
    "R",
    "u",
    "q",
    "Q",
    "M",
    "L",
    "I",
    "d",
    "D",
    "i",
    "t",
    "T"
  ];
};

// node_modules/date-fns/setISOWeek.js
function setISOWeek(date, week, options) {
  const _date = toDate(date, options?.in);
  const diff = getISOWeek(_date, options) - week;
  _date.setDate(_date.getDate() - diff * 7);
  return _date;
}

// node_modules/date-fns/parse/_lib/parsers/ISOWeekParser.js
var ISOWeekParser = class extends Parser {
  priority = 100;
  parse(dateString, token, match2) {
    switch (token) {
      case "I":
        return parseNumericPattern(numericPatterns.week, dateString);
      case "Io":
        return match2.ordinalNumber(dateString, { unit: "week" });
      default:
        return parseNDigits(token.length, dateString);
    }
  }
  validate(_date, value) {
    return value >= 1 && value <= 53;
  }
  set(date, _flags, value) {
    return startOfISOWeek(setISOWeek(date, value));
  }
  incompatibleTokens = [
    "y",
    "Y",
    "u",
    "q",
    "Q",
    "M",
    "L",
    "w",
    "d",
    "D",
    "e",
    "c",
    "t",
    "T"
  ];
};

// node_modules/date-fns/parse/_lib/parsers/DateParser.js
var DAYS_IN_MONTH = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
var DAYS_IN_MONTH_LEAP_YEAR = [
  31,
  29,
  31,
  30,
  31,
  30,
  31,
  31,
  30,
  31,
  30,
  31
];
var DateParser = class extends Parser {
  priority = 90;
  subPriority = 1;
  parse(dateString, token, match2) {
    switch (token) {
      case "d":
        return parseNumericPattern(numericPatterns.date, dateString);
      case "do":
        return match2.ordinalNumber(dateString, { unit: "date" });
      default:
        return parseNDigits(token.length, dateString);
    }
  }
  validate(date, value) {
    const year = date.getFullYear();
    const isLeapYear = isLeapYearIndex(year);
    const month = date.getMonth();
    if (isLeapYear) {
      return value >= 1 && value <= DAYS_IN_MONTH_LEAP_YEAR[month];
    } else {
      return value >= 1 && value <= DAYS_IN_MONTH[month];
    }
  }
  set(date, _flags, value) {
    date.setDate(value);
    date.setHours(0, 0, 0, 0);
    return date;
  }
  incompatibleTokens = [
    "Y",
    "R",
    "q",
    "Q",
    "w",
    "I",
    "D",
    "i",
    "e",
    "c",
    "t",
    "T"
  ];
};

// node_modules/date-fns/parse/_lib/parsers/DayOfYearParser.js
var DayOfYearParser = class extends Parser {
  priority = 90;
  subpriority = 1;
  parse(dateString, token, match2) {
    switch (token) {
      case "D":
      case "DD":
        return parseNumericPattern(numericPatterns.dayOfYear, dateString);
      case "Do":
        return match2.ordinalNumber(dateString, { unit: "date" });
      default:
        return parseNDigits(token.length, dateString);
    }
  }
  validate(date, value) {
    const year = date.getFullYear();
    const isLeapYear = isLeapYearIndex(year);
    if (isLeapYear) {
      return value >= 1 && value <= 366;
    } else {
      return value >= 1 && value <= 365;
    }
  }
  set(date, _flags, value) {
    date.setMonth(0, value);
    date.setHours(0, 0, 0, 0);
    return date;
  }
  incompatibleTokens = [
    "Y",
    "R",
    "q",
    "Q",
    "M",
    "L",
    "w",
    "I",
    "d",
    "E",
    "i",
    "e",
    "c",
    "t",
    "T"
  ];
};

// node_modules/date-fns/setDay.js
function setDay(date, day, options) {
  const defaultOptions2 = getDefaultOptions();
  const weekStartsOn = options?.weekStartsOn ?? options?.locale?.options?.weekStartsOn ?? defaultOptions2.weekStartsOn ?? defaultOptions2.locale?.options?.weekStartsOn ?? 0;
  const date_ = toDate(date, options?.in);
  const currentDay = date_.getDay();
  const remainder = day % 7;
  const dayIndex = (remainder + 7) % 7;
  const delta = 7 - weekStartsOn;
  const diff = day < 0 || day > 6 ? day - (currentDay + delta) % 7 : (dayIndex + delta) % 7 - (currentDay + delta) % 7;
  return addDays(date_, diff, options);
}

// node_modules/date-fns/parse/_lib/parsers/DayParser.js
var DayParser = class extends Parser {
  priority = 90;
  parse(dateString, token, match2) {
    switch (token) {
      // Tue
      case "E":
      case "EE":
      case "EEE":
        return match2.day(dateString, {
          width: "abbreviated",
          context: "formatting"
        }) || match2.day(dateString, { width: "short", context: "formatting" }) || match2.day(dateString, { width: "narrow", context: "formatting" });
      // T
      case "EEEEE":
        return match2.day(dateString, {
          width: "narrow",
          context: "formatting"
        });
      // Tu
      case "EEEEEE":
        return match2.day(dateString, { width: "short", context: "formatting" }) || match2.day(dateString, { width: "narrow", context: "formatting" });
      // Tuesday
      case "EEEE":
      default:
        return match2.day(dateString, { width: "wide", context: "formatting" }) || match2.day(dateString, {
          width: "abbreviated",
          context: "formatting"
        }) || match2.day(dateString, { width: "short", context: "formatting" }) || match2.day(dateString, { width: "narrow", context: "formatting" });
    }
  }
  validate(_date, value) {
    return value >= 0 && value <= 6;
  }
  set(date, _flags, value, options) {
    date = setDay(date, value, options);
    date.setHours(0, 0, 0, 0);
    return date;
  }
  incompatibleTokens = ["D", "i", "e", "c", "t", "T"];
};

// node_modules/date-fns/parse/_lib/parsers/LocalDayParser.js
var LocalDayParser = class extends Parser {
  priority = 90;
  parse(dateString, token, match2, options) {
    const valueCallback = (value) => {
      const wholeWeekDays = Math.floor((value - 1) / 7) * 7;
      return (value + options.weekStartsOn + 6) % 7 + wholeWeekDays;
    };
    switch (token) {
      // 3
      case "e":
      case "ee":
        return mapValue(parseNDigits(token.length, dateString), valueCallback);
      // 3rd
      case "eo":
        return mapValue(
          match2.ordinalNumber(dateString, {
            unit: "day"
          }),
          valueCallback
        );
      // Tue
      case "eee":
        return match2.day(dateString, {
          width: "abbreviated",
          context: "formatting"
        }) || match2.day(dateString, { width: "short", context: "formatting" }) || match2.day(dateString, { width: "narrow", context: "formatting" });
      // T
      case "eeeee":
        return match2.day(dateString, {
          width: "narrow",
          context: "formatting"
        });
      // Tu
      case "eeeeee":
        return match2.day(dateString, { width: "short", context: "formatting" }) || match2.day(dateString, { width: "narrow", context: "formatting" });
      // Tuesday
      case "eeee":
      default:
        return match2.day(dateString, { width: "wide", context: "formatting" }) || match2.day(dateString, {
          width: "abbreviated",
          context: "formatting"
        }) || match2.day(dateString, { width: "short", context: "formatting" }) || match2.day(dateString, { width: "narrow", context: "formatting" });
    }
  }
  validate(_date, value) {
    return value >= 0 && value <= 6;
  }
  set(date, _flags, value, options) {
    date = setDay(date, value, options);
    date.setHours(0, 0, 0, 0);
    return date;
  }
  incompatibleTokens = [
    "y",
    "R",
    "u",
    "q",
    "Q",
    "M",
    "L",
    "I",
    "d",
    "D",
    "E",
    "i",
    "c",
    "t",
    "T"
  ];
};

// node_modules/date-fns/parse/_lib/parsers/StandAloneLocalDayParser.js
var StandAloneLocalDayParser = class extends Parser {
  priority = 90;
  parse(dateString, token, match2, options) {
    const valueCallback = (value) => {
      const wholeWeekDays = Math.floor((value - 1) / 7) * 7;
      return (value + options.weekStartsOn + 6) % 7 + wholeWeekDays;
    };
    switch (token) {
      // 3
      case "c":
      case "cc":
        return mapValue(parseNDigits(token.length, dateString), valueCallback);
      // 3rd
      case "co":
        return mapValue(
          match2.ordinalNumber(dateString, {
            unit: "day"
          }),
          valueCallback
        );
      // Tue
      case "ccc":
        return match2.day(dateString, {
          width: "abbreviated",
          context: "standalone"
        }) || match2.day(dateString, { width: "short", context: "standalone" }) || match2.day(dateString, { width: "narrow", context: "standalone" });
      // T
      case "ccccc":
        return match2.day(dateString, {
          width: "narrow",
          context: "standalone"
        });
      // Tu
      case "cccccc":
        return match2.day(dateString, { width: "short", context: "standalone" }) || match2.day(dateString, { width: "narrow", context: "standalone" });
      // Tuesday
      case "cccc":
      default:
        return match2.day(dateString, { width: "wide", context: "standalone" }) || match2.day(dateString, {
          width: "abbreviated",
          context: "standalone"
        }) || match2.day(dateString, { width: "short", context: "standalone" }) || match2.day(dateString, { width: "narrow", context: "standalone" });
    }
  }
  validate(_date, value) {
    return value >= 0 && value <= 6;
  }
  set(date, _flags, value, options) {
    date = setDay(date, value, options);
    date.setHours(0, 0, 0, 0);
    return date;
  }
  incompatibleTokens = [
    "y",
    "R",
    "u",
    "q",
    "Q",
    "M",
    "L",
    "I",
    "d",
    "D",
    "E",
    "i",
    "e",
    "t",
    "T"
  ];
};

// node_modules/date-fns/setISODay.js
function setISODay(date, day, options) {
  const date_ = toDate(date, options?.in);
  const currentDay = getISODay(date_, options);
  const diff = day - currentDay;
  return addDays(date_, diff, options);
}

// node_modules/date-fns/parse/_lib/parsers/ISODayParser.js
var ISODayParser = class extends Parser {
  priority = 90;
  parse(dateString, token, match2) {
    const valueCallback = (value) => {
      if (value === 0) {
        return 7;
      }
      return value;
    };
    switch (token) {
      // 2
      case "i":
      case "ii":
        return parseNDigits(token.length, dateString);
      // 2nd
      case "io":
        return match2.ordinalNumber(dateString, { unit: "day" });
      // Tue
      case "iii":
        return mapValue(
          match2.day(dateString, {
            width: "abbreviated",
            context: "formatting"
          }) || match2.day(dateString, {
            width: "short",
            context: "formatting"
          }) || match2.day(dateString, {
            width: "narrow",
            context: "formatting"
          }),
          valueCallback
        );
      // T
      case "iiiii":
        return mapValue(
          match2.day(dateString, {
            width: "narrow",
            context: "formatting"
          }),
          valueCallback
        );
      // Tu
      case "iiiiii":
        return mapValue(
          match2.day(dateString, {
            width: "short",
            context: "formatting"
          }) || match2.day(dateString, {
            width: "narrow",
            context: "formatting"
          }),
          valueCallback
        );
      // Tuesday
      case "iiii":
      default:
        return mapValue(
          match2.day(dateString, {
            width: "wide",
            context: "formatting"
          }) || match2.day(dateString, {
            width: "abbreviated",
            context: "formatting"
          }) || match2.day(dateString, {
            width: "short",
            context: "formatting"
          }) || match2.day(dateString, {
            width: "narrow",
            context: "formatting"
          }),
          valueCallback
        );
    }
  }
  validate(_date, value) {
    return value >= 1 && value <= 7;
  }
  set(date, _flags, value) {
    date = setISODay(date, value);
    date.setHours(0, 0, 0, 0);
    return date;
  }
  incompatibleTokens = [
    "y",
    "Y",
    "u",
    "q",
    "Q",
    "M",
    "L",
    "w",
    "d",
    "D",
    "E",
    "e",
    "c",
    "t",
    "T"
  ];
};

// node_modules/date-fns/parse/_lib/parsers/AMPMParser.js
var AMPMParser = class extends Parser {
  priority = 80;
  parse(dateString, token, match2) {
    switch (token) {
      case "a":
      case "aa":
      case "aaa":
        return match2.dayPeriod(dateString, {
          width: "abbreviated",
          context: "formatting"
        }) || match2.dayPeriod(dateString, {
          width: "narrow",
          context: "formatting"
        });
      case "aaaaa":
        return match2.dayPeriod(dateString, {
          width: "narrow",
          context: "formatting"
        });
      case "aaaa":
      default:
        return match2.dayPeriod(dateString, {
          width: "wide",
          context: "formatting"
        }) || match2.dayPeriod(dateString, {
          width: "abbreviated",
          context: "formatting"
        }) || match2.dayPeriod(dateString, {
          width: "narrow",
          context: "formatting"
        });
    }
  }
  set(date, _flags, value) {
    date.setHours(dayPeriodEnumToHours(value), 0, 0, 0);
    return date;
  }
  incompatibleTokens = ["b", "B", "H", "k", "t", "T"];
};

// node_modules/date-fns/parse/_lib/parsers/AMPMMidnightParser.js
var AMPMMidnightParser = class extends Parser {
  priority = 80;
  parse(dateString, token, match2) {
    switch (token) {
      case "b":
      case "bb":
      case "bbb":
        return match2.dayPeriod(dateString, {
          width: "abbreviated",
          context: "formatting"
        }) || match2.dayPeriod(dateString, {
          width: "narrow",
          context: "formatting"
        });
      case "bbbbb":
        return match2.dayPeriod(dateString, {
          width: "narrow",
          context: "formatting"
        });
      case "bbbb":
      default:
        return match2.dayPeriod(dateString, {
          width: "wide",
          context: "formatting"
        }) || match2.dayPeriod(dateString, {
          width: "abbreviated",
          context: "formatting"
        }) || match2.dayPeriod(dateString, {
          width: "narrow",
          context: "formatting"
        });
    }
  }
  set(date, _flags, value) {
    date.setHours(dayPeriodEnumToHours(value), 0, 0, 0);
    return date;
  }
  incompatibleTokens = ["a", "B", "H", "k", "t", "T"];
};

// node_modules/date-fns/parse/_lib/parsers/DayPeriodParser.js
var DayPeriodParser = class extends Parser {
  priority = 80;
  parse(dateString, token, match2) {
    switch (token) {
      case "B":
      case "BB":
      case "BBB":
        return match2.dayPeriod(dateString, {
          width: "abbreviated",
          context: "formatting"
        }) || match2.dayPeriod(dateString, {
          width: "narrow",
          context: "formatting"
        });
      case "BBBBB":
        return match2.dayPeriod(dateString, {
          width: "narrow",
          context: "formatting"
        });
      case "BBBB":
      default:
        return match2.dayPeriod(dateString, {
          width: "wide",
          context: "formatting"
        }) || match2.dayPeriod(dateString, {
          width: "abbreviated",
          context: "formatting"
        }) || match2.dayPeriod(dateString, {
          width: "narrow",
          context: "formatting"
        });
    }
  }
  set(date, _flags, value) {
    date.setHours(dayPeriodEnumToHours(value), 0, 0, 0);
    return date;
  }
  incompatibleTokens = ["a", "b", "t", "T"];
};

// node_modules/date-fns/parse/_lib/parsers/Hour1to12Parser.js
var Hour1to12Parser = class extends Parser {
  priority = 70;
  parse(dateString, token, match2) {
    switch (token) {
      case "h":
        return parseNumericPattern(numericPatterns.hour12h, dateString);
      case "ho":
        return match2.ordinalNumber(dateString, { unit: "hour" });
      default:
        return parseNDigits(token.length, dateString);
    }
  }
  validate(_date, value) {
    return value >= 1 && value <= 12;
  }
  set(date, _flags, value) {
    const isPM = date.getHours() >= 12;
    if (isPM && value < 12) {
      date.setHours(value + 12, 0, 0, 0);
    } else if (!isPM && value === 12) {
      date.setHours(0, 0, 0, 0);
    } else {
      date.setHours(value, 0, 0, 0);
    }
    return date;
  }
  incompatibleTokens = ["H", "K", "k", "t", "T"];
};

// node_modules/date-fns/parse/_lib/parsers/Hour0to23Parser.js
var Hour0to23Parser = class extends Parser {
  priority = 70;
  parse(dateString, token, match2) {
    switch (token) {
      case "H":
        return parseNumericPattern(numericPatterns.hour23h, dateString);
      case "Ho":
        return match2.ordinalNumber(dateString, { unit: "hour" });
      default:
        return parseNDigits(token.length, dateString);
    }
  }
  validate(_date, value) {
    return value >= 0 && value <= 23;
  }
  set(date, _flags, value) {
    date.setHours(value, 0, 0, 0);
    return date;
  }
  incompatibleTokens = ["a", "b", "h", "K", "k", "t", "T"];
};

// node_modules/date-fns/parse/_lib/parsers/Hour0To11Parser.js
var Hour0To11Parser = class extends Parser {
  priority = 70;
  parse(dateString, token, match2) {
    switch (token) {
      case "K":
        return parseNumericPattern(numericPatterns.hour11h, dateString);
      case "Ko":
        return match2.ordinalNumber(dateString, { unit: "hour" });
      default:
        return parseNDigits(token.length, dateString);
    }
  }
  validate(_date, value) {
    return value >= 0 && value <= 11;
  }
  set(date, _flags, value) {
    const isPM = date.getHours() >= 12;
    if (isPM && value < 12) {
      date.setHours(value + 12, 0, 0, 0);
    } else {
      date.setHours(value, 0, 0, 0);
    }
    return date;
  }
  incompatibleTokens = ["h", "H", "k", "t", "T"];
};

// node_modules/date-fns/parse/_lib/parsers/Hour1To24Parser.js
var Hour1To24Parser = class extends Parser {
  priority = 70;
  parse(dateString, token, match2) {
    switch (token) {
      case "k":
        return parseNumericPattern(numericPatterns.hour24h, dateString);
      case "ko":
        return match2.ordinalNumber(dateString, { unit: "hour" });
      default:
        return parseNDigits(token.length, dateString);
    }
  }
  validate(_date, value) {
    return value >= 1 && value <= 24;
  }
  set(date, _flags, value) {
    const hours = value <= 24 ? value % 24 : value;
    date.setHours(hours, 0, 0, 0);
    return date;
  }
  incompatibleTokens = ["a", "b", "h", "H", "K", "t", "T"];
};

// node_modules/date-fns/parse/_lib/parsers/MinuteParser.js
var MinuteParser = class extends Parser {
  priority = 60;
  parse(dateString, token, match2) {
    switch (token) {
      case "m":
        return parseNumericPattern(numericPatterns.minute, dateString);
      case "mo":
        return match2.ordinalNumber(dateString, { unit: "minute" });
      default:
        return parseNDigits(token.length, dateString);
    }
  }
  validate(_date, value) {
    return value >= 0 && value <= 59;
  }
  set(date, _flags, value) {
    date.setMinutes(value, 0, 0);
    return date;
  }
  incompatibleTokens = ["t", "T"];
};

// node_modules/date-fns/parse/_lib/parsers/SecondParser.js
var SecondParser = class extends Parser {
  priority = 50;
  parse(dateString, token, match2) {
    switch (token) {
      case "s":
        return parseNumericPattern(numericPatterns.second, dateString);
      case "so":
        return match2.ordinalNumber(dateString, { unit: "second" });
      default:
        return parseNDigits(token.length, dateString);
    }
  }
  validate(_date, value) {
    return value >= 0 && value <= 59;
  }
  set(date, _flags, value) {
    date.setSeconds(value, 0);
    return date;
  }
  incompatibleTokens = ["t", "T"];
};

// node_modules/date-fns/parse/_lib/parsers/FractionOfSecondParser.js
var FractionOfSecondParser = class extends Parser {
  priority = 30;
  parse(dateString, token) {
    const valueCallback = (value) => Math.trunc(value * Math.pow(10, -token.length + 3));
    return mapValue(parseNDigits(token.length, dateString), valueCallback);
  }
  set(date, _flags, value) {
    date.setMilliseconds(value);
    return date;
  }
  incompatibleTokens = ["t", "T"];
};

// node_modules/date-fns/parse/_lib/parsers/ISOTimezoneWithZParser.js
var ISOTimezoneWithZParser = class extends Parser {
  priority = 10;
  parse(dateString, token) {
    switch (token) {
      case "X":
        return parseTimezonePattern(
          timezonePatterns.basicOptionalMinutes,
          dateString
        );
      case "XX":
        return parseTimezonePattern(timezonePatterns.basic, dateString);
      case "XXXX":
        return parseTimezonePattern(
          timezonePatterns.basicOptionalSeconds,
          dateString
        );
      case "XXXXX":
        return parseTimezonePattern(
          timezonePatterns.extendedOptionalSeconds,
          dateString
        );
      case "XXX":
      default:
        return parseTimezonePattern(timezonePatterns.extended, dateString);
    }
  }
  set(date, flags, value) {
    if (flags.timestampIsSet) return date;
    return constructFrom(
      date,
      date.getTime() - getTimezoneOffsetInMilliseconds(date) - value
    );
  }
  incompatibleTokens = ["t", "T", "x"];
};

// node_modules/date-fns/parse/_lib/parsers/ISOTimezoneParser.js
var ISOTimezoneParser = class extends Parser {
  priority = 10;
  parse(dateString, token) {
    switch (token) {
      case "x":
        return parseTimezonePattern(
          timezonePatterns.basicOptionalMinutes,
          dateString
        );
      case "xx":
        return parseTimezonePattern(timezonePatterns.basic, dateString);
      case "xxxx":
        return parseTimezonePattern(
          timezonePatterns.basicOptionalSeconds,
          dateString
        );
      case "xxxxx":
        return parseTimezonePattern(
          timezonePatterns.extendedOptionalSeconds,
          dateString
        );
      case "xxx":
      default:
        return parseTimezonePattern(timezonePatterns.extended, dateString);
    }
  }
  set(date, flags, value) {
    if (flags.timestampIsSet) return date;
    return constructFrom(
      date,
      date.getTime() - getTimezoneOffsetInMilliseconds(date) - value
    );
  }
  incompatibleTokens = ["t", "T", "X"];
};

// node_modules/date-fns/parse/_lib/parsers/TimestampSecondsParser.js
var TimestampSecondsParser = class extends Parser {
  priority = 40;
  parse(dateString) {
    return parseAnyDigitsSigned(dateString);
  }
  set(date, _flags, value) {
    return [constructFrom(date, value * 1e3), { timestampIsSet: true }];
  }
  incompatibleTokens = "*";
};

// node_modules/date-fns/parse/_lib/parsers/TimestampMillisecondsParser.js
var TimestampMillisecondsParser = class extends Parser {
  priority = 20;
  parse(dateString) {
    return parseAnyDigitsSigned(dateString);
  }
  set(date, _flags, value) {
    return [constructFrom(date, value), { timestampIsSet: true }];
  }
  incompatibleTokens = "*";
};

// node_modules/date-fns/parse/_lib/parsers.js
var parsers = {
  G: new EraParser(),
  y: new YearParser(),
  Y: new LocalWeekYearParser(),
  R: new ISOWeekYearParser(),
  u: new ExtendedYearParser(),
  Q: new QuarterParser(),
  q: new StandAloneQuarterParser(),
  M: new MonthParser(),
  L: new StandAloneMonthParser(),
  w: new LocalWeekParser(),
  I: new ISOWeekParser(),
  d: new DateParser(),
  D: new DayOfYearParser(),
  E: new DayParser(),
  e: new LocalDayParser(),
  c: new StandAloneLocalDayParser(),
  i: new ISODayParser(),
  a: new AMPMParser(),
  b: new AMPMMidnightParser(),
  B: new DayPeriodParser(),
  h: new Hour1to12Parser(),
  H: new Hour0to23Parser(),
  K: new Hour0To11Parser(),
  k: new Hour1To24Parser(),
  m: new MinuteParser(),
  s: new SecondParser(),
  S: new FractionOfSecondParser(),
  X: new ISOTimezoneWithZParser(),
  x: new ISOTimezoneParser(),
  t: new TimestampSecondsParser(),
  T: new TimestampMillisecondsParser()
};

// node_modules/date-fns/parse.js
var formattingTokensRegExp2 = /[yYQqMLwIdDecihHKkms]o|(\w)\1*|''|'(''|[^'])+('|$)|./g;
var longFormattingTokensRegExp2 = /P+p+|P+|p+|''|'(''|[^'])+('|$)|./g;
var escapedStringRegExp2 = /^'([^]*?)'?$/;
var doubleQuoteRegExp2 = /''/g;
var notWhitespaceRegExp = /\S/;
var unescapedLatinCharacterRegExp2 = /[a-zA-Z]/;
function parse(dateStr, formatStr, referenceDate, options) {
  const invalidDate = () => constructFrom(options?.in || referenceDate, NaN);
  const defaultOptions2 = getDefaultOptions2();
  const locale = options?.locale ?? defaultOptions2.locale ?? enUS;
  const firstWeekContainsDate = options?.firstWeekContainsDate ?? options?.locale?.options?.firstWeekContainsDate ?? defaultOptions2.firstWeekContainsDate ?? defaultOptions2.locale?.options?.firstWeekContainsDate ?? 1;
  const weekStartsOn = options?.weekStartsOn ?? options?.locale?.options?.weekStartsOn ?? defaultOptions2.weekStartsOn ?? defaultOptions2.locale?.options?.weekStartsOn ?? 0;
  if (!formatStr)
    return dateStr ? invalidDate() : toDate(referenceDate, options?.in);
  const subFnOptions = {
    firstWeekContainsDate,
    weekStartsOn,
    locale
  };
  const setters = [new DateTimezoneSetter(options?.in, referenceDate)];
  const tokens = formatStr.match(longFormattingTokensRegExp2).map((substring) => {
    const firstCharacter = substring[0];
    if (firstCharacter in longFormatters) {
      const longFormatter = longFormatters[firstCharacter];
      return longFormatter(substring, locale.formatLong);
    }
    return substring;
  }).join("").match(formattingTokensRegExp2);
  const usedTokens = [];
  for (let token of tokens) {
    if (!options?.useAdditionalWeekYearTokens && isProtectedWeekYearToken(token)) {
      warnOrThrowProtectedError(token, formatStr, dateStr);
    }
    if (!options?.useAdditionalDayOfYearTokens && isProtectedDayOfYearToken(token)) {
      warnOrThrowProtectedError(token, formatStr, dateStr);
    }
    const firstCharacter = token[0];
    const parser = parsers[firstCharacter];
    if (parser) {
      const { incompatibleTokens } = parser;
      if (Array.isArray(incompatibleTokens)) {
        const incompatibleToken = usedTokens.find(
          (usedToken) => incompatibleTokens.includes(usedToken.token) || usedToken.token === firstCharacter
        );
        if (incompatibleToken) {
          throw new RangeError(
            `The format string mustn't contain \`${incompatibleToken.fullToken}\` and \`${token}\` at the same time`
          );
        }
      } else if (parser.incompatibleTokens === "*" && usedTokens.length > 0) {
        throw new RangeError(
          `The format string mustn't contain \`${token}\` and any other token at the same time`
        );
      }
      usedTokens.push({ token: firstCharacter, fullToken: token });
      const parseResult = parser.run(
        dateStr,
        token,
        locale.match,
        subFnOptions
      );
      if (!parseResult) {
        return invalidDate();
      }
      setters.push(parseResult.setter);
      dateStr = parseResult.rest;
    } else {
      if (firstCharacter.match(unescapedLatinCharacterRegExp2)) {
        throw new RangeError(
          "Format string contains an unescaped latin alphabet character `" + firstCharacter + "`"
        );
      }
      if (token === "''") {
        token = "'";
      } else if (firstCharacter === "'") {
        token = cleanEscapedString2(token);
      }
      if (dateStr.indexOf(token) === 0) {
        dateStr = dateStr.slice(token.length);
      } else {
        return invalidDate();
      }
    }
  }
  if (dateStr.length > 0 && notWhitespaceRegExp.test(dateStr)) {
    return invalidDate();
  }
  const uniquePrioritySetters = setters.map((setter) => setter.priority).sort((a, b) => b - a).filter((priority, index2, array) => array.indexOf(priority) === index2).map(
    (priority) => setters.filter((setter) => setter.priority === priority).sort((a, b) => b.subPriority - a.subPriority)
  ).map((setterArray) => setterArray[0]);
  let date = toDate(referenceDate, options?.in);
  if (isNaN(+date)) return invalidDate();
  const flags = {};
  for (const setter of uniquePrioritySetters) {
    if (!setter.validate(date, subFnOptions)) {
      return invalidDate();
    }
    const result = setter.set(date, flags, subFnOptions);
    if (Array.isArray(result)) {
      date = result[0];
      Object.assign(flags, result[1]);
    } else {
      date = result;
    }
  }
  return date;
}
function cleanEscapedString2(input2) {
  return input2.match(escapedStringRegExp2)[1].replace(doubleQuoteRegExp2, "'");
}

// node_modules/date-fns/parseISO.js
function parseISO(argument, options) {
  const invalidDate = () => constructFrom(options?.in, NaN);
  const additionalDigits = options?.additionalDigits ?? 2;
  const dateStrings = splitDateString(argument);
  let date;
  if (dateStrings.date) {
    const parseYearResult = parseYear(dateStrings.date, additionalDigits);
    date = parseDate(parseYearResult.restDateString, parseYearResult.year);
  }
  if (!date || isNaN(+date)) return invalidDate();
  const timestamp = +date;
  let time = 0;
  let offset;
  if (dateStrings.time) {
    time = parseTime(dateStrings.time);
    if (isNaN(time)) return invalidDate();
  }
  if (dateStrings.timezone) {
    offset = parseTimezone(dateStrings.timezone);
    if (isNaN(offset)) return invalidDate();
  } else {
    const tmpDate = new Date(timestamp + time);
    const result = toDate(0, options?.in);
    result.setFullYear(
      tmpDate.getUTCFullYear(),
      tmpDate.getUTCMonth(),
      tmpDate.getUTCDate()
    );
    result.setHours(
      tmpDate.getUTCHours(),
      tmpDate.getUTCMinutes(),
      tmpDate.getUTCSeconds(),
      tmpDate.getUTCMilliseconds()
    );
    return result;
  }
  return toDate(timestamp + time + offset, options?.in);
}
var patterns = {
  dateTimeDelimiter: /[T ]/,
  timeZoneDelimiter: /[Z ]/i,
  timezone: /([Z+-].*)$/
};
var dateRegex = /^-?(?:(\d{3})|(\d{2})(?:-?(\d{2}))?|W(\d{2})(?:-?(\d{1}))?|)$/;
var timeRegex = /^(\d{2}(?:[.,]\d*)?)(?::?(\d{2}(?:[.,]\d*)?))?(?::?(\d{2}(?:[.,]\d*)?))?$/;
var timezoneRegex = /^([+-])(\d{2})(?::?(\d{2}))?$/;
function splitDateString(dateString) {
  const dateStrings = {};
  const array = dateString.split(patterns.dateTimeDelimiter);
  let timeString;
  if (array.length > 2) {
    return dateStrings;
  }
  if (/:/.test(array[0])) {
    timeString = array[0];
  } else {
    dateStrings.date = array[0];
    timeString = array[1];
    if (patterns.timeZoneDelimiter.test(dateStrings.date)) {
      dateStrings.date = dateString.split(patterns.timeZoneDelimiter)[0];
      timeString = dateString.substr(
        dateStrings.date.length,
        dateString.length
      );
    }
  }
  if (timeString) {
    const token = patterns.timezone.exec(timeString);
    if (token) {
      dateStrings.time = timeString.replace(token[1], "");
      dateStrings.timezone = token[1];
    } else {
      dateStrings.time = timeString;
    }
  }
  return dateStrings;
}
function parseYear(dateString, additionalDigits) {
  const regex = new RegExp(
    "^(?:(\\d{4}|[+-]\\d{" + (4 + additionalDigits) + "})|(\\d{2}|[+-]\\d{" + (2 + additionalDigits) + "})$)"
  );
  const captures = dateString.match(regex);
  if (!captures) return { year: NaN, restDateString: "" };
  const year = captures[1] ? parseInt(captures[1]) : null;
  const century = captures[2] ? parseInt(captures[2]) : null;
  return {
    year: century === null ? year : century * 100,
    restDateString: dateString.slice((captures[1] || captures[2]).length)
  };
}
function parseDate(dateString, year) {
  if (year === null) return /* @__PURE__ */ new Date(NaN);
  const captures = dateString.match(dateRegex);
  if (!captures) return /* @__PURE__ */ new Date(NaN);
  const isWeekDate = !!captures[4];
  const dayOfYear = parseDateUnit(captures[1]);
  const month = parseDateUnit(captures[2]) - 1;
  const day = parseDateUnit(captures[3]);
  const week = parseDateUnit(captures[4]);
  const dayOfWeek = parseDateUnit(captures[5]) - 1;
  if (isWeekDate) {
    if (!validateWeekDate(year, week, dayOfWeek)) {
      return /* @__PURE__ */ new Date(NaN);
    }
    return dayOfISOWeekYear(year, week, dayOfWeek);
  } else {
    const date = /* @__PURE__ */ new Date(0);
    if (!validateDate(year, month, day) || !validateDayOfYearDate(year, dayOfYear)) {
      return /* @__PURE__ */ new Date(NaN);
    }
    date.setUTCFullYear(year, month, Math.max(dayOfYear, day));
    return date;
  }
}
function parseDateUnit(value) {
  return value ? parseInt(value) : 1;
}
function parseTime(timeString) {
  const captures = timeString.match(timeRegex);
  if (!captures) return NaN;
  const hours = parseTimeUnit(captures[1]);
  const minutes = parseTimeUnit(captures[2]);
  const seconds = parseTimeUnit(captures[3]);
  if (!validateTime(hours, minutes, seconds)) {
    return NaN;
  }
  return hours * millisecondsInHour + minutes * millisecondsInMinute + seconds * 1e3;
}
function parseTimeUnit(value) {
  return value && parseFloat(value.replace(",", ".")) || 0;
}
function parseTimezone(timezoneString) {
  if (timezoneString === "Z") return 0;
  const captures = timezoneString.match(timezoneRegex);
  if (!captures) return 0;
  const sign = captures[1] === "+" ? -1 : 1;
  const hours = parseInt(captures[2]);
  const minutes = captures[3] && parseInt(captures[3]) || 0;
  if (!validateTimezone(hours, minutes)) {
    return NaN;
  }
  return sign * (hours * millisecondsInHour + minutes * millisecondsInMinute);
}
function dayOfISOWeekYear(isoWeekYear, week, day) {
  const date = /* @__PURE__ */ new Date(0);
  date.setUTCFullYear(isoWeekYear, 0, 4);
  const fourthOfJanuaryDay = date.getUTCDay() || 7;
  const diff = (week - 1) * 7 + day + 1 - fourthOfJanuaryDay;
  date.setUTCDate(date.getUTCDate() + diff);
  return date;
}
var daysInMonths = [31, null, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
function isLeapYearIndex2(year) {
  return year % 400 === 0 || year % 4 === 0 && year % 100 !== 0;
}
function validateDate(year, month, date) {
  return month >= 0 && month <= 11 && date >= 1 && date <= (daysInMonths[month] || (isLeapYearIndex2(year) ? 29 : 28));
}
function validateDayOfYearDate(year, dayOfYear) {
  return dayOfYear >= 1 && dayOfYear <= (isLeapYearIndex2(year) ? 366 : 365);
}
function validateWeekDate(_year, week, day) {
  return week >= 1 && week <= 53 && day >= 0 && day <= 6;
}
function validateTime(hours, minutes, seconds) {
  if (hours === 24) {
    return minutes === 0 && seconds === 0;
  }
  return seconds >= 0 && seconds < 60 && minutes >= 0 && minutes < 60 && hours >= 0 && hours < 25;
}
function validateTimezone(_hours, minutes) {
  return minutes >= 0 && minutes <= 59;
}

// node_modules/date-fns/setMonth.js
function setMonth(date, month, options) {
  const _date = toDate(date, options?.in);
  const year = _date.getFullYear();
  const day = _date.getDate();
  const midMonth = constructFrom(options?.in || date, 0);
  midMonth.setFullYear(year, month, 15);
  midMonth.setHours(0, 0, 0, 0);
  const daysInMonth = getDaysInMonth(midMonth);
  _date.setMonth(month, Math.min(day, daysInMonth));
  return _date;
}

// node_modules/date-fns/set.js
function set(date, values, options) {
  let _date = toDate(date, options?.in);
  if (isNaN(+_date)) return constructFrom(options?.in || date, NaN);
  if (values.year != null) _date.setFullYear(values.year);
  if (values.month != null) _date = setMonth(_date, values.month);
  if (values.date != null) _date.setDate(values.date);
  if (values.hours != null) _date.setHours(values.hours);
  if (values.minutes != null) _date.setMinutes(values.minutes);
  if (values.seconds != null) _date.setSeconds(values.seconds);
  if (values.milliseconds != null) _date.setMilliseconds(values.milliseconds);
  return _date;
}

// node_modules/@angular/material-date-fns-adapter/fesm2022/material-date-fns-adapter.mjs
function range2(length, valueFunction) {
  const valuesArray = Array(length);
  for (let i = 0; i < length; i++) {
    valuesArray[i] = valueFunction(i);
  }
  return valuesArray;
}
var MONTH_FORMATS = {
  long: "LLLL",
  short: "LLL",
  narrow: "LLLLL"
};
var DAY_OF_WEEK_FORMATS = {
  long: "EEEE",
  short: "EEE",
  narrow: "EEEEE"
};
var DateFnsAdapter = class _DateFnsAdapter extends DateAdapter {
  constructor() {
    super();
    const matDateLocale = inject(MAT_DATE_LOCALE, {
      optional: true
    });
    this.setLocale(matDateLocale);
  }
  getYear(date) {
    return getYear(date);
  }
  getMonth(date) {
    return getMonth(date);
  }
  getDate(date) {
    return getDate(date);
  }
  getDayOfWeek(date) {
    return getDay(date);
  }
  getMonthNames(style) {
    const pattern = MONTH_FORMATS[style];
    return range2(12, (i) => this.format(new Date(2017, i, 1), pattern));
  }
  getDateNames() {
    const dtf = typeof Intl !== "undefined" ? new Intl.DateTimeFormat(this.locale.code, {
      day: "numeric",
      timeZone: "utc"
    }) : null;
    return range2(31, (i) => {
      if (dtf) {
        const date = /* @__PURE__ */ new Date();
        date.setUTCFullYear(2017, 0, i + 1);
        date.setUTCHours(0, 0, 0, 0);
        return dtf.format(date).replace(/[\u200e\u200f]/g, "");
      }
      return i + "";
    });
  }
  getDayOfWeekNames(style) {
    const pattern = DAY_OF_WEEK_FORMATS[style];
    return range2(7, (i) => this.format(new Date(2017, 0, i + 1), pattern));
  }
  getYearName(date) {
    return this.format(date, "y");
  }
  getFirstDayOfWeek() {
    return this.locale.options?.weekStartsOn ?? 0;
  }
  getNumDaysInMonth(date) {
    return getDaysInMonth(date);
  }
  clone(date) {
    return new Date(date.getTime());
  }
  createDate(year, month, date) {
    if (typeof ngDevMode === "undefined" || ngDevMode) {
      if (month < 0 || month > 11) {
        throw Error(`Invalid month index "${month}". Month index has to be between 0 and 11.`);
      }
      if (date < 1) {
        throw Error(`Invalid date "${date}". Date has to be greater than 0.`);
      }
    }
    const result = /* @__PURE__ */ new Date();
    result.setFullYear(year, month, date);
    result.setHours(0, 0, 0, 0);
    if (result.getMonth() != month && (typeof ngDevMode === "undefined" || ngDevMode)) {
      throw Error(`Invalid date "${date}" for month with index "${month}".`);
    }
    return result;
  }
  today() {
    return /* @__PURE__ */ new Date();
  }
  parse(value, parseFormat) {
    return this._parse(value, parseFormat);
  }
  format(date, displayFormat) {
    if (!this.isValid(date)) {
      throw Error("DateFnsAdapter: Cannot format invalid date.");
    }
    return format(date, displayFormat, {
      locale: this.locale
    });
  }
  addCalendarYears(date, years) {
    return addYears(date, years);
  }
  addCalendarMonths(date, months) {
    return addMonths(date, months);
  }
  addCalendarDays(date, days) {
    return addDays(date, days);
  }
  toIso8601(date) {
    return formatISO(date, {
      representation: "date"
    });
  }
  deserialize(value) {
    if (typeof value === "string") {
      if (!value) {
        return null;
      }
      const date = parseISO(value);
      if (this.isValid(date)) {
        return date;
      }
    }
    return super.deserialize(value);
  }
  isDateInstance(obj) {
    return isDate(obj);
  }
  isValid(date) {
    return isValid(date);
  }
  invalid() {
    return /* @__PURE__ */ new Date(NaN);
  }
  setTime(target, hours, minutes, seconds) {
    if (typeof ngDevMode === "undefined" || ngDevMode) {
      if (hours < 0 || hours > 23) {
        throw Error(`Invalid hours "${hours}". Hours value must be between 0 and 23.`);
      }
      if (minutes < 0 || minutes > 59) {
        throw Error(`Invalid minutes "${minutes}". Minutes value must be between 0 and 59.`);
      }
      if (seconds < 0 || seconds > 59) {
        throw Error(`Invalid seconds "${seconds}". Seconds value must be between 0 and 59.`);
      }
    }
    return set(this.clone(target), {
      hours,
      minutes,
      seconds,
      milliseconds: 0
    });
  }
  getHours(date) {
    return getHours(date);
  }
  getMinutes(date) {
    return getMinutes(date);
  }
  getSeconds(date) {
    return getSeconds(date);
  }
  parseTime(value, parseFormat) {
    return this._parse(value, parseFormat, false);
  }
  addSeconds(date, amount) {
    return addSeconds(date, amount);
  }
  _parse(value, parseFormat, shouldTryParseIso = true) {
    if (typeof value == "string" && value.length > 0) {
      if (shouldTryParseIso) {
        const iso8601Date = parseISO(value);
        if (this.isValid(iso8601Date)) {
          return iso8601Date;
        }
      }
      const formats = Array.isArray(parseFormat) ? parseFormat : [parseFormat];
      if (!parseFormat.length) {
        throw Error("Formats array must not be empty.");
      }
      for (const currentFormat of formats) {
        const fromFormat = parse(value, currentFormat, /* @__PURE__ */ new Date(), {
          locale: this.locale
        });
        if (this.isValid(fromFormat)) {
          return fromFormat;
        }
      }
      return this.invalid();
    } else if (typeof value === "number") {
      return new Date(value);
    } else if (value instanceof Date) {
      return this.clone(value);
    }
    return null;
  }
  static \u0275fac = function DateFnsAdapter_Factory(__ngFactoryType__) {
    return new (__ngFactoryType__ || _DateFnsAdapter)();
  };
  static \u0275prov = /* @__PURE__ */ \u0275\u0275defineService({
    token: _DateFnsAdapter,
    factory: _DateFnsAdapter.\u0275fac,
    autoProvided: false
  });
};
(() => {
  (typeof ngDevMode === "undefined" || ngDevMode) && setClassMetadata(DateFnsAdapter, [{
    type: Service,
    args: [{
      autoProvided: false
    }]
  }], () => [], null);
})();
var MAT_DATE_FNS_FORMATS = {
  parse: {
    dateInput: "P",
    timeInput: "p"
  },
  display: {
    dateInput: "P",
    timeInput: "p",
    monthYearLabel: "LLL uuuu",
    dateA11yLabel: "PP",
    monthYearA11yLabel: "LLLL uuuu",
    timeOptionLabel: "p"
  }
};
var DateFnsModule = class _DateFnsModule {
  static \u0275fac = function DateFnsModule_Factory(__ngFactoryType__) {
    return new (__ngFactoryType__ || _DateFnsModule)();
  };
  static \u0275mod = /* @__PURE__ */ \u0275\u0275defineNgModule({
    type: _DateFnsModule
  });
  static \u0275inj = /* @__PURE__ */ \u0275\u0275defineInjector({
    providers: [{
      provide: DateAdapter,
      useClass: DateFnsAdapter
    }]
  });
};
(() => {
  (typeof ngDevMode === "undefined" || ngDevMode) && setClassMetadata(DateFnsModule, [{
    type: NgModule,
    args: [{
      providers: [{
        provide: DateAdapter,
        useClass: DateFnsAdapter
      }]
    }]
  }], null, null);
})();
var MatDateFnsModule = class _MatDateFnsModule {
  static \u0275fac = function MatDateFnsModule_Factory(__ngFactoryType__) {
    return new (__ngFactoryType__ || _MatDateFnsModule)();
  };
  static \u0275mod = /* @__PURE__ */ \u0275\u0275defineNgModule({
    type: _MatDateFnsModule
  });
  static \u0275inj = /* @__PURE__ */ \u0275\u0275defineInjector({
    providers: [provideDateFnsAdapter()]
  });
};
(() => {
  (typeof ngDevMode === "undefined" || ngDevMode) && setClassMetadata(MatDateFnsModule, [{
    type: NgModule,
    args: [{
      providers: [provideDateFnsAdapter()]
    }]
  }], null, null);
})();
function provideDateFnsAdapter(formats = MAT_DATE_FNS_FORMATS) {
  return [{
    provide: DateAdapter,
    useClass: DateFnsAdapter
  }, {
    provide: MAT_DATE_FORMATS,
    useValue: formats
  }];
}

// node_modules/@angular/material/fesm2022/datepicker.mjs
function createMissingDateImplError(provider) {
  return Error(`MatDatepicker: No provider found for ${provider}. You must add one of the following to your app config: provideNativeDateAdapter, provideDateFnsAdapter, provideLuxonDateAdapter, provideMomentDateAdapter, or provide a custom implementation.`);
}
var MatDatepickerIntl = class _MatDatepickerIntl {
  changes = new Subject();
  calendarLabel = "Calendar";
  openCalendarLabel = "Open calendar";
  closeCalendarLabel = "Close calendar";
  prevMonthLabel = "Previous month";
  nextMonthLabel = "Next month";
  prevYearLabel = "Previous year";
  nextYearLabel = "Next year";
  prevMultiYearLabel = "Previous 24 years";
  nextMultiYearLabel = "Next 24 years";
  switchToMonthViewLabel = "Choose date";
  switchToMultiYearViewLabel = "Choose month and year";
  startDateLabel = "Start date";
  endDateLabel = "End date";
  comparisonDateLabel = "Comparison range";
  formatYearRange(start, end) {
    return `${start} \u2013 ${end}`;
  }
  formatYearRangeLabel(start, end) {
    return `${start} to ${end}`;
  }
  static \u0275fac = function MatDatepickerIntl_Factory(__ngFactoryType__) {
    return new (__ngFactoryType__ || _MatDatepickerIntl)();
  };
  static \u0275prov = /* @__PURE__ */ \u0275\u0275defineService({
    token: _MatDatepickerIntl,
    factory: _MatDatepickerIntl.\u0275fac
  });
};
(() => {
  (typeof ngDevMode === "undefined" || ngDevMode) && setClassMetadata(MatDatepickerIntl, [{
    type: Service
  }], null, null);
})();
var uniqueIdCounter$1 = 0;
var MatCalendarCell = class {
  value;
  displayValue;
  ariaLabel;
  enabled;
  compareValue;
  rawValue;
  id = uniqueIdCounter$1++;
  cssClasses;
  constructor(value, displayValue, ariaLabel, enabled, cssClasses, compareValue = value, rawValue) {
    this.value = value;
    this.displayValue = displayValue;
    this.ariaLabel = ariaLabel;
    this.enabled = enabled;
    this.compareValue = compareValue;
    this.rawValue = rawValue;
    this.cssClasses = cssClasses instanceof Set ? Array.from(cssClasses) : cssClasses;
  }
};
var activeCapturingEventOptions = {
  passive: false,
  capture: true
};
var passiveCapturingEventOptions = {
  passive: true,
  capture: true
};
var passiveEventOptions = {
  passive: true
};
var MatCalendarBody = class _MatCalendarBody {
  _elementRef = inject(ElementRef);
  _ngZone = inject(NgZone);
  _platform = inject(Platform);
  _intl = inject(MatDatepickerIntl);
  _eventCleanups;
  _skipNextFocus = false;
  _focusActiveCellAfterViewChecked = false;
  label;
  rows;
  todayValue;
  startValue;
  endValue;
  labelMinRequiredCells;
  numCols = 7;
  activeCell = 0;
  ngAfterViewChecked() {
    if (this._focusActiveCellAfterViewChecked) {
      this._focusActiveCell();
      this._focusActiveCellAfterViewChecked = false;
    }
  }
  isRange = false;
  cellAspectRatio = 1;
  comparisonStart = null;
  comparisonEnd = null;
  previewStart = null;
  previewEnd = null;
  startDateAccessibleName = null;
  endDateAccessibleName = null;
  selectedValueChange = new EventEmitter();
  previewChange = new EventEmitter();
  activeDateChange = new EventEmitter();
  dragStarted = new EventEmitter();
  dragEnded = new EventEmitter();
  _firstRowOffset;
  _cellPadding;
  _cellWidth;
  _startDateLabelId;
  _endDateLabelId;
  _comparisonStartDateLabelId;
  _comparisonEndDateLabelId;
  _didDragSinceMouseDown = false;
  _injector = inject(Injector);
  comparisonDateAccessibleName = this._intl.comparisonDateLabel;
  _trackRow = (row) => row;
  constructor() {
    const renderer = inject(Renderer2);
    const idGenerator = inject(_IdGenerator);
    this._startDateLabelId = idGenerator.getId("mat-calendar-body-start-");
    this._endDateLabelId = idGenerator.getId("mat-calendar-body-end-");
    this._comparisonStartDateLabelId = idGenerator.getId("mat-calendar-body-comparison-start-");
    this._comparisonEndDateLabelId = idGenerator.getId("mat-calendar-body-comparison-end-");
    inject(_CdkPrivateStyleLoader).load(_StructuralStylesLoader);
    this._ngZone.runOutsideAngular(() => {
      const element = this._elementRef.nativeElement;
      const cleanups = [renderer.listen(element, "touchmove", this._touchmoveHandler, activeCapturingEventOptions), renderer.listen(element, "mouseenter", this._enterHandler, passiveCapturingEventOptions), renderer.listen(element, "focus", this._enterHandler, passiveCapturingEventOptions), renderer.listen(element, "mouseleave", this._leaveHandler, passiveCapturingEventOptions), renderer.listen(element, "blur", this._leaveHandler, passiveCapturingEventOptions), renderer.listen(element, "mousedown", this._mousedownHandler, passiveEventOptions), renderer.listen(element, "touchstart", this._mousedownHandler, passiveEventOptions)];
      if (this._platform.isBrowser) {
        cleanups.push(renderer.listen("window", "mouseup", this._mouseupHandler), renderer.listen("window", "touchend", this._touchendHandler));
      }
      this._eventCleanups = cleanups;
    });
  }
  _cellClicked(cell, event) {
    if (this._didDragSinceMouseDown) {
      return;
    }
    if (cell.enabled) {
      this.selectedValueChange.emit({
        value: cell.value,
        event
      });
    }
  }
  _emitActiveDateChange(cell, event) {
    if (cell.enabled) {
      this.activeDateChange.emit({
        value: cell.value,
        event
      });
    }
  }
  _isSelected(value) {
    return this.startValue === value || this.endValue === value;
  }
  ngOnChanges(changes) {
    const columnChanges = changes["numCols"];
    const {
      rows,
      numCols
    } = this;
    if (changes["rows"] || columnChanges) {
      this._firstRowOffset = rows && rows.length && rows[0].length ? numCols - rows[0].length : 0;
    }
    if (changes["cellAspectRatio"] || columnChanges || !this._cellPadding) {
      this._cellPadding = `${50 * this.cellAspectRatio / numCols}%`;
    }
    if (columnChanges || !this._cellWidth) {
      this._cellWidth = `${100 / numCols}%`;
    }
  }
  ngOnDestroy() {
    this._eventCleanups.forEach((cleanup) => cleanup());
  }
  _isActiveCell(rowIndex, colIndex) {
    let cellNumber = rowIndex * this.numCols + colIndex;
    if (rowIndex) {
      cellNumber -= this._firstRowOffset;
    }
    return cellNumber == this.activeCell;
  }
  _focusActiveCell(movePreview = true) {
    afterNextRender(() => {
      setTimeout(() => {
        const activeCell = this._elementRef.nativeElement.querySelector(".mat-calendar-body-active");
        if (activeCell) {
          if (!movePreview) {
            this._skipNextFocus = true;
          }
          activeCell.focus();
        }
      });
    }, {
      injector: this._injector
    });
  }
  _scheduleFocusActiveCellAfterViewChecked() {
    this._focusActiveCellAfterViewChecked = true;
  }
  _isRangeStart(value) {
    return isStart(value, this.startValue, this.endValue);
  }
  _isRangeEnd(value) {
    return isEnd(value, this.startValue, this.endValue);
  }
  _isInRange(value) {
    return isInRange(value, this.startValue, this.endValue, this.isRange);
  }
  _isComparisonStart(value) {
    return isStart(value, this.comparisonStart, this.comparisonEnd);
  }
  _isComparisonBridgeStart(value, rowIndex, colIndex) {
    if (!this._isComparisonStart(value) || this._isRangeStart(value) || !this._isInRange(value)) {
      return false;
    }
    let previousCell = this.rows[rowIndex][colIndex - 1];
    if (!previousCell) {
      const previousRow = this.rows[rowIndex - 1];
      previousCell = previousRow && previousRow[previousRow.length - 1];
    }
    return previousCell && !this._isRangeEnd(previousCell.compareValue);
  }
  _isComparisonBridgeEnd(value, rowIndex, colIndex) {
    if (!this._isComparisonEnd(value) || this._isRangeEnd(value) || !this._isInRange(value)) {
      return false;
    }
    let nextCell = this.rows[rowIndex][colIndex + 1];
    if (!nextCell) {
      const nextRow = this.rows[rowIndex + 1];
      nextCell = nextRow && nextRow[0];
    }
    return nextCell && !this._isRangeStart(nextCell.compareValue);
  }
  _isComparisonEnd(value) {
    return isEnd(value, this.comparisonStart, this.comparisonEnd);
  }
  _isInComparisonRange(value) {
    return isInRange(value, this.comparisonStart, this.comparisonEnd, this.isRange);
  }
  _isComparisonIdentical(value) {
    return this.comparisonStart === this.comparisonEnd && value === this.comparisonStart;
  }
  _isPreviewStart(value) {
    return isStart(value, this.previewStart, this.previewEnd);
  }
  _isPreviewEnd(value) {
    return isEnd(value, this.previewStart, this.previewEnd);
  }
  _isInPreview(value) {
    return isInRange(value, this.previewStart, this.previewEnd, this.isRange);
  }
  _getDescribedby(value) {
    if (!this.isRange) {
      return null;
    }
    if (this.startValue === value && this.endValue === value) {
      return `${this._startDateLabelId} ${this._endDateLabelId}`;
    } else if (this.startValue === value) {
      return this._startDateLabelId;
    } else if (this.endValue === value) {
      return this._endDateLabelId;
    }
    if (this.comparisonStart !== null && this.comparisonEnd !== null) {
      if (value === this.comparisonStart && value === this.comparisonEnd) {
        return `${this._comparisonStartDateLabelId} ${this._comparisonEndDateLabelId}`;
      } else if (value === this.comparisonStart) {
        return this._comparisonStartDateLabelId;
      } else if (value === this.comparisonEnd) {
        return this._comparisonEndDateLabelId;
      }
    }
    return null;
  }
  _enterHandler = (event) => {
    if (this._skipNextFocus && event.type === "focus") {
      this._skipNextFocus = false;
      return;
    }
    if (event.target && this.isRange) {
      const cell = this._getCellFromElement(event.target);
      if (cell) {
        this._ngZone.run(() => this.previewChange.emit({
          value: cell.enabled ? cell : null,
          event
        }));
      }
    }
  };
  _touchmoveHandler = (event) => {
    if (!this.isRange) return;
    const target = getActualTouchTarget(event);
    const cell = target ? this._getCellFromElement(target) : null;
    if (target !== event.target) {
      this._didDragSinceMouseDown = true;
    }
    if (getCellElement(event.target)) {
      event.preventDefault();
    }
    this._ngZone.run(() => this.previewChange.emit({
      value: cell?.enabled ? cell : null,
      event
    }));
  };
  _leaveHandler = (event) => {
    if (this.previewEnd !== null && this.isRange) {
      if (event.type !== "blur") {
        this._didDragSinceMouseDown = true;
      }
      if (event.target && this._getCellFromElement(event.target) && !(event.relatedTarget && this._getCellFromElement(event.relatedTarget))) {
        this._ngZone.run(() => this.previewChange.emit({
          value: null,
          event
        }));
      }
    }
  };
  _mousedownHandler = (event) => {
    if (!this.isRange) return;
    this._didDragSinceMouseDown = false;
    const cell = event.target && this._getCellFromElement(event.target);
    if (!cell || !this._isInRange(cell.compareValue)) {
      return;
    }
    this._ngZone.run(() => {
      this.dragStarted.emit({
        value: cell.rawValue,
        event
      });
    });
  };
  _mouseupHandler = (event) => {
    if (!this.isRange) return;
    const cellElement = getCellElement(event.target);
    if (!cellElement) {
      this._ngZone.run(() => {
        this.dragEnded.emit({
          value: null,
          event
        });
      });
      return;
    }
    if (cellElement.closest(".mat-calendar-body") !== this._elementRef.nativeElement) {
      return;
    }
    this._ngZone.run(() => {
      const cell = this._getCellFromElement(cellElement);
      this.dragEnded.emit({
        value: cell?.rawValue ?? null,
        event
      });
    });
  };
  _touchendHandler = (event) => {
    const target = getActualTouchTarget(event);
    if (target) {
      this._mouseupHandler({
        target
      });
    }
  };
  _getCellFromElement(element) {
    const cell = getCellElement(element);
    if (cell) {
      const row = cell.getAttribute("data-mat-row");
      const col = cell.getAttribute("data-mat-col");
      if (row && col) {
        return this.rows[parseInt(row)]?.[parseInt(col)] || null;
      }
    }
    return null;
  }
  static \u0275fac = function MatCalendarBody_Factory(__ngFactoryType__) {
    return new (__ngFactoryType__ || _MatCalendarBody)();
  };
  static \u0275cmp = /* @__PURE__ */ (function() {
    function _forTrack02($index, $item) {
      return this._trackRow($item);
    }
    const _forTrack1 = ($index, $item) => $item.id;
    function MatCalendarBody_Conditional_0_Template(rf, ctx) {
      if (rf & 1) {
        \u0275\u0275domElementStart(0, "tr", 0)(1, "td", 3);
        \u0275\u0275text(2);
        \u0275\u0275domElementEnd()();
      }
      if (rf & 2) {
        const ctx_r0 = \u0275\u0275nextContext();
        \u0275\u0275advance();
        \u0275\u0275styleProp("padding-top", ctx_r0._cellPadding)("padding-bottom", ctx_r0._cellPadding);
        \u0275\u0275attribute("colspan", ctx_r0.numCols);
        \u0275\u0275advance();
        \u0275\u0275textInterpolate1(" ", ctx_r0.label, " ");
      }
    }
    function MatCalendarBody_For_2_Conditional_1_Template(rf, ctx) {
      if (rf & 1) {
        \u0275\u0275domElementStart(0, "td", 3);
        \u0275\u0275text(1);
        \u0275\u0275domElementEnd();
      }
      if (rf & 2) {
        const ctx_r0 = \u0275\u0275nextContext(2);
        \u0275\u0275styleProp("padding-top", ctx_r0._cellPadding)("padding-bottom", ctx_r0._cellPadding);
        \u0275\u0275attribute("colspan", ctx_r0._firstRowOffset);
        \u0275\u0275advance();
        \u0275\u0275textInterpolate1(" ", ctx_r0._firstRowOffset >= ctx_r0.labelMinRequiredCells ? ctx_r0.label : "", " ");
      }
    }
    function MatCalendarBody_For_2_For_3_Template(rf, ctx) {
      if (rf & 1) {
        const _r2 = \u0275\u0275getCurrentView();
        \u0275\u0275domElementStart(0, "td", 6)(1, "button", 7);
        \u0275\u0275domListener("click", function MatCalendarBody_For_2_For_3_Template_button_click_1_listener($event) {
          const item_r3 = \u0275\u0275restoreView(_r2).$implicit;
          const ctx_r0 = \u0275\u0275nextContext(2);
          return \u0275\u0275resetView(ctx_r0._cellClicked(item_r3, $event));
        })("focus", function MatCalendarBody_For_2_For_3_Template_button_focus_1_listener($event) {
          const item_r3 = \u0275\u0275restoreView(_r2).$implicit;
          const ctx_r0 = \u0275\u0275nextContext(2);
          return \u0275\u0275resetView(ctx_r0._emitActiveDateChange(item_r3, $event));
        });
        \u0275\u0275domElementStart(2, "span", 8);
        \u0275\u0275text(3);
        \u0275\u0275domElementEnd();
        \u0275\u0275domElement(4, "span", 9);
        \u0275\u0275domElementEnd()();
      }
      if (rf & 2) {
        const item_r3 = ctx.$implicit;
        const \u0275$index_14_r4 = ctx.$index;
        const \u0275$index_7_r5 = \u0275\u0275nextContext().$index;
        const ctx_r0 = \u0275\u0275nextContext();
        \u0275\u0275styleProp("width", ctx_r0._cellWidth)("padding-top", ctx_r0._cellPadding)("padding-bottom", ctx_r0._cellPadding);
        \u0275\u0275attribute("data-mat-row", \u0275$index_7_r5)("data-mat-col", \u0275$index_14_r4);
        \u0275\u0275advance();
        \u0275\u0275classMap(item_r3.cssClasses);
        \u0275\u0275classProp("mat-calendar-body-disabled", !item_r3.enabled)("mat-calendar-body-active", ctx_r0._isActiveCell(\u0275$index_7_r5, \u0275$index_14_r4))("mat-calendar-body-range-start", ctx_r0._isRangeStart(item_r3.compareValue))("mat-calendar-body-range-end", ctx_r0._isRangeEnd(item_r3.compareValue))("mat-calendar-body-in-range", ctx_r0._isInRange(item_r3.compareValue))("mat-calendar-body-comparison-bridge-start", ctx_r0._isComparisonBridgeStart(item_r3.compareValue, \u0275$index_7_r5, \u0275$index_14_r4))("mat-calendar-body-comparison-bridge-end", ctx_r0._isComparisonBridgeEnd(item_r3.compareValue, \u0275$index_7_r5, \u0275$index_14_r4))("mat-calendar-body-comparison-start", ctx_r0._isComparisonStart(item_r3.compareValue))("mat-calendar-body-comparison-end", ctx_r0._isComparisonEnd(item_r3.compareValue))("mat-calendar-body-in-comparison-range", ctx_r0._isInComparisonRange(item_r3.compareValue))("mat-calendar-body-preview-start", ctx_r0._isPreviewStart(item_r3.compareValue))("mat-calendar-body-preview-end", ctx_r0._isPreviewEnd(item_r3.compareValue))("mat-calendar-body-in-preview", ctx_r0._isInPreview(item_r3.compareValue));
        \u0275\u0275domProperty("tabIndex", ctx_r0._isActiveCell(\u0275$index_7_r5, \u0275$index_14_r4) ? 0 : -1);
        \u0275\u0275attribute("aria-label", item_r3.ariaLabel)("aria-disabled", !item_r3.enabled || null)("aria-pressed", ctx_r0._isSelected(item_r3.compareValue))("aria-current", ctx_r0.todayValue === item_r3.compareValue ? "date" : null)("aria-describedby", ctx_r0._getDescribedby(item_r3.compareValue));
        \u0275\u0275advance();
        \u0275\u0275classProp("mat-calendar-body-selected", ctx_r0._isSelected(item_r3.compareValue))("mat-calendar-body-comparison-identical", ctx_r0._isComparisonIdentical(item_r3.compareValue))("mat-calendar-body-today", ctx_r0.todayValue === item_r3.compareValue);
        \u0275\u0275advance();
        \u0275\u0275textInterpolate1(" ", item_r3.displayValue, " ");
      }
    }
    function MatCalendarBody_For_2_Template(rf, ctx) {
      if (rf & 1) {
        \u0275\u0275domElementStart(0, "tr", 1);
        \u0275\u0275conditionalCreate(1, MatCalendarBody_For_2_Conditional_1_Template, 2, 6, "td", 4);
        \u0275\u0275repeaterCreate(2, MatCalendarBody_For_2_For_3_Template, 5, 49, "td", 5, _forTrack1);
        \u0275\u0275domElementEnd();
      }
      if (rf & 2) {
        const row_r6 = ctx.$implicit;
        const \u0275$index_7_r5 = ctx.$index;
        const ctx_r0 = \u0275\u0275nextContext();
        \u0275\u0275advance();
        \u0275\u0275conditional(\u0275$index_7_r5 === 0 && ctx_r0._firstRowOffset ? 1 : -1);
        \u0275\u0275advance();
        \u0275\u0275repeater(row_r6);
      }
    }
    return /* @__PURE__ */ \u0275\u0275defineComponent({
      type: _MatCalendarBody,
      selectors: [["", "mat-calendar-body", ""]],
      hostAttrs: [1, "mat-calendar-body"],
      inputs: {
        label: "label",
        rows: "rows",
        todayValue: "todayValue",
        startValue: "startValue",
        endValue: "endValue",
        labelMinRequiredCells: "labelMinRequiredCells",
        numCols: "numCols",
        activeCell: "activeCell",
        isRange: "isRange",
        cellAspectRatio: "cellAspectRatio",
        comparisonStart: "comparisonStart",
        comparisonEnd: "comparisonEnd",
        previewStart: "previewStart",
        previewEnd: "previewEnd",
        startDateAccessibleName: "startDateAccessibleName",
        endDateAccessibleName: "endDateAccessibleName"
      },
      outputs: {
        selectedValueChange: "selectedValueChange",
        previewChange: "previewChange",
        activeDateChange: "activeDateChange",
        dragStarted: "dragStarted",
        dragEnded: "dragEnded"
      },
      exportAs: ["matCalendarBody"],
      features: [\u0275\u0275NgOnChangesFeature],
      decls: 11,
      vars: 11,
      consts: [["aria-hidden", "true"], ["role", "row"], [1, "mat-calendar-body-hidden-label", 3, "id"], [1, "mat-calendar-body-label"], [1, "mat-calendar-body-label", 3, "paddingTop", "paddingBottom"], ["role", "gridcell", 1, "mat-calendar-body-cell-container", 3, "width", "paddingTop", "paddingBottom"], ["role", "gridcell", 1, "mat-calendar-body-cell-container"], ["type", "button", 1, "mat-calendar-body-cell", 3, "click", "focus", "tabindex"], [1, "mat-calendar-body-cell-content", "mat-focus-indicator"], ["aria-hidden", "true", 1, "mat-calendar-body-cell-preview"]],
      template: function MatCalendarBody_Template(rf, ctx) {
        if (rf & 1) {
          \u0275\u0275conditionalCreate(0, MatCalendarBody_Conditional_0_Template, 3, 6, "tr", 0);
          \u0275\u0275repeaterCreate(1, MatCalendarBody_For_2_Template, 4, 1, "tr", 1, _forTrack02, true);
          \u0275\u0275domElementStart(3, "span", 2);
          \u0275\u0275text(4);
          \u0275\u0275domElementEnd();
          \u0275\u0275domElementStart(5, "span", 2);
          \u0275\u0275text(6);
          \u0275\u0275domElementEnd();
          \u0275\u0275domElementStart(7, "span", 2);
          \u0275\u0275text(8);
          \u0275\u0275domElementEnd();
          \u0275\u0275domElementStart(9, "span", 2);
          \u0275\u0275text(10);
          \u0275\u0275domElementEnd();
        }
        if (rf & 2) {
          \u0275\u0275conditional(ctx._firstRowOffset < ctx.labelMinRequiredCells ? 0 : -1);
          \u0275\u0275advance();
          \u0275\u0275repeater(ctx.rows);
          \u0275\u0275advance(2);
          \u0275\u0275domProperty("id", ctx._startDateLabelId);
          \u0275\u0275advance();
          \u0275\u0275textInterpolate1(" ", ctx.startDateAccessibleName, "\n");
          \u0275\u0275advance();
          \u0275\u0275domProperty("id", ctx._endDateLabelId);
          \u0275\u0275advance();
          \u0275\u0275textInterpolate1(" ", ctx.endDateAccessibleName, "\n");
          \u0275\u0275advance();
          \u0275\u0275domProperty("id", ctx._comparisonStartDateLabelId);
          \u0275\u0275advance();
          \u0275\u0275textInterpolate2(" ", ctx.comparisonDateAccessibleName, " ", ctx.startDateAccessibleName, "\n");
          \u0275\u0275advance();
          \u0275\u0275domProperty("id", ctx._comparisonEndDateLabelId);
          \u0275\u0275advance();
          \u0275\u0275textInterpolate2(" ", ctx.comparisonDateAccessibleName, " ", ctx.endDateAccessibleName, "\n");
        }
      },
      styles: ['.mat-calendar-body {\n  min-width: 224px;\n}\n\n.mat-calendar-body-today:not(.mat-calendar-body-selected):not(.mat-calendar-body-comparison-identical) {\n  border-color: var(--%NS%mat-datepicker-calendar-date-today-outline-color, var(--%NS%mat-sys-primary));\n}\n\n.mat-calendar-body-label {\n  height: 0;\n  line-height: 0;\n  text-align: start;\n  padding-left: 4.7142857143%;\n  padding-right: 4.7142857143%;\n  font-size: var(--%NS%mat-datepicker-calendar-body-label-text-size, var(--%NS%mat-sys-title-small-size));\n  font-weight: var(--%NS%mat-datepicker-calendar-body-label-text-weight, var(--%NS%mat-sys-title-small-weight));\n  color: var(--%NS%mat-datepicker-calendar-body-label-text-color, var(--%NS%mat-sys-on-surface));\n}\n\n.mat-calendar-body-hidden-label {\n  display: none;\n}\n\n.mat-calendar-body-cell-container {\n  position: relative;\n  height: 0;\n  line-height: 0;\n}\n\n.mat-calendar-body-cell {\n  position: absolute;\n  top: 0;\n  left: 0;\n  width: 100%;\n  height: 100%;\n  background: none;\n  text-align: center;\n  outline: none;\n  margin: 0;\n  font-family: var(--%NS%mat-datepicker-calendar-text-font, var(--%NS%mat-sys-body-medium-font));\n  font-size: var(--%NS%mat-datepicker-calendar-text-size, var(--%NS%mat-sys-body-medium-size));\n  -webkit-user-select: none;\n  user-select: none;\n  cursor: pointer;\n  outline: none;\n  border: none;\n  -webkit-tap-highlight-color: transparent;\n}\n.mat-calendar-body-cell::-moz-focus-inner {\n  border: 0;\n}\n\n.mat-calendar-body-cell::before,\n.mat-calendar-body-cell::after,\n.mat-calendar-body-cell-preview {\n  content: "";\n  position: absolute;\n  top: 5%;\n  left: 0;\n  z-index: 0;\n  box-sizing: border-box;\n  display: block;\n  height: 90%;\n  width: 100%;\n}\n\n.mat-calendar-body-range-start:not(.mat-calendar-body-in-comparison-range)::before,\n.mat-calendar-body-range-start::after,\n.mat-calendar-body-comparison-start:not(.mat-calendar-body-comparison-bridge-start)::before,\n.mat-calendar-body-comparison-start::after,\n.mat-calendar-body-preview-start .mat-calendar-body-cell-preview {\n  left: 5%;\n  width: 95%;\n  border-top-left-radius: 999px;\n  border-bottom-left-radius: 999px;\n}\n[dir=rtl] .mat-calendar-body-range-start:not(.mat-calendar-body-in-comparison-range)::before,\n[dir=rtl] .mat-calendar-body-range-start::after,\n[dir=rtl] .mat-calendar-body-comparison-start:not(.mat-calendar-body-comparison-bridge-start)::before,\n[dir=rtl] .mat-calendar-body-comparison-start::after,\n[dir=rtl] .mat-calendar-body-preview-start .mat-calendar-body-cell-preview {\n  left: 0;\n  border-radius: 0;\n  border-top-right-radius: 999px;\n  border-bottom-right-radius: 999px;\n}\n\n.mat-calendar-body-range-end:not(.mat-calendar-body-in-comparison-range)::before,\n.mat-calendar-body-range-end::after,\n.mat-calendar-body-comparison-end:not(.mat-calendar-body-comparison-bridge-end)::before,\n.mat-calendar-body-comparison-end::after,\n.mat-calendar-body-preview-end .mat-calendar-body-cell-preview {\n  width: 95%;\n  border-top-right-radius: 999px;\n  border-bottom-right-radius: 999px;\n}\n[dir=rtl] .mat-calendar-body-range-end:not(.mat-calendar-body-in-comparison-range)::before,\n[dir=rtl] .mat-calendar-body-range-end::after,\n[dir=rtl] .mat-calendar-body-comparison-end:not(.mat-calendar-body-comparison-bridge-end)::before,\n[dir=rtl] .mat-calendar-body-comparison-end::after,\n[dir=rtl] .mat-calendar-body-preview-end .mat-calendar-body-cell-preview {\n  left: 5%;\n  border-radius: 0;\n  border-top-left-radius: 999px;\n  border-bottom-left-radius: 999px;\n}\n\n[dir=rtl] .mat-calendar-body-comparison-bridge-start.mat-calendar-body-range-end::after,\n[dir=rtl] .mat-calendar-body-comparison-bridge-end.mat-calendar-body-range-start::after {\n  width: 95%;\n  border-top-right-radius: 999px;\n  border-bottom-right-radius: 999px;\n}\n\n.mat-calendar-body-comparison-start.mat-calendar-body-range-end::after, [dir=rtl] .mat-calendar-body-comparison-start.mat-calendar-body-range-end::after,\n.mat-calendar-body-comparison-end.mat-calendar-body-range-start::after,\n[dir=rtl] .mat-calendar-body-comparison-end.mat-calendar-body-range-start::after {\n  width: 90%;\n}\n\n.mat-calendar-body-in-preview {\n  color: var(--%NS%mat-datepicker-calendar-date-preview-state-outline-color, var(--%NS%mat-sys-primary));\n}\n.mat-calendar-body-in-preview .mat-calendar-body-cell-preview {\n  border-top: dashed 1px;\n  border-bottom: dashed 1px;\n}\n\n.mat-calendar-body-preview-start .mat-calendar-body-cell-preview {\n  border-left: dashed 1px;\n}\n[dir=rtl] .mat-calendar-body-preview-start .mat-calendar-body-cell-preview {\n  border-left: 0;\n  border-right: dashed 1px;\n}\n\n.mat-calendar-body-preview-end .mat-calendar-body-cell-preview {\n  border-right: dashed 1px;\n}\n[dir=rtl] .mat-calendar-body-preview-end .mat-calendar-body-cell-preview {\n  border-right: 0;\n  border-left: dashed 1px;\n}\n\n.mat-calendar-body-disabled {\n  cursor: default;\n}\n.mat-calendar-body-disabled > .mat-calendar-body-cell-content:not(.mat-calendar-body-selected):not(.mat-calendar-body-comparison-identical) {\n  color: var(--%NS%mat-datepicker-calendar-date-disabled-state-text-color, color-mix(in srgb, var(--%NS%mat-sys-on-surface) 38%, transparent));\n}\n.mat-calendar-body-disabled > .mat-calendar-body-today:not(.mat-calendar-body-selected):not(.mat-calendar-body-comparison-identical) {\n  border-color: var(--%NS%mat-datepicker-calendar-date-today-disabled-state-outline-color, color-mix(in srgb, var(--%NS%mat-sys-on-surface) 38%, transparent));\n}\n@media (forced-colors: active) {\n  .mat-calendar-body-disabled {\n    opacity: 0.5;\n  }\n}\n\n.mat-calendar-body-cell-content {\n  top: 5%;\n  left: 5%;\n  z-index: 1;\n  display: flex;\n  align-items: center;\n  justify-content: center;\n  box-sizing: border-box;\n  width: 90%;\n  height: 90%;\n  line-height: 1;\n  border-width: 1px;\n  border-style: solid;\n  border-radius: 999px;\n  color: var(--%NS%mat-datepicker-calendar-date-text-color, var(--%NS%mat-sys-on-surface));\n  border-color: var(--%NS%mat-datepicker-calendar-date-outline-color, transparent);\n}\n.mat-calendar-body-cell-content.mat-focus-indicator {\n  position: absolute;\n}\n.mat-calendar-body-cell-content::before {\n  border-radius: 50%;\n}\n@media (forced-colors: active) {\n  .mat-calendar-body-cell-content {\n    border: none;\n  }\n}\n\n.cdk-keyboard-focused .mat-calendar-body-active > .mat-calendar-body-cell-content:not(.mat-calendar-body-selected):not(.mat-calendar-body-comparison-identical), .cdk-program-focused .mat-calendar-body-active > .mat-calendar-body-cell-content:not(.mat-calendar-body-selected):not(.mat-calendar-body-comparison-identical) {\n  background-color: var(--%NS%mat-datepicker-calendar-date-focus-state-background-color, color-mix(in srgb, var(--%NS%mat-sys-on-surface) calc(var(--%NS%mat-sys-focus-state-layer-opacity) * 100%), transparent));\n}\n\n@media (hover: hover) {\n  .mat-calendar-body-cell:not(.mat-calendar-body-disabled):hover > .mat-calendar-body-cell-content:not(.mat-calendar-body-selected):not(.mat-calendar-body-comparison-identical) {\n    background-color: var(--%NS%mat-datepicker-calendar-date-hover-state-background-color, color-mix(in srgb, var(--%NS%mat-sys-on-surface) calc(var(--%NS%mat-sys-hover-state-layer-opacity) * 100%), transparent));\n  }\n}\n.mat-calendar-body-selected {\n  background-color: var(--%NS%mat-datepicker-calendar-date-selected-state-background-color, var(--%NS%mat-sys-primary));\n  color: var(--%NS%mat-datepicker-calendar-date-selected-state-text-color, var(--%NS%mat-sys-on-primary));\n}\n.mat-calendar-body-disabled > .mat-calendar-body-selected {\n  background-color: var(--%NS%mat-datepicker-calendar-date-selected-disabled-state-background-color, color-mix(in srgb, var(--%NS%mat-sys-on-surface) 38%, transparent));\n}\n.mat-calendar-body-selected.mat-calendar-body-today {\n  box-shadow: inset 0 0 0 1px var(--%NS%mat-datepicker-calendar-date-today-selected-state-outline-color, var(--%NS%mat-sys-primary));\n}\n\n.mat-calendar-body-in-range::before {\n  background: var(--%NS%mat-datepicker-calendar-date-in-range-state-background-color, var(--%NS%mat-sys-primary-container));\n}\n\n.mat-calendar-body-comparison-identical,\n.mat-calendar-body-in-comparison-range::before {\n  background: var(--%NS%mat-datepicker-calendar-date-in-comparison-range-state-background-color, var(--%NS%mat-sys-tertiary-container));\n}\n\n.mat-calendar-body-comparison-identical,\n.mat-calendar-body-in-comparison-range::before {\n  background: var(--%NS%mat-datepicker-calendar-date-in-comparison-range-state-background-color, var(--%NS%mat-sys-tertiary-container));\n}\n\n.mat-calendar-body-comparison-bridge-start::before,\n[dir=rtl] .mat-calendar-body-comparison-bridge-end::before {\n  background: linear-gradient(to right, var(--%NS%mat-datepicker-calendar-date-in-range-state-background-color, var(--%NS%mat-sys-primary-container)) 50%, var(--%NS%mat-datepicker-calendar-date-in-comparison-range-state-background-color, var(--%NS%mat-sys-tertiary-container)) 50%);\n}\n\n.mat-calendar-body-comparison-bridge-end::before,\n[dir=rtl] .mat-calendar-body-comparison-bridge-start::before {\n  background: linear-gradient(to left, var(--%NS%mat-datepicker-calendar-date-in-range-state-background-color, var(--%NS%mat-sys-primary-container)) 50%, var(--%NS%mat-datepicker-calendar-date-in-comparison-range-state-background-color, var(--%NS%mat-sys-tertiary-container)) 50%);\n}\n\n.mat-calendar-body-in-range > .mat-calendar-body-comparison-identical,\n.mat-calendar-body-in-comparison-range.mat-calendar-body-in-range::after {\n  background: var(--%NS%mat-datepicker-calendar-date-in-overlap-range-state-background-color, var(--%NS%mat-sys-secondary-container));\n}\n\n.mat-calendar-body-comparison-identical.mat-calendar-body-selected,\n.mat-calendar-body-in-comparison-range > .mat-calendar-body-selected {\n  background: var(--%NS%mat-datepicker-calendar-date-in-overlap-range-selected-state-background-color, var(--%NS%mat-sys-secondary));\n}\n\n@media (forced-colors: active) {\n  .mat-datepicker-popup:not(:empty),\n  .mat-calendar-body-cell:not(.mat-calendar-body-in-range) .mat-calendar-body-selected {\n    outline: solid 1px;\n  }\n  .mat-calendar-body-today {\n    outline: dotted 1px;\n  }\n  .mat-calendar-body-cell::before,\n  .mat-calendar-body-cell::after,\n  .mat-calendar-body-selected {\n    background: none;\n  }\n  .mat-calendar-body-in-range::before,\n  .mat-calendar-body-comparison-bridge-start::before,\n  .mat-calendar-body-comparison-bridge-end::before {\n    border-top: solid 1px;\n    border-bottom: solid 1px;\n  }\n  .mat-calendar-body-range-start::before {\n    border-left: solid 1px;\n  }\n  [dir=rtl] .mat-calendar-body-range-start::before {\n    border-left: 0;\n    border-right: solid 1px;\n  }\n  .mat-calendar-body-range-end::before {\n    border-right: solid 1px;\n  }\n  [dir=rtl] .mat-calendar-body-range-end::before {\n    border-right: 0;\n    border-left: solid 1px;\n  }\n  .mat-calendar-body-in-comparison-range::before {\n    border-top: dashed 1px;\n    border-bottom: dashed 1px;\n  }\n  .mat-calendar-body-comparison-start::before {\n    border-left: dashed 1px;\n  }\n  [dir=rtl] .mat-calendar-body-comparison-start::before {\n    border-left: 0;\n    border-right: dashed 1px;\n  }\n  .mat-calendar-body-comparison-end::before {\n    border-right: dashed 1px;\n  }\n  [dir=rtl] .mat-calendar-body-comparison-end::before {\n    border-right: 0;\n    border-left: dashed 1px;\n  }\n}\n'],
      encapsulation: 2
    });
  })();
};
(() => {
  (typeof ngDevMode === "undefined" || ngDevMode) && setClassMetadata(MatCalendarBody, [{
    type: Component,
    args: [{
      selector: "[mat-calendar-body]",
      host: {
        "class": "mat-calendar-body"
      },
      exportAs: "matCalendarBody",
      encapsulation: ViewEncapsulation.None,
      template: `<!--
  If there's not enough space in the first row, create a separate label row. We mark this row as
  aria-hidden because we don't want it to be read out as one of the weeks in the month.
-->
@if (_firstRowOffset < labelMinRequiredCells) {
  <tr aria-hidden="true">
    <td class="mat-calendar-body-label"
        [attr.colspan]="numCols"
        [style.paddingTop]="_cellPadding"
        [style.paddingBottom]="_cellPadding">
      {{label}}
    </td>
  </tr>
}

<!-- Create the first row separately so we can include a special spacer cell. -->
@for (row of rows; track _trackRow(row); let rowIndex = $index) {
  <tr role="row">
    <!--
      This cell is purely decorative, but we can't put \`aria-hidden\` or \`role="presentation"\` on it,
      because it throws off the week days for the rest of the row on NVDA. The aspect ratio of the
      table cells is maintained by setting the top and bottom padding as a percentage of the width
      (a variant of the trick described here: https://www.w3schools.com/howto/howto_css_aspect_ratio.asp).
    -->
    @if (rowIndex === 0 && _firstRowOffset) {
      <td
        class="mat-calendar-body-label"
        [attr.colspan]="_firstRowOffset"
        [style.paddingTop]="_cellPadding"
        [style.paddingBottom]="_cellPadding">
        {{_firstRowOffset >= labelMinRequiredCells ? label : ''}}
      </td>
    }
    <!--
      Each gridcell in the calendar contains a button, which signals to assistive technology that the
      cell is interactable, as well as the selection state via \`aria-pressed\`. See #23476 for
      background.
    -->
    @for (item of row; track item.id; let colIndex = $index) {
      <td
        role="gridcell"
        class="mat-calendar-body-cell-container"
        [style.width]="_cellWidth"
        [style.paddingTop]="_cellPadding"
        [style.paddingBottom]="_cellPadding"
        [attr.data-mat-row]="rowIndex"
        [attr.data-mat-col]="colIndex"
      >
        <button
            type="button"
            class="mat-calendar-body-cell"
            [class]="item.cssClasses"
            [tabindex]="_isActiveCell(rowIndex, colIndex) ? 0 : -1"
            [class.mat-calendar-body-disabled]="!item.enabled"
            [class.mat-calendar-body-active]="_isActiveCell(rowIndex, colIndex)"
            [class.mat-calendar-body-range-start]="_isRangeStart(item.compareValue)"
            [class.mat-calendar-body-range-end]="_isRangeEnd(item.compareValue)"
            [class.mat-calendar-body-in-range]="_isInRange(item.compareValue)"
            [class.mat-calendar-body-comparison-bridge-start]="_isComparisonBridgeStart(item.compareValue, rowIndex, colIndex)"
            [class.mat-calendar-body-comparison-bridge-end]="_isComparisonBridgeEnd(item.compareValue, rowIndex, colIndex)"
            [class.mat-calendar-body-comparison-start]="_isComparisonStart(item.compareValue)"
            [class.mat-calendar-body-comparison-end]="_isComparisonEnd(item.compareValue)"
            [class.mat-calendar-body-in-comparison-range]="_isInComparisonRange(item.compareValue)"
            [class.mat-calendar-body-preview-start]="_isPreviewStart(item.compareValue)"
            [class.mat-calendar-body-preview-end]="_isPreviewEnd(item.compareValue)"
            [class.mat-calendar-body-in-preview]="_isInPreview(item.compareValue)"
            [attr.aria-label]="item.ariaLabel"
            [attr.aria-disabled]="!item.enabled || null"
            [attr.aria-pressed]="_isSelected(item.compareValue)"
            [attr.aria-current]="todayValue === item.compareValue ? 'date' : null"
            [attr.aria-describedby]="_getDescribedby(item.compareValue)"
            (click)="_cellClicked(item, $event)"
            (focus)="_emitActiveDateChange(item, $event)">
            <span class="mat-calendar-body-cell-content mat-focus-indicator"
              [class.mat-calendar-body-selected]="_isSelected(item.compareValue)"
              [class.mat-calendar-body-comparison-identical]="_isComparisonIdentical(item.compareValue)"
              [class.mat-calendar-body-today]="todayValue === item.compareValue">
              {{item.displayValue}}
            </span>
            <span class="mat-calendar-body-cell-preview" aria-hidden="true"></span>
        </button>
      </td>
    }
  </tr>
}

<span [id]="_startDateLabelId" class="mat-calendar-body-hidden-label">
  {{startDateAccessibleName}}
</span>
<span [id]="_endDateLabelId" class="mat-calendar-body-hidden-label">
  {{endDateAccessibleName}}
</span>
<span [id]="_comparisonStartDateLabelId" class="mat-calendar-body-hidden-label">
  {{comparisonDateAccessibleName}} {{startDateAccessibleName}}
</span>
<span [id]="_comparisonEndDateLabelId" class="mat-calendar-body-hidden-label">
  {{comparisonDateAccessibleName}} {{endDateAccessibleName}}
</span>
`,
      styles: ['.mat-calendar-body {\n  min-width: 224px;\n}\n\n.mat-calendar-body-today:not(.mat-calendar-body-selected):not(.mat-calendar-body-comparison-identical) {\n  border-color: var(--mat-datepicker-calendar-date-today-outline-color, var(--mat-sys-primary));\n}\n\n.mat-calendar-body-label {\n  height: 0;\n  line-height: 0;\n  text-align: start;\n  padding-left: 4.7142857143%;\n  padding-right: 4.7142857143%;\n  font-size: var(--mat-datepicker-calendar-body-label-text-size, var(--mat-sys-title-small-size));\n  font-weight: var(--mat-datepicker-calendar-body-label-text-weight, var(--mat-sys-title-small-weight));\n  color: var(--mat-datepicker-calendar-body-label-text-color, var(--mat-sys-on-surface));\n}\n\n.mat-calendar-body-hidden-label {\n  display: none;\n}\n\n.mat-calendar-body-cell-container {\n  position: relative;\n  height: 0;\n  line-height: 0;\n}\n\n.mat-calendar-body-cell {\n  position: absolute;\n  top: 0;\n  left: 0;\n  width: 100%;\n  height: 100%;\n  background: none;\n  text-align: center;\n  outline: none;\n  margin: 0;\n  font-family: var(--mat-datepicker-calendar-text-font, var(--mat-sys-body-medium-font));\n  font-size: var(--mat-datepicker-calendar-text-size, var(--mat-sys-body-medium-size));\n  -webkit-user-select: none;\n  user-select: none;\n  cursor: pointer;\n  outline: none;\n  border: none;\n  -webkit-tap-highlight-color: transparent;\n}\n.mat-calendar-body-cell::-moz-focus-inner {\n  border: 0;\n}\n\n.mat-calendar-body-cell::before,\n.mat-calendar-body-cell::after,\n.mat-calendar-body-cell-preview {\n  content: "";\n  position: absolute;\n  top: 5%;\n  left: 0;\n  z-index: 0;\n  box-sizing: border-box;\n  display: block;\n  height: 90%;\n  width: 100%;\n}\n\n.mat-calendar-body-range-start:not(.mat-calendar-body-in-comparison-range)::before,\n.mat-calendar-body-range-start::after,\n.mat-calendar-body-comparison-start:not(.mat-calendar-body-comparison-bridge-start)::before,\n.mat-calendar-body-comparison-start::after,\n.mat-calendar-body-preview-start .mat-calendar-body-cell-preview {\n  left: 5%;\n  width: 95%;\n  border-top-left-radius: 999px;\n  border-bottom-left-radius: 999px;\n}\n[dir=rtl] .mat-calendar-body-range-start:not(.mat-calendar-body-in-comparison-range)::before,\n[dir=rtl] .mat-calendar-body-range-start::after,\n[dir=rtl] .mat-calendar-body-comparison-start:not(.mat-calendar-body-comparison-bridge-start)::before,\n[dir=rtl] .mat-calendar-body-comparison-start::after,\n[dir=rtl] .mat-calendar-body-preview-start .mat-calendar-body-cell-preview {\n  left: 0;\n  border-radius: 0;\n  border-top-right-radius: 999px;\n  border-bottom-right-radius: 999px;\n}\n\n.mat-calendar-body-range-end:not(.mat-calendar-body-in-comparison-range)::before,\n.mat-calendar-body-range-end::after,\n.mat-calendar-body-comparison-end:not(.mat-calendar-body-comparison-bridge-end)::before,\n.mat-calendar-body-comparison-end::after,\n.mat-calendar-body-preview-end .mat-calendar-body-cell-preview {\n  width: 95%;\n  border-top-right-radius: 999px;\n  border-bottom-right-radius: 999px;\n}\n[dir=rtl] .mat-calendar-body-range-end:not(.mat-calendar-body-in-comparison-range)::before,\n[dir=rtl] .mat-calendar-body-range-end::after,\n[dir=rtl] .mat-calendar-body-comparison-end:not(.mat-calendar-body-comparison-bridge-end)::before,\n[dir=rtl] .mat-calendar-body-comparison-end::after,\n[dir=rtl] .mat-calendar-body-preview-end .mat-calendar-body-cell-preview {\n  left: 5%;\n  border-radius: 0;\n  border-top-left-radius: 999px;\n  border-bottom-left-radius: 999px;\n}\n\n[dir=rtl] .mat-calendar-body-comparison-bridge-start.mat-calendar-body-range-end::after,\n[dir=rtl] .mat-calendar-body-comparison-bridge-end.mat-calendar-body-range-start::after {\n  width: 95%;\n  border-top-right-radius: 999px;\n  border-bottom-right-radius: 999px;\n}\n\n.mat-calendar-body-comparison-start.mat-calendar-body-range-end::after, [dir=rtl] .mat-calendar-body-comparison-start.mat-calendar-body-range-end::after,\n.mat-calendar-body-comparison-end.mat-calendar-body-range-start::after,\n[dir=rtl] .mat-calendar-body-comparison-end.mat-calendar-body-range-start::after {\n  width: 90%;\n}\n\n.mat-calendar-body-in-preview {\n  color: var(--mat-datepicker-calendar-date-preview-state-outline-color, var(--mat-sys-primary));\n}\n.mat-calendar-body-in-preview .mat-calendar-body-cell-preview {\n  border-top: dashed 1px;\n  border-bottom: dashed 1px;\n}\n\n.mat-calendar-body-preview-start .mat-calendar-body-cell-preview {\n  border-left: dashed 1px;\n}\n[dir=rtl] .mat-calendar-body-preview-start .mat-calendar-body-cell-preview {\n  border-left: 0;\n  border-right: dashed 1px;\n}\n\n.mat-calendar-body-preview-end .mat-calendar-body-cell-preview {\n  border-right: dashed 1px;\n}\n[dir=rtl] .mat-calendar-body-preview-end .mat-calendar-body-cell-preview {\n  border-right: 0;\n  border-left: dashed 1px;\n}\n\n.mat-calendar-body-disabled {\n  cursor: default;\n}\n.mat-calendar-body-disabled > .mat-calendar-body-cell-content:not(.mat-calendar-body-selected):not(.mat-calendar-body-comparison-identical) {\n  color: var(--mat-datepicker-calendar-date-disabled-state-text-color, color-mix(in srgb, var(--mat-sys-on-surface) 38%, transparent));\n}\n.mat-calendar-body-disabled > .mat-calendar-body-today:not(.mat-calendar-body-selected):not(.mat-calendar-body-comparison-identical) {\n  border-color: var(--mat-datepicker-calendar-date-today-disabled-state-outline-color, color-mix(in srgb, var(--mat-sys-on-surface) 38%, transparent));\n}\n@media (forced-colors: active) {\n  .mat-calendar-body-disabled {\n    opacity: 0.5;\n  }\n}\n\n.mat-calendar-body-cell-content {\n  top: 5%;\n  left: 5%;\n  z-index: 1;\n  display: flex;\n  align-items: center;\n  justify-content: center;\n  box-sizing: border-box;\n  width: 90%;\n  height: 90%;\n  line-height: 1;\n  border-width: 1px;\n  border-style: solid;\n  border-radius: 999px;\n  color: var(--mat-datepicker-calendar-date-text-color, var(--mat-sys-on-surface));\n  border-color: var(--mat-datepicker-calendar-date-outline-color, transparent);\n}\n.mat-calendar-body-cell-content.mat-focus-indicator {\n  position: absolute;\n}\n.mat-calendar-body-cell-content::before {\n  border-radius: 50%;\n}\n@media (forced-colors: active) {\n  .mat-calendar-body-cell-content {\n    border: none;\n  }\n}\n\n.cdk-keyboard-focused .mat-calendar-body-active > .mat-calendar-body-cell-content:not(.mat-calendar-body-selected):not(.mat-calendar-body-comparison-identical), .cdk-program-focused .mat-calendar-body-active > .mat-calendar-body-cell-content:not(.mat-calendar-body-selected):not(.mat-calendar-body-comparison-identical) {\n  background-color: var(--mat-datepicker-calendar-date-focus-state-background-color, color-mix(in srgb, var(--mat-sys-on-surface) calc(var(--mat-sys-focus-state-layer-opacity) * 100%), transparent));\n}\n\n@media (hover: hover) {\n  .mat-calendar-body-cell:not(.mat-calendar-body-disabled):hover > .mat-calendar-body-cell-content:not(.mat-calendar-body-selected):not(.mat-calendar-body-comparison-identical) {\n    background-color: var(--mat-datepicker-calendar-date-hover-state-background-color, color-mix(in srgb, var(--mat-sys-on-surface) calc(var(--mat-sys-hover-state-layer-opacity) * 100%), transparent));\n  }\n}\n.mat-calendar-body-selected {\n  background-color: var(--mat-datepicker-calendar-date-selected-state-background-color, var(--mat-sys-primary));\n  color: var(--mat-datepicker-calendar-date-selected-state-text-color, var(--mat-sys-on-primary));\n}\n.mat-calendar-body-disabled > .mat-calendar-body-selected {\n  background-color: var(--mat-datepicker-calendar-date-selected-disabled-state-background-color, color-mix(in srgb, var(--mat-sys-on-surface) 38%, transparent));\n}\n.mat-calendar-body-selected.mat-calendar-body-today {\n  box-shadow: inset 0 0 0 1px var(--mat-datepicker-calendar-date-today-selected-state-outline-color, var(--mat-sys-primary));\n}\n\n.mat-calendar-body-in-range::before {\n  background: var(--mat-datepicker-calendar-date-in-range-state-background-color, var(--mat-sys-primary-container));\n}\n\n.mat-calendar-body-comparison-identical,\n.mat-calendar-body-in-comparison-range::before {\n  background: var(--mat-datepicker-calendar-date-in-comparison-range-state-background-color, var(--mat-sys-tertiary-container));\n}\n\n.mat-calendar-body-comparison-identical,\n.mat-calendar-body-in-comparison-range::before {\n  background: var(--mat-datepicker-calendar-date-in-comparison-range-state-background-color, var(--mat-sys-tertiary-container));\n}\n\n.mat-calendar-body-comparison-bridge-start::before,\n[dir=rtl] .mat-calendar-body-comparison-bridge-end::before {\n  background: linear-gradient(to right, var(--mat-datepicker-calendar-date-in-range-state-background-color, var(--mat-sys-primary-container)) 50%, var(--mat-datepicker-calendar-date-in-comparison-range-state-background-color, var(--mat-sys-tertiary-container)) 50%);\n}\n\n.mat-calendar-body-comparison-bridge-end::before,\n[dir=rtl] .mat-calendar-body-comparison-bridge-start::before {\n  background: linear-gradient(to left, var(--mat-datepicker-calendar-date-in-range-state-background-color, var(--mat-sys-primary-container)) 50%, var(--mat-datepicker-calendar-date-in-comparison-range-state-background-color, var(--mat-sys-tertiary-container)) 50%);\n}\n\n.mat-calendar-body-in-range > .mat-calendar-body-comparison-identical,\n.mat-calendar-body-in-comparison-range.mat-calendar-body-in-range::after {\n  background: var(--mat-datepicker-calendar-date-in-overlap-range-state-background-color, var(--mat-sys-secondary-container));\n}\n\n.mat-calendar-body-comparison-identical.mat-calendar-body-selected,\n.mat-calendar-body-in-comparison-range > .mat-calendar-body-selected {\n  background: var(--mat-datepicker-calendar-date-in-overlap-range-selected-state-background-color, var(--mat-sys-secondary));\n}\n\n@media (forced-colors: active) {\n  .mat-datepicker-popup:not(:empty),\n  .mat-calendar-body-cell:not(.mat-calendar-body-in-range) .mat-calendar-body-selected {\n    outline: solid 1px;\n  }\n  .mat-calendar-body-today {\n    outline: dotted 1px;\n  }\n  .mat-calendar-body-cell::before,\n  .mat-calendar-body-cell::after,\n  .mat-calendar-body-selected {\n    background: none;\n  }\n  .mat-calendar-body-in-range::before,\n  .mat-calendar-body-comparison-bridge-start::before,\n  .mat-calendar-body-comparison-bridge-end::before {\n    border-top: solid 1px;\n    border-bottom: solid 1px;\n  }\n  .mat-calendar-body-range-start::before {\n    border-left: solid 1px;\n  }\n  [dir=rtl] .mat-calendar-body-range-start::before {\n    border-left: 0;\n    border-right: solid 1px;\n  }\n  .mat-calendar-body-range-end::before {\n    border-right: solid 1px;\n  }\n  [dir=rtl] .mat-calendar-body-range-end::before {\n    border-right: 0;\n    border-left: solid 1px;\n  }\n  .mat-calendar-body-in-comparison-range::before {\n    border-top: dashed 1px;\n    border-bottom: dashed 1px;\n  }\n  .mat-calendar-body-comparison-start::before {\n    border-left: dashed 1px;\n  }\n  [dir=rtl] .mat-calendar-body-comparison-start::before {\n    border-left: 0;\n    border-right: dashed 1px;\n  }\n  .mat-calendar-body-comparison-end::before {\n    border-right: dashed 1px;\n  }\n  [dir=rtl] .mat-calendar-body-comparison-end::before {\n    border-right: 0;\n    border-left: dashed 1px;\n  }\n}\n']
    }]
  }], () => [], {
    label: [{
      type: Input
    }],
    rows: [{
      type: Input
    }],
    todayValue: [{
      type: Input
    }],
    startValue: [{
      type: Input
    }],
    endValue: [{
      type: Input
    }],
    labelMinRequiredCells: [{
      type: Input
    }],
    numCols: [{
      type: Input
    }],
    activeCell: [{
      type: Input
    }],
    isRange: [{
      type: Input
    }],
    cellAspectRatio: [{
      type: Input
    }],
    comparisonStart: [{
      type: Input
    }],
    comparisonEnd: [{
      type: Input
    }],
    previewStart: [{
      type: Input
    }],
    previewEnd: [{
      type: Input
    }],
    startDateAccessibleName: [{
      type: Input
    }],
    endDateAccessibleName: [{
      type: Input
    }],
    selectedValueChange: [{
      type: Output
    }],
    previewChange: [{
      type: Output
    }],
    activeDateChange: [{
      type: Output
    }],
    dragStarted: [{
      type: Output
    }],
    dragEnded: [{
      type: Output
    }]
  });
})();
function isTableCell(node) {
  return node?.nodeName === "TD";
}
function getCellElement(element) {
  let cell;
  if (isTableCell(element)) {
    cell = element;
  } else if (isTableCell(element.parentNode)) {
    cell = element.parentNode;
  } else if (isTableCell(element.parentNode?.parentNode)) {
    cell = element.parentNode.parentNode;
  }
  return cell?.getAttribute("data-mat-row") != null ? cell : null;
}
function isStart(value, start, end) {
  return end !== null && start !== end && value < end && value === start;
}
function isEnd(value, start, end) {
  return start !== null && start !== end && value >= start && value === end;
}
function isInRange(value, start, end, rangeEnabled) {
  return rangeEnabled && start !== null && end !== null && start !== end && value >= start && value <= end;
}
function getActualTouchTarget(event) {
  const touchLocation = event.changedTouches[0];
  return document.elementFromPoint(touchLocation.clientX, touchLocation.clientY);
}
var DateRange = class {
  start;
  end;
  _disableStructuralEquivalency;
  constructor(start, end) {
    this.start = start;
    this.end = end;
  }
};
var MatDateSelectionModel = class _MatDateSelectionModel {
  selection;
  _adapter;
  _selectionChanged = new Subject();
  selectionChanged = this._selectionChanged;
  constructor(selection, _adapter) {
    this.selection = selection;
    this._adapter = _adapter;
    this.selection = selection;
  }
  updateSelection(value, source) {
    const oldValue = this.selection;
    this.selection = value;
    this._selectionChanged.next({
      selection: value,
      source,
      oldValue
    });
  }
  ngOnDestroy() {
    this._selectionChanged.complete();
  }
  _isValidDateInstance(date) {
    return this._adapter.isDateInstance(date) && this._adapter.isValid(date);
  }
  static \u0275fac = function MatDateSelectionModel_Factory(__ngFactoryType__) {
    \u0275\u0275invalidFactory();
  };
  static \u0275prov = /* @__PURE__ */ \u0275\u0275defineInjectable({
    token: _MatDateSelectionModel,
    factory: _MatDateSelectionModel.\u0275fac
  });
};
(() => {
  (typeof ngDevMode === "undefined" || ngDevMode) && setClassMetadata(MatDateSelectionModel, [{
    type: Injectable
  }], () => [{
    type: void 0
  }, {
    type: DateAdapter
  }], null);
})();
var MatSingleDateSelectionModel = class _MatSingleDateSelectionModel extends MatDateSelectionModel {
  constructor(adapter) {
    super(null, adapter);
  }
  add(date) {
    super.updateSelection(date, this);
  }
  isValid() {
    return this.selection != null && this._isValidDateInstance(this.selection);
  }
  isComplete() {
    return this.selection != null;
  }
  clone() {
    const clone2 = new _MatSingleDateSelectionModel(this._adapter);
    clone2.updateSelection(this.selection, this);
    return clone2;
  }
  static \u0275fac = function MatSingleDateSelectionModel_Factory(__ngFactoryType__) {
    return new (__ngFactoryType__ || _MatSingleDateSelectionModel)(\u0275\u0275inject(DateAdapter));
  };
  static \u0275prov = /* @__PURE__ */ \u0275\u0275defineInjectable({
    token: _MatSingleDateSelectionModel,
    factory: _MatSingleDateSelectionModel.\u0275fac
  });
};
(() => {
  (typeof ngDevMode === "undefined" || ngDevMode) && setClassMetadata(MatSingleDateSelectionModel, [{
    type: Injectable
  }], () => [{
    type: DateAdapter
  }], null);
})();
var MatRangeDateSelectionModel = class _MatRangeDateSelectionModel extends MatDateSelectionModel {
  constructor(adapter) {
    super(new DateRange(null, null), adapter);
  }
  add(date) {
    let {
      start,
      end
    } = this.selection;
    if (start == null) {
      start = date;
    } else if (end == null) {
      end = date;
    } else {
      start = date;
      end = null;
    }
    super.updateSelection(new DateRange(start, end), this);
  }
  isValid() {
    const {
      start,
      end
    } = this.selection;
    if (start == null && end == null) {
      return true;
    }
    if (start != null && end != null) {
      return this._isValidDateInstance(start) && this._isValidDateInstance(end) && this._adapter.compareDate(start, end) <= 0;
    }
    return (start == null || this._isValidDateInstance(start)) && (end == null || this._isValidDateInstance(end));
  }
  isComplete() {
    return this.selection.start != null && this.selection.end != null;
  }
  clone() {
    const clone2 = new _MatRangeDateSelectionModel(this._adapter);
    clone2.updateSelection(this.selection, this);
    return clone2;
  }
  static \u0275fac = function MatRangeDateSelectionModel_Factory(__ngFactoryType__) {
    return new (__ngFactoryType__ || _MatRangeDateSelectionModel)(\u0275\u0275inject(DateAdapter));
  };
  static \u0275prov = /* @__PURE__ */ \u0275\u0275defineInjectable({
    token: _MatRangeDateSelectionModel,
    factory: _MatRangeDateSelectionModel.\u0275fac
  });
};
(() => {
  (typeof ngDevMode === "undefined" || ngDevMode) && setClassMetadata(MatRangeDateSelectionModel, [{
    type: Injectable
  }], () => [{
    type: DateAdapter
  }], null);
})();
var MAT_SINGLE_DATE_SELECTION_MODEL_PROVIDER = {
  provide: MatDateSelectionModel,
  useFactory: () => {
    const parent = inject(MatDateSelectionModel, {
      optional: true,
      skipSelf: true
    });
    return parent || new MatSingleDateSelectionModel(inject(DateAdapter));
  }
};
var MAT_RANGE_DATE_SELECTION_MODEL_PROVIDER = {
  provide: MatDateSelectionModel,
  useFactory: () => {
    const parent = inject(MatDateSelectionModel, {
      optional: true,
      skipSelf: true
    });
    return parent || new MatRangeDateSelectionModel(inject(DateAdapter));
  }
};
var MAT_DATE_RANGE_SELECTION_STRATEGY = new InjectionToken("MAT_DATE_RANGE_SELECTION_STRATEGY");
var DefaultMatCalendarRangeStrategy = class _DefaultMatCalendarRangeStrategy {
  _dateAdapter;
  constructor(_dateAdapter) {
    this._dateAdapter = _dateAdapter;
  }
  selectionFinished(date, currentRange) {
    let {
      start,
      end
    } = currentRange;
    if (start == null) {
      start = date;
    } else if (end == null && date && this._dateAdapter.compareDate(date, start) >= 0) {
      end = date;
    } else {
      start = date;
      end = null;
    }
    return new DateRange(start, end);
  }
  createPreview(activeDate, currentRange) {
    let start = null;
    let end = null;
    if (currentRange.start && !currentRange.end && activeDate) {
      start = currentRange.start;
      end = activeDate;
    }
    return new DateRange(start, end);
  }
  createDrag(dragOrigin, originalRange, newDate) {
    let start = originalRange.start;
    let end = originalRange.end;
    if (!start || !end) {
      return null;
    }
    const adapter = this._dateAdapter;
    const isRange = adapter.compareDate(start, end) !== 0;
    const diffYears = adapter.getYear(newDate) - adapter.getYear(dragOrigin);
    const diffMonths = adapter.getMonth(newDate) - adapter.getMonth(dragOrigin);
    const diffDays = adapter.getDate(newDate) - adapter.getDate(dragOrigin);
    if (isRange && adapter.sameDate(dragOrigin, originalRange.start)) {
      start = newDate;
      if (adapter.compareDate(newDate, end) > 0) {
        end = adapter.addCalendarYears(end, diffYears);
        end = adapter.addCalendarMonths(end, diffMonths);
        end = adapter.addCalendarDays(end, diffDays);
      }
    } else if (isRange && adapter.sameDate(dragOrigin, originalRange.end)) {
      end = newDate;
      if (adapter.compareDate(newDate, start) < 0) {
        start = adapter.addCalendarYears(start, diffYears);
        start = adapter.addCalendarMonths(start, diffMonths);
        start = adapter.addCalendarDays(start, diffDays);
      }
    } else {
      start = adapter.addCalendarYears(start, diffYears);
      start = adapter.addCalendarMonths(start, diffMonths);
      start = adapter.addCalendarDays(start, diffDays);
      end = adapter.addCalendarYears(end, diffYears);
      end = adapter.addCalendarMonths(end, diffMonths);
      end = adapter.addCalendarDays(end, diffDays);
    }
    return new DateRange(start, end);
  }
  static \u0275fac = function DefaultMatCalendarRangeStrategy_Factory(__ngFactoryType__) {
    return new (__ngFactoryType__ || _DefaultMatCalendarRangeStrategy)(\u0275\u0275inject(DateAdapter));
  };
  static \u0275prov = /* @__PURE__ */ \u0275\u0275defineInjectable({
    token: _DefaultMatCalendarRangeStrategy,
    factory: _DefaultMatCalendarRangeStrategy.\u0275fac
  });
};
(() => {
  (typeof ngDevMode === "undefined" || ngDevMode) && setClassMetadata(DefaultMatCalendarRangeStrategy, [{
    type: Injectable
  }], () => [{
    type: DateAdapter
  }], null);
})();
var DAYS_PER_WEEK = 7;
var uniqueIdCounter = 0;
var MatMonthView = class _MatMonthView {
  _changeDetectorRef = inject(ChangeDetectorRef);
  _dateFormats = inject(MAT_DATE_FORMATS, {
    optional: true
  });
  _dateAdapter = inject(DateAdapter, {
    optional: true
  });
  _dir = inject(Directionality, {
    optional: true
  });
  _rangeStrategy = inject(MAT_DATE_RANGE_SELECTION_STRATEGY, {
    optional: true
  });
  _rerenderSubscription = Subscription.EMPTY;
  _selectionKeyPressed = false;
  get activeDate() {
    return this._activeDate;
  }
  set activeDate(value) {
    const oldActiveDate = this._activeDate;
    const validDate = this._dateAdapter.getValidDateOrNull(this._dateAdapter.deserialize(value)) || this._dateAdapter.today();
    this._activeDate = this._dateAdapter.clampDate(validDate, this.minDate, this.maxDate);
    if (!this._hasSameMonthAndYear(oldActiveDate, this._activeDate)) {
      this._init();
    }
  }
  _activeDate;
  get selected() {
    return this._selected;
  }
  set selected(value) {
    if (value instanceof DateRange) {
      this._selected = value;
    } else {
      this._selected = this._dateAdapter.getValidDateOrNull(this._dateAdapter.deserialize(value));
    }
    this._setRanges(this._selected);
  }
  _selected = null;
  get minDate() {
    return this._minDate;
  }
  set minDate(value) {
    this._minDate = this._dateAdapter.getValidDateOrNull(this._dateAdapter.deserialize(value));
  }
  _minDate = null;
  get maxDate() {
    return this._maxDate;
  }
  set maxDate(value) {
    this._maxDate = this._dateAdapter.getValidDateOrNull(this._dateAdapter.deserialize(value));
  }
  _maxDate = null;
  dateFilter;
  dateClass;
  comparisonStart = null;
  comparisonEnd = null;
  startDateAccessibleName = null;
  endDateAccessibleName = null;
  activeDrag = null;
  selectedChange = new EventEmitter();
  _userSelection = new EventEmitter();
  dragStarted = new EventEmitter();
  dragEnded = new EventEmitter();
  activeDateChange = new EventEmitter();
  _matCalendarBody;
  _monthLabel = signal("", ...ngDevMode ? [{
    debugName: "_monthLabel"
  }] : []);
  _weeks = signal([], ...ngDevMode ? [{
    debugName: "_weeks"
  }] : []);
  _firstWeekOffset = signal(0, ...ngDevMode ? [{
    debugName: "_firstWeekOffset"
  }] : []);
  _rangeStart = signal(null, ...ngDevMode ? [{
    debugName: "_rangeStart"
  }] : []);
  _rangeEnd = signal(null, ...ngDevMode ? [{
    debugName: "_rangeEnd"
  }] : []);
  _comparisonRangeStart = signal(null, ...ngDevMode ? [{
    debugName: "_comparisonRangeStart"
  }] : []);
  _comparisonRangeEnd = signal(null, ...ngDevMode ? [{
    debugName: "_comparisonRangeEnd"
  }] : []);
  _previewStart = signal(null, ...ngDevMode ? [{
    debugName: "_previewStart"
  }] : []);
  _previewEnd = signal(null, ...ngDevMode ? [{
    debugName: "_previewEnd"
  }] : []);
  _isRange = signal(false, ...ngDevMode ? [{
    debugName: "_isRange"
  }] : []);
  _todayDate = signal(null, ...ngDevMode ? [{
    debugName: "_todayDate"
  }] : []);
  _weekdays = signal([], ...ngDevMode ? [{
    debugName: "_weekdays"
  }] : []);
  constructor() {
    inject(_CdkPrivateStyleLoader).load(_VisuallyHiddenLoader);
    if (typeof ngDevMode === "undefined" || ngDevMode) {
      if (!this._dateAdapter) {
        throw createMissingDateImplError("DateAdapter");
      }
      if (!this._dateFormats) {
        throw createMissingDateImplError("MAT_DATE_FORMATS");
      }
    }
    this._activeDate = this._dateAdapter.today();
  }
  ngAfterContentInit() {
    this._rerenderSubscription = this._dateAdapter.localeChanges.pipe(startWith(null)).subscribe(() => this._init());
  }
  ngOnChanges(changes) {
    const comparisonChange = changes["comparisonStart"] || changes["comparisonEnd"];
    if (comparisonChange && !comparisonChange.firstChange) {
      this._setRanges(this.selected);
    }
    if (changes["activeDrag"] && !this.activeDrag) {
      this._clearPreview();
    }
  }
  ngOnDestroy() {
    this._rerenderSubscription.unsubscribe();
  }
  _dateSelected(event) {
    const date = event.value;
    const selectedDate = this._getDateFromDayOfMonth(date);
    let rangeStartDate;
    let rangeEndDate;
    if (this._selected instanceof DateRange) {
      rangeStartDate = this._getDateInCurrentMonth(this._selected.start);
      rangeEndDate = this._getDateInCurrentMonth(this._selected.end);
    } else {
      rangeStartDate = rangeEndDate = this._getDateInCurrentMonth(this._selected);
    }
    if (rangeStartDate !== date || rangeEndDate !== date) {
      this.selectedChange.emit(selectedDate);
    }
    this._userSelection.emit({
      value: selectedDate,
      event: event.event
    });
    this._clearPreview();
    this._changeDetectorRef.markForCheck();
  }
  _updateActiveDate(event) {
    const month = event.value;
    const oldActiveDate = this._activeDate;
    this.activeDate = this._getDateFromDayOfMonth(month);
    if (this._dateAdapter.compareDate(oldActiveDate, this.activeDate)) {
      this.activeDateChange.emit(this._activeDate);
    }
  }
  _handleCalendarBodyKeydown(event) {
    const oldActiveDate = this._activeDate;
    const isRtl = this._isRtl();
    switch (event.keyCode) {
      case LEFT_ARROW:
        this.activeDate = this._dateAdapter.addCalendarDays(this._activeDate, isRtl ? 1 : -1);
        break;
      case RIGHT_ARROW:
        this.activeDate = this._dateAdapter.addCalendarDays(this._activeDate, isRtl ? -1 : 1);
        break;
      case UP_ARROW:
        this.activeDate = this._dateAdapter.addCalendarDays(this._activeDate, -7);
        break;
      case DOWN_ARROW:
        this.activeDate = this._dateAdapter.addCalendarDays(this._activeDate, 7);
        break;
      case HOME:
        this.activeDate = this._dateAdapter.addCalendarDays(this._activeDate, 1 - this._dateAdapter.getDate(this._activeDate));
        break;
      case END:
        this.activeDate = this._dateAdapter.addCalendarDays(this._activeDate, this._dateAdapter.getNumDaysInMonth(this._activeDate) - this._dateAdapter.getDate(this._activeDate));
        break;
      case PAGE_UP:
        this.activeDate = event.altKey ? this._dateAdapter.addCalendarYears(this._activeDate, -1) : this._dateAdapter.addCalendarMonths(this._activeDate, -1);
        break;
      case PAGE_DOWN:
        this.activeDate = event.altKey ? this._dateAdapter.addCalendarYears(this._activeDate, 1) : this._dateAdapter.addCalendarMonths(this._activeDate, 1);
        break;
      case ENTER:
      case SPACE:
        this._selectionKeyPressed = true;
        if (this._canSelect(this._activeDate)) {
          event.preventDefault();
        }
        return;
      case ESCAPE:
        if (this._previewEnd() != null && !hasModifierKey(event)) {
          this._clearPreview();
          if (this.activeDrag) {
            this.dragEnded.emit({
              value: null,
              event
            });
          } else {
            this.selectedChange.emit(null);
            this._userSelection.emit({
              value: null,
              event
            });
          }
          event.preventDefault();
          event.stopPropagation();
        }
        return;
      default:
        return;
    }
    if (this._dateAdapter.compareDate(oldActiveDate, this.activeDate)) {
      this.activeDateChange.emit(this.activeDate);
      this._focusActiveCellAfterViewChecked();
    }
    event.preventDefault();
  }
  _handleCalendarBodyKeyup(event) {
    if (event.keyCode === SPACE || event.keyCode === ENTER) {
      if (this._selectionKeyPressed && this._canSelect(this._activeDate)) {
        this._dateSelected({
          value: this._dateAdapter.getDate(this._activeDate),
          event
        });
      }
      this._selectionKeyPressed = false;
    }
  }
  _init() {
    this._setRanges(this.selected);
    this._todayDate.set(this._getCellCompareValue(this._dateAdapter.today()));
    this._monthLabel.set(this._dateFormats.display.monthLabel ? this._dateAdapter.format(this.activeDate, this._dateFormats.display.monthLabel) : this._dateAdapter.getMonthNames("short")[this._dateAdapter.getMonth(this.activeDate)].toLocaleUpperCase());
    let firstOfMonth = this._dateAdapter.createDate(this._dateAdapter.getYear(this.activeDate), this._dateAdapter.getMonth(this.activeDate), 1);
    this._firstWeekOffset.set((DAYS_PER_WEEK + this._dateAdapter.getDayOfWeek(firstOfMonth) - this._dateAdapter.getFirstDayOfWeek()) % DAYS_PER_WEEK);
    this._initWeekdays();
    this._createWeekCells();
    this._changeDetectorRef.markForCheck();
  }
  _focusActiveCell(movePreview) {
    this._matCalendarBody._focusActiveCell(movePreview);
  }
  _focusActiveCellAfterViewChecked() {
    this._matCalendarBody._scheduleFocusActiveCellAfterViewChecked();
  }
  _previewChanged({
    event,
    value: cell
  }) {
    if (this._rangeStrategy) {
      const value = cell ? cell.rawValue : null;
      const previewRange = this._rangeStrategy.createPreview(value, this.selected, event);
      this._previewStart.set(this._getCellCompareValue(previewRange.start));
      this._previewEnd.set(this._getCellCompareValue(previewRange.end));
      if (this.activeDrag && value) {
        const dragRange = this._rangeStrategy.createDrag?.(this.activeDrag.value, this.selected, value, event);
        if (dragRange) {
          this._previewStart.set(this._getCellCompareValue(dragRange.start));
          this._previewEnd.set(this._getCellCompareValue(dragRange.end));
        }
      }
    }
  }
  _dragEnded(event) {
    if (!this.activeDrag) return;
    if (event.value) {
      const dragDropResult = this._rangeStrategy?.createDrag?.(this.activeDrag.value, this.selected, event.value, event.event);
      this.dragEnded.emit({
        value: dragDropResult ?? null,
        event: event.event
      });
    } else {
      this.dragEnded.emit({
        value: null,
        event: event.event
      });
    }
  }
  _getDateFromDayOfMonth(dayOfMonth) {
    return this._dateAdapter.createDate(this._dateAdapter.getYear(this.activeDate), this._dateAdapter.getMonth(this.activeDate), dayOfMonth);
  }
  _initWeekdays() {
    const firstDayOfWeek = this._dateAdapter.getFirstDayOfWeek();
    const narrowWeekdays = this._dateAdapter.getDayOfWeekNames("narrow");
    const longWeekdays = this._dateAdapter.getDayOfWeekNames("long");
    const weekdays = longWeekdays.map((long, i) => {
      return {
        long,
        narrow: narrowWeekdays[i],
        id: uniqueIdCounter++
      };
    });
    this._weekdays.set(weekdays.slice(firstDayOfWeek).concat(weekdays.slice(0, firstDayOfWeek)));
  }
  _createWeekCells() {
    const daysInMonth = this._dateAdapter.getNumDaysInMonth(this.activeDate);
    const dateNames = this._dateAdapter.getDateNames();
    const weeks = [[]];
    for (let i = 0, cell = this._firstWeekOffset(); i < daysInMonth; i++, cell++) {
      if (cell == DAYS_PER_WEEK) {
        weeks.push([]);
        cell = 0;
      }
      const date = this._dateAdapter.createDate(this._dateAdapter.getYear(this.activeDate), this._dateAdapter.getMonth(this.activeDate), i + 1);
      const enabled = this._shouldEnableDate(date);
      const ariaLabel = this._dateAdapter.format(date, this._dateFormats.display.dateA11yLabel);
      const cellClasses = this.dateClass ? this.dateClass(date, "month") : void 0;
      weeks[weeks.length - 1].push(new MatCalendarCell(i + 1, dateNames[i], ariaLabel, enabled, cellClasses, this._getCellCompareValue(date), date));
    }
    this._weeks.set(weeks);
  }
  _shouldEnableDate(date) {
    return !!date && (!this.minDate || this._dateAdapter.compareDate(date, this.minDate) >= 0) && (!this.maxDate || this._dateAdapter.compareDate(date, this.maxDate) <= 0) && (!this.dateFilter || this.dateFilter(date));
  }
  _getDateInCurrentMonth(date) {
    return date && this._hasSameMonthAndYear(date, this.activeDate) ? this._dateAdapter.getDate(date) : null;
  }
  _hasSameMonthAndYear(d1, d2) {
    return !!(d1 && d2 && this._dateAdapter.getMonth(d1) == this._dateAdapter.getMonth(d2) && this._dateAdapter.getYear(d1) == this._dateAdapter.getYear(d2));
  }
  _getCellCompareValue(date) {
    if (date) {
      const year = this._dateAdapter.getYear(date);
      const month = this._dateAdapter.getMonth(date);
      const day = this._dateAdapter.getDate(date);
      return new Date(year, month, day).getTime();
    }
    return null;
  }
  _isRtl() {
    return this._dir && this._dir.value === "rtl";
  }
  _setRanges(selectedValue) {
    if (selectedValue instanceof DateRange) {
      this._rangeStart.set(this._getCellCompareValue(selectedValue.start));
      this._rangeEnd.set(this._getCellCompareValue(selectedValue.end));
      this._isRange.set(true);
    } else {
      this._rangeStart.set(this._getCellCompareValue(selectedValue));
      this._rangeEnd.set(this._rangeStart());
      this._isRange.set(false);
    }
    this._comparisonRangeStart.set(this._getCellCompareValue(this.comparisonStart));
    this._comparisonRangeEnd.set(this._getCellCompareValue(this.comparisonEnd));
  }
  _canSelect(date) {
    return !this.dateFilter || this.dateFilter(date);
  }
  _clearPreview() {
    this._previewStart.set(null);
    this._previewEnd.set(null);
  }
  static \u0275fac = function MatMonthView_Factory(__ngFactoryType__) {
    return new (__ngFactoryType__ || _MatMonthView)();
  };
  static \u0275cmp = /* @__PURE__ */ (function() {
    const _forTrack02 = ($index, $item) => $item.id;
    function MatMonthView_For_4_Template(rf, ctx) {
      if (rf & 1) {
        \u0275\u0275elementStart(0, "th", 2)(1, "span", 6);
        \u0275\u0275text(2);
        \u0275\u0275elementEnd();
        \u0275\u0275elementStart(3, "span", 3);
        \u0275\u0275text(4);
        \u0275\u0275elementEnd()();
      }
      if (rf & 2) {
        const day_r1 = ctx.$implicit;
        \u0275\u0275advance(2);
        \u0275\u0275textInterpolate(day_r1.long);
        \u0275\u0275advance(2);
        \u0275\u0275textInterpolate(day_r1.narrow);
      }
    }
    return /* @__PURE__ */ \u0275\u0275defineComponent({
      type: _MatMonthView,
      selectors: [["mat-month-view"]],
      viewQuery: function MatMonthView_Query(rf, ctx) {
        if (rf & 1) {
          \u0275\u0275viewQuery(MatCalendarBody, 5);
        }
        if (rf & 2) {
          let _t = void 0;
          \u0275\u0275queryRefresh(_t = \u0275\u0275loadQuery()) && (ctx._matCalendarBody = _t.first);
        }
      },
      inputs: {
        activeDate: "activeDate",
        selected: "selected",
        minDate: "minDate",
        maxDate: "maxDate",
        dateFilter: "dateFilter",
        dateClass: "dateClass",
        comparisonStart: "comparisonStart",
        comparisonEnd: "comparisonEnd",
        startDateAccessibleName: "startDateAccessibleName",
        endDateAccessibleName: "endDateAccessibleName",
        activeDrag: "activeDrag"
      },
      outputs: {
        selectedChange: "selectedChange",
        _userSelection: "_userSelection",
        dragStarted: "dragStarted",
        dragEnded: "dragEnded",
        activeDateChange: "activeDateChange"
      },
      exportAs: ["matMonthView"],
      features: [\u0275\u0275NgOnChangesFeature],
      decls: 8,
      vars: 14,
      consts: [["role", "grid", 1, "mat-calendar-table"], [1, "mat-calendar-table-header"], ["scope", "col"], ["aria-hidden", "true"], ["colspan", "7", 1, "mat-calendar-table-header-divider"], ["mat-calendar-body", "", 3, "selectedValueChange", "activeDateChange", "previewChange", "dragStarted", "dragEnded", "keyup", "keydown", "label", "rows", "todayValue", "startValue", "endValue", "comparisonStart", "comparisonEnd", "previewStart", "previewEnd", "isRange", "labelMinRequiredCells", "activeCell", "startDateAccessibleName", "endDateAccessibleName"], [1, "cdk-visually-hidden"]],
      template: function MatMonthView_Template(rf, ctx) {
        if (rf & 1) {
          \u0275\u0275elementStart(0, "table", 0)(1, "thead", 1)(2, "tr");
          \u0275\u0275repeaterCreate(3, MatMonthView_For_4_Template, 5, 2, "th", 2, _forTrack02);
          \u0275\u0275elementEnd();
          \u0275\u0275elementStart(5, "tr", 3);
          \u0275\u0275element(6, "th", 4);
          \u0275\u0275elementEnd()();
          \u0275\u0275elementStart(7, "tbody", 5);
          \u0275\u0275listener("selectedValueChange", function MatMonthView_Template_tbody_selectedValueChange_7_listener($event) {
            return ctx._dateSelected($event);
          })("activeDateChange", function MatMonthView_Template_tbody_activeDateChange_7_listener($event) {
            return ctx._updateActiveDate($event);
          })("previewChange", function MatMonthView_Template_tbody_previewChange_7_listener($event) {
            return ctx._previewChanged($event);
          })("dragStarted", function MatMonthView_Template_tbody_dragStarted_7_listener($event) {
            return ctx.dragStarted.emit($event);
          })("dragEnded", function MatMonthView_Template_tbody_dragEnded_7_listener($event) {
            return ctx._dragEnded($event);
          })("keyup", function MatMonthView_Template_tbody_keyup_7_listener($event) {
            return ctx._handleCalendarBodyKeyup($event);
          })("keydown", function MatMonthView_Template_tbody_keydown_7_listener($event) {
            return ctx._handleCalendarBodyKeydown($event);
          });
          \u0275\u0275elementEnd()();
        }
        if (rf & 2) {
          \u0275\u0275advance(3);
          \u0275\u0275repeater(ctx._weekdays());
          \u0275\u0275advance(4);
          \u0275\u0275property("label", ctx._monthLabel())("rows", ctx._weeks())("todayValue", ctx._todayDate())("startValue", ctx._rangeStart())("endValue", ctx._rangeEnd())("comparisonStart", ctx._comparisonRangeStart())("comparisonEnd", ctx._comparisonRangeEnd())("previewStart", ctx._previewStart())("previewEnd", ctx._previewEnd())("isRange", ctx._isRange())("labelMinRequiredCells", 3)("activeCell", ctx._dateAdapter.getDate(ctx.activeDate) - 1)("startDateAccessibleName", ctx.startDateAccessibleName)("endDateAccessibleName", ctx.endDateAccessibleName);
        }
      },
      dependencies: [MatCalendarBody],
      encapsulation: 2
    });
  })();
};
(() => {
  (typeof ngDevMode === "undefined" || ngDevMode) && setClassMetadata(MatMonthView, [{
    type: Component,
    args: [{
      selector: "mat-month-view",
      exportAs: "matMonthView",
      encapsulation: ViewEncapsulation.None,
      imports: [MatCalendarBody],
      template: '<table class="mat-calendar-table" role="grid">\n  <thead class="mat-calendar-table-header">\n    <tr>\n      @for (day of _weekdays(); track day.id) {\n        <th scope="col">\n          <span class="cdk-visually-hidden">{{day.long}}</span>\n          <span aria-hidden="true">{{day.narrow}}</span>\n        </th>\n      }\n    </tr>\n    <tr aria-hidden="true"><th class="mat-calendar-table-header-divider" colspan="7"></th></tr>\n  </thead>\n  <tbody mat-calendar-body\n         [label]="_monthLabel()"\n         [rows]="_weeks()"\n         [todayValue]="_todayDate()!"\n         [startValue]="_rangeStart()!"\n         [endValue]="_rangeEnd()!"\n         [comparisonStart]="_comparisonRangeStart()"\n         [comparisonEnd]="_comparisonRangeEnd()"\n         [previewStart]="_previewStart()"\n         [previewEnd]="_previewEnd()"\n         [isRange]="_isRange()"\n         [labelMinRequiredCells]="3"\n         [activeCell]="_dateAdapter.getDate(activeDate) - 1"\n         [startDateAccessibleName]="startDateAccessibleName"\n         [endDateAccessibleName]="endDateAccessibleName"\n         (selectedValueChange)="_dateSelected($event)"\n         (activeDateChange)="_updateActiveDate($event)"\n         (previewChange)="_previewChanged($event)"\n         (dragStarted)="dragStarted.emit($event)"\n         (dragEnded)="_dragEnded($event)"\n         (keyup)="_handleCalendarBodyKeyup($event)"\n         (keydown)="_handleCalendarBodyKeydown($event)">\n  </tbody>\n</table>\n'
    }]
  }], () => [], {
    activeDate: [{
      type: Input
    }],
    selected: [{
      type: Input
    }],
    minDate: [{
      type: Input
    }],
    maxDate: [{
      type: Input
    }],
    dateFilter: [{
      type: Input
    }],
    dateClass: [{
      type: Input
    }],
    comparisonStart: [{
      type: Input
    }],
    comparisonEnd: [{
      type: Input
    }],
    startDateAccessibleName: [{
      type: Input
    }],
    endDateAccessibleName: [{
      type: Input
    }],
    activeDrag: [{
      type: Input
    }],
    selectedChange: [{
      type: Output
    }],
    _userSelection: [{
      type: Output
    }],
    dragStarted: [{
      type: Output
    }],
    dragEnded: [{
      type: Output
    }],
    activeDateChange: [{
      type: Output
    }],
    _matCalendarBody: [{
      type: ViewChild,
      args: [MatCalendarBody]
    }]
  });
})();
var yearsPerPage = 24;
var yearsPerRow = 4;
var MatMultiYearView = class _MatMultiYearView {
  _changeDetectorRef = inject(ChangeDetectorRef);
  _dateAdapter = inject(DateAdapter, {
    optional: true
  });
  _dir = inject(Directionality, {
    optional: true
  });
  _rerenderSubscription = Subscription.EMPTY;
  _selectionKeyPressed = false;
  get activeDate() {
    return this._activeDate;
  }
  set activeDate(value) {
    let oldActiveDate = this._activeDate;
    const validDate = this._dateAdapter.getValidDateOrNull(this._dateAdapter.deserialize(value)) || this._dateAdapter.today();
    this._activeDate = this._dateAdapter.clampDate(validDate, this.minDate, this.maxDate);
    if (!isSameMultiYearView(this._dateAdapter, oldActiveDate, this._activeDate, this.minDate, this.maxDate)) {
      this._init();
    }
  }
  _activeDate;
  get selected() {
    return this._selected;
  }
  set selected(value) {
    if (value instanceof DateRange) {
      this._selected = value;
    } else {
      this._selected = this._dateAdapter.getValidDateOrNull(this._dateAdapter.deserialize(value));
    }
    this._setSelectedYear(value);
  }
  _selected = null;
  get minDate() {
    return this._minDate;
  }
  set minDate(value) {
    this._minDate = this._dateAdapter.getValidDateOrNull(this._dateAdapter.deserialize(value));
  }
  _minDate = null;
  get maxDate() {
    return this._maxDate;
  }
  set maxDate(value) {
    this._maxDate = this._dateAdapter.getValidDateOrNull(this._dateAdapter.deserialize(value));
  }
  _maxDate = null;
  dateFilter;
  dateClass;
  selectedChange = new EventEmitter();
  yearSelected = new EventEmitter();
  activeDateChange = new EventEmitter();
  _matCalendarBody;
  _years = signal([], ...ngDevMode ? [{
    debugName: "_years"
  }] : []);
  _todayYear = signal(0, ...ngDevMode ? [{
    debugName: "_todayYear"
  }] : []);
  _selectedYear = signal(null, ...ngDevMode ? [{
    debugName: "_selectedYear"
  }] : []);
  constructor() {
    if (!this._dateAdapter && (typeof ngDevMode === "undefined" || ngDevMode)) {
      throw createMissingDateImplError("DateAdapter");
    }
    this._activeDate = this._dateAdapter.today();
  }
  ngAfterContentInit() {
    this._rerenderSubscription = this._dateAdapter.localeChanges.pipe(startWith(null)).subscribe(() => this._init());
  }
  ngOnDestroy() {
    this._rerenderSubscription.unsubscribe();
  }
  _init() {
    this._todayYear.set(this._dateAdapter.getYear(this._dateAdapter.today()));
    const activeYear = this._dateAdapter.getYear(this._activeDate);
    const minYearOfPage = activeYear - getActiveOffset(this._dateAdapter, this.activeDate, this.minDate, this.maxDate);
    const years = [];
    for (let i = 0, row = []; i < yearsPerPage; i++) {
      row.push(minYearOfPage + i);
      if (row.length == yearsPerRow) {
        years.push(row.map((year) => this._createCellForYear(year)));
        row = [];
      }
    }
    this._years.set(years);
    this._changeDetectorRef.markForCheck();
  }
  _yearSelected(event) {
    const year = event.value;
    const selectedYear = this._dateAdapter.createDate(year, 0, 1);
    const selectedDate = this._getDateFromYear(year);
    this.yearSelected.emit(selectedYear);
    this.selectedChange.emit(selectedDate);
  }
  _updateActiveDate(event) {
    const year = event.value;
    const oldActiveDate = this._activeDate;
    this.activeDate = this._getDateFromYear(year);
    if (this._dateAdapter.compareDate(oldActiveDate, this.activeDate)) {
      this.activeDateChange.emit(this.activeDate);
    }
  }
  _handleCalendarBodyKeydown(event) {
    const oldActiveDate = this._activeDate;
    const isRtl = this._isRtl();
    switch (event.keyCode) {
      case LEFT_ARROW:
        this.activeDate = this._dateAdapter.addCalendarYears(this._activeDate, isRtl ? 1 : -1);
        break;
      case RIGHT_ARROW:
        this.activeDate = this._dateAdapter.addCalendarYears(this._activeDate, isRtl ? -1 : 1);
        break;
      case UP_ARROW:
        this.activeDate = this._dateAdapter.addCalendarYears(this._activeDate, -yearsPerRow);
        break;
      case DOWN_ARROW:
        this.activeDate = this._dateAdapter.addCalendarYears(this._activeDate, yearsPerRow);
        break;
      case HOME:
        this.activeDate = this._dateAdapter.addCalendarYears(this._activeDate, -getActiveOffset(this._dateAdapter, this.activeDate, this.minDate, this.maxDate));
        break;
      case END:
        this.activeDate = this._dateAdapter.addCalendarYears(this._activeDate, yearsPerPage - getActiveOffset(this._dateAdapter, this.activeDate, this.minDate, this.maxDate) - 1);
        break;
      case PAGE_UP:
        this.activeDate = this._dateAdapter.addCalendarYears(this._activeDate, event.altKey ? -yearsPerPage * 10 : -yearsPerPage);
        break;
      case PAGE_DOWN:
        this.activeDate = this._dateAdapter.addCalendarYears(this._activeDate, event.altKey ? yearsPerPage * 10 : yearsPerPage);
        break;
      case ENTER:
      case SPACE:
        this._selectionKeyPressed = true;
        break;
      default:
        return;
    }
    if (this._dateAdapter.compareDate(oldActiveDate, this.activeDate)) {
      this.activeDateChange.emit(this.activeDate);
    }
    this._focusActiveCellAfterViewChecked();
    event.preventDefault();
  }
  _handleCalendarBodyKeyup(event) {
    if (event.keyCode === SPACE || event.keyCode === ENTER) {
      if (this._selectionKeyPressed) {
        this._yearSelected({
          value: this._dateAdapter.getYear(this._activeDate),
          event
        });
      }
      this._selectionKeyPressed = false;
    }
  }
  _getActiveCell() {
    return getActiveOffset(this._dateAdapter, this.activeDate, this.minDate, this.maxDate);
  }
  _focusActiveCell() {
    this._matCalendarBody._focusActiveCell();
  }
  _focusActiveCellAfterViewChecked() {
    this._matCalendarBody._scheduleFocusActiveCellAfterViewChecked();
  }
  _getDateFromYear(year) {
    const activeMonth = this._dateAdapter.getMonth(this.activeDate);
    const daysInMonth = this._dateAdapter.getNumDaysInMonth(this._dateAdapter.createDate(year, activeMonth, 1));
    const normalizedDate = this._dateAdapter.createDate(year, activeMonth, Math.min(this._dateAdapter.getDate(this.activeDate), daysInMonth));
    return normalizedDate;
  }
  _createCellForYear(year) {
    const date = this._dateAdapter.createDate(year, 0, 1);
    const yearName = this._dateAdapter.getYearName(date);
    const cellClasses = this.dateClass ? this.dateClass(date, "multi-year") : void 0;
    return new MatCalendarCell(year, yearName, yearName, this._shouldEnableYear(year), cellClasses);
  }
  _shouldEnableYear(year) {
    if (year === void 0 || year === null || this.maxDate && year > this._dateAdapter.getYear(this.maxDate) || this.minDate && year < this._dateAdapter.getYear(this.minDate)) {
      return false;
    }
    if (!this.dateFilter) {
      return true;
    }
    const firstOfYear = this._dateAdapter.createDate(year, 0, 1);
    for (let date = firstOfYear; this._dateAdapter.getYear(date) == year; date = this._dateAdapter.addCalendarDays(date, 1)) {
      if (this.dateFilter(date)) {
        return true;
      }
    }
    return false;
  }
  _isRtl() {
    return this._dir && this._dir.value === "rtl";
  }
  _setSelectedYear(value) {
    this._selectedYear.set(null);
    if (value instanceof DateRange) {
      const displayValue = value.start || value.end;
      if (displayValue) {
        this._selectedYear.set(this._dateAdapter.getYear(displayValue));
      }
    } else if (value) {
      this._selectedYear.set(this._dateAdapter.getYear(value));
    }
  }
  static \u0275fac = function MatMultiYearView_Factory(__ngFactoryType__) {
    return new (__ngFactoryType__ || _MatMultiYearView)();
  };
  static \u0275cmp = /* @__PURE__ */ \u0275\u0275defineComponent({
    type: _MatMultiYearView,
    selectors: [["mat-multi-year-view"]],
    viewQuery: function MatMultiYearView_Query(rf, ctx) {
      if (rf & 1) {
        \u0275\u0275viewQuery(MatCalendarBody, 5);
      }
      if (rf & 2) {
        let _t = void 0;
        \u0275\u0275queryRefresh(_t = \u0275\u0275loadQuery()) && (ctx._matCalendarBody = _t.first);
      }
    },
    inputs: {
      activeDate: "activeDate",
      selected: "selected",
      minDate: "minDate",
      maxDate: "maxDate",
      dateFilter: "dateFilter",
      dateClass: "dateClass"
    },
    outputs: {
      selectedChange: "selectedChange",
      yearSelected: "yearSelected",
      activeDateChange: "activeDateChange"
    },
    exportAs: ["matMultiYearView"],
    decls: 5,
    vars: 7,
    consts: [["role", "grid", 1, "mat-calendar-table"], ["aria-hidden", "true", 1, "mat-calendar-table-header"], ["colspan", "4", 1, "mat-calendar-table-header-divider"], ["mat-calendar-body", "", 3, "selectedValueChange", "activeDateChange", "keyup", "keydown", "rows", "todayValue", "startValue", "endValue", "numCols", "cellAspectRatio", "activeCell"]],
    template: function MatMultiYearView_Template(rf, ctx) {
      if (rf & 1) {
        \u0275\u0275elementStart(0, "table", 0)(1, "thead", 1)(2, "tr");
        \u0275\u0275element(3, "th", 2);
        \u0275\u0275elementEnd()();
        \u0275\u0275elementStart(4, "tbody", 3);
        \u0275\u0275listener("selectedValueChange", function MatMultiYearView_Template_tbody_selectedValueChange_4_listener($event) {
          return ctx._yearSelected($event);
        })("activeDateChange", function MatMultiYearView_Template_tbody_activeDateChange_4_listener($event) {
          return ctx._updateActiveDate($event);
        })("keyup", function MatMultiYearView_Template_tbody_keyup_4_listener($event) {
          return ctx._handleCalendarBodyKeyup($event);
        })("keydown", function MatMultiYearView_Template_tbody_keydown_4_listener($event) {
          return ctx._handleCalendarBodyKeydown($event);
        });
        \u0275\u0275elementEnd()();
      }
      if (rf & 2) {
        \u0275\u0275advance(4);
        \u0275\u0275property("rows", ctx._years())("todayValue", ctx._todayYear())("startValue", ctx._selectedYear())("endValue", ctx._selectedYear())("numCols", 4)("cellAspectRatio", 4 / 7)("activeCell", ctx._getActiveCell());
      }
    },
    dependencies: [MatCalendarBody],
    encapsulation: 2
  });
};
(() => {
  (typeof ngDevMode === "undefined" || ngDevMode) && setClassMetadata(MatMultiYearView, [{
    type: Component,
    args: [{
      selector: "mat-multi-year-view",
      exportAs: "matMultiYearView",
      encapsulation: ViewEncapsulation.None,
      imports: [MatCalendarBody],
      template: '<table class="mat-calendar-table" role="grid">\n  <thead aria-hidden="true" class="mat-calendar-table-header">\n    <tr><th class="mat-calendar-table-header-divider" colspan="4"></th></tr>\n  </thead>\n  <tbody mat-calendar-body\n         [rows]="_years()"\n         [todayValue]="_todayYear()"\n         [startValue]="_selectedYear()!"\n         [endValue]="_selectedYear()!"\n         [numCols]="4"\n         [cellAspectRatio]="4 / 7"\n         [activeCell]="_getActiveCell()"\n         (selectedValueChange)="_yearSelected($event)"\n         (activeDateChange)="_updateActiveDate($event)"\n         (keyup)="_handleCalendarBodyKeyup($event)"\n         (keydown)="_handleCalendarBodyKeydown($event)">\n  </tbody>\n</table>\n'
    }]
  }], () => [], {
    activeDate: [{
      type: Input
    }],
    selected: [{
      type: Input
    }],
    minDate: [{
      type: Input
    }],
    maxDate: [{
      type: Input
    }],
    dateFilter: [{
      type: Input
    }],
    dateClass: [{
      type: Input
    }],
    selectedChange: [{
      type: Output
    }],
    yearSelected: [{
      type: Output
    }],
    activeDateChange: [{
      type: Output
    }],
    _matCalendarBody: [{
      type: ViewChild,
      args: [MatCalendarBody]
    }]
  });
})();
function isSameMultiYearView(dateAdapter, date1, date2, minDate, maxDate) {
  const year1 = dateAdapter.getYear(date1);
  const year2 = dateAdapter.getYear(date2);
  const startingYear = getStartingYear(dateAdapter, minDate, maxDate);
  return Math.floor((year1 - startingYear) / yearsPerPage) === Math.floor((year2 - startingYear) / yearsPerPage);
}
function getActiveOffset(dateAdapter, activeDate, minDate, maxDate) {
  const activeYear = dateAdapter.getYear(activeDate);
  return euclideanModulo(activeYear - getStartingYear(dateAdapter, minDate, maxDate), yearsPerPage);
}
function getStartingYear(dateAdapter, minDate, maxDate) {
  let startingYear = 0;
  if (maxDate) {
    const maxYear = dateAdapter.getYear(maxDate);
    startingYear = maxYear - yearsPerPage + 1;
  } else if (minDate) {
    startingYear = dateAdapter.getYear(minDate);
  }
  return startingYear;
}
function euclideanModulo(a, b) {
  return (a % b + b) % b;
}
var MatYearView = class _MatYearView {
  _changeDetectorRef = inject(ChangeDetectorRef);
  _dateFormats = inject(MAT_DATE_FORMATS, {
    optional: true
  });
  _dateAdapter = inject(DateAdapter, {
    optional: true
  });
  _dir = inject(Directionality, {
    optional: true
  });
  _rerenderSubscription = Subscription.EMPTY;
  _selectionKeyPressed = false;
  get activeDate() {
    return this._activeDate;
  }
  set activeDate(value) {
    let oldActiveDate = this._activeDate;
    const validDate = this._dateAdapter.getValidDateOrNull(this._dateAdapter.deserialize(value)) || this._dateAdapter.today();
    this._activeDate = this._dateAdapter.clampDate(validDate, this.minDate, this.maxDate);
    if (this._dateAdapter.getYear(oldActiveDate) !== this._dateAdapter.getYear(this._activeDate)) {
      this._init();
    }
  }
  _activeDate;
  get selected() {
    return this._selected;
  }
  set selected(value) {
    if (value instanceof DateRange) {
      this._selected = value;
    } else {
      this._selected = this._dateAdapter.getValidDateOrNull(this._dateAdapter.deserialize(value));
    }
    this._setSelectedMonth(value);
  }
  _selected = null;
  get minDate() {
    return this._minDate;
  }
  set minDate(value) {
    this._minDate = this._dateAdapter.getValidDateOrNull(this._dateAdapter.deserialize(value));
  }
  _minDate = null;
  get maxDate() {
    return this._maxDate;
  }
  set maxDate(value) {
    this._maxDate = this._dateAdapter.getValidDateOrNull(this._dateAdapter.deserialize(value));
  }
  _maxDate = null;
  dateFilter;
  dateClass;
  selectedChange = new EventEmitter();
  monthSelected = new EventEmitter();
  activeDateChange = new EventEmitter();
  _matCalendarBody;
  _months = signal([], ...ngDevMode ? [{
    debugName: "_months"
  }] : []);
  _yearLabel = signal("", ...ngDevMode ? [{
    debugName: "_yearLabel"
  }] : []);
  _todayMonth = signal(null, ...ngDevMode ? [{
    debugName: "_todayMonth"
  }] : []);
  _selectedMonth = signal(null, ...ngDevMode ? [{
    debugName: "_selectedMonth"
  }] : []);
  constructor() {
    if (typeof ngDevMode === "undefined" || ngDevMode) {
      if (!this._dateAdapter) {
        throw createMissingDateImplError("DateAdapter");
      }
      if (!this._dateFormats) {
        throw createMissingDateImplError("MAT_DATE_FORMATS");
      }
    }
    this._activeDate = this._dateAdapter.today();
  }
  ngAfterContentInit() {
    this._rerenderSubscription = this._dateAdapter.localeChanges.pipe(startWith(null)).subscribe(() => this._init());
  }
  ngOnDestroy() {
    this._rerenderSubscription.unsubscribe();
  }
  _monthSelected(event) {
    const month = event.value;
    const selectedMonth = this._dateAdapter.createDate(this._dateAdapter.getYear(this.activeDate), month, 1);
    this.monthSelected.emit(selectedMonth);
    const selectedDate = this._getDateFromMonth(month);
    this.selectedChange.emit(selectedDate);
  }
  _updateActiveDate(event) {
    const month = event.value;
    const oldActiveDate = this._activeDate;
    this.activeDate = this._getDateFromMonth(month);
    if (this._dateAdapter.compareDate(oldActiveDate, this.activeDate)) {
      this.activeDateChange.emit(this.activeDate);
    }
  }
  _handleCalendarBodyKeydown(event) {
    const oldActiveDate = this._activeDate;
    const isRtl = this._isRtl();
    switch (event.keyCode) {
      case LEFT_ARROW:
        this.activeDate = this._dateAdapter.addCalendarMonths(this._activeDate, isRtl ? 1 : -1);
        break;
      case RIGHT_ARROW:
        this.activeDate = this._dateAdapter.addCalendarMonths(this._activeDate, isRtl ? -1 : 1);
        break;
      case UP_ARROW:
        this.activeDate = this._dateAdapter.addCalendarMonths(this._activeDate, -4);
        break;
      case DOWN_ARROW:
        this.activeDate = this._dateAdapter.addCalendarMonths(this._activeDate, 4);
        break;
      case HOME:
        this.activeDate = this._dateAdapter.addCalendarMonths(this._activeDate, -this._dateAdapter.getMonth(this._activeDate));
        break;
      case END:
        this.activeDate = this._dateAdapter.addCalendarMonths(this._activeDate, 11 - this._dateAdapter.getMonth(this._activeDate));
        break;
      case PAGE_UP:
        this.activeDate = this._dateAdapter.addCalendarYears(this._activeDate, event.altKey ? -10 : -1);
        break;
      case PAGE_DOWN:
        this.activeDate = this._dateAdapter.addCalendarYears(this._activeDate, event.altKey ? 10 : 1);
        break;
      case ENTER:
      case SPACE:
        this._selectionKeyPressed = true;
        break;
      default:
        return;
    }
    if (this._dateAdapter.compareDate(oldActiveDate, this.activeDate)) {
      this.activeDateChange.emit(this.activeDate);
      this._focusActiveCellAfterViewChecked();
    }
    event.preventDefault();
  }
  _handleCalendarBodyKeyup(event) {
    if (event.keyCode === SPACE || event.keyCode === ENTER) {
      if (this._selectionKeyPressed) {
        this._monthSelected({
          value: this._dateAdapter.getMonth(this._activeDate),
          event
        });
      }
      this._selectionKeyPressed = false;
    }
  }
  _init() {
    this._setSelectedMonth(this.selected);
    this._todayMonth.set(this._getMonthInCurrentYear(this._dateAdapter.today()));
    this._yearLabel.set(this._dateAdapter.getYearName(this.activeDate));
    let monthNames = this._dateAdapter.getMonthNames("short");
    this._months.set([[0, 1, 2, 3], [4, 5, 6, 7], [8, 9, 10, 11]].map((row) => row.map((month) => this._createCellForMonth(month, monthNames[month]))));
    this._changeDetectorRef.markForCheck();
  }
  _focusActiveCell() {
    this._matCalendarBody._focusActiveCell();
  }
  _focusActiveCellAfterViewChecked() {
    this._matCalendarBody._scheduleFocusActiveCellAfterViewChecked();
  }
  _getMonthInCurrentYear(date) {
    return date && this._dateAdapter.getYear(date) == this._dateAdapter.getYear(this.activeDate) ? this._dateAdapter.getMonth(date) : null;
  }
  _getDateFromMonth(month) {
    const normalizedDate = this._dateAdapter.createDate(this._dateAdapter.getYear(this.activeDate), month, 1);
    const daysInMonth = this._dateAdapter.getNumDaysInMonth(normalizedDate);
    return this._dateAdapter.createDate(this._dateAdapter.getYear(this.activeDate), month, Math.min(this._dateAdapter.getDate(this.activeDate), daysInMonth));
  }
  _createCellForMonth(month, monthName) {
    const date = this._dateAdapter.createDate(this._dateAdapter.getYear(this.activeDate), month, 1);
    const ariaLabel = this._dateAdapter.format(date, this._dateFormats.display.monthYearA11yLabel);
    const cellClasses = this.dateClass ? this.dateClass(date, "year") : void 0;
    return new MatCalendarCell(month, monthName.toLocaleUpperCase(), ariaLabel, this._shouldEnableMonth(month), cellClasses);
  }
  _shouldEnableMonth(month) {
    const activeYear = this._dateAdapter.getYear(this.activeDate);
    if (month === void 0 || month === null || this._isYearAndMonthAfterMaxDate(activeYear, month) || this._isYearAndMonthBeforeMinDate(activeYear, month)) {
      return false;
    }
    if (!this.dateFilter) {
      return true;
    }
    const firstOfMonth = this._dateAdapter.createDate(activeYear, month, 1);
    for (let date = firstOfMonth; this._dateAdapter.getMonth(date) == month; date = this._dateAdapter.addCalendarDays(date, 1)) {
      if (this.dateFilter(date)) {
        return true;
      }
    }
    return false;
  }
  _isYearAndMonthAfterMaxDate(year, month) {
    if (this.maxDate) {
      const maxYear = this._dateAdapter.getYear(this.maxDate);
      const maxMonth = this._dateAdapter.getMonth(this.maxDate);
      return year > maxYear || year === maxYear && month > maxMonth;
    }
    return false;
  }
  _isYearAndMonthBeforeMinDate(year, month) {
    if (this.minDate) {
      const minYear = this._dateAdapter.getYear(this.minDate);
      const minMonth = this._dateAdapter.getMonth(this.minDate);
      return year < minYear || year === minYear && month < minMonth;
    }
    return false;
  }
  _isRtl() {
    return this._dir && this._dir.value === "rtl";
  }
  _setSelectedMonth(value) {
    if (value instanceof DateRange) {
      this._selectedMonth.set(this._getMonthInCurrentYear(value.start) || this._getMonthInCurrentYear(value.end));
    } else {
      this._selectedMonth.set(this._getMonthInCurrentYear(value));
    }
  }
  static \u0275fac = function MatYearView_Factory(__ngFactoryType__) {
    return new (__ngFactoryType__ || _MatYearView)();
  };
  static \u0275cmp = /* @__PURE__ */ \u0275\u0275defineComponent({
    type: _MatYearView,
    selectors: [["mat-year-view"]],
    viewQuery: function MatYearView_Query(rf, ctx) {
      if (rf & 1) {
        \u0275\u0275viewQuery(MatCalendarBody, 5);
      }
      if (rf & 2) {
        let _t = void 0;
        \u0275\u0275queryRefresh(_t = \u0275\u0275loadQuery()) && (ctx._matCalendarBody = _t.first);
      }
    },
    inputs: {
      activeDate: "activeDate",
      selected: "selected",
      minDate: "minDate",
      maxDate: "maxDate",
      dateFilter: "dateFilter",
      dateClass: "dateClass"
    },
    outputs: {
      selectedChange: "selectedChange",
      monthSelected: "monthSelected",
      activeDateChange: "activeDateChange"
    },
    exportAs: ["matYearView"],
    decls: 5,
    vars: 9,
    consts: [["role", "grid", 1, "mat-calendar-table"], ["aria-hidden", "true", 1, "mat-calendar-table-header"], ["colspan", "4", 1, "mat-calendar-table-header-divider"], ["mat-calendar-body", "", 3, "selectedValueChange", "activeDateChange", "keyup", "keydown", "label", "rows", "todayValue", "startValue", "endValue", "labelMinRequiredCells", "numCols", "cellAspectRatio", "activeCell"]],
    template: function MatYearView_Template(rf, ctx) {
      if (rf & 1) {
        \u0275\u0275elementStart(0, "table", 0)(1, "thead", 1)(2, "tr");
        \u0275\u0275element(3, "th", 2);
        \u0275\u0275elementEnd()();
        \u0275\u0275elementStart(4, "tbody", 3);
        \u0275\u0275listener("selectedValueChange", function MatYearView_Template_tbody_selectedValueChange_4_listener($event) {
          return ctx._monthSelected($event);
        })("activeDateChange", function MatYearView_Template_tbody_activeDateChange_4_listener($event) {
          return ctx._updateActiveDate($event);
        })("keyup", function MatYearView_Template_tbody_keyup_4_listener($event) {
          return ctx._handleCalendarBodyKeyup($event);
        })("keydown", function MatYearView_Template_tbody_keydown_4_listener($event) {
          return ctx._handleCalendarBodyKeydown($event);
        });
        \u0275\u0275elementEnd()();
      }
      if (rf & 2) {
        \u0275\u0275advance(4);
        \u0275\u0275property("label", ctx._yearLabel())("rows", ctx._months())("todayValue", ctx._todayMonth())("startValue", ctx._selectedMonth())("endValue", ctx._selectedMonth())("labelMinRequiredCells", 2)("numCols", 4)("cellAspectRatio", 4 / 7)("activeCell", ctx._dateAdapter.getMonth(ctx.activeDate));
      }
    },
    dependencies: [MatCalendarBody],
    encapsulation: 2
  });
};
(() => {
  (typeof ngDevMode === "undefined" || ngDevMode) && setClassMetadata(MatYearView, [{
    type: Component,
    args: [{
      selector: "mat-year-view",
      exportAs: "matYearView",
      encapsulation: ViewEncapsulation.None,
      imports: [MatCalendarBody],
      template: '<table class="mat-calendar-table" role="grid">\n  <thead aria-hidden="true" class="mat-calendar-table-header">\n    <tr><th class="mat-calendar-table-header-divider" colspan="4"></th></tr>\n  </thead>\n  <tbody mat-calendar-body\n         [label]="_yearLabel()"\n         [rows]="_months()"\n         [todayValue]="_todayMonth()!"\n         [startValue]="_selectedMonth()!"\n         [endValue]="_selectedMonth()!"\n         [labelMinRequiredCells]="2"\n         [numCols]="4"\n         [cellAspectRatio]="4 / 7"\n         [activeCell]="_dateAdapter.getMonth(activeDate)"\n         (selectedValueChange)="_monthSelected($event)"\n         (activeDateChange)="_updateActiveDate($event)"\n         (keyup)="_handleCalendarBodyKeyup($event)"\n         (keydown)="_handleCalendarBodyKeydown($event)">\n  </tbody>\n</table>\n'
    }]
  }], () => [], {
    activeDate: [{
      type: Input
    }],
    selected: [{
      type: Input
    }],
    minDate: [{
      type: Input
    }],
    maxDate: [{
      type: Input
    }],
    dateFilter: [{
      type: Input
    }],
    dateClass: [{
      type: Input
    }],
    selectedChange: [{
      type: Output
    }],
    monthSelected: [{
      type: Output
    }],
    activeDateChange: [{
      type: Output
    }],
    _matCalendarBody: [{
      type: ViewChild,
      args: [MatCalendarBody]
    }]
  });
})();
var MatCalendarHeader = class _MatCalendarHeader {
  _intl = inject(MatDatepickerIntl);
  calendar = inject(MatCalendar);
  _dateAdapter = inject(DateAdapter, {
    optional: true
  });
  _dateFormats = inject(MAT_DATE_FORMATS, {
    optional: true
  });
  _periodButtonText;
  _periodButtonDescription;
  _periodButtonLabel;
  _prevButtonLabel;
  _nextButtonLabel;
  constructor() {
    inject(_CdkPrivateStyleLoader).load(_VisuallyHiddenLoader);
    const changeDetectorRef = inject(ChangeDetectorRef);
    this._updateLabels();
    this.calendar.stateChanges.subscribe(() => {
      this._updateLabels();
      changeDetectorRef.markForCheck();
    });
  }
  get periodButtonText() {
    return this._periodButtonText;
  }
  get periodButtonDescription() {
    return this._periodButtonDescription;
  }
  get periodButtonLabel() {
    return this._periodButtonLabel;
  }
  get prevButtonLabel() {
    return this._prevButtonLabel;
  }
  get nextButtonLabel() {
    return this._nextButtonLabel;
  }
  currentPeriodClicked() {
    this.calendar.currentView = this.calendar.currentView == "month" ? "multi-year" : "month";
  }
  previousClicked() {
    if (this.previousEnabled()) {
      this.calendar.activeDate = this.calendar.currentView == "month" ? this._dateAdapter.addCalendarMonths(this.calendar.activeDate, -1) : this._dateAdapter.addCalendarYears(this.calendar.activeDate, this.calendar.currentView == "year" ? -1 : -yearsPerPage);
    }
  }
  nextClicked() {
    if (this.nextEnabled()) {
      this.calendar.activeDate = this.calendar.currentView == "month" ? this._dateAdapter.addCalendarMonths(this.calendar.activeDate, 1) : this._dateAdapter.addCalendarYears(this.calendar.activeDate, this.calendar.currentView == "year" ? 1 : yearsPerPage);
    }
  }
  previousEnabled() {
    if (!this.calendar.minDate) {
      return true;
    }
    return !this.calendar.minDate || !this._isSameView(this.calendar.activeDate, this.calendar.minDate);
  }
  nextEnabled() {
    return !this.calendar.maxDate || !this._isSameView(this.calendar.activeDate, this.calendar.maxDate);
  }
  _updateLabels() {
    const calendar = this.calendar;
    const intl = this._intl;
    const adapter = this._dateAdapter;
    if (calendar.currentView === "month") {
      this._periodButtonText = adapter.format(calendar.activeDate, this._dateFormats.display.monthYearLabel).toLocaleUpperCase();
      this._periodButtonDescription = adapter.format(calendar.activeDate, this._dateFormats.display.monthYearLabel).toLocaleUpperCase();
      this._periodButtonLabel = intl.switchToMultiYearViewLabel;
      this._prevButtonLabel = intl.prevMonthLabel;
      this._nextButtonLabel = intl.nextMonthLabel;
    } else if (calendar.currentView === "year") {
      this._periodButtonText = adapter.getYearName(calendar.activeDate);
      this._periodButtonDescription = adapter.getYearName(calendar.activeDate);
      this._periodButtonLabel = intl.switchToMonthViewLabel;
      this._prevButtonLabel = intl.prevYearLabel;
      this._nextButtonLabel = intl.nextYearLabel;
    } else {
      this._periodButtonText = intl.formatYearRange(...this._formatMinAndMaxYearLabels());
      this._periodButtonDescription = intl.formatYearRangeLabel(...this._formatMinAndMaxYearLabels());
      this._periodButtonLabel = intl.switchToMonthViewLabel;
      this._prevButtonLabel = intl.prevMultiYearLabel;
      this._nextButtonLabel = intl.nextMultiYearLabel;
    }
  }
  _isSameView(date1, date2) {
    if (this.calendar.currentView == "month") {
      return this._dateAdapter.getYear(date1) == this._dateAdapter.getYear(date2) && this._dateAdapter.getMonth(date1) == this._dateAdapter.getMonth(date2);
    }
    if (this.calendar.currentView == "year") {
      return this._dateAdapter.getYear(date1) == this._dateAdapter.getYear(date2);
    }
    return isSameMultiYearView(this._dateAdapter, date1, date2, this.calendar.minDate, this.calendar.maxDate);
  }
  _formatMinAndMaxYearLabels() {
    const activeYear = this._dateAdapter.getYear(this.calendar.activeDate);
    const minYearOfPage = activeYear - getActiveOffset(this._dateAdapter, this.calendar.activeDate, this.calendar.minDate, this.calendar.maxDate);
    const maxYearOfPage = minYearOfPage + yearsPerPage - 1;
    const minYearLabel = this._dateAdapter.getYearName(this._dateAdapter.createDate(minYearOfPage, 0, 1));
    const maxYearLabel = this._dateAdapter.getYearName(this._dateAdapter.createDate(maxYearOfPage, 0, 1));
    return [minYearLabel, maxYearLabel];
  }
  _periodButtonLabelId = inject(_IdGenerator).getId("mat-calendar-period-label-");
  static \u0275fac = function MatCalendarHeader_Factory(__ngFactoryType__) {
    return new (__ngFactoryType__ || _MatCalendarHeader)();
  };
  static \u0275cmp = /* @__PURE__ */ (function() {
    const _c05 = ["*"];
    return /* @__PURE__ */ \u0275\u0275defineComponent({
      type: _MatCalendarHeader,
      selectors: [["mat-calendar-header"]],
      exportAs: ["matCalendarHeader"],
      ngContentSelectors: _c05,
      decls: 17,
      vars: 13,
      consts: [[1, "mat-calendar-header"], [1, "mat-calendar-controls"], ["aria-live", "polite", 1, "cdk-visually-hidden", 3, "id"], ["matButton", "", "type", "button", 1, "mat-calendar-period-button", 3, "click"], ["aria-hidden", "true"], ["viewBox", "0 0 10 5", "focusable", "false", "aria-hidden", "true", 1, "mat-calendar-arrow"], ["points", "0,0 5,5 10,0"], [1, "mat-calendar-spacer"], ["matIconButton", "", "type", "button", "disabledInteractive", "", 1, "mat-calendar-previous-button", 3, "click", "disabled", "matTooltip"], ["viewBox", "0 0 24 24", "focusable", "false", "aria-hidden", "true"], ["d", "M15.41 7.41L14 6l-6 6 6 6 1.41-1.41L10.83 12z"], ["matIconButton", "", "type", "button", "disabledInteractive", "", 1, "mat-calendar-next-button", 3, "click", "disabled", "matTooltip"], ["d", "M10 6L8.59 7.41 13.17 12l-4.58 4.59L10 18l6-6z"]],
      template: function MatCalendarHeader_Template(rf, ctx) {
        if (rf & 1) {
          \u0275\u0275projectionDef();
          \u0275\u0275elementStart(0, "div", 0)(1, "div", 1)(2, "span", 2);
          \u0275\u0275text(3);
          \u0275\u0275elementEnd();
          \u0275\u0275elementStart(4, "button", 3);
          \u0275\u0275listener("click", function MatCalendarHeader_Template_button_click_4_listener() {
            return ctx.currentPeriodClicked();
          });
          \u0275\u0275elementStart(5, "span", 4);
          \u0275\u0275text(6);
          \u0275\u0275elementEnd();
          \u0275\u0275namespaceSVG();
          \u0275\u0275elementStart(7, "svg", 5);
          \u0275\u0275element(8, "polygon", 6);
          \u0275\u0275elementEnd()();
          \u0275\u0275namespaceHTML();
          \u0275\u0275element(9, "div", 7);
          \u0275\u0275projection(10);
          \u0275\u0275elementStart(11, "button", 8);
          \u0275\u0275listener("click", function MatCalendarHeader_Template_button_click_11_listener() {
            return ctx.previousClicked();
          });
          \u0275\u0275namespaceSVG();
          \u0275\u0275elementStart(12, "svg", 9);
          \u0275\u0275element(13, "path", 10);
          \u0275\u0275elementEnd()();
          \u0275\u0275namespaceHTML();
          \u0275\u0275elementStart(14, "button", 11);
          \u0275\u0275listener("click", function MatCalendarHeader_Template_button_click_14_listener() {
            return ctx.nextClicked();
          });
          \u0275\u0275namespaceSVG();
          \u0275\u0275elementStart(15, "svg", 9);
          \u0275\u0275element(16, "path", 12);
          \u0275\u0275elementEnd()()()();
        }
        if (rf & 2) {
          \u0275\u0275advance(2);
          \u0275\u0275property("id", ctx._periodButtonLabelId);
          \u0275\u0275advance();
          \u0275\u0275textInterpolate(ctx.periodButtonDescription);
          \u0275\u0275advance();
          \u0275\u0275attribute("aria-label", ctx.periodButtonLabel)("aria-describedby", ctx._periodButtonLabelId);
          \u0275\u0275advance(2);
          \u0275\u0275textInterpolate(ctx.periodButtonText);
          \u0275\u0275advance();
          \u0275\u0275classProp("mat-calendar-invert", ctx.calendar.currentView !== "month");
          \u0275\u0275advance(4);
          \u0275\u0275property("disabled", !ctx.previousEnabled())("matTooltip", ctx.prevButtonLabel);
          \u0275\u0275attribute("aria-label", ctx.prevButtonLabel);
          \u0275\u0275advance(3);
          \u0275\u0275property("disabled", !ctx.nextEnabled())("matTooltip", ctx.nextButtonLabel);
          \u0275\u0275attribute("aria-label", ctx.nextButtonLabel);
        }
      },
      dependencies: [MatButton, MatIconButton, MatTooltip],
      encapsulation: 2
    });
  })();
};
(() => {
  (typeof ngDevMode === "undefined" || ngDevMode) && setClassMetadata(MatCalendarHeader, [{
    type: Component,
    args: [{
      selector: "mat-calendar-header",
      exportAs: "matCalendarHeader",
      encapsulation: ViewEncapsulation.None,
      imports: [MatButton, MatIconButton, MatTooltip],
      template: `<div class="mat-calendar-header">
  <div class="mat-calendar-controls">
    <!-- [Firefox Issue: https://bugzilla.mozilla.org/show_bug.cgi?id=1880533]
      Relocated label next to related button and made visually hidden via cdk-visually-hidden
      to enable label to appear in a11y tree for SR when using Firefox -->
    <span [id]="_periodButtonLabelId" class="cdk-visually-hidden" aria-live="polite">{{periodButtonDescription}}</span>
    <button matButton type="button" class="mat-calendar-period-button"
            (click)="currentPeriodClicked()" [attr.aria-label]="periodButtonLabel"
            [attr.aria-describedby]="_periodButtonLabelId">
      <span aria-hidden="true">{{periodButtonText}}</span>
      <svg class="mat-calendar-arrow" [class.mat-calendar-invert]="calendar.currentView !== 'month'"
           viewBox="0 0 10 5" focusable="false" aria-hidden="true">
           <polygon points="0,0 5,5 10,0"/>
      </svg>
    </button>

    <div class="mat-calendar-spacer"></div>

    <ng-content />

    <button matIconButton type="button" class="mat-calendar-previous-button"
            [disabled]="!previousEnabled()" (click)="previousClicked()"
            [matTooltip]="prevButtonLabel" [attr.aria-label]="prevButtonLabel" disabledInteractive>
      <svg viewBox="0 0 24 24" focusable="false" aria-hidden="true">
        <path d="M15.41 7.41L14 6l-6 6 6 6 1.41-1.41L10.83 12z"/>
       </svg>
    </button>

    <button matIconButton type="button" class="mat-calendar-next-button"
            [disabled]="!nextEnabled()" (click)="nextClicked()"
            [matTooltip]="nextButtonLabel" [attr.aria-label]="nextButtonLabel" disabledInteractive>
      <svg viewBox="0 0 24 24" focusable="false" aria-hidden="true">
        <path d="M10 6L8.59 7.41 13.17 12l-4.58 4.59L10 18l6-6z"/>
      </svg>
    </button>
  </div>
</div>
`
    }]
  }], () => [], null);
})();
var MatCalendar = class _MatCalendar {
  _dateAdapter = inject(DateAdapter, {
    optional: true
  });
  _dateFormats = inject(MAT_DATE_FORMATS, {
    optional: true
  });
  _changeDetectorRef = inject(ChangeDetectorRef);
  _elementRef = inject(ElementRef);
  headerComponent;
  _calendarHeaderPortal;
  _intlChanges;
  _moveFocusOnNextTick = false;
  get startAt() {
    return this._startAt;
  }
  set startAt(value) {
    this._startAt = this._dateAdapter.getValidDateOrNull(this._dateAdapter.deserialize(value));
  }
  _startAt = null;
  startView = "month";
  get selected() {
    return this._selected;
  }
  set selected(value) {
    if (value instanceof DateRange) {
      this._selected = value;
    } else {
      this._selected = this._dateAdapter.getValidDateOrNull(this._dateAdapter.deserialize(value));
    }
  }
  _selected = null;
  get minDate() {
    return this._minDate;
  }
  set minDate(value) {
    this._minDate = this._dateAdapter.getValidDateOrNull(this._dateAdapter.deserialize(value));
  }
  _minDate = null;
  get maxDate() {
    return this._maxDate;
  }
  set maxDate(value) {
    this._maxDate = this._dateAdapter.getValidDateOrNull(this._dateAdapter.deserialize(value));
  }
  _maxDate = null;
  dateFilter;
  dateClass;
  comparisonStart = null;
  comparisonEnd = null;
  startDateAccessibleName = null;
  endDateAccessibleName = null;
  selectedChange = new EventEmitter();
  yearSelected = new EventEmitter();
  monthSelected = new EventEmitter();
  viewChanged = new EventEmitter(true);
  _userSelection = new EventEmitter();
  _userDragDrop = new EventEmitter();
  monthView;
  yearView;
  multiYearView;
  get activeDate() {
    return this._clampedActiveDate;
  }
  set activeDate(value) {
    this._clampedActiveDate = this._dateAdapter.clampDate(value, this.minDate, this.maxDate);
    this.stateChanges.next();
    this._changeDetectorRef.markForCheck();
  }
  _clampedActiveDate;
  get currentView() {
    return this._currentView;
  }
  set currentView(value) {
    const viewChangedResult = this._currentView !== value ? value : null;
    this._currentView = value;
    this._moveFocusOnNextTick = true;
    this._changeDetectorRef.markForCheck();
    if (viewChangedResult) {
      this.stateChanges.next();
      this.viewChanged.emit(viewChangedResult);
    }
  }
  _currentView;
  _activeDrag = null;
  stateChanges = new Subject();
  constructor() {
    if (typeof ngDevMode === "undefined" || ngDevMode) {
      if (!this._dateAdapter) {
        throw createMissingDateImplError("DateAdapter");
      }
      if (!this._dateFormats) {
        throw createMissingDateImplError("MAT_DATE_FORMATS");
      }
    }
    this._intlChanges = inject(MatDatepickerIntl).changes.subscribe(() => {
      this._changeDetectorRef.markForCheck();
      this.stateChanges.next();
    });
  }
  ngAfterContentInit() {
    this._calendarHeaderPortal = new ComponentPortal(this.headerComponent || MatCalendarHeader);
    this.activeDate = this.startAt || this._dateAdapter.today();
    this._currentView = this.startView;
  }
  ngAfterViewChecked() {
    if (this._moveFocusOnNextTick) {
      this._moveFocusOnNextTick = false;
      this.focusActiveCell();
    }
  }
  ngOnDestroy() {
    this._intlChanges.unsubscribe();
    this.stateChanges.complete();
  }
  ngOnChanges(changes) {
    const minDateChange = changes["minDate"] && !this._dateAdapter.sameDate(changes["minDate"].previousValue, changes["minDate"].currentValue) ? changes["minDate"] : void 0;
    const maxDateChange = changes["maxDate"] && !this._dateAdapter.sameDate(changes["maxDate"].previousValue, changes["maxDate"].currentValue) ? changes["maxDate"] : void 0;
    const changeRequiringRerender = minDateChange || maxDateChange || changes["dateFilter"];
    if (changeRequiringRerender && !changeRequiringRerender.firstChange) {
      const view = this._getCurrentViewComponent();
      if (view) {
        if (this._elementRef.nativeElement.contains(_getFocusedElementPierceShadowDom())) {
          this._moveFocusOnNextTick = true;
        }
        this._changeDetectorRef.detectChanges();
        view._init();
      }
    }
    this.stateChanges.next();
  }
  focusActiveCell() {
    this._getCurrentViewComponent()?._focusActiveCell(false);
  }
  updateTodaysDate() {
    this._getCurrentViewComponent()?._init();
  }
  _dateSelected(event) {
    const date = event.value;
    if (this.selected instanceof DateRange || date && !this._dateAdapter.sameDate(date, this.selected)) {
      this.selectedChange.emit(date);
    }
    this._userSelection.emit(event);
  }
  _yearSelectedInMultiYearView(normalizedYear) {
    this.yearSelected.emit(normalizedYear);
  }
  _monthSelectedInYearView(normalizedMonth) {
    this.monthSelected.emit(normalizedMonth);
  }
  _goToDateInView(date, view) {
    this.activeDate = date;
    this.currentView = view;
  }
  _dragStarted(event) {
    this._activeDrag = event;
  }
  _dragEnded(event) {
    if (!this._activeDrag) return;
    if (event.value) {
      this._userDragDrop.emit(event);
    }
    this._activeDrag = null;
  }
  _getCurrentViewComponent() {
    return this.monthView || this.yearView || this.multiYearView;
  }
  static \u0275fac = function MatCalendar_Factory(__ngFactoryType__) {
    return new (__ngFactoryType__ || _MatCalendar)();
  };
  static \u0275cmp = (function() {
    function MatCalendar_ng_template_0_Template(rf, ctx) {
    }
    function MatCalendar_Case_2_Template(rf, ctx) {
      if (rf & 1) {
        const _r1 = \u0275\u0275getCurrentView();
        \u0275\u0275elementStart(0, "mat-month-view", 4);
        \u0275\u0275twoWayListener("activeDateChange", function MatCalendar_Case_2_Template_mat_month_view_activeDateChange_0_listener($event) {
          \u0275\u0275restoreView(_r1);
          const ctx_r1 = \u0275\u0275nextContext();
          \u0275\u0275twoWayBindingSet(ctx_r1.activeDate, $event) || (ctx_r1.activeDate = $event);
          return \u0275\u0275resetView($event);
        });
        \u0275\u0275listener("_userSelection", function MatCalendar_Case_2_Template_mat_month_view__userSelection_0_listener($event) {
          \u0275\u0275restoreView(_r1);
          const ctx_r1 = \u0275\u0275nextContext();
          return \u0275\u0275resetView(ctx_r1._dateSelected($event));
        })("dragStarted", function MatCalendar_Case_2_Template_mat_month_view_dragStarted_0_listener($event) {
          \u0275\u0275restoreView(_r1);
          const ctx_r1 = \u0275\u0275nextContext();
          return \u0275\u0275resetView(ctx_r1._dragStarted($event));
        })("dragEnded", function MatCalendar_Case_2_Template_mat_month_view_dragEnded_0_listener($event) {
          \u0275\u0275restoreView(_r1);
          const ctx_r1 = \u0275\u0275nextContext();
          return \u0275\u0275resetView(ctx_r1._dragEnded($event));
        });
        \u0275\u0275elementEnd();
      }
      if (rf & 2) {
        const ctx_r1 = \u0275\u0275nextContext();
        \u0275\u0275twoWayProperty("activeDate", ctx_r1.activeDate);
        \u0275\u0275property("selected", ctx_r1.selected)("dateFilter", ctx_r1.dateFilter)("maxDate", ctx_r1.maxDate)("minDate", ctx_r1.minDate)("dateClass", ctx_r1.dateClass)("comparisonStart", ctx_r1.comparisonStart)("comparisonEnd", ctx_r1.comparisonEnd)("startDateAccessibleName", ctx_r1.startDateAccessibleName)("endDateAccessibleName", ctx_r1.endDateAccessibleName)("activeDrag", ctx_r1._activeDrag);
      }
    }
    function MatCalendar_Case_3_Template(rf, ctx) {
      if (rf & 1) {
        const _r3 = \u0275\u0275getCurrentView();
        \u0275\u0275elementStart(0, "mat-year-view", 5);
        \u0275\u0275twoWayListener("activeDateChange", function MatCalendar_Case_3_Template_mat_year_view_activeDateChange_0_listener($event) {
          \u0275\u0275restoreView(_r3);
          const ctx_r1 = \u0275\u0275nextContext();
          \u0275\u0275twoWayBindingSet(ctx_r1.activeDate, $event) || (ctx_r1.activeDate = $event);
          return \u0275\u0275resetView($event);
        });
        \u0275\u0275listener("monthSelected", function MatCalendar_Case_3_Template_mat_year_view_monthSelected_0_listener($event) {
          \u0275\u0275restoreView(_r3);
          const ctx_r1 = \u0275\u0275nextContext();
          return \u0275\u0275resetView(ctx_r1._monthSelectedInYearView($event));
        })("selectedChange", function MatCalendar_Case_3_Template_mat_year_view_selectedChange_0_listener($event) {
          \u0275\u0275restoreView(_r3);
          const ctx_r1 = \u0275\u0275nextContext();
          return \u0275\u0275resetView(ctx_r1._goToDateInView($event, "month"));
        });
        \u0275\u0275elementEnd();
      }
      if (rf & 2) {
        const ctx_r1 = \u0275\u0275nextContext();
        \u0275\u0275twoWayProperty("activeDate", ctx_r1.activeDate);
        \u0275\u0275property("selected", ctx_r1.selected)("dateFilter", ctx_r1.dateFilter)("maxDate", ctx_r1.maxDate)("minDate", ctx_r1.minDate)("dateClass", ctx_r1.dateClass);
      }
    }
    function MatCalendar_Case_4_Template(rf, ctx) {
      if (rf & 1) {
        const _r4 = \u0275\u0275getCurrentView();
        \u0275\u0275elementStart(0, "mat-multi-year-view", 6);
        \u0275\u0275twoWayListener("activeDateChange", function MatCalendar_Case_4_Template_mat_multi_year_view_activeDateChange_0_listener($event) {
          \u0275\u0275restoreView(_r4);
          const ctx_r1 = \u0275\u0275nextContext();
          \u0275\u0275twoWayBindingSet(ctx_r1.activeDate, $event) || (ctx_r1.activeDate = $event);
          return \u0275\u0275resetView($event);
        });
        \u0275\u0275listener("yearSelected", function MatCalendar_Case_4_Template_mat_multi_year_view_yearSelected_0_listener($event) {
          \u0275\u0275restoreView(_r4);
          const ctx_r1 = \u0275\u0275nextContext();
          return \u0275\u0275resetView(ctx_r1._yearSelectedInMultiYearView($event));
        })("selectedChange", function MatCalendar_Case_4_Template_mat_multi_year_view_selectedChange_0_listener($event) {
          \u0275\u0275restoreView(_r4);
          const ctx_r1 = \u0275\u0275nextContext();
          return \u0275\u0275resetView(ctx_r1._goToDateInView($event, "year"));
        });
        \u0275\u0275elementEnd();
      }
      if (rf & 2) {
        const ctx_r1 = \u0275\u0275nextContext();
        \u0275\u0275twoWayProperty("activeDate", ctx_r1.activeDate);
        \u0275\u0275property("selected", ctx_r1.selected)("dateFilter", ctx_r1.dateFilter)("maxDate", ctx_r1.maxDate)("minDate", ctx_r1.minDate)("dateClass", ctx_r1.dateClass);
      }
    }
    return /* @__PURE__ */ \u0275\u0275defineComponent({
      type: _MatCalendar,
      selectors: [["mat-calendar"]],
      viewQuery: function MatCalendar_Query(rf, ctx) {
        if (rf & 1) {
          \u0275\u0275viewQuery(MatMonthView, 5)(MatYearView, 5)(MatMultiYearView, 5);
        }
        if (rf & 2) {
          let _t = void 0;
          \u0275\u0275queryRefresh(_t = \u0275\u0275loadQuery()) && (ctx.monthView = _t.first);
          \u0275\u0275queryRefresh(_t = \u0275\u0275loadQuery()) && (ctx.yearView = _t.first);
          \u0275\u0275queryRefresh(_t = \u0275\u0275loadQuery()) && (ctx.multiYearView = _t.first);
        }
      },
      hostAttrs: [1, "mat-calendar"],
      inputs: {
        headerComponent: "headerComponent",
        startAt: "startAt",
        startView: "startView",
        selected: "selected",
        minDate: "minDate",
        maxDate: "maxDate",
        dateFilter: "dateFilter",
        dateClass: "dateClass",
        comparisonStart: "comparisonStart",
        comparisonEnd: "comparisonEnd",
        startDateAccessibleName: "startDateAccessibleName",
        endDateAccessibleName: "endDateAccessibleName"
      },
      outputs: {
        selectedChange: "selectedChange",
        yearSelected: "yearSelected",
        monthSelected: "monthSelected",
        viewChanged: "viewChanged",
        _userSelection: "_userSelection",
        _userDragDrop: "_userDragDrop"
      },
      exportAs: ["matCalendar"],
      features: [\u0275\u0275ProvidersFeature([MAT_SINGLE_DATE_SELECTION_MODEL_PROVIDER]), \u0275\u0275NgOnChangesFeature],
      decls: 5,
      vars: 2,
      consts: [[3, "cdkPortalOutlet"], ["cdkMonitorSubtreeFocus", "", "tabindex", "-1", 1, "mat-calendar-content"], [3, "activeDate", "selected", "dateFilter", "maxDate", "minDate", "dateClass", "comparisonStart", "comparisonEnd", "startDateAccessibleName", "endDateAccessibleName", "activeDrag"], [3, "activeDate", "selected", "dateFilter", "maxDate", "minDate", "dateClass"], [3, "activeDateChange", "_userSelection", "dragStarted", "dragEnded", "activeDate", "selected", "dateFilter", "maxDate", "minDate", "dateClass", "comparisonStart", "comparisonEnd", "startDateAccessibleName", "endDateAccessibleName", "activeDrag"], [3, "activeDateChange", "monthSelected", "selectedChange", "activeDate", "selected", "dateFilter", "maxDate", "minDate", "dateClass"], [3, "activeDateChange", "yearSelected", "selectedChange", "activeDate", "selected", "dateFilter", "maxDate", "minDate", "dateClass"]],
      template: function MatCalendar_Template(rf, ctx) {
        if (rf & 1) {
          \u0275\u0275template(0, MatCalendar_ng_template_0_Template, 0, 0, "ng-template", 0);
          \u0275\u0275elementStart(1, "div", 1);
          \u0275\u0275conditionalCreate(2, MatCalendar_Case_2_Template, 1, 11, "mat-month-view", 2)(3, MatCalendar_Case_3_Template, 1, 6, "mat-year-view", 3)(4, MatCalendar_Case_4_Template, 1, 6, "mat-multi-year-view", 3);
          \u0275\u0275elementEnd();
        }
        if (rf & 2) {
          let tmp_1_0 = void 0;
          \u0275\u0275property("cdkPortalOutlet", ctx._calendarHeaderPortal);
          \u0275\u0275advance(2);
          \u0275\u0275conditional((tmp_1_0 = ctx.currentView) === "month" ? 2 : tmp_1_0 === "year" ? 3 : tmp_1_0 === "multi-year" ? 4 : -1);
        }
      },
      dependencies: [CdkPortalOutlet, CdkMonitorFocus, MatMonthView, MatYearView, MatMultiYearView],
      styles: ['.mat-calendar {\n  display: block;\n  line-height: normal;\n  font-family: var(--%NS%mat-datepicker-calendar-text-font, var(--%NS%mat-sys-body-medium-font));\n  font-size: var(--%NS%mat-datepicker-calendar-text-size, var(--%NS%mat-sys-body-medium-size));\n}\n\n.mat-calendar-header {\n  padding: 8px 8px 0 8px;\n}\n\n.mat-calendar-content {\n  padding: 0 8px 8px 8px;\n  outline: none;\n}\n\n.mat-calendar-controls {\n  display: flex;\n  align-items: center;\n  margin: 5% calc(4.7142857143% - 16px);\n}\n\n.mat-calendar-spacer {\n  flex: 1 1 auto;\n}\n\nbutton.mat-calendar-period-button {\n  min-width: 0;\n  margin: 0 8px;\n  font-size: var(--%NS%mat-datepicker-calendar-period-button-text-size, var(--%NS%mat-sys-title-small-size));\n  font-weight: var(--%NS%mat-datepicker-calendar-period-button-text-weight, var(--%NS%mat-sys-title-small-weight));\n  --%NS%mat-button-text-label-text-color: var(--%NS%mat-datepicker-calendar-period-button-text-color, var(--%NS%mat-sys-on-surface-variant));\n}\n\n.mat-calendar-arrow {\n  display: inline-block;\n  width: 10px;\n  height: 5px;\n  margin: 0 0 0 5px;\n  vertical-align: middle;\n  fill: var(--%NS%mat-datepicker-calendar-period-button-icon-color, var(--%NS%mat-sys-on-surface-variant));\n}\n.mat-calendar-arrow.mat-calendar-invert {\n  transform: rotate(180deg);\n}\n[dir=rtl] .mat-calendar-arrow {\n  margin: 0 5px 0 0;\n}\n@media (forced-colors: active) {\n  .mat-calendar-arrow {\n    fill: CanvasText;\n  }\n}\n\n.mat-datepicker-content .mat-calendar-previous-button:not(.mat-mdc-button-disabled),\n.mat-datepicker-content .mat-calendar-next-button:not(.mat-mdc-button-disabled) {\n  color: var(--%NS%mat-datepicker-calendar-navigation-button-icon-color, var(--%NS%mat-sys-on-surface-variant));\n}\n[dir=rtl] .mat-calendar-previous-button,\n[dir=rtl] .mat-calendar-next-button {\n  transform: rotate(180deg);\n}\n\n.mat-calendar-table {\n  border-spacing: 0;\n  border-collapse: collapse;\n  width: 100%;\n}\n\n.mat-calendar-table-header th {\n  text-align: center;\n  padding: 0 0 8px 0;\n  color: var(--%NS%mat-datepicker-calendar-header-text-color, var(--%NS%mat-sys-on-surface-variant));\n  font-size: var(--%NS%mat-datepicker-calendar-header-text-size, var(--%NS%mat-sys-title-small-size));\n  font-weight: var(--%NS%mat-datepicker-calendar-header-text-weight, var(--%NS%mat-sys-title-small-weight));\n}\n\n.mat-calendar-table-header-divider {\n  position: relative;\n  height: 1px;\n}\n.mat-calendar-table-header-divider::after {\n  content: "";\n  position: absolute;\n  top: 0;\n  left: -8px;\n  right: -8px;\n  height: 1px;\n  background: var(--%NS%mat-datepicker-calendar-header-divider-color, transparent);\n}\n\n.mat-calendar-body-cell-content::before {\n  margin: calc(calc(var(--%NS%mat-focus-indicator-border-width, 3px) + 3px) * -1);\n}\n\n.mat-calendar-body-cell:focus-visible .mat-focus-indicator::before {\n  content: "";\n}\n'],
      encapsulation: 2
    });
  })();
};
(() => {
  (typeof ngDevMode === "undefined" || ngDevMode) && setClassMetadata(MatCalendar, [{
    type: Component,
    args: [{
      selector: "mat-calendar",
      host: {
        "class": "mat-calendar"
      },
      exportAs: "matCalendar",
      encapsulation: ViewEncapsulation.None,
      providers: [MAT_SINGLE_DATE_SELECTION_MODEL_PROVIDER],
      imports: [CdkPortalOutlet, CdkMonitorFocus, MatMonthView, MatYearView, MatMultiYearView],
      template: `<ng-template [cdkPortalOutlet]="_calendarHeaderPortal" />

<div class="mat-calendar-content" cdkMonitorSubtreeFocus tabindex="-1">
  @switch (currentView) {
    @case ('month') {
        <mat-month-view [(activeDate)]="activeDate"
            [selected]="selected"
            [dateFilter]="dateFilter"
            [maxDate]="maxDate"
            [minDate]="minDate"
            [dateClass]="dateClass"
            [comparisonStart]="comparisonStart"
            [comparisonEnd]="comparisonEnd"
            [startDateAccessibleName]="startDateAccessibleName"
            [endDateAccessibleName]="endDateAccessibleName"
            (_userSelection)="_dateSelected($event)"
            (dragStarted)="_dragStarted($event)"
            (dragEnded)="_dragEnded($event)"
            [activeDrag]="_activeDrag" />
    }

    @case ('year') {
        <mat-year-view [(activeDate)]="activeDate"
            [selected]="selected"
            [dateFilter]="dateFilter"
            [maxDate]="maxDate"
            [minDate]="minDate"
            [dateClass]="dateClass"
            (monthSelected)="_monthSelectedInYearView($event)"
            (selectedChange)="_goToDateInView($event, 'month')" />
    }

    @case ('multi-year') {
        <mat-multi-year-view [(activeDate)]="activeDate"
            [selected]="selected"
            [dateFilter]="dateFilter"
            [maxDate]="maxDate"
            [minDate]="minDate"
            [dateClass]="dateClass"
            (yearSelected)="_yearSelectedInMultiYearView($event)"
            (selectedChange)="_goToDateInView($event, 'year')" />
    }
  }
</div>
`,
      styles: ['.mat-calendar {\n  display: block;\n  line-height: normal;\n  font-family: var(--mat-datepicker-calendar-text-font, var(--mat-sys-body-medium-font));\n  font-size: var(--mat-datepicker-calendar-text-size, var(--mat-sys-body-medium-size));\n}\n\n.mat-calendar-header {\n  padding: 8px 8px 0 8px;\n}\n\n.mat-calendar-content {\n  padding: 0 8px 8px 8px;\n  outline: none;\n}\n\n.mat-calendar-controls {\n  display: flex;\n  align-items: center;\n  margin: 5% calc(4.7142857143% - 16px);\n}\n\n.mat-calendar-spacer {\n  flex: 1 1 auto;\n}\n\nbutton.mat-calendar-period-button {\n  min-width: 0;\n  margin: 0 8px;\n  font-size: var(--mat-datepicker-calendar-period-button-text-size, var(--mat-sys-title-small-size));\n  font-weight: var(--mat-datepicker-calendar-period-button-text-weight, var(--mat-sys-title-small-weight));\n  --mat-button-text-label-text-color: var(--mat-datepicker-calendar-period-button-text-color, var(--mat-sys-on-surface-variant));\n}\n\n.mat-calendar-arrow {\n  display: inline-block;\n  width: 10px;\n  height: 5px;\n  margin: 0 0 0 5px;\n  vertical-align: middle;\n  fill: var(--mat-datepicker-calendar-period-button-icon-color, var(--mat-sys-on-surface-variant));\n}\n.mat-calendar-arrow.mat-calendar-invert {\n  transform: rotate(180deg);\n}\n[dir=rtl] .mat-calendar-arrow {\n  margin: 0 5px 0 0;\n}\n@media (forced-colors: active) {\n  .mat-calendar-arrow {\n    fill: CanvasText;\n  }\n}\n\n.mat-datepicker-content .mat-calendar-previous-button:not(.mat-mdc-button-disabled),\n.mat-datepicker-content .mat-calendar-next-button:not(.mat-mdc-button-disabled) {\n  color: var(--mat-datepicker-calendar-navigation-button-icon-color, var(--mat-sys-on-surface-variant));\n}\n[dir=rtl] .mat-calendar-previous-button,\n[dir=rtl] .mat-calendar-next-button {\n  transform: rotate(180deg);\n}\n\n.mat-calendar-table {\n  border-spacing: 0;\n  border-collapse: collapse;\n  width: 100%;\n}\n\n.mat-calendar-table-header th {\n  text-align: center;\n  padding: 0 0 8px 0;\n  color: var(--mat-datepicker-calendar-header-text-color, var(--mat-sys-on-surface-variant));\n  font-size: var(--mat-datepicker-calendar-header-text-size, var(--mat-sys-title-small-size));\n  font-weight: var(--mat-datepicker-calendar-header-text-weight, var(--mat-sys-title-small-weight));\n}\n\n.mat-calendar-table-header-divider {\n  position: relative;\n  height: 1px;\n}\n.mat-calendar-table-header-divider::after {\n  content: "";\n  position: absolute;\n  top: 0;\n  left: -8px;\n  right: -8px;\n  height: 1px;\n  background: var(--mat-datepicker-calendar-header-divider-color, transparent);\n}\n\n.mat-calendar-body-cell-content::before {\n  margin: calc(calc(var(--mat-focus-indicator-border-width, 3px) + 3px) * -1);\n}\n\n.mat-calendar-body-cell:focus-visible .mat-focus-indicator::before {\n  content: "";\n}\n']
    }]
  }], () => [], {
    headerComponent: [{
      type: Input
    }],
    startAt: [{
      type: Input
    }],
    startView: [{
      type: Input
    }],
    selected: [{
      type: Input
    }],
    minDate: [{
      type: Input
    }],
    maxDate: [{
      type: Input
    }],
    dateFilter: [{
      type: Input
    }],
    dateClass: [{
      type: Input
    }],
    comparisonStart: [{
      type: Input
    }],
    comparisonEnd: [{
      type: Input
    }],
    startDateAccessibleName: [{
      type: Input
    }],
    endDateAccessibleName: [{
      type: Input
    }],
    selectedChange: [{
      type: Output
    }],
    yearSelected: [{
      type: Output
    }],
    monthSelected: [{
      type: Output
    }],
    viewChanged: [{
      type: Output
    }],
    _userSelection: [{
      type: Output
    }],
    _userDragDrop: [{
      type: Output
    }],
    monthView: [{
      type: ViewChild,
      args: [MatMonthView]
    }],
    yearView: [{
      type: ViewChild,
      args: [MatYearView]
    }],
    multiYearView: [{
      type: ViewChild,
      args: [MatMultiYearView]
    }]
  });
})();
var MAT_DATEPICKER_SCROLL_STRATEGY = new InjectionToken("mat-datepicker-scroll-strategy", {
  providedIn: "root",
  factory: () => {
    const injector = inject(Injector);
    return () => createRepositionScrollStrategy(injector);
  }
});
var MatDatepickerContent = class _MatDatepickerContent {
  _elementRef = inject(ElementRef);
  _animationsDisabled = _animationsDisabled();
  _changeDetectorRef = inject(ChangeDetectorRef);
  _globalModel = inject(MatDateSelectionModel);
  _dateAdapter = inject(DateAdapter);
  _ngZone = inject(NgZone);
  _rangeSelectionStrategy = inject(MAT_DATE_RANGE_SELECTION_STRATEGY, {
    optional: true
  });
  _stateChanges;
  _model;
  _eventCleanups;
  _animationFallback;
  _calendar;
  color;
  datepicker;
  comparisonStart = null;
  comparisonEnd = null;
  startDateAccessibleName = null;
  endDateAccessibleName = null;
  _isAbove = false;
  _animationDone = new Subject();
  _isAnimating = false;
  _closeButtonText;
  _closeButtonFocused = false;
  _actionsPortal = null;
  _dialogLabelId = null;
  constructor() {
    inject(_CdkPrivateStyleLoader).load(_VisuallyHiddenLoader);
    this._closeButtonText = inject(MatDatepickerIntl).closeCalendarLabel;
    if (!this._animationsDisabled) {
      const element = this._elementRef.nativeElement;
      const renderer = inject(Renderer2);
      this._eventCleanups = this._ngZone.runOutsideAngular(() => [renderer.listen(element, "animationstart", this._handleAnimationEvent), renderer.listen(element, "animationend", this._handleAnimationEvent), renderer.listen(element, "animationcancel", this._handleAnimationEvent)]);
    }
  }
  ngAfterViewInit() {
    this._stateChanges = this.datepicker.stateChanges.subscribe(() => {
      this._changeDetectorRef.markForCheck();
    });
    this._calendar.focusActiveCell();
  }
  ngOnDestroy() {
    clearTimeout(this._animationFallback);
    this._eventCleanups?.forEach((cleanup) => cleanup());
    this._stateChanges?.unsubscribe();
    this._animationDone.complete();
  }
  _handleUserSelection(event) {
    const selection = this._model.selection;
    const value = event.value;
    const isRange = selection instanceof DateRange;
    if (isRange && this._rangeSelectionStrategy) {
      const newSelection = this._rangeSelectionStrategy.selectionFinished(value, selection, event.event);
      this._model.updateSelection(newSelection, this);
    } else if (value && (isRange || !this._dateAdapter.sameDate(value, selection))) {
      this._model.add(value);
    }
    if ((!this._model || this._model.isComplete()) && !this._actionsPortal) {
      this.datepicker.close();
    }
  }
  _handleUserDragDrop(event) {
    this._model.updateSelection(event.value, this);
  }
  _startExitAnimation() {
    this._elementRef.nativeElement.classList.add("mat-datepicker-content-exit");
    if (this._animationsDisabled) {
      this._animationDone.next();
    } else {
      clearTimeout(this._animationFallback);
      this._animationFallback = setTimeout(() => {
        if (!this._isAnimating) {
          this._animationDone.next();
        }
      }, 200);
    }
  }
  _handleAnimationEvent = (event) => {
    const element = this._elementRef.nativeElement;
    if (event.target !== element || !event.animationName.startsWith("_mat-datepicker-content")) {
      return;
    }
    clearTimeout(this._animationFallback);
    this._isAnimating = event.type === "animationstart";
    element.classList.toggle("mat-datepicker-content-animating", this._isAnimating);
    if (!this._isAnimating) {
      this._animationDone.next();
    }
  };
  _getSelected() {
    return this._model.selection;
  }
  _applyPendingSelection() {
    if (this._model !== this._globalModel) {
      this._globalModel.updateSelection(this._model.selection, this);
    }
  }
  _assignActions(portal, forceRerender) {
    this._model = portal ? this._globalModel.clone() : this._globalModel;
    this._actionsPortal = portal;
    if (forceRerender) {
      this._changeDetectorRef.detectChanges();
    }
  }
  static \u0275fac = function MatDatepickerContent_Factory(__ngFactoryType__) {
    return new (__ngFactoryType__ || _MatDatepickerContent)();
  };
  static \u0275cmp = /* @__PURE__ */ (function() {
    function MatDatepickerContent_ng_template_2_Template(rf, ctx) {
    }
    return /* @__PURE__ */ \u0275\u0275defineComponent({
      type: _MatDatepickerContent,
      selectors: [["mat-datepicker-content"]],
      viewQuery: function MatDatepickerContent_Query(rf, ctx) {
        if (rf & 1) {
          \u0275\u0275viewQuery(MatCalendar, 5);
        }
        if (rf & 2) {
          let _t = void 0;
          \u0275\u0275queryRefresh(_t = \u0275\u0275loadQuery()) && (ctx._calendar = _t.first);
        }
      },
      hostAttrs: [1, "mat-datepicker-content"],
      hostVars: 6,
      hostBindings: function MatDatepickerContent_HostBindings(rf, ctx) {
        if (rf & 2) {
          \u0275\u0275classMap(ctx.color ? "mat-" + ctx.color : "");
          \u0275\u0275classProp("mat-datepicker-content-touch", ctx.datepicker.touchUi)("mat-datepicker-content-animations-enabled", !ctx._animationsDisabled);
        }
      },
      inputs: {
        color: "color"
      },
      exportAs: ["matDatepickerContent"],
      decls: 5,
      vars: 26,
      consts: [["cdkTrapFocus", "", "role", "dialog", 1, "mat-datepicker-content-container"], [3, "yearSelected", "monthSelected", "viewChanged", "_userSelection", "_userDragDrop", "id", "startAt", "startView", "minDate", "maxDate", "dateFilter", "headerComponent", "selected", "dateClass", "comparisonStart", "comparisonEnd", "startDateAccessibleName", "endDateAccessibleName"], [3, "cdkPortalOutlet"], ["type", "button", "matButton", "elevated", 1, "mat-datepicker-close-button", 3, "focus", "blur", "click", "color"]],
      template: function MatDatepickerContent_Template(rf, ctx) {
        if (rf & 1) {
          \u0275\u0275elementStart(0, "div", 0)(1, "mat-calendar", 1);
          \u0275\u0275listener("yearSelected", function MatDatepickerContent_Template_mat_calendar_yearSelected_1_listener($event) {
            return ctx.datepicker._selectYear($event);
          })("monthSelected", function MatDatepickerContent_Template_mat_calendar_monthSelected_1_listener($event) {
            return ctx.datepicker._selectMonth($event);
          })("viewChanged", function MatDatepickerContent_Template_mat_calendar_viewChanged_1_listener($event) {
            return ctx.datepicker._viewChanged($event);
          })("_userSelection", function MatDatepickerContent_Template_mat_calendar__userSelection_1_listener($event) {
            return ctx._handleUserSelection($event);
          })("_userDragDrop", function MatDatepickerContent_Template_mat_calendar__userDragDrop_1_listener($event) {
            return ctx._handleUserDragDrop($event);
          });
          \u0275\u0275elementEnd();
          \u0275\u0275template(2, MatDatepickerContent_ng_template_2_Template, 0, 0, "ng-template", 2);
          \u0275\u0275elementStart(3, "button", 3);
          \u0275\u0275listener("focus", function MatDatepickerContent_Template_button_focus_3_listener() {
            return ctx._closeButtonFocused = true;
          })("blur", function MatDatepickerContent_Template_button_blur_3_listener() {
            return ctx._closeButtonFocused = false;
          })("click", function MatDatepickerContent_Template_button_click_3_listener() {
            return ctx.datepicker.close();
          });
          \u0275\u0275text(4);
          \u0275\u0275elementEnd()();
        }
        if (rf & 2) {
          \u0275\u0275classProp("mat-datepicker-content-container-with-custom-header", ctx.datepicker.calendarHeaderComponent)("mat-datepicker-content-container-with-actions", ctx._actionsPortal);
          \u0275\u0275attribute("aria-modal", true)("aria-labelledby", ctx._dialogLabelId ?? void 0);
          \u0275\u0275advance();
          \u0275\u0275classMap(ctx.datepicker.panelClass);
          \u0275\u0275property("id", ctx.datepicker.id)("startAt", ctx.datepicker.startAt)("startView", ctx.datepicker.startView)("minDate", ctx.datepicker._getMinDate())("maxDate", ctx.datepicker._getMaxDate())("dateFilter", ctx.datepicker._getDateFilter())("headerComponent", ctx.datepicker.calendarHeaderComponent)("selected", ctx._getSelected())("dateClass", ctx.datepicker.dateClass)("comparisonStart", ctx.comparisonStart)("comparisonEnd", ctx.comparisonEnd)("startDateAccessibleName", ctx.startDateAccessibleName)("endDateAccessibleName", ctx.endDateAccessibleName);
          \u0275\u0275advance();
          \u0275\u0275property("cdkPortalOutlet", ctx._actionsPortal);
          \u0275\u0275advance();
          \u0275\u0275classProp("cdk-visually-hidden", !ctx._closeButtonFocused);
          \u0275\u0275property("color", ctx.color || "primary");
          \u0275\u0275advance();
          \u0275\u0275textInterpolate(ctx._closeButtonText);
        }
      },
      dependencies: [CdkTrapFocus, MatCalendar, CdkPortalOutlet, MatButton],
      styles: ["@keyframes _mat-datepicker-content-dropdown-enter {\n  from {\n    opacity: 0;\n    transform: scaleY(0.8);\n  }\n  to {\n    opacity: 1;\n    transform: none;\n  }\n}\n@keyframes _mat-datepicker-content-dialog-enter {\n  from {\n    opacity: 0;\n    transform: scale(0.8);\n  }\n  to {\n    opacity: 1;\n    transform: none;\n  }\n}\n@keyframes _mat-datepicker-content-exit {\n  from {\n    opacity: 1;\n  }\n  to {\n    opacity: 0;\n  }\n}\n.mat-datepicker-content {\n  display: block;\n  background-color: var(--%NS%mat-datepicker-calendar-container-background-color, var(--%NS%mat-sys-surface-container-high));\n  color: var(--%NS%mat-datepicker-calendar-container-text-color, var(--%NS%mat-sys-on-surface));\n  box-shadow: var(--%NS%mat-datepicker-calendar-container-elevation-shadow, 0px 0px 0px 0px rgba(0, 0, 0, 0.2), 0px 0px 0px 0px rgba(0, 0, 0, 0.14), 0px 0px 0px 0px rgba(0, 0, 0, 0.12));\n  border-radius: var(--%NS%mat-datepicker-calendar-container-shape, var(--%NS%mat-sys-corner-large));\n}\n.mat-datepicker-content.mat-datepicker-content-animations-enabled {\n  animation: _mat-datepicker-content-dropdown-enter 120ms cubic-bezier(0, 0, 0.2, 1);\n}\n.mat-datepicker-content .mat-calendar {\n  width: 296px;\n  height: 354px;\n}\n.mat-datepicker-content .mat-datepicker-content-container-with-custom-header .mat-calendar {\n  height: auto;\n}\n.mat-datepicker-content .mat-datepicker-close-button {\n  position: absolute;\n  top: 100%;\n  left: 0;\n  margin-top: 8px;\n}\n.mat-datepicker-content-animating .mat-datepicker-content .mat-datepicker-close-button {\n  display: none;\n}\n\n.mat-datepicker-content-container {\n  display: flex;\n  flex-direction: column;\n  justify-content: space-between;\n}\n\n.mat-datepicker-content-touch {\n  display: block;\n  max-height: 80vh;\n  box-shadow: var(--%NS%mat-datepicker-calendar-container-touch-elevation-shadow, 0px 0px 0px 0px rgba(0, 0, 0, 0.2), 0px 0px 0px 0px rgba(0, 0, 0, 0.14), 0px 0px 0px 0px rgba(0, 0, 0, 0.12));\n  border-radius: var(--%NS%mat-datepicker-calendar-container-touch-shape, var(--%NS%mat-sys-corner-extra-large));\n  position: relative;\n  overflow: visible;\n  min-height: fit-content;\n}\n.mat-datepicker-content-touch.mat-datepicker-content-animations-enabled {\n  animation: _mat-datepicker-content-dialog-enter 150ms cubic-bezier(0, 0, 0.2, 1);\n}\n.mat-datepicker-content-touch .mat-datepicker-content-container {\n  min-height: fit-content;\n  max-height: 788px;\n  min-width: 250px;\n  max-width: 750px;\n}\n.mat-datepicker-content-touch .mat-calendar {\n  width: 100%;\n  height: auto;\n}\n\n.mat-datepicker-content-exit.mat-datepicker-content-animations-enabled {\n  animation: _mat-datepicker-content-exit 100ms linear;\n}\n\n@media all and (orientation: landscape) {\n  .mat-datepicker-content-touch .mat-datepicker-content-container {\n    width: 64vh;\n    height: 80vh;\n  }\n}\n@media all and (orientation: portrait) {\n  .mat-datepicker-content-touch .mat-datepicker-content-container {\n    width: 80vw;\n    height: 100vw;\n  }\n}\n"],
      encapsulation: 2
    });
  })();
};
(() => {
  (typeof ngDevMode === "undefined" || ngDevMode) && setClassMetadata(MatDatepickerContent, [{
    type: Component,
    args: [{
      selector: "mat-datepicker-content",
      host: {
        "class": "mat-datepicker-content",
        "[class]": 'color ? "mat-" + color : ""',
        "[class.mat-datepicker-content-touch]": "datepicker.touchUi",
        "[class.mat-datepicker-content-animations-enabled]": "!_animationsDisabled"
      },
      exportAs: "matDatepickerContent",
      encapsulation: ViewEncapsulation.None,
      imports: [CdkTrapFocus, MatCalendar, CdkPortalOutlet, MatButton],
      template: `<div
  cdkTrapFocus
  role="dialog"
  [attr.aria-modal]="true"
  [attr.aria-labelledby]="_dialogLabelId ?? undefined"
  class="mat-datepicker-content-container"
  [class.mat-datepicker-content-container-with-custom-header]="datepicker.calendarHeaderComponent"
  [class.mat-datepicker-content-container-with-actions]="_actionsPortal">
  <mat-calendar [id]="datepicker.id"
    [class]="datepicker.panelClass"
    [startAt]="datepicker.startAt"
    [startView]="datepicker.startView"
    [minDate]="datepicker._getMinDate()"
    [maxDate]="datepicker._getMaxDate()"
    [dateFilter]="datepicker._getDateFilter()"
    [headerComponent]="datepicker.calendarHeaderComponent"
    [selected]="_getSelected()"
    [dateClass]="datepicker.dateClass"
    [comparisonStart]="comparisonStart"
    [comparisonEnd]="comparisonEnd"
    [startDateAccessibleName]="startDateAccessibleName"
    [endDateAccessibleName]="endDateAccessibleName"
    (yearSelected)="datepicker._selectYear($event)"
    (monthSelected)="datepicker._selectMonth($event)"
    (viewChanged)="datepicker._viewChanged($event)"
    (_userSelection)="_handleUserSelection($event)"
    (_userDragDrop)="_handleUserDragDrop($event)" />

  <ng-template [cdkPortalOutlet]="_actionsPortal" />

  <!-- Invisible close button for screen reader users. -->
  <button
    type="button"
    matButton="elevated"
    [color]="color || 'primary'"
    class="mat-datepicker-close-button"
    [class.cdk-visually-hidden]="!_closeButtonFocused"
    (focus)="_closeButtonFocused = true"
    (blur)="_closeButtonFocused = false"
    (click)="datepicker.close()">{{ _closeButtonText }}</button>
</div>
`,
      styles: ["@keyframes _mat-datepicker-content-dropdown-enter {\n  from {\n    opacity: 0;\n    transform: scaleY(0.8);\n  }\n  to {\n    opacity: 1;\n    transform: none;\n  }\n}\n@keyframes _mat-datepicker-content-dialog-enter {\n  from {\n    opacity: 0;\n    transform: scale(0.8);\n  }\n  to {\n    opacity: 1;\n    transform: none;\n  }\n}\n@keyframes _mat-datepicker-content-exit {\n  from {\n    opacity: 1;\n  }\n  to {\n    opacity: 0;\n  }\n}\n.mat-datepicker-content {\n  display: block;\n  background-color: var(--mat-datepicker-calendar-container-background-color, var(--mat-sys-surface-container-high));\n  color: var(--mat-datepicker-calendar-container-text-color, var(--mat-sys-on-surface));\n  box-shadow: var(--mat-datepicker-calendar-container-elevation-shadow, 0px 0px 0px 0px rgba(0, 0, 0, 0.2), 0px 0px 0px 0px rgba(0, 0, 0, 0.14), 0px 0px 0px 0px rgba(0, 0, 0, 0.12));\n  border-radius: var(--mat-datepicker-calendar-container-shape, var(--mat-sys-corner-large));\n}\n.mat-datepicker-content.mat-datepicker-content-animations-enabled {\n  animation: _mat-datepicker-content-dropdown-enter 120ms cubic-bezier(0, 0, 0.2, 1);\n}\n.mat-datepicker-content .mat-calendar {\n  width: 296px;\n  height: 354px;\n}\n.mat-datepicker-content .mat-datepicker-content-container-with-custom-header .mat-calendar {\n  height: auto;\n}\n.mat-datepicker-content .mat-datepicker-close-button {\n  position: absolute;\n  top: 100%;\n  left: 0;\n  margin-top: 8px;\n}\n.mat-datepicker-content-animating .mat-datepicker-content .mat-datepicker-close-button {\n  display: none;\n}\n\n.mat-datepicker-content-container {\n  display: flex;\n  flex-direction: column;\n  justify-content: space-between;\n}\n\n.mat-datepicker-content-touch {\n  display: block;\n  max-height: 80vh;\n  box-shadow: var(--mat-datepicker-calendar-container-touch-elevation-shadow, 0px 0px 0px 0px rgba(0, 0, 0, 0.2), 0px 0px 0px 0px rgba(0, 0, 0, 0.14), 0px 0px 0px 0px rgba(0, 0, 0, 0.12));\n  border-radius: var(--mat-datepicker-calendar-container-touch-shape, var(--mat-sys-corner-extra-large));\n  position: relative;\n  overflow: visible;\n  min-height: fit-content;\n}\n.mat-datepicker-content-touch.mat-datepicker-content-animations-enabled {\n  animation: _mat-datepicker-content-dialog-enter 150ms cubic-bezier(0, 0, 0.2, 1);\n}\n.mat-datepicker-content-touch .mat-datepicker-content-container {\n  min-height: fit-content;\n  max-height: 788px;\n  min-width: 250px;\n  max-width: 750px;\n}\n.mat-datepicker-content-touch .mat-calendar {\n  width: 100%;\n  height: auto;\n}\n\n.mat-datepicker-content-exit.mat-datepicker-content-animations-enabled {\n  animation: _mat-datepicker-content-exit 100ms linear;\n}\n\n@media all and (orientation: landscape) {\n  .mat-datepicker-content-touch .mat-datepicker-content-container {\n    width: 64vh;\n    height: 80vh;\n  }\n}\n@media all and (orientation: portrait) {\n  .mat-datepicker-content-touch .mat-datepicker-content-container {\n    width: 80vw;\n    height: 100vw;\n  }\n}\n"]
    }]
  }], () => [], {
    _calendar: [{
      type: ViewChild,
      args: [MatCalendar]
    }],
    color: [{
      type: Input
    }]
  });
})();
var MatDatepickerBase = class _MatDatepickerBase {
  _injector = inject(Injector);
  _viewContainerRef = inject(ViewContainerRef);
  _dateAdapter = inject(DateAdapter, {
    optional: true
  });
  _dir = inject(Directionality, {
    optional: true
  });
  _model = inject(MatDateSelectionModel);
  _animationsDisabled = _animationsDisabled();
  _scrollStrategy = inject(MAT_DATEPICKER_SCROLL_STRATEGY);
  _inputStateChanges = Subscription.EMPTY;
  _document = inject(DOCUMENT);
  calendarHeaderComponent;
  get startAt() {
    return this._startAt || (this.datepickerInput ? this.datepickerInput.getStartValue() : null);
  }
  set startAt(value) {
    this._startAt = this._dateAdapter.getValidDateOrNull(this._dateAdapter.deserialize(value));
  }
  _startAt = null;
  startView = "month";
  get color() {
    return this._color || (this.datepickerInput ? this.datepickerInput.getThemePalette() : void 0);
  }
  set color(value) {
    this._color = value;
  }
  _color;
  touchUi = false;
  get disabled() {
    return this._disabled === void 0 && this.datepickerInput ? this.datepickerInput.disabled : !!this._disabled;
  }
  set disabled(value) {
    if (value !== this._disabled) {
      this._disabled = value;
      this.stateChanges.next(void 0);
    }
  }
  _disabled;
  xPosition = "start";
  yPosition = "below";
  restoreFocus = true;
  yearSelected = new EventEmitter();
  monthSelected = new EventEmitter();
  viewChanged = new EventEmitter(true);
  dateClass;
  openedStream = new EventEmitter();
  closedStream = new EventEmitter();
  get panelClass() {
    return this._panelClass;
  }
  set panelClass(value) {
    this._panelClass = coerceStringArray(value);
  }
  _panelClass;
  get opened() {
    return this._opened;
  }
  set opened(value) {
    if (value) {
      this.open();
    } else {
      this.close();
    }
  }
  _opened = false;
  id = inject(_IdGenerator).getId("mat-datepicker-");
  _getMinDate() {
    return this.datepickerInput && this.datepickerInput.min;
  }
  _getMaxDate() {
    return this.datepickerInput && this.datepickerInput.max;
  }
  _getDateFilter() {
    return this.datepickerInput && this.datepickerInput.dateFilter;
  }
  _overlayRef = null;
  _componentRef = null;
  _focusedElementBeforeOpen = null;
  _backdropHarnessClass = `${this.id}-backdrop`;
  _actionsPortal = null;
  datepickerInput;
  stateChanges = new Subject();
  _changeDetectorRef = inject(ChangeDetectorRef);
  constructor() {
    if (!this._dateAdapter && (typeof ngDevMode === "undefined" || ngDevMode)) {
      throw createMissingDateImplError("DateAdapter");
    }
    this._model.selectionChanged.subscribe(() => {
      this._changeDetectorRef.markForCheck();
    });
  }
  ngOnChanges(changes) {
    const positionChange = changes["xPosition"] || changes["yPosition"];
    if (positionChange && !positionChange.firstChange && this._overlayRef) {
      const positionStrategy = this._overlayRef.getConfig().positionStrategy;
      if (positionStrategy instanceof FlexibleConnectedPositionStrategy) {
        this._setConnectedPositions(positionStrategy);
        if (this.opened) {
          this._overlayRef.updatePosition();
        }
      }
    }
    this.stateChanges.next(void 0);
  }
  ngOnDestroy() {
    this._destroyOverlay();
    this.close();
    this._inputStateChanges.unsubscribe();
    this.stateChanges.complete();
  }
  select(date) {
    this._model.add(date);
  }
  _selectYear(normalizedYear) {
    this.yearSelected.emit(normalizedYear);
  }
  _selectMonth(normalizedMonth) {
    this.monthSelected.emit(normalizedMonth);
  }
  _viewChanged(view) {
    this.viewChanged.emit(view);
  }
  registerInput(input2) {
    if (this.datepickerInput && (typeof ngDevMode === "undefined" || ngDevMode)) {
      throw Error("A MatDatepicker can only be associated with a single input.");
    }
    this._inputStateChanges.unsubscribe();
    this.datepickerInput = input2;
    this._inputStateChanges = input2.stateChanges.subscribe(() => this.stateChanges.next(void 0));
    return this._model;
  }
  registerActions(portal) {
    if (this._actionsPortal && (typeof ngDevMode === "undefined" || ngDevMode)) {
      throw Error("A MatDatepicker can only be associated with a single actions row.");
    }
    this._actionsPortal = portal;
    this._componentRef?.instance._assignActions(portal, true);
  }
  removeActions(portal) {
    if (portal === this._actionsPortal) {
      this._actionsPortal = null;
      this._componentRef?.instance._assignActions(null, true);
    }
  }
  open() {
    if (this._opened || this.disabled || this._componentRef?.instance._isAnimating) {
      return;
    }
    if (!this.datepickerInput && (typeof ngDevMode === "undefined" || ngDevMode)) {
      throw Error("Attempted to open an MatDatepicker with no associated input.");
    }
    this._focusedElementBeforeOpen = _getFocusedElementPierceShadowDom();
    this._openOverlay();
    this._opened = true;
    this.openedStream.emit();
  }
  close() {
    if (!this._opened || this._componentRef?.instance._isAnimating) {
      return;
    }
    const canRestoreFocus = this.restoreFocus && this._focusedElementBeforeOpen && typeof this._focusedElementBeforeOpen.focus === "function";
    const completeClose = () => {
      if (this._opened) {
        this._opened = false;
        this.closedStream.emit();
      }
    };
    if (this._componentRef) {
      const {
        instance,
        location
      } = this._componentRef;
      instance._animationDone.pipe(take(1)).subscribe(() => {
        const activeElement = this._document.activeElement;
        if (canRestoreFocus && (!activeElement || activeElement === this._document.activeElement || location.nativeElement.contains(activeElement))) {
          this._focusedElementBeforeOpen.focus();
        }
        this._focusedElementBeforeOpen = null;
        this._destroyOverlay();
      });
      instance._startExitAnimation();
    }
    if (canRestoreFocus) {
      setTimeout(completeClose);
    } else {
      completeClose();
    }
  }
  _applyPendingSelection() {
    this._componentRef?.instance?._applyPendingSelection();
  }
  _forwardContentValues(instance) {
    instance.datepicker = this;
    instance.color = this.color;
    instance._dialogLabelId = this.datepickerInput.getOverlayLabelId();
    instance._assignActions(this._actionsPortal, false);
  }
  _openOverlay() {
    this._destroyOverlay();
    const isDialog = this.touchUi;
    const portal = new ComponentPortal(MatDatepickerContent, this._viewContainerRef);
    const overlayRef = this._overlayRef = createOverlayRef(this._injector, new OverlayConfig({
      positionStrategy: isDialog ? this._getDialogStrategy() : this._getDropdownStrategy(),
      hasBackdrop: true,
      backdropClass: [isDialog ? "cdk-overlay-dark-backdrop" : "mat-overlay-transparent-backdrop", this._backdropHarnessClass],
      direction: this._dir || "ltr",
      scrollStrategy: isDialog ? createBlockScrollStrategy(this._injector) : this._scrollStrategy(),
      panelClass: `mat-datepicker-${isDialog ? "dialog" : "popup"}`,
      disableAnimations: this._animationsDisabled
    }));
    this._getCloseStream(overlayRef).subscribe((event) => {
      if (event) {
        event.preventDefault();
      }
      this.close();
    });
    overlayRef.keydownEvents().subscribe((event) => {
      const keyCode = event.keyCode;
      if (keyCode === UP_ARROW || keyCode === DOWN_ARROW || keyCode === LEFT_ARROW || keyCode === RIGHT_ARROW || keyCode === PAGE_UP || keyCode === PAGE_DOWN) {
        event.preventDefault();
      }
    });
    this._componentRef = overlayRef.attach(portal);
    this._forwardContentValues(this._componentRef.instance);
    if (!isDialog) {
      afterNextRender(() => {
        overlayRef.updatePosition();
      }, {
        injector: this._injector
      });
    }
  }
  _destroyOverlay() {
    if (this._overlayRef) {
      this._overlayRef.dispose();
      this._overlayRef = this._componentRef = null;
    }
  }
  _getDialogStrategy() {
    return createGlobalPositionStrategy(this._injector).centerHorizontally().centerVertically();
  }
  _getDropdownStrategy() {
    const strategy = createFlexibleConnectedPositionStrategy(this._injector, this.datepickerInput.getConnectedOverlayOrigin()).withTransformOriginOn(".mat-datepicker-content").withFlexibleDimensions(false).withViewportMargin(8).withLockedPosition();
    return this._setConnectedPositions(strategy);
  }
  _setConnectedPositions(strategy) {
    const primaryX = this.xPosition === "end" ? "end" : "start";
    const secondaryX = primaryX === "start" ? "end" : "start";
    const primaryY = this.yPosition === "above" ? "bottom" : "top";
    const secondaryY = primaryY === "top" ? "bottom" : "top";
    return strategy.withPositions([{
      originX: primaryX,
      originY: secondaryY,
      overlayX: primaryX,
      overlayY: primaryY
    }, {
      originX: primaryX,
      originY: primaryY,
      overlayX: primaryX,
      overlayY: secondaryY
    }, {
      originX: secondaryX,
      originY: secondaryY,
      overlayX: secondaryX,
      overlayY: primaryY
    }, {
      originX: secondaryX,
      originY: primaryY,
      overlayX: secondaryX,
      overlayY: secondaryY
    }]);
  }
  _getCloseStream(overlayRef) {
    const ctrlShiftMetaModifiers = ["ctrlKey", "shiftKey", "metaKey"];
    return merge(overlayRef.backdropClick(), overlayRef.detachments(), overlayRef.keydownEvents().pipe(filter((event) => {
      return event.keyCode === ESCAPE && !hasModifierKey(event) || this.datepickerInput && hasModifierKey(event, "altKey") && event.keyCode === UP_ARROW && ctrlShiftMetaModifiers.every((modifier) => !hasModifierKey(event, modifier));
    })));
  }
  static \u0275fac = function MatDatepickerBase_Factory(__ngFactoryType__) {
    return new (__ngFactoryType__ || _MatDatepickerBase)();
  };
  static \u0275dir = /* @__PURE__ */ \u0275\u0275defineDirective({
    type: _MatDatepickerBase,
    inputs: {
      calendarHeaderComponent: "calendarHeaderComponent",
      startAt: "startAt",
      startView: "startView",
      color: "color",
      touchUi: [2, "touchUi", "touchUi", booleanAttribute],
      disabled: [2, "disabled", "disabled", booleanAttribute],
      xPosition: "xPosition",
      yPosition: "yPosition",
      restoreFocus: [2, "restoreFocus", "restoreFocus", booleanAttribute],
      dateClass: "dateClass",
      panelClass: "panelClass",
      opened: [2, "opened", "opened", booleanAttribute]
    },
    outputs: {
      yearSelected: "yearSelected",
      monthSelected: "monthSelected",
      viewChanged: "viewChanged",
      openedStream: "opened",
      closedStream: "closed"
    },
    features: [\u0275\u0275NgOnChangesFeature]
  });
};
(() => {
  (typeof ngDevMode === "undefined" || ngDevMode) && setClassMetadata(MatDatepickerBase, [{
    type: Directive
  }], () => [], {
    calendarHeaderComponent: [{
      type: Input
    }],
    startAt: [{
      type: Input
    }],
    startView: [{
      type: Input
    }],
    color: [{
      type: Input
    }],
    touchUi: [{
      type: Input,
      args: [{
        transform: booleanAttribute
      }]
    }],
    disabled: [{
      type: Input,
      args: [{
        transform: booleanAttribute
      }]
    }],
    xPosition: [{
      type: Input
    }],
    yPosition: [{
      type: Input
    }],
    restoreFocus: [{
      type: Input,
      args: [{
        transform: booleanAttribute
      }]
    }],
    yearSelected: [{
      type: Output
    }],
    monthSelected: [{
      type: Output
    }],
    viewChanged: [{
      type: Output
    }],
    dateClass: [{
      type: Input
    }],
    openedStream: [{
      type: Output,
      args: ["opened"]
    }],
    closedStream: [{
      type: Output,
      args: ["closed"]
    }],
    panelClass: [{
      type: Input
    }],
    opened: [{
      type: Input,
      args: [{
        transform: booleanAttribute
      }]
    }]
  });
})();
var MatDatepicker = class _MatDatepicker extends MatDatepickerBase {
  static \u0275fac = /* @__PURE__ */ (() => {
    let \u0275MatDatepicker_BaseFactory = void 0;
    return function MatDatepicker_Factory(__ngFactoryType__) {
      return (\u0275MatDatepicker_BaseFactory || (\u0275MatDatepicker_BaseFactory = \u0275\u0275getInheritedFactory(_MatDatepicker)))(__ngFactoryType__ || _MatDatepicker);
    };
  })();
  static \u0275cmp = /* @__PURE__ */ \u0275\u0275defineComponent({
    type: _MatDatepicker,
    selectors: [["mat-datepicker"]],
    exportAs: ["matDatepicker"],
    features: [\u0275\u0275ProvidersFeature([MAT_SINGLE_DATE_SELECTION_MODEL_PROVIDER, {
      provide: MatDatepickerBase,
      useExisting: _MatDatepicker
    }]), \u0275\u0275InheritDefinitionFeature],
    decls: 0,
    vars: 0,
    template: function MatDatepicker_Template(rf, ctx) {
    },
    encapsulation: 2
  });
};
(() => {
  (typeof ngDevMode === "undefined" || ngDevMode) && setClassMetadata(MatDatepicker, [{
    type: Component,
    args: [{
      selector: "mat-datepicker",
      template: "",
      exportAs: "matDatepicker",
      encapsulation: ViewEncapsulation.None,
      providers: [MAT_SINGLE_DATE_SELECTION_MODEL_PROVIDER, {
        provide: MatDatepickerBase,
        useExisting: MatDatepicker
      }]
    }]
  }], null, null);
})();
var MatDatepickerInputEvent = class {
  target;
  targetElement;
  value = null;
  constructor(target, targetElement) {
    this.target = target;
    this.targetElement = targetElement;
    this.value = this.target.value;
  }
};
var MatDatepickerInputBase = class _MatDatepickerInputBase {
  _elementRef = inject(ElementRef);
  _dateAdapter = inject(DateAdapter, {
    optional: true
  });
  _dateFormats = inject(MAT_DATE_FORMATS, {
    optional: true
  });
  _isInitialized = false;
  get value() {
    return this._model ? this._getValueFromModel(this._model.selection) : this._pendingValue;
  }
  set value(value) {
    this._assignValueProgrammatically(value, true);
  }
  _model;
  get disabled() {
    return !!this._disabled || this._parentDisabled();
  }
  set disabled(value) {
    const newValue = value;
    const element = this._elementRef.nativeElement;
    if (this._disabled !== newValue) {
      this._disabled = newValue;
      this.stateChanges.next(void 0);
    }
    if (newValue && this._isInitialized && element.blur) {
      element.blur();
    }
  }
  _disabled;
  dateChange = new EventEmitter();
  dateInput = new EventEmitter();
  stateChanges = new Subject();
  _onTouched = () => {
  };
  _validatorOnChange = () => {
  };
  _cvaOnChange = () => {
  };
  _valueChangesSubscription = Subscription.EMPTY;
  _localeSubscription = Subscription.EMPTY;
  _pendingValue = null;
  _parseValidator = () => {
    return this._lastValueValid ? null : {
      "matDatepickerParse": {
        "text": this._elementRef.nativeElement.value
      }
    };
  };
  _filterValidator = (control) => {
    const controlValue = this._dateAdapter.getValidDateOrNull(this._dateAdapter.deserialize(control.value));
    return !controlValue || this._matchesFilter(controlValue) ? null : {
      "matDatepickerFilter": true
    };
  };
  _minValidator = (control) => {
    const controlValue = this._dateAdapter.getValidDateOrNull(this._dateAdapter.deserialize(control.value));
    const min = this._getMinDate();
    return !min || !controlValue || this._dateAdapter.compareDate(min, controlValue) <= 0 ? null : {
      "matDatepickerMin": {
        "min": min,
        "actual": controlValue
      }
    };
  };
  _maxValidator = (control) => {
    const controlValue = this._dateAdapter.getValidDateOrNull(this._dateAdapter.deserialize(control.value));
    const max = this._getMaxDate();
    return !max || !controlValue || this._dateAdapter.compareDate(max, controlValue) >= 0 ? null : {
      "matDatepickerMax": {
        "max": max,
        "actual": controlValue
      }
    };
  };
  _getValidators() {
    return [this._parseValidator, this._minValidator, this._maxValidator, this._filterValidator];
  }
  _registerModel(model) {
    this._model = model;
    this._valueChangesSubscription.unsubscribe();
    if (this._pendingValue) {
      this._assignValue(this._pendingValue);
    }
    this._valueChangesSubscription = this._model.selectionChanged.subscribe((event) => {
      if (this._shouldHandleChangeEvent(event)) {
        const value = this._getValueFromModel(event.selection);
        this._lastValueValid = this._isValidValue(value);
        this._cvaOnChange(value);
        this._onTouched();
        this._formatValue(value);
        this.dateInput.emit(new MatDatepickerInputEvent(this, this._elementRef.nativeElement));
        this.dateChange.emit(new MatDatepickerInputEvent(this, this._elementRef.nativeElement));
      }
    });
  }
  _lastValueValid = false;
  constructor() {
    if (typeof ngDevMode === "undefined" || ngDevMode) {
      if (!this._dateAdapter) {
        throw createMissingDateImplError("DateAdapter");
      }
      if (!this._dateFormats) {
        throw createMissingDateImplError("MAT_DATE_FORMATS");
      }
    }
    this._localeSubscription = this._dateAdapter.localeChanges.subscribe(() => {
      this._assignValueProgrammatically(this.value, true);
    });
  }
  ngAfterViewInit() {
    this._isInitialized = true;
  }
  ngOnChanges(changes) {
    if (dateInputsHaveChanged(changes, this._dateAdapter)) {
      this.stateChanges.next(void 0);
    }
  }
  ngOnDestroy() {
    this._valueChangesSubscription.unsubscribe();
    this._localeSubscription.unsubscribe();
    this.stateChanges.complete();
  }
  registerOnValidatorChange(fn) {
    this._validatorOnChange = fn;
  }
  validate(c) {
    return this._validator ? this._validator(c) : null;
  }
  writeValue(value) {
    this._assignValueProgrammatically(value, value !== this.value);
  }
  registerOnChange(fn) {
    this._cvaOnChange = fn;
  }
  registerOnTouched(fn) {
    this._onTouched = fn;
  }
  setDisabledState(isDisabled) {
    this.disabled = isDisabled;
  }
  _onKeydown(event) {
    const ctrlShiftMetaModifiers = ["ctrlKey", "shiftKey", "metaKey"];
    const isAltDownArrow = hasModifierKey(event, "altKey") && event.keyCode === DOWN_ARROW && ctrlShiftMetaModifiers.every((modifier) => !hasModifierKey(event, modifier));
    if (isAltDownArrow && !this._elementRef.nativeElement.readOnly) {
      this._openPopup();
      event.preventDefault();
    }
  }
  _onInput(event) {
    const value = event.target.value;
    const lastValueWasValid = this._lastValueValid;
    let date = this._dateAdapter.parse(value, this._dateFormats.parse.dateInput);
    this._lastValueValid = this._isValidValue(date);
    date = this._dateAdapter.getValidDateOrNull(date);
    const hasChanged = !this._dateAdapter.sameDate(date, this.value);
    if (!date || hasChanged) {
      this._cvaOnChange(date);
    } else {
      if (value && !this.value) {
        this._cvaOnChange(date);
      }
    }
    if (!hasChanged && lastValueWasValid !== this._lastValueValid) {
      this._validatorOnChange();
    }
    if (hasChanged) {
      this._assignValue(date);
      this.dateInput.emit(new MatDatepickerInputEvent(this, this._elementRef.nativeElement));
    }
  }
  _onChange() {
    this.dateChange.emit(new MatDatepickerInputEvent(this, this._elementRef.nativeElement));
  }
  _onBlur() {
    if (this.value) {
      this._formatValue(this.value);
    }
    this._onTouched();
  }
  _formatValue(value) {
    this._elementRef.nativeElement.value = value != null ? this._dateAdapter.format(value, this._dateFormats.display.dateInput) : "";
  }
  _assignValue(value) {
    if (this._model) {
      this._assignValueToModel(value);
      this._pendingValue = null;
    } else {
      this._pendingValue = value;
    }
  }
  _isValidValue(value) {
    return !value || this._dateAdapter.isValid(value);
  }
  _parentDisabled() {
    return false;
  }
  _assignValueProgrammatically(value, reformat) {
    value = this._dateAdapter.deserialize(value);
    this._lastValueValid = this._isValidValue(value);
    value = this._dateAdapter.getValidDateOrNull(value);
    this._assignValue(value);
    if (reformat) {
      this._formatValue(value);
    }
  }
  _matchesFilter(value) {
    const filter2 = this._getDateFilter();
    return !filter2 || filter2(value);
  }
  static \u0275fac = function MatDatepickerInputBase_Factory(__ngFactoryType__) {
    return new (__ngFactoryType__ || _MatDatepickerInputBase)();
  };
  static \u0275dir = /* @__PURE__ */ \u0275\u0275defineDirective({
    type: _MatDatepickerInputBase,
    inputs: {
      value: "value",
      disabled: [2, "disabled", "disabled", booleanAttribute]
    },
    outputs: {
      dateChange: "dateChange",
      dateInput: "dateInput"
    },
    features: [\u0275\u0275NgOnChangesFeature]
  });
};
(() => {
  (typeof ngDevMode === "undefined" || ngDevMode) && setClassMetadata(MatDatepickerInputBase, [{
    type: Directive
  }], () => [], {
    value: [{
      type: Input
    }],
    disabled: [{
      type: Input,
      args: [{
        transform: booleanAttribute
      }]
    }],
    dateChange: [{
      type: Output
    }],
    dateInput: [{
      type: Output
    }]
  });
})();
function dateInputsHaveChanged(changes, adapter) {
  const keys = Object.keys(changes);
  for (let key of keys) {
    const {
      previousValue,
      currentValue
    } = changes[key];
    if (adapter.isDateInstance(previousValue) && adapter.isDateInstance(currentValue)) {
      if (!adapter.sameDate(previousValue, currentValue)) {
        return true;
      }
    } else {
      return true;
    }
  }
  return false;
}
var MAT_DATEPICKER_VALUE_ACCESSOR = {
  provide: NG_VALUE_ACCESSOR,
  useExisting: forwardRef(() => MatDatepickerInput),
  multi: true
};
var MAT_DATEPICKER_VALIDATORS = {
  provide: NG_VALIDATORS,
  useExisting: forwardRef(() => MatDatepickerInput),
  multi: true
};
var MatDatepickerInput = class _MatDatepickerInput extends MatDatepickerInputBase {
  _formField = inject(MAT_FORM_FIELD, {
    optional: true
  });
  _closedSubscription = Subscription.EMPTY;
  _openedSubscription = Subscription.EMPTY;
  set matDatepicker(datepicker) {
    if (datepicker) {
      this._datepicker = datepicker;
      this._ariaOwns.set(datepicker.opened ? datepicker.id : null);
      this._closedSubscription = datepicker.closedStream.subscribe(() => {
        this._onTouched();
        this._ariaOwns.set(null);
      });
      this._openedSubscription = datepicker.openedStream.subscribe(() => {
        this._ariaOwns.set(datepicker.id);
      });
      this._registerModel(datepicker.registerInput(this));
    }
  }
  _datepicker;
  _ariaOwns = signal(null, ...ngDevMode ? [{
    debugName: "_ariaOwns"
  }] : []);
  get min() {
    return this._min;
  }
  set min(value) {
    const validValue = this._dateAdapter.getValidDateOrNull(this._dateAdapter.deserialize(value));
    if (!this._dateAdapter.sameDate(validValue, this._min)) {
      this._min = validValue;
      this._validatorOnChange();
    }
  }
  _min = null;
  get max() {
    return this._max;
  }
  set max(value) {
    const validValue = this._dateAdapter.getValidDateOrNull(this._dateAdapter.deserialize(value));
    if (!this._dateAdapter.sameDate(validValue, this._max)) {
      this._max = validValue;
      this._validatorOnChange();
    }
  }
  _max = null;
  get dateFilter() {
    return this._dateFilter;
  }
  set dateFilter(value) {
    const wasMatchingValue = this._matchesFilter(this.value);
    this._dateFilter = value;
    if (this._matchesFilter(this.value) !== wasMatchingValue) {
      this._validatorOnChange();
    }
  }
  _dateFilter;
  _validator = null;
  constructor() {
    super();
    this._validator = Validators.compose(super._getValidators());
  }
  getConnectedOverlayOrigin() {
    return this._formField ? this._formField.getConnectedOverlayOrigin() : this._elementRef;
  }
  getOverlayLabelId() {
    if (this._formField) {
      return this._formField.getLabelId();
    }
    return this._elementRef.nativeElement.getAttribute("aria-labelledby");
  }
  getThemePalette() {
    return this._formField ? this._formField.color : void 0;
  }
  getStartValue() {
    return this.value;
  }
  ngOnDestroy() {
    super.ngOnDestroy();
    this._closedSubscription.unsubscribe();
    this._openedSubscription.unsubscribe();
  }
  _openPopup() {
    if (this._datepicker) {
      this._datepicker.open();
    }
  }
  _getValueFromModel(modelValue) {
    return modelValue;
  }
  _assignValueToModel(value) {
    if (this._model) {
      this._model.updateSelection(value, this);
    }
  }
  _getMinDate() {
    return this._min;
  }
  _getMaxDate() {
    return this._max;
  }
  _getDateFilter() {
    return this._dateFilter;
  }
  _shouldHandleChangeEvent(event) {
    return event.source !== this;
  }
  static \u0275fac = function MatDatepickerInput_Factory(__ngFactoryType__) {
    return new (__ngFactoryType__ || _MatDatepickerInput)();
  };
  static \u0275dir = /* @__PURE__ */ \u0275\u0275defineDirective({
    type: _MatDatepickerInput,
    selectors: [["input", "matDatepicker", ""]],
    hostAttrs: [1, "mat-datepicker-input"],
    hostVars: 6,
    hostBindings: function MatDatepickerInput_HostBindings(rf, ctx) {
      if (rf & 1) {
        \u0275\u0275listener("input", function MatDatepickerInput_input_HostBindingHandler($event) {
          return ctx._onInput($event);
        })("change", function MatDatepickerInput_change_HostBindingHandler() {
          return ctx._onChange();
        })("blur", function MatDatepickerInput_blur_HostBindingHandler() {
          return ctx._onBlur();
        })("keydown", function MatDatepickerInput_keydown_HostBindingHandler($event) {
          return ctx._onKeydown($event);
        });
      }
      if (rf & 2) {
        \u0275\u0275domProperty("disabled", ctx.disabled);
        \u0275\u0275attribute("aria-haspopup", ctx._datepicker ? "dialog" : null)("aria-owns", ctx._ariaOwns())("min", ctx.min ? ctx._dateAdapter.toIso8601(ctx.min) : null)("max", ctx.max ? ctx._dateAdapter.toIso8601(ctx.max) : null)("data-mat-calendar", ctx._datepicker ? ctx._datepicker.id : null);
      }
    },
    inputs: {
      matDatepicker: "matDatepicker",
      min: "min",
      max: "max",
      dateFilter: [0, "matDatepickerFilter", "dateFilter"]
    },
    exportAs: ["matDatepickerInput"],
    features: [\u0275\u0275ProvidersFeature([MAT_DATEPICKER_VALUE_ACCESSOR, MAT_DATEPICKER_VALIDATORS, {
      provide: MAT_INPUT_VALUE_ACCESSOR,
      useExisting: _MatDatepickerInput
    }]), \u0275\u0275InheritDefinitionFeature]
  });
};
(() => {
  (typeof ngDevMode === "undefined" || ngDevMode) && setClassMetadata(MatDatepickerInput, [{
    type: Directive,
    args: [{
      selector: "input[matDatepicker]",
      providers: [MAT_DATEPICKER_VALUE_ACCESSOR, MAT_DATEPICKER_VALIDATORS, {
        provide: MAT_INPUT_VALUE_ACCESSOR,
        useExisting: MatDatepickerInput
      }],
      host: {
        "class": "mat-datepicker-input",
        "[attr.aria-haspopup]": '_datepicker ? "dialog" : null',
        "[attr.aria-owns]": "_ariaOwns()",
        "[attr.min]": "min ? _dateAdapter.toIso8601(min) : null",
        "[attr.max]": "max ? _dateAdapter.toIso8601(max) : null",
        "[attr.data-mat-calendar]": "_datepicker ? _datepicker.id : null",
        "[disabled]": "disabled",
        "(input)": "_onInput($event)",
        "(change)": "_onChange()",
        "(blur)": "_onBlur()",
        "(keydown)": "_onKeydown($event)"
      },
      exportAs: "matDatepickerInput"
    }]
  }], () => [], {
    matDatepicker: [{
      type: Input
    }],
    min: [{
      type: Input
    }],
    max: [{
      type: Input
    }],
    dateFilter: [{
      type: Input,
      args: ["matDatepickerFilter"]
    }]
  });
})();
var MatDatepickerToggleIcon = class _MatDatepickerToggleIcon {
  static \u0275fac = function MatDatepickerToggleIcon_Factory(__ngFactoryType__) {
    return new (__ngFactoryType__ || _MatDatepickerToggleIcon)();
  };
  static \u0275dir = /* @__PURE__ */ \u0275\u0275defineDirective({
    type: _MatDatepickerToggleIcon,
    selectors: [["", "matDatepickerToggleIcon", ""]]
  });
};
(() => {
  (typeof ngDevMode === "undefined" || ngDevMode) && setClassMetadata(MatDatepickerToggleIcon, [{
    type: Directive,
    args: [{
      selector: "[matDatepickerToggleIcon]"
    }]
  }], null, null);
})();
var MatDatepickerToggle = class _MatDatepickerToggle {
  _intl = inject(MatDatepickerIntl);
  _changeDetectorRef = inject(ChangeDetectorRef);
  _stateChanges = Subscription.EMPTY;
  datepicker;
  tabIndex = null;
  ariaLabel;
  get disabled() {
    if (this._disabled === void 0 && this.datepicker) {
      return this.datepicker.disabled;
    }
    return !!this._disabled;
  }
  set disabled(value) {
    this._disabled = value;
  }
  _disabled;
  disableRipple = false;
  _customIcon;
  _button;
  constructor() {
    const defaultTabIndex = inject(new HostAttributeToken("tabindex"), {
      optional: true
    });
    const parsedTabIndex = Number(defaultTabIndex);
    this.tabIndex = parsedTabIndex || parsedTabIndex === 0 ? parsedTabIndex : null;
  }
  ngOnChanges(changes) {
    if (changes["datepicker"]) {
      this._watchStateChanges();
    }
  }
  ngOnDestroy() {
    this._stateChanges.unsubscribe();
  }
  ngAfterContentInit() {
    this._watchStateChanges();
  }
  _open(event) {
    if (this.datepicker && !this.disabled) {
      this.datepicker.open();
      event.stopPropagation();
    }
  }
  _watchStateChanges() {
    const datepickerStateChanged = this.datepicker ? this.datepicker.stateChanges : of();
    const inputStateChanged = this.datepicker && this.datepicker.datepickerInput ? this.datepicker.datepickerInput.stateChanges : of();
    const datepickerToggled = this.datepicker ? merge(this.datepicker.openedStream, this.datepicker.closedStream) : of();
    this._stateChanges.unsubscribe();
    this._stateChanges = merge(this._intl.changes, datepickerStateChanged, inputStateChanged, datepickerToggled).subscribe(() => this._changeDetectorRef.markForCheck());
  }
  static \u0275fac = function MatDatepickerToggle_Factory(__ngFactoryType__) {
    return new (__ngFactoryType__ || _MatDatepickerToggle)();
  };
  static \u0275cmp = /* @__PURE__ */ (function() {
    const _c05 = ["button"];
    const _c15 = [[["", "matDatepickerToggleIcon", ""]]];
    const _c24 = ["[matDatepickerToggleIcon]"];
    function MatDatepickerToggle_Conditional_2_Template(rf, ctx) {
      if (rf & 1) {
        \u0275\u0275namespaceSVG();
        \u0275\u0275elementStart(0, "svg", 2);
        \u0275\u0275element(1, "path", 3);
        \u0275\u0275elementEnd();
      }
    }
    return /* @__PURE__ */ \u0275\u0275defineComponent({
      type: _MatDatepickerToggle,
      selectors: [["mat-datepicker-toggle"]],
      contentQueries: function MatDatepickerToggle_ContentQueries(rf, ctx, dirIndex) {
        if (rf & 1) {
          \u0275\u0275contentQuery(dirIndex, MatDatepickerToggleIcon, 5);
        }
        if (rf & 2) {
          let _t = void 0;
          \u0275\u0275queryRefresh(_t = \u0275\u0275loadQuery()) && (ctx._customIcon = _t.first);
        }
      },
      viewQuery: function MatDatepickerToggle_Query(rf, ctx) {
        if (rf & 1) {
          \u0275\u0275viewQuery(_c05, 5);
        }
        if (rf & 2) {
          let _t = void 0;
          \u0275\u0275queryRefresh(_t = \u0275\u0275loadQuery()) && (ctx._button = _t.first);
        }
      },
      hostAttrs: [1, "mat-datepicker-toggle"],
      hostVars: 8,
      hostBindings: function MatDatepickerToggle_HostBindings(rf, ctx) {
        if (rf & 1) {
          \u0275\u0275listener("click", function MatDatepickerToggle_click_HostBindingHandler($event) {
            return ctx._open($event);
          });
        }
        if (rf & 2) {
          \u0275\u0275attribute("tabindex", null)("data-mat-calendar", ctx.datepicker ? ctx.datepicker.id : null);
          \u0275\u0275classProp("mat-datepicker-toggle-active", ctx.datepicker && ctx.datepicker.opened)("mat-accent", ctx.datepicker && ctx.datepicker.color === "accent")("mat-warn", ctx.datepicker && ctx.datepicker.color === "warn");
        }
      },
      inputs: {
        datepicker: [0, "for", "datepicker"],
        tabIndex: "tabIndex",
        ariaLabel: [0, "aria-label", "ariaLabel"],
        disabled: [2, "disabled", "disabled", booleanAttribute],
        disableRipple: "disableRipple"
      },
      exportAs: ["matDatepickerToggle"],
      features: [\u0275\u0275NgOnChangesFeature],
      ngContentSelectors: _c24,
      decls: 4,
      vars: 7,
      consts: [["button", ""], ["matIconButton", "", "type", "button", 3, "tabIndex", "disabled", "disableRipple"], ["viewBox", "0 0 24 24", "width", "24px", "height", "24px", "fill", "currentColor", "focusable", "false", "aria-hidden", "true", 1, "mat-datepicker-toggle-default-icon"], ["d", "M19 3h-1V1h-2v2H8V1H6v2H5c-1.11 0-1.99.9-1.99 2L3 19c0 1.1.89 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm0 16H5V8h14v11zM7 10h5v5H7z"]],
      template: function MatDatepickerToggle_Template(rf, ctx) {
        if (rf & 1) {
          \u0275\u0275projectionDef(_c15);
          \u0275\u0275elementStart(0, "button", 1, 0);
          \u0275\u0275conditionalCreate(2, MatDatepickerToggle_Conditional_2_Template, 2, 0, "svg", 2);
          \u0275\u0275projection(3);
          \u0275\u0275elementEnd();
        }
        if (rf & 2) {
          \u0275\u0275property("tabIndex", ctx.disabled ? -1 : ctx.tabIndex)("disabled", ctx.disabled)("disableRipple", ctx.disableRipple);
          \u0275\u0275attribute("aria-haspopup", ctx.datepicker ? "dialog" : null)("aria-label", ctx.ariaLabel || ctx._intl.openCalendarLabel)("aria-expanded", ctx.datepicker ? ctx.datepicker.opened : null);
          \u0275\u0275advance(2);
          \u0275\u0275conditional(!ctx._customIcon ? 2 : -1);
        }
      },
      dependencies: [MatIconButton],
      styles: [".mat-datepicker-toggle {\n  pointer-events: auto;\n  color: var(--%NS%mat-datepicker-toggle-icon-color, var(--%NS%mat-sys-on-surface-variant));\n}\n.mat-datepicker-toggle button {\n  color: inherit;\n}\n\n.mat-datepicker-toggle-active {\n  color: var(--%NS%mat-datepicker-toggle-active-state-icon-color, var(--%NS%mat-sys-primary));\n}\n\n@media (forced-colors: active) {\n  .mat-datepicker-toggle-default-icon {\n    color: CanvasText;\n  }\n}\n"],
      encapsulation: 2
    });
  })();
};
(() => {
  (typeof ngDevMode === "undefined" || ngDevMode) && setClassMetadata(MatDatepickerToggle, [{
    type: Component,
    args: [{
      selector: "mat-datepicker-toggle",
      host: {
        "class": "mat-datepicker-toggle",
        "[attr.tabindex]": "null",
        "[class.mat-datepicker-toggle-active]": "datepicker && datepicker.opened",
        "[class.mat-accent]": 'datepicker && datepicker.color === "accent"',
        "[class.mat-warn]": 'datepicker && datepicker.color === "warn"',
        "[attr.data-mat-calendar]": "datepicker ? datepicker.id : null",
        "(click)": "_open($event)"
      },
      exportAs: "matDatepickerToggle",
      encapsulation: ViewEncapsulation.None,
      imports: [MatIconButton],
      template: `<button
  #button
  matIconButton
  type="button"
  [attr.aria-haspopup]="datepicker ? 'dialog' : null"
  [attr.aria-label]="ariaLabel || _intl.openCalendarLabel"
  [tabIndex]="disabled ? -1 : tabIndex"
  [attr.aria-expanded]="datepicker ? datepicker.opened : null"
  [disabled]="disabled"
  [disableRipple]="disableRipple">

  @if (!_customIcon) {
    <svg
      class="mat-datepicker-toggle-default-icon"
      viewBox="0 0 24 24"
      width="24px"
      height="24px"
      fill="currentColor"
      focusable="false"
      aria-hidden="true">
      <path d="M19 3h-1V1h-2v2H8V1H6v2H5c-1.11 0-1.99.9-1.99 2L3 19c0 1.1.89 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm0 16H5V8h14v11zM7 10h5v5H7z"/>
    </svg>
  }

  <ng-content select="[matDatepickerToggleIcon]" />
</button>
`,
      styles: [".mat-datepicker-toggle {\n  pointer-events: auto;\n  color: var(--mat-datepicker-toggle-icon-color, var(--mat-sys-on-surface-variant));\n}\n.mat-datepicker-toggle button {\n  color: inherit;\n}\n\n.mat-datepicker-toggle-active {\n  color: var(--mat-datepicker-toggle-active-state-icon-color, var(--mat-sys-primary));\n}\n\n@media (forced-colors: active) {\n  .mat-datepicker-toggle-default-icon {\n    color: CanvasText;\n  }\n}\n"]
    }]
  }], () => [], {
    datepicker: [{
      type: Input,
      args: ["for"]
    }],
    tabIndex: [{
      type: Input
    }],
    ariaLabel: [{
      type: Input,
      args: ["aria-label"]
    }],
    disabled: [{
      type: Input,
      args: [{
        transform: booleanAttribute
      }]
    }],
    disableRipple: [{
      type: Input
    }],
    _customIcon: [{
      type: ContentChild,
      args: [MatDatepickerToggleIcon]
    }],
    _button: [{
      type: ViewChild,
      args: ["button"]
    }]
  });
})();
var MatDateRangeInput = class _MatDateRangeInput {
  _changeDetectorRef = inject(ChangeDetectorRef);
  _elementRef = inject(ElementRef);
  _dateAdapter = inject(DateAdapter, {
    optional: true
  });
  _formField = inject(MAT_FORM_FIELD, {
    optional: true
  });
  _closedSubscription = Subscription.EMPTY;
  _openedSubscription = Subscription.EMPTY;
  _startInput;
  _endInput;
  get value() {
    return this._model ? this._model.selection : null;
  }
  id = inject(_IdGenerator).getId("mat-date-range-input-");
  focused = false;
  get shouldLabelFloat() {
    return this.focused || !this.empty;
  }
  controlType = "mat-date-range-input";
  get placeholder() {
    const start = this._startInput?._getPlaceholder() || "";
    const end = this._endInput?._getPlaceholder() || "";
    return start || end ? `${start} ${this.separator} ${end}` : "";
  }
  get rangePicker() {
    return this._rangePicker;
  }
  set rangePicker(rangePicker) {
    if (rangePicker) {
      this._model = rangePicker.registerInput(this);
      this._rangePicker = rangePicker;
      this._closedSubscription.unsubscribe();
      this._openedSubscription.unsubscribe();
      this._ariaOwns.set(this.rangePicker.opened ? rangePicker.id : null);
      this._closedSubscription = rangePicker.closedStream.subscribe(() => {
        this._startInput?._onTouched();
        this._endInput?._onTouched();
        this._ariaOwns.set(null);
      });
      this._openedSubscription = rangePicker.openedStream.subscribe(() => {
        this._ariaOwns.set(rangePicker.id);
      });
      this._registerModel(this._model);
    }
  }
  _rangePicker;
  _ariaOwns = signal(null, ...ngDevMode ? [{
    debugName: "_ariaOwns"
  }] : []);
  get required() {
    return this._required ?? (this._isTargetRequired(this) || this._isTargetRequired(this._startInput) || this._isTargetRequired(this._endInput)) ?? false;
  }
  set required(value) {
    this._required = value;
  }
  _required;
  get dateFilter() {
    return this._dateFilter;
  }
  set dateFilter(value) {
    const start = this._startInput;
    const end = this._endInput;
    const wasMatchingStart = start && start._matchesFilter(start.value);
    const wasMatchingEnd = end && end._matchesFilter(start.value);
    this._dateFilter = value;
    if (start && start._matchesFilter(start.value) !== wasMatchingStart) {
      start._validatorOnChange();
    }
    if (end && end._matchesFilter(end.value) !== wasMatchingEnd) {
      end._validatorOnChange();
    }
  }
  _dateFilter;
  get min() {
    return this._min;
  }
  set min(value) {
    const validValue = this._dateAdapter.getValidDateOrNull(this._dateAdapter.deserialize(value));
    if (!this._dateAdapter.sameDate(validValue, this._min)) {
      this._min = validValue;
      this._revalidate();
    }
  }
  _min = null;
  get max() {
    return this._max;
  }
  set max(value) {
    const validValue = this._dateAdapter.getValidDateOrNull(this._dateAdapter.deserialize(value));
    if (!this._dateAdapter.sameDate(validValue, this._max)) {
      this._max = validValue;
      this._revalidate();
    }
  }
  _max = null;
  get disabled() {
    return this._startInput && this._endInput ? this._startInput.disabled && this._endInput.disabled : this._groupDisabled;
  }
  set disabled(value) {
    if (value !== this._groupDisabled) {
      this._groupDisabled = value;
      this.stateChanges.next(void 0);
    }
  }
  _groupDisabled = false;
  get errorState() {
    if (this._startInput && this._endInput) {
      return this._startInput.errorState || this._endInput.errorState;
    }
    return false;
  }
  get empty() {
    const startEmpty = this._startInput ? this._startInput.isEmpty() : false;
    const endEmpty = this._endInput ? this._endInput.isEmpty() : false;
    return startEmpty && endEmpty;
  }
  _ariaDescribedBy = null;
  _model;
  separator = "\u2013";
  comparisonStart = null;
  comparisonEnd = null;
  ngControl;
  stateChanges = new Subject();
  disableAutomaticLabeling = true;
  constructor() {
    if (!this._dateAdapter && (typeof ngDevMode === "undefined" || ngDevMode)) {
      throw createMissingDateImplError("DateAdapter");
    }
    if (this._formField?._elementRef.nativeElement.classList.contains("mat-mdc-form-field")) {
      this._elementRef.nativeElement.classList.add("mat-mdc-input-element", "mat-mdc-form-field-input-control", "mdc-text-field__input");
    }
    this.ngControl = inject(ControlContainer, {
      optional: true,
      self: true
    });
  }
  get describedByIds() {
    const element = this._elementRef.nativeElement;
    const existingDescribedBy = element.getAttribute("aria-describedby");
    return existingDescribedBy?.split(" ") || [];
  }
  setDescribedByIds(ids) {
    this._ariaDescribedBy = ids.length ? ids.join(" ") : null;
  }
  onContainerClick() {
    if (!this.focused && !this.disabled) {
      if (!this._model || !this._model.selection.start) {
        this._startInput.focus();
      } else {
        this._endInput.focus();
      }
    }
  }
  ngAfterContentInit() {
    if (typeof ngDevMode === "undefined" || ngDevMode) {
      if (!this._startInput) {
        throw Error("mat-date-range-input must contain a matStartDate input");
      }
      if (!this._endInput) {
        throw Error("mat-date-range-input must contain a matEndDate input");
      }
    }
    if (this._model) {
      this._registerModel(this._model);
    }
    merge(this._startInput.stateChanges, this._endInput.stateChanges).subscribe(() => {
      this.stateChanges.next(void 0);
    });
  }
  ngOnChanges(changes) {
    if (dateInputsHaveChanged(changes, this._dateAdapter)) {
      this.stateChanges.next(void 0);
    }
  }
  ngOnDestroy() {
    this._closedSubscription.unsubscribe();
    this._openedSubscription.unsubscribe();
    this.stateChanges.complete();
  }
  getStartValue() {
    return this.value ? this.value.start : null;
  }
  getThemePalette() {
    return this._formField ? this._formField.color : void 0;
  }
  getConnectedOverlayOrigin() {
    return this._formField ? this._formField.getConnectedOverlayOrigin() : this._elementRef;
  }
  getOverlayLabelId() {
    return this._formField ? this._formField.getLabelId() : null;
  }
  _getInputMirrorValue(part) {
    const input2 = part === "start" ? this._startInput : this._endInput;
    return input2 ? input2.getMirrorValue() : "";
  }
  _shouldHidePlaceholders() {
    return this._startInput ? !this._startInput.isEmpty() : false;
  }
  _handleChildValueChange() {
    this.stateChanges.next(void 0);
    this._changeDetectorRef.markForCheck();
  }
  _openDatepicker() {
    if (this._rangePicker) {
      this._rangePicker.open();
    }
  }
  _shouldHideSeparator() {
    return (!this._formField || this._formField.getLabelId() && !this._formField._shouldLabelFloat()) && this.empty;
  }
  _getAriaLabelledby() {
    const formField = this._formField;
    return formField && formField._hasFloatingLabel() ? formField._labelId : null;
  }
  _getStartDateAccessibleName() {
    return this._startInput._getAccessibleName();
  }
  _getEndDateAccessibleName() {
    return this._endInput._getAccessibleName();
  }
  _updateFocus(origin) {
    this.focused = origin !== null;
    this.stateChanges.next();
  }
  _revalidate() {
    if (this._startInput) {
      this._startInput._validatorOnChange();
    }
    if (this._endInput) {
      this._endInput._validatorOnChange();
    }
  }
  _registerModel(model) {
    if (this._startInput) {
      this._startInput._registerModel(model);
    }
    if (this._endInput) {
      this._endInput._registerModel(model);
    }
  }
  _isTargetRequired(target) {
    return target?.ngControl?.control?.hasValidator(Validators.required);
  }
  static \u0275fac = function MatDateRangeInput_Factory(__ngFactoryType__) {
    return new (__ngFactoryType__ || _MatDateRangeInput)();
  };
  static \u0275cmp = (function() {
    const _c05 = [[["input", "matStartDate", ""]], [["input", "matEndDate", ""]]];
    const _c15 = ["input[matStartDate]", "input[matEndDate]"];
    return /* @__PURE__ */ \u0275\u0275defineComponent({
      type: _MatDateRangeInput,
      selectors: [["mat-date-range-input"]],
      hostAttrs: ["role", "group", 1, "mat-date-range-input"],
      hostVars: 8,
      hostBindings: function MatDateRangeInput_HostBindings(rf, ctx) {
        if (rf & 2) {
          \u0275\u0275attribute("id", ctx.id)("aria-labelledby", ctx._getAriaLabelledby())("aria-describedby", ctx._ariaDescribedBy)("data-mat-calendar", ctx.rangePicker ? ctx.rangePicker.id : null);
          \u0275\u0275classProp("mat-date-range-input-hide-placeholders", ctx._shouldHidePlaceholders())("mat-date-range-input-required", ctx.required);
        }
      },
      inputs: {
        rangePicker: "rangePicker",
        required: [2, "required", "required", booleanAttribute],
        dateFilter: "dateFilter",
        min: "min",
        max: "max",
        disabled: [2, "disabled", "disabled", booleanAttribute],
        separator: "separator",
        comparisonStart: "comparisonStart",
        comparisonEnd: "comparisonEnd"
      },
      exportAs: ["matDateRangeInput"],
      features: [\u0275\u0275ProvidersFeature([{
        provide: MatFormFieldControl,
        useExisting: _MatDateRangeInput
      }]), \u0275\u0275NgOnChangesFeature],
      ngContentSelectors: _c15,
      decls: 11,
      vars: 5,
      consts: [["cdkMonitorSubtreeFocus", "", 1, "mat-date-range-input-container", 3, "cdkFocusChange"], [1, "mat-date-range-input-wrapper"], ["aria-hidden", "true", 1, "mat-date-range-input-mirror"], [1, "mat-date-range-input-separator"], [1, "mat-date-range-input-wrapper", "mat-date-range-input-end-wrapper"]],
      template: function MatDateRangeInput_Template(rf, ctx) {
        if (rf & 1) {
          \u0275\u0275projectionDef(_c05);
          \u0275\u0275elementStart(0, "div", 0);
          \u0275\u0275listener("cdkFocusChange", function MatDateRangeInput_Template_div_cdkFocusChange_0_listener($event) {
            return ctx._updateFocus($event);
          });
          \u0275\u0275elementStart(1, "div", 1);
          \u0275\u0275projection(2);
          \u0275\u0275elementStart(3, "span", 2);
          \u0275\u0275text(4);
          \u0275\u0275elementEnd()();
          \u0275\u0275elementStart(5, "span", 3);
          \u0275\u0275text(6);
          \u0275\u0275elementEnd();
          \u0275\u0275elementStart(7, "div", 4);
          \u0275\u0275projection(8, 1);
          \u0275\u0275elementStart(9, "span", 2);
          \u0275\u0275text(10);
          \u0275\u0275elementEnd()()();
        }
        if (rf & 2) {
          \u0275\u0275advance(4);
          \u0275\u0275textInterpolate(ctx._getInputMirrorValue("start"));
          \u0275\u0275advance();
          \u0275\u0275classProp("mat-date-range-input-separator-hidden", ctx._shouldHideSeparator());
          \u0275\u0275advance();
          \u0275\u0275textInterpolate(ctx.separator);
          \u0275\u0275advance(4);
          \u0275\u0275textInterpolate(ctx._getInputMirrorValue("end"));
        }
      },
      dependencies: [CdkMonitorFocus],
      styles: [".mat-date-range-input {\n  display: block;\n  width: 100%;\n}\n\n.mat-date-range-input-container {\n  display: flex;\n  align-items: center;\n}\n\n.mat-date-range-input-separator {\n  transition: opacity 400ms 133.3333333333ms cubic-bezier(0.25, 0.8, 0.25, 1);\n  margin: 0 4px;\n  color: var(--%NS%mat-datepicker-range-input-separator-color, var(--%NS%mat-sys-on-surface));\n}\n.mat-form-field-disabled .mat-date-range-input-separator {\n  color: var(--%NS%mat-datepicker-range-input-disabled-state-separator-color, color-mix(in srgb, var(--%NS%mat-sys-on-surface) 38%, transparent));\n}\n._mat-animation-noopable .mat-date-range-input-separator {\n  transition: none;\n}\n\n.mat-date-range-input-separator-hidden {\n  -webkit-user-select: none;\n  user-select: none;\n  opacity: 0;\n  transition: none;\n}\n\n.mat-date-range-input-wrapper {\n  position: relative;\n  overflow: hidden;\n  max-width: calc(50% - 4px);\n}\n\n.mat-date-range-input-end-wrapper {\n  flex-grow: 1;\n}\n\n.mat-date-range-input-inner {\n  position: absolute;\n  top: 0;\n  left: 0;\n  font: inherit;\n  background: transparent;\n  color: currentColor;\n  border: none;\n  outline: none;\n  padding: 0;\n  margin: 0;\n  vertical-align: bottom;\n  text-align: inherit;\n  -webkit-appearance: none;\n  width: 100%;\n  height: 100%;\n}\n.mat-date-range-input-inner:-moz-ui-invalid {\n  box-shadow: none;\n}\n.mat-date-range-input-inner::placeholder {\n  transition: color 400ms 133.3333333333ms cubic-bezier(0.25, 0.8, 0.25, 1);\n}\n.mat-date-range-input-inner::-moz-placeholder {\n  transition: color 400ms 133.3333333333ms cubic-bezier(0.25, 0.8, 0.25, 1);\n}\n.mat-date-range-input-inner::-webkit-input-placeholder {\n  transition: color 400ms 133.3333333333ms cubic-bezier(0.25, 0.8, 0.25, 1);\n}\n.mat-date-range-input-inner:-ms-input-placeholder {\n  transition: color 400ms 133.3333333333ms cubic-bezier(0.25, 0.8, 0.25, 1);\n}\n.mat-date-range-input-inner[disabled] {\n  color: var(--%NS%mat-datepicker-range-input-disabled-state-text-color, color-mix(in srgb, var(--%NS%mat-sys-on-surface) 38%, transparent));\n}\n.mat-form-field-hide-placeholder .mat-date-range-input-inner::placeholder, .mat-date-range-input-hide-placeholders .mat-date-range-input-inner::placeholder {\n  -webkit-user-select: none;\n  user-select: none;\n  color: transparent !important;\n  -webkit-text-fill-color: transparent;\n  transition: none;\n}\n@media (forced-colors: active) {\n  .mat-form-field-hide-placeholder .mat-date-range-input-inner::placeholder, .mat-date-range-input-hide-placeholders .mat-date-range-input-inner::placeholder {\n    opacity: 0;\n  }\n}\n.mat-form-field-hide-placeholder .mat-date-range-input-inner::-moz-placeholder, .mat-date-range-input-hide-placeholders .mat-date-range-input-inner::-moz-placeholder {\n  -webkit-user-select: none;\n  user-select: none;\n  color: transparent !important;\n  -webkit-text-fill-color: transparent;\n  transition: none;\n}\n@media (forced-colors: active) {\n  .mat-form-field-hide-placeholder .mat-date-range-input-inner::-moz-placeholder, .mat-date-range-input-hide-placeholders .mat-date-range-input-inner::-moz-placeholder {\n    opacity: 0;\n  }\n}\n.mat-form-field-hide-placeholder .mat-date-range-input-inner::-webkit-input-placeholder, .mat-date-range-input-hide-placeholders .mat-date-range-input-inner::-webkit-input-placeholder {\n  -webkit-user-select: none;\n  user-select: none;\n  color: transparent !important;\n  -webkit-text-fill-color: transparent;\n  transition: none;\n}\n@media (forced-colors: active) {\n  .mat-form-field-hide-placeholder .mat-date-range-input-inner::-webkit-input-placeholder, .mat-date-range-input-hide-placeholders .mat-date-range-input-inner::-webkit-input-placeholder {\n    opacity: 0;\n  }\n}\n.mat-form-field-hide-placeholder .mat-date-range-input-inner:-ms-input-placeholder, .mat-date-range-input-hide-placeholders .mat-date-range-input-inner:-ms-input-placeholder {\n  -webkit-user-select: none;\n  user-select: none;\n  color: transparent !important;\n  -webkit-text-fill-color: transparent;\n  transition: none;\n}\n@media (forced-colors: active) {\n  .mat-form-field-hide-placeholder .mat-date-range-input-inner:-ms-input-placeholder, .mat-date-range-input-hide-placeholders .mat-date-range-input-inner:-ms-input-placeholder {\n    opacity: 0;\n  }\n}\n._mat-animation-noopable .mat-date-range-input-inner::placeholder {\n  transition: none;\n}\n._mat-animation-noopable .mat-date-range-input-inner::-moz-placeholder {\n  transition: none;\n}\n._mat-animation-noopable .mat-date-range-input-inner::-webkit-input-placeholder {\n  transition: none;\n}\n._mat-animation-noopable .mat-date-range-input-inner:-ms-input-placeholder {\n  transition: none;\n}\n\n.mat-date-range-input-mirror {\n  -webkit-user-select: none;\n  user-select: none;\n  visibility: hidden;\n  white-space: nowrap;\n  display: inline-block;\n  min-width: 2px;\n}\n\n.mat-mdc-form-field-type-mat-date-range-input .mat-mdc-form-field-infix {\n  width: 200px;\n}\n"],
      encapsulation: 2
    });
  })();
};
(() => {
  (typeof ngDevMode === "undefined" || ngDevMode) && setClassMetadata(MatDateRangeInput, [{
    type: Component,
    args: [{
      selector: "mat-date-range-input",
      exportAs: "matDateRangeInput",
      host: {
        "class": "mat-date-range-input",
        "[class.mat-date-range-input-hide-placeholders]": "_shouldHidePlaceholders()",
        "[class.mat-date-range-input-required]": "required",
        "[attr.id]": "id",
        "role": "group",
        "[attr.aria-labelledby]": "_getAriaLabelledby()",
        "[attr.aria-describedby]": "_ariaDescribedBy",
        "[attr.data-mat-calendar]": "rangePicker ? rangePicker.id : null"
      },
      encapsulation: ViewEncapsulation.None,
      providers: [{
        provide: MatFormFieldControl,
        useExisting: MatDateRangeInput
      }],
      imports: [CdkMonitorFocus],
      template: `<div
  class="mat-date-range-input-container"
  cdkMonitorSubtreeFocus
  (cdkFocusChange)="_updateFocus($event)">
  <div class="mat-date-range-input-wrapper">
    <ng-content select="input[matStartDate]" />
    <span
      class="mat-date-range-input-mirror"
      aria-hidden="true">{{_getInputMirrorValue('start')}}</span>
  </div>

  <span
    class="mat-date-range-input-separator"
    [class.mat-date-range-input-separator-hidden]="_shouldHideSeparator()">{{separator}}</span>

  <div class="mat-date-range-input-wrapper mat-date-range-input-end-wrapper">
    <ng-content select="input[matEndDate]" />
    <span
      class="mat-date-range-input-mirror"
      aria-hidden="true">{{_getInputMirrorValue('end')}}</span>
  </div>
</div>

`,
      styles: [".mat-date-range-input {\n  display: block;\n  width: 100%;\n}\n\n.mat-date-range-input-container {\n  display: flex;\n  align-items: center;\n}\n\n.mat-date-range-input-separator {\n  transition: opacity 400ms 133.3333333333ms cubic-bezier(0.25, 0.8, 0.25, 1);\n  margin: 0 4px;\n  color: var(--mat-datepicker-range-input-separator-color, var(--mat-sys-on-surface));\n}\n.mat-form-field-disabled .mat-date-range-input-separator {\n  color: var(--mat-datepicker-range-input-disabled-state-separator-color, color-mix(in srgb, var(--mat-sys-on-surface) 38%, transparent));\n}\n._mat-animation-noopable .mat-date-range-input-separator {\n  transition: none;\n}\n\n.mat-date-range-input-separator-hidden {\n  -webkit-user-select: none;\n  user-select: none;\n  opacity: 0;\n  transition: none;\n}\n\n.mat-date-range-input-wrapper {\n  position: relative;\n  overflow: hidden;\n  max-width: calc(50% - 4px);\n}\n\n.mat-date-range-input-end-wrapper {\n  flex-grow: 1;\n}\n\n.mat-date-range-input-inner {\n  position: absolute;\n  top: 0;\n  left: 0;\n  font: inherit;\n  background: transparent;\n  color: currentColor;\n  border: none;\n  outline: none;\n  padding: 0;\n  margin: 0;\n  vertical-align: bottom;\n  text-align: inherit;\n  -webkit-appearance: none;\n  width: 100%;\n  height: 100%;\n}\n.mat-date-range-input-inner:-moz-ui-invalid {\n  box-shadow: none;\n}\n.mat-date-range-input-inner::placeholder {\n  transition: color 400ms 133.3333333333ms cubic-bezier(0.25, 0.8, 0.25, 1);\n}\n.mat-date-range-input-inner::-moz-placeholder {\n  transition: color 400ms 133.3333333333ms cubic-bezier(0.25, 0.8, 0.25, 1);\n}\n.mat-date-range-input-inner::-webkit-input-placeholder {\n  transition: color 400ms 133.3333333333ms cubic-bezier(0.25, 0.8, 0.25, 1);\n}\n.mat-date-range-input-inner:-ms-input-placeholder {\n  transition: color 400ms 133.3333333333ms cubic-bezier(0.25, 0.8, 0.25, 1);\n}\n.mat-date-range-input-inner[disabled] {\n  color: var(--mat-datepicker-range-input-disabled-state-text-color, color-mix(in srgb, var(--mat-sys-on-surface) 38%, transparent));\n}\n.mat-form-field-hide-placeholder .mat-date-range-input-inner::placeholder, .mat-date-range-input-hide-placeholders .mat-date-range-input-inner::placeholder {\n  -webkit-user-select: none;\n  user-select: none;\n  color: transparent !important;\n  -webkit-text-fill-color: transparent;\n  transition: none;\n}\n@media (forced-colors: active) {\n  .mat-form-field-hide-placeholder .mat-date-range-input-inner::placeholder, .mat-date-range-input-hide-placeholders .mat-date-range-input-inner::placeholder {\n    opacity: 0;\n  }\n}\n.mat-form-field-hide-placeholder .mat-date-range-input-inner::-moz-placeholder, .mat-date-range-input-hide-placeholders .mat-date-range-input-inner::-moz-placeholder {\n  -webkit-user-select: none;\n  user-select: none;\n  color: transparent !important;\n  -webkit-text-fill-color: transparent;\n  transition: none;\n}\n@media (forced-colors: active) {\n  .mat-form-field-hide-placeholder .mat-date-range-input-inner::-moz-placeholder, .mat-date-range-input-hide-placeholders .mat-date-range-input-inner::-moz-placeholder {\n    opacity: 0;\n  }\n}\n.mat-form-field-hide-placeholder .mat-date-range-input-inner::-webkit-input-placeholder, .mat-date-range-input-hide-placeholders .mat-date-range-input-inner::-webkit-input-placeholder {\n  -webkit-user-select: none;\n  user-select: none;\n  color: transparent !important;\n  -webkit-text-fill-color: transparent;\n  transition: none;\n}\n@media (forced-colors: active) {\n  .mat-form-field-hide-placeholder .mat-date-range-input-inner::-webkit-input-placeholder, .mat-date-range-input-hide-placeholders .mat-date-range-input-inner::-webkit-input-placeholder {\n    opacity: 0;\n  }\n}\n.mat-form-field-hide-placeholder .mat-date-range-input-inner:-ms-input-placeholder, .mat-date-range-input-hide-placeholders .mat-date-range-input-inner:-ms-input-placeholder {\n  -webkit-user-select: none;\n  user-select: none;\n  color: transparent !important;\n  -webkit-text-fill-color: transparent;\n  transition: none;\n}\n@media (forced-colors: active) {\n  .mat-form-field-hide-placeholder .mat-date-range-input-inner:-ms-input-placeholder, .mat-date-range-input-hide-placeholders .mat-date-range-input-inner:-ms-input-placeholder {\n    opacity: 0;\n  }\n}\n._mat-animation-noopable .mat-date-range-input-inner::placeholder {\n  transition: none;\n}\n._mat-animation-noopable .mat-date-range-input-inner::-moz-placeholder {\n  transition: none;\n}\n._mat-animation-noopable .mat-date-range-input-inner::-webkit-input-placeholder {\n  transition: none;\n}\n._mat-animation-noopable .mat-date-range-input-inner:-ms-input-placeholder {\n  transition: none;\n}\n\n.mat-date-range-input-mirror {\n  -webkit-user-select: none;\n  user-select: none;\n  visibility: hidden;\n  white-space: nowrap;\n  display: inline-block;\n  min-width: 2px;\n}\n\n.mat-mdc-form-field-type-mat-date-range-input .mat-mdc-form-field-infix {\n  width: 200px;\n}\n"]
    }]
  }], () => [], {
    rangePicker: [{
      type: Input
    }],
    required: [{
      type: Input,
      args: [{
        transform: booleanAttribute
      }]
    }],
    dateFilter: [{
      type: Input
    }],
    min: [{
      type: Input
    }],
    max: [{
      type: Input
    }],
    disabled: [{
      type: Input,
      args: [{
        transform: booleanAttribute
      }]
    }],
    separator: [{
      type: Input
    }],
    comparisonStart: [{
      type: Input
    }],
    comparisonEnd: [{
      type: Input
    }]
  });
})();
function _computeAriaAccessibleName(element) {
  return _computeAriaAccessibleNameInternal(element, true);
}
function ssrSafeIsElement(node) {
  return node.nodeType === Node.ELEMENT_NODE;
}
function ssrSafeIsHTMLInputElement(node) {
  return node.nodeName === "INPUT";
}
function ssrSafeIsHTMLTextAreaElement(node) {
  return node.nodeName === "TEXTAREA";
}
function _computeAriaAccessibleNameInternal(currentNode, isDirectlyReferenced) {
  if (ssrSafeIsElement(currentNode) && isDirectlyReferenced) {
    const labelledbyIds = currentNode.getAttribute?.("aria-labelledby")?.split(/\s+/g) || [];
    const validIdRefs = labelledbyIds.reduce((validIds, id2) => {
      const elem = document.getElementById(id2);
      if (elem) {
        validIds.push(elem);
      }
      return validIds;
    }, []);
    if (validIdRefs.length) {
      return validIdRefs.map((idRef) => {
        return _computeAriaAccessibleNameInternal(idRef, false);
      }).join(" ");
    }
  }
  if (ssrSafeIsElement(currentNode)) {
    const ariaLabel = currentNode.getAttribute("aria-label")?.trim();
    if (ariaLabel) {
      return ariaLabel;
    }
  }
  if (ssrSafeIsHTMLInputElement(currentNode) || ssrSafeIsHTMLTextAreaElement(currentNode)) {
    if (currentNode.labels?.length) {
      return Array.from(currentNode.labels).map((x) => _computeAriaAccessibleNameInternal(x, false)).join(" ");
    }
    const placeholder = currentNode.getAttribute("placeholder")?.trim();
    if (placeholder) {
      return placeholder;
    }
    const title2 = currentNode.getAttribute("title")?.trim();
    if (title2) {
      return title2;
    }
  }
  return (currentNode.textContent || "").replace(/\s+/g, " ").trim();
}
var MatDateRangeInputPartBase = class _MatDateRangeInputPartBase extends MatDatepickerInputBase {
  _rangeInput = inject(MatDateRangeInput);
  _elementRef = inject(ElementRef);
  _defaultErrorStateMatcher = inject(ErrorStateMatcher);
  _injector = inject(Injector);
  _rawValue = signal("", ...ngDevMode ? [{
    debugName: "_rawValue"
  }] : []);
  _parentForm = inject(NgForm, {
    optional: true
  });
  _parentFormGroup = inject(FormGroupDirective, {
    optional: true
  });
  ngControl;
  _dir = inject(Directionality, {
    optional: true
  });
  _errorStateTracker;
  get errorStateMatcher() {
    return this._errorStateTracker.matcher;
  }
  set errorStateMatcher(value) {
    this._errorStateTracker.matcher = value;
  }
  get errorState() {
    return this._errorStateTracker.errorState;
  }
  set errorState(value) {
    this._errorStateTracker.errorState = value;
  }
  constructor() {
    super();
    this._errorStateTracker = new _ErrorStateTracker(this._defaultErrorStateMatcher, null, this._parentFormGroup, this._parentForm, this.stateChanges);
  }
  ngOnInit() {
    const ngControl = this._injector.get(NgControl, null, {
      optional: true,
      self: true
    });
    this._errorStateTracker.formField = this._injector.get(FORM_FIELD, null, {
      optional: true,
      self: true
    });
    if (ngControl) {
      this.ngControl = ngControl;
      this._errorStateTracker.ngControl = ngControl;
    }
  }
  ngAfterContentInit() {
    this._register();
  }
  ngDoCheck() {
    if (this.ngControl) {
      this.updateErrorState();
    }
    this._rawValue.set(this._elementRef.nativeElement.value);
  }
  isEmpty() {
    return this._rawValue().length === 0;
  }
  _getPlaceholder() {
    return this._elementRef.nativeElement.placeholder;
  }
  focus() {
    this._elementRef.nativeElement.focus();
  }
  getMirrorValue() {
    const value = this._rawValue();
    return value.length > 0 ? value : this._getPlaceholder();
  }
  updateErrorState() {
    this._errorStateTracker.updateErrorState();
  }
  _onInput(event) {
    super._onInput(event);
    this._rangeInput._handleChildValueChange();
  }
  _openPopup() {
    this._rangeInput._openDatepicker();
  }
  _getMinDate() {
    return this._rangeInput.min;
  }
  _getMaxDate() {
    return this._rangeInput.max;
  }
  _getDateFilter() {
    return this._rangeInput.dateFilter;
  }
  _parentDisabled() {
    return this._rangeInput._groupDisabled;
  }
  _shouldHandleChangeEvent({
    source
  }) {
    return source !== this._rangeInput._startInput && source !== this._rangeInput._endInput;
  }
  _assignValueProgrammatically(value, reformat) {
    super._assignValueProgrammatically(value, reformat);
    const opposite = this === this._rangeInput._startInput ? this._rangeInput._endInput : this._rangeInput._startInput;
    opposite?._validatorOnChange();
    this._rawValue.set(this._elementRef.nativeElement.value);
  }
  _formatValue(value) {
    super._formatValue(value);
    this._rangeInput._handleChildValueChange();
  }
  _getAccessibleName() {
    return _computeAriaAccessibleName(this._elementRef.nativeElement);
  }
  static \u0275fac = function MatDateRangeInputPartBase_Factory(__ngFactoryType__) {
    return new (__ngFactoryType__ || _MatDateRangeInputPartBase)();
  };
  static \u0275dir = /* @__PURE__ */ \u0275\u0275defineDirective({
    type: _MatDateRangeInputPartBase,
    inputs: {
      errorStateMatcher: "errorStateMatcher"
    },
    features: [\u0275\u0275InheritDefinitionFeature]
  });
};
(() => {
  (typeof ngDevMode === "undefined" || ngDevMode) && setClassMetadata(MatDateRangeInputPartBase, [{
    type: Directive
  }], () => [], {
    errorStateMatcher: [{
      type: Input
    }]
  });
})();
var MatStartDate = class _MatStartDate extends MatDateRangeInputPartBase {
  _startValidator = (control) => {
    const start = this._dateAdapter.getValidDateOrNull(this._dateAdapter.deserialize(control.value));
    const end = this._model ? this._model.selection.end : null;
    return !start || !end || this._dateAdapter.compareDate(start, end) <= 0 ? null : {
      "matStartDateInvalid": {
        "end": end,
        "actual": start
      }
    };
  };
  _validator = Validators.compose([...super._getValidators(), this._startValidator]);
  _register() {
    this._rangeInput._startInput = this;
  }
  _getValueFromModel(modelValue) {
    return modelValue.start;
  }
  _shouldHandleChangeEvent(change) {
    if (!super._shouldHandleChangeEvent(change)) {
      return false;
    } else {
      return !change.oldValue?.start ? !!change.selection.start : !change.selection.start || !!this._dateAdapter.compareDate(change.oldValue.start, change.selection.start);
    }
  }
  _assignValueToModel(value) {
    if (this._model) {
      const range3 = new DateRange(value, this._model.selection.end);
      this._model.updateSelection(range3, this);
      this._rangeInput._handleChildValueChange();
    }
  }
  _onKeydown(event) {
    const endInput = this._rangeInput._endInput;
    const element = this._elementRef.nativeElement;
    const isLtr = this._dir?.value !== "rtl";
    if ((event.keyCode === RIGHT_ARROW && isLtr || event.keyCode === LEFT_ARROW && !isLtr) && element.selectionStart === element.value.length && element.selectionEnd === element.value.length) {
      event.preventDefault();
      endInput._elementRef.nativeElement.setSelectionRange(0, 0);
      endInput.focus();
    } else {
      super._onKeydown(event);
    }
  }
  static \u0275fac = /* @__PURE__ */ (() => {
    let \u0275MatStartDate_BaseFactory = void 0;
    return function MatStartDate_Factory(__ngFactoryType__) {
      return (\u0275MatStartDate_BaseFactory || (\u0275MatStartDate_BaseFactory = \u0275\u0275getInheritedFactory(_MatStartDate)))(__ngFactoryType__ || _MatStartDate);
    };
  })();
  static \u0275dir = /* @__PURE__ */ \u0275\u0275defineDirective({
    type: _MatStartDate,
    selectors: [["input", "matStartDate", ""]],
    hostAttrs: ["type", "text", 1, "mat-start-date", "mat-date-range-input-inner"],
    hostVars: 5,
    hostBindings: function MatStartDate_HostBindings(rf, ctx) {
      if (rf & 1) {
        \u0275\u0275listener("input", function MatStartDate_input_HostBindingHandler($event) {
          return ctx._onInput($event);
        })("change", function MatStartDate_change_HostBindingHandler() {
          return ctx._onChange();
        })("keydown", function MatStartDate_keydown_HostBindingHandler($event) {
          return ctx._onKeydown($event);
        })("blur", function MatStartDate_blur_HostBindingHandler() {
          return ctx._onBlur();
        });
      }
      if (rf & 2) {
        \u0275\u0275domProperty("disabled", ctx.disabled);
        \u0275\u0275attribute("aria-haspopup", ctx._rangeInput.rangePicker ? "dialog" : null)("aria-owns", ctx._rangeInput._ariaOwns() || null)("min", ctx._getMinDate() ? ctx._dateAdapter.toIso8601(ctx._getMinDate()) : null)("max", ctx._getMaxDate() ? ctx._dateAdapter.toIso8601(ctx._getMaxDate()) : null);
      }
    },
    outputs: {
      dateChange: "dateChange",
      dateInput: "dateInput"
    },
    features: [\u0275\u0275ProvidersFeature([{
      provide: NG_VALUE_ACCESSOR,
      useExisting: _MatStartDate,
      multi: true
    }, {
      provide: NG_VALIDATORS,
      useExisting: _MatStartDate,
      multi: true
    }]), \u0275\u0275InheritDefinitionFeature]
  });
};
(() => {
  (typeof ngDevMode === "undefined" || ngDevMode) && setClassMetadata(MatStartDate, [{
    type: Directive,
    args: [{
      selector: "input[matStartDate]",
      host: {
        "class": "mat-start-date mat-date-range-input-inner",
        "[disabled]": "disabled",
        "(input)": "_onInput($event)",
        "(change)": "_onChange()",
        "(keydown)": "_onKeydown($event)",
        "[attr.aria-haspopup]": '_rangeInput.rangePicker ? "dialog" : null',
        "[attr.aria-owns]": "_rangeInput._ariaOwns() || null",
        "[attr.min]": "_getMinDate() ? _dateAdapter.toIso8601(_getMinDate()!) : null",
        "[attr.max]": "_getMaxDate() ? _dateAdapter.toIso8601(_getMaxDate()!) : null",
        "(blur)": "_onBlur()",
        "type": "text"
      },
      providers: [{
        provide: NG_VALUE_ACCESSOR,
        useExisting: MatStartDate,
        multi: true
      }, {
        provide: NG_VALIDATORS,
        useExisting: MatStartDate,
        multi: true
      }],
      outputs: ["dateChange", "dateInput"]
    }]
  }], null, null);
})();
var MatEndDate = class _MatEndDate extends MatDateRangeInputPartBase {
  _endValidator = (control) => {
    const end = this._dateAdapter.getValidDateOrNull(this._dateAdapter.deserialize(control.value));
    const start = this._model ? this._model.selection.start : null;
    return !end || !start || this._dateAdapter.compareDate(end, start) >= 0 ? null : {
      "matEndDateInvalid": {
        "start": start,
        "actual": end
      }
    };
  };
  _register() {
    this._rangeInput._endInput = this;
  }
  _validator = Validators.compose([...super._getValidators(), this._endValidator]);
  _getValueFromModel(modelValue) {
    return modelValue.end;
  }
  _shouldHandleChangeEvent(change) {
    if (!super._shouldHandleChangeEvent(change)) {
      return false;
    } else {
      return !change.oldValue?.end ? !!change.selection.end : !change.selection.end || !!this._dateAdapter.compareDate(change.oldValue.end, change.selection.end);
    }
  }
  _assignValueToModel(value) {
    if (this._model) {
      const range3 = new DateRange(this._model.selection.start, value);
      this._model.updateSelection(range3, this);
    }
  }
  _moveCaretToEndOfStartInput() {
    const startInput = this._rangeInput._startInput._elementRef.nativeElement;
    const value = startInput.value;
    if (value.length > 0) {
      startInput.setSelectionRange(value.length, value.length);
    }
    startInput.focus();
  }
  _onKeydown(event) {
    const element = this._elementRef.nativeElement;
    const isLtr = this._dir?.value !== "rtl";
    if (event.keyCode === BACKSPACE && !element.value) {
      this._moveCaretToEndOfStartInput();
    } else if ((event.keyCode === LEFT_ARROW && isLtr || event.keyCode === RIGHT_ARROW && !isLtr) && element.selectionStart === 0 && element.selectionEnd === 0) {
      event.preventDefault();
      this._moveCaretToEndOfStartInput();
    } else {
      super._onKeydown(event);
    }
  }
  static \u0275fac = /* @__PURE__ */ (() => {
    let \u0275MatEndDate_BaseFactory = void 0;
    return function MatEndDate_Factory(__ngFactoryType__) {
      return (\u0275MatEndDate_BaseFactory || (\u0275MatEndDate_BaseFactory = \u0275\u0275getInheritedFactory(_MatEndDate)))(__ngFactoryType__ || _MatEndDate);
    };
  })();
  static \u0275dir = /* @__PURE__ */ \u0275\u0275defineDirective({
    type: _MatEndDate,
    selectors: [["input", "matEndDate", ""]],
    hostAttrs: ["type", "text", 1, "mat-end-date", "mat-date-range-input-inner"],
    hostVars: 5,
    hostBindings: function MatEndDate_HostBindings(rf, ctx) {
      if (rf & 1) {
        \u0275\u0275listener("input", function MatEndDate_input_HostBindingHandler($event) {
          return ctx._onInput($event);
        })("change", function MatEndDate_change_HostBindingHandler() {
          return ctx._onChange();
        })("keydown", function MatEndDate_keydown_HostBindingHandler($event) {
          return ctx._onKeydown($event);
        })("blur", function MatEndDate_blur_HostBindingHandler() {
          return ctx._onBlur();
        });
      }
      if (rf & 2) {
        \u0275\u0275domProperty("disabled", ctx.disabled);
        \u0275\u0275attribute("aria-haspopup", ctx._rangeInput.rangePicker ? "dialog" : null)("aria-owns", ctx._rangeInput._ariaOwns() || null)("min", ctx._getMinDate() ? ctx._dateAdapter.toIso8601(ctx._getMinDate()) : null)("max", ctx._getMaxDate() ? ctx._dateAdapter.toIso8601(ctx._getMaxDate()) : null);
      }
    },
    outputs: {
      dateChange: "dateChange",
      dateInput: "dateInput"
    },
    features: [\u0275\u0275ProvidersFeature([{
      provide: NG_VALUE_ACCESSOR,
      useExisting: _MatEndDate,
      multi: true
    }, {
      provide: NG_VALIDATORS,
      useExisting: _MatEndDate,
      multi: true
    }]), \u0275\u0275InheritDefinitionFeature]
  });
};
(() => {
  (typeof ngDevMode === "undefined" || ngDevMode) && setClassMetadata(MatEndDate, [{
    type: Directive,
    args: [{
      selector: "input[matEndDate]",
      host: {
        "class": "mat-end-date mat-date-range-input-inner",
        "[disabled]": "disabled",
        "(input)": "_onInput($event)",
        "(change)": "_onChange()",
        "(keydown)": "_onKeydown($event)",
        "[attr.aria-haspopup]": '_rangeInput.rangePicker ? "dialog" : null',
        "[attr.aria-owns]": "_rangeInput._ariaOwns() || null",
        "[attr.min]": "_getMinDate() ? _dateAdapter.toIso8601(_getMinDate()!) : null",
        "[attr.max]": "_getMaxDate() ? _dateAdapter.toIso8601(_getMaxDate()!) : null",
        "(blur)": "_onBlur()",
        "type": "text"
      },
      providers: [{
        provide: NG_VALUE_ACCESSOR,
        useExisting: MatEndDate,
        multi: true
      }, {
        provide: NG_VALIDATORS,
        useExisting: MatEndDate,
        multi: true
      }],
      outputs: ["dateChange", "dateInput"]
    }]
  }], null, null);
})();
var MatDateRangePicker = class _MatDateRangePicker extends MatDatepickerBase {
  _forwardContentValues(instance) {
    super._forwardContentValues(instance);
    const input2 = this.datepickerInput;
    if (input2) {
      instance.comparisonStart = input2.comparisonStart;
      instance.comparisonEnd = input2.comparisonEnd;
      instance.startDateAccessibleName = input2._getStartDateAccessibleName();
      instance.endDateAccessibleName = input2._getEndDateAccessibleName();
    }
  }
  static \u0275fac = /* @__PURE__ */ (() => {
    let \u0275MatDateRangePicker_BaseFactory = void 0;
    return function MatDateRangePicker_Factory(__ngFactoryType__) {
      return (\u0275MatDateRangePicker_BaseFactory || (\u0275MatDateRangePicker_BaseFactory = \u0275\u0275getInheritedFactory(_MatDateRangePicker)))(__ngFactoryType__ || _MatDateRangePicker);
    };
  })();
  static \u0275cmp = /* @__PURE__ */ \u0275\u0275defineComponent({
    type: _MatDateRangePicker,
    selectors: [["mat-date-range-picker"]],
    exportAs: ["matDateRangePicker"],
    features: [\u0275\u0275ProvidersFeature([MAT_RANGE_DATE_SELECTION_MODEL_PROVIDER, {
      provide: MAT_DATE_RANGE_SELECTION_STRATEGY,
      useFactory: () => {
        const parent = inject(MAT_DATE_RANGE_SELECTION_STRATEGY, {
          optional: true,
          skipSelf: true
        });
        return parent || new DefaultMatCalendarRangeStrategy(inject(DateAdapter));
      }
    }, {
      provide: MatDatepickerBase,
      useExisting: _MatDateRangePicker
    }]), \u0275\u0275InheritDefinitionFeature],
    decls: 0,
    vars: 0,
    template: function MatDateRangePicker_Template(rf, ctx) {
    },
    encapsulation: 2
  });
};
(() => {
  (typeof ngDevMode === "undefined" || ngDevMode) && setClassMetadata(MatDateRangePicker, [{
    type: Component,
    args: [{
      selector: "mat-date-range-picker",
      template: "",
      exportAs: "matDateRangePicker",
      encapsulation: ViewEncapsulation.None,
      providers: [MAT_RANGE_DATE_SELECTION_MODEL_PROVIDER, {
        provide: MAT_DATE_RANGE_SELECTION_STRATEGY,
        useFactory: () => {
          const parent = inject(MAT_DATE_RANGE_SELECTION_STRATEGY, {
            optional: true,
            skipSelf: true
          });
          return parent || new DefaultMatCalendarRangeStrategy(inject(DateAdapter));
        }
      }, {
        provide: MatDatepickerBase,
        useExisting: MatDateRangePicker
      }]
    }]
  }], null, null);
})();
var MatDatepickerApply = class _MatDatepickerApply {
  _datepicker = inject(MatDatepickerBase);
  _applySelection() {
    this._datepicker._applyPendingSelection();
    this._datepicker.close();
  }
  static \u0275fac = function MatDatepickerApply_Factory(__ngFactoryType__) {
    return new (__ngFactoryType__ || _MatDatepickerApply)();
  };
  static \u0275dir = /* @__PURE__ */ \u0275\u0275defineDirective({
    type: _MatDatepickerApply,
    selectors: [["", "matDatepickerApply", ""], ["", "matDateRangePickerApply", ""]],
    hostBindings: function MatDatepickerApply_HostBindings(rf, ctx) {
      if (rf & 1) {
        \u0275\u0275listener("click", function MatDatepickerApply_click_HostBindingHandler() {
          return ctx._applySelection();
        });
      }
    }
  });
};
(() => {
  (typeof ngDevMode === "undefined" || ngDevMode) && setClassMetadata(MatDatepickerApply, [{
    type: Directive,
    args: [{
      selector: "[matDatepickerApply], [matDateRangePickerApply]",
      host: {
        "(click)": "_applySelection()"
      }
    }]
  }], null, null);
})();
var MatDatepickerCancel = class _MatDatepickerCancel {
  _datepicker = inject(MatDatepickerBase);
  static \u0275fac = function MatDatepickerCancel_Factory(__ngFactoryType__) {
    return new (__ngFactoryType__ || _MatDatepickerCancel)();
  };
  static \u0275dir = /* @__PURE__ */ \u0275\u0275defineDirective({
    type: _MatDatepickerCancel,
    selectors: [["", "matDatepickerCancel", ""], ["", "matDateRangePickerCancel", ""]],
    hostBindings: function MatDatepickerCancel_HostBindings(rf, ctx) {
      if (rf & 1) {
        \u0275\u0275listener("click", function MatDatepickerCancel_click_HostBindingHandler() {
          return ctx._datepicker.close();
        });
      }
    }
  });
};
(() => {
  (typeof ngDevMode === "undefined" || ngDevMode) && setClassMetadata(MatDatepickerCancel, [{
    type: Directive,
    args: [{
      selector: "[matDatepickerCancel], [matDateRangePickerCancel]",
      host: {
        "(click)": "_datepicker.close()"
      }
    }]
  }], null, null);
})();
var MatDatepickerActions = class _MatDatepickerActions {
  _datepicker = inject(MatDatepickerBase);
  _viewContainerRef = inject(ViewContainerRef);
  _template;
  _portal;
  ngAfterViewInit() {
    this._portal = new TemplatePortal(this._template, this._viewContainerRef);
    this._datepicker.registerActions(this._portal);
  }
  ngOnDestroy() {
    this._datepicker.removeActions(this._portal);
    if (this._portal && this._portal.isAttached) {
      this._portal?.detach();
    }
  }
  static \u0275fac = function MatDatepickerActions_Factory(__ngFactoryType__) {
    return new (__ngFactoryType__ || _MatDatepickerActions)();
  };
  static \u0275cmp = /* @__PURE__ */ (function() {
    const _c05 = ["*"];
    function MatDatepickerActions_ng_template_0_Template(rf, ctx) {
      if (rf & 1) {
        \u0275\u0275domElementStart(0, "div", 0);
        \u0275\u0275projection(1);
        \u0275\u0275domElementEnd();
      }
    }
    return /* @__PURE__ */ \u0275\u0275defineComponent({
      type: _MatDatepickerActions,
      selectors: [["mat-datepicker-actions"], ["mat-date-range-picker-actions"]],
      viewQuery: function MatDatepickerActions_Query(rf, ctx) {
        if (rf & 1) {
          \u0275\u0275viewQuery(TemplateRef, 5);
        }
        if (rf & 2) {
          let _t = void 0;
          \u0275\u0275queryRefresh(_t = \u0275\u0275loadQuery()) && (ctx._template = _t.first);
        }
      },
      ngContentSelectors: _c05,
      decls: 1,
      vars: 0,
      consts: [[1, "mat-datepicker-actions"]],
      template: function MatDatepickerActions_Template(rf, ctx) {
        if (rf & 1) {
          \u0275\u0275projectionDef();
          \u0275\u0275domTemplate(0, MatDatepickerActions_ng_template_0_Template, 2, 0, "ng-template");
        }
      },
      styles: [".mat-datepicker-actions {\n  display: flex;\n  justify-content: flex-end;\n  align-items: center;\n  padding: 0 8px 8px 8px;\n}\n.mat-datepicker-actions .mat-mdc-button-base + .mat-mdc-button-base {\n  margin-left: 8px;\n}\n[dir=rtl] .mat-datepicker-actions .mat-mdc-button-base + .mat-mdc-button-base {\n  margin-left: 0;\n  margin-right: 8px;\n}\n"],
      encapsulation: 2
    });
  })();
};
(() => {
  (typeof ngDevMode === "undefined" || ngDevMode) && setClassMetadata(MatDatepickerActions, [{
    type: Component,
    args: [{
      selector: "mat-datepicker-actions, mat-date-range-picker-actions",
      template: `
    <ng-template>
      <div class="mat-datepicker-actions">
        <ng-content />
      </div>
    </ng-template>
  `,
      encapsulation: ViewEncapsulation.None,
      styles: [".mat-datepicker-actions {\n  display: flex;\n  justify-content: flex-end;\n  align-items: center;\n  padding: 0 8px 8px 8px;\n}\n.mat-datepicker-actions .mat-mdc-button-base + .mat-mdc-button-base {\n  margin-left: 8px;\n}\n[dir=rtl] .mat-datepicker-actions .mat-mdc-button-base + .mat-mdc-button-base {\n  margin-left: 0;\n  margin-right: 8px;\n}\n"]
    }]
  }], null, {
    _template: [{
      type: ViewChild,
      args: [TemplateRef]
    }]
  });
})();
var MatDatepickerModule = class _MatDatepickerModule {
  static \u0275fac = function MatDatepickerModule_Factory(__ngFactoryType__) {
    return new (__ngFactoryType__ || _MatDatepickerModule)();
  };
  static \u0275mod = /* @__PURE__ */ \u0275\u0275defineNgModule({
    type: _MatDatepickerModule,
    imports: [OverlayModule, MatCalendar, MatCalendarBody, MatDatepicker, MatDatepickerContent, MatDatepickerInput, MatDatepickerToggle, MatDatepickerToggleIcon, MatMonthView, MatYearView, MatMultiYearView, MatCalendarHeader, MatDateRangeInput, MatStartDate, MatEndDate, MatDateRangePicker, MatDatepickerActions, MatDatepickerCancel, MatDatepickerApply],
    exports: [BidiModule, CdkScrollableModule, MatCalendar, MatCalendarBody, MatDatepicker, MatDatepickerContent, MatDatepickerInput, MatDatepickerToggle, MatDatepickerToggleIcon, MatMonthView, MatYearView, MatMultiYearView, MatCalendarHeader, MatDateRangeInput, MatStartDate, MatEndDate, MatDateRangePicker, MatDatepickerActions, MatDatepickerCancel, MatDatepickerApply]
  });
  static \u0275inj = /* @__PURE__ */ \u0275\u0275defineInjector({
    providers: [MatDatepickerIntl],
    imports: [OverlayModule, MatDatepickerContent, MatDatepickerToggle, MatCalendarHeader, BidiModule, CdkScrollableModule]
  });
};
(() => {
  (typeof ngDevMode === "undefined" || ngDevMode) && setClassMetadata(MatDatepickerModule, [{
    type: NgModule,
    args: [{
      imports: [OverlayModule, MatCalendar, MatCalendarBody, MatDatepicker, MatDatepickerContent, MatDatepickerInput, MatDatepickerToggle, MatDatepickerToggleIcon, MatMonthView, MatYearView, MatMultiYearView, MatCalendarHeader, MatDateRangeInput, MatStartDate, MatEndDate, MatDateRangePicker, MatDatepickerActions, MatDatepickerCancel, MatDatepickerApply],
      exports: [BidiModule, CdkScrollableModule, MatCalendar, MatCalendarBody, MatDatepicker, MatDatepickerContent, MatDatepickerInput, MatDatepickerToggle, MatDatepickerToggleIcon, MatMonthView, MatYearView, MatMultiYearView, MatCalendarHeader, MatDateRangeInput, MatStartDate, MatEndDate, MatDateRangePicker, MatDatepickerActions, MatDatepickerCancel, MatDatepickerApply],
      providers: [MatDatepickerIntl]
    }]
  }], null, null);
})();

// libs/shared/form/ui/year-picker/src/lib/year-picker.component.ts
var YEAR_MODE_FORMATS = {
  parse: {
    dateInput: "yyyy"
  },
  display: {
    dateInput: "yyyy",
    monthYearLabel: "MMM yyyy",
    dateA11yLabel: "yyyy",
    monthYearA11yLabel: "MMMM yyyy"
  }
};
var YearPickerComponent = class _YearPickerComponent {
  touchUi = input(
    false,
    ...ngDevMode ? [{ debugName: "touchUi" }] : (
      /* istanbul ignore next */
      []
    )
  );
  label = input(
    ...ngDevMode ? [void 0, { debugName: "label" }] : (
      /* istanbul ignore next */
      []
    )
  );
  formControl = new FormControl();
  disabled = false;
  #onChanged = () => {
  };
  #onTouched = () => {
  };
  writeValue(year) {
    if (year)
      this.formControl.setValue(year, { emitEvent: false });
  }
  registerOnChange(fn) {
    this.#onChanged = fn;
  }
  registerOnTouched(fn) {
    this.#onTouched = fn;
  }
  setDisabledState(isDisabled) {
    this.disabled = isDisabled;
  }
  onYearSelected(date, datepicker) {
    if (this.disabled)
      return;
    datepicker.close();
    this.formControl.setValue(date, { emitEvent: false });
    this.#onChanged(date.getFullYear());
    this.#onTouched();
  }
  onOpenPicker(picker) {
    if (!picker.opened && !this.disabled)
      picker.open();
  }
  static \u0275fac = function YearPickerComponent_Factory(__ngFactoryType__) {
    return new (__ngFactoryType__ || _YearPickerComponent)();
  };
  static \u0275cmp = /* @__PURE__ */ \u0275\u0275defineComponent({ type: _YearPickerComponent, selectors: [["plastik-year-picker"]], inputs: { touchUi: [1, "touchUi"], label: [1, "label"] }, features: [\u0275\u0275ProvidersFeature([
    { provide: MAT_DATE_LOCALE, useValue: enUS },
    provideDateFnsAdapter(YEAR_MODE_FORMATS),
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => _YearPickerComponent),
      multi: true
    }
  ])], decls: 7, vars: 6, consts: [["picker", ""], ["matInput", "", "readonly", "", "placeholder", "YYYY", 3, "focus", "click", "keydown.arrowdown", "keydown.enter", "formControl", "matDatepicker"], ["matIconSuffix", "", 3, "disabled", "for"], ["startView", "multi-year", "panelClass", "shared-year-picker", 3, "yearSelected", "touchUi"]], template: function YearPickerComponent_Template(rf, ctx) {
    if (rf & 1) {
      const _r1 = \u0275\u0275getCurrentView();
      \u0275\u0275elementStart(0, "mat-form-field")(1, "mat-label");
      \u0275\u0275text(2);
      \u0275\u0275elementEnd();
      \u0275\u0275elementStart(3, "input", 1);
      \u0275\u0275controlCreate();
      \u0275\u0275listener("focus", function YearPickerComponent_Template_input_focus_3_listener() {
        \u0275\u0275restoreView(_r1);
        const picker_r2 = \u0275\u0275reference(6);
        return \u0275\u0275resetView(ctx.onOpenPicker(picker_r2));
      })("click", function YearPickerComponent_Template_input_click_3_listener() {
        \u0275\u0275restoreView(_r1);
        const picker_r2 = \u0275\u0275reference(6);
        return \u0275\u0275resetView(ctx.onOpenPicker(picker_r2));
      })("keydown.arrowdown", function YearPickerComponent_Template_input_keydown_arrowdown_3_listener() {
        \u0275\u0275restoreView(_r1);
        const picker_r2 = \u0275\u0275reference(6);
        return \u0275\u0275resetView(ctx.onOpenPicker(picker_r2));
      })("keydown.enter", function YearPickerComponent_Template_input_keydown_enter_3_listener() {
        \u0275\u0275restoreView(_r1);
        const picker_r2 = \u0275\u0275reference(6);
        return \u0275\u0275resetView(ctx.onOpenPicker(picker_r2));
      });
      \u0275\u0275elementEnd();
      \u0275\u0275element(4, "mat-datepicker-toggle", 2);
      \u0275\u0275elementStart(5, "mat-datepicker", 3, 0);
      \u0275\u0275listener("yearSelected", function YearPickerComponent_Template_mat_datepicker_yearSelected_5_listener($event) {
        \u0275\u0275restoreView(_r1);
        const picker_r2 = \u0275\u0275reference(6);
        return \u0275\u0275resetView(ctx.onYearSelected($event, picker_r2));
      });
      \u0275\u0275elementEnd()();
    }
    if (rf & 2) {
      const picker_r2 = \u0275\u0275reference(6);
      \u0275\u0275advance(2);
      \u0275\u0275textInterpolate(ctx.label());
      \u0275\u0275advance();
      \u0275\u0275property("formControl", ctx.formControl)("matDatepicker", picker_r2);
      \u0275\u0275control();
      \u0275\u0275advance();
      \u0275\u0275property("disabled", ctx.disabled)("for", picker_r2);
      \u0275\u0275advance();
      \u0275\u0275property("touchUi", ctx.touchUi());
    }
  }, dependencies: [
    FormsModule,
    DefaultValueAccessor,
    NgControlStatus,
    ReactiveFormsModule,
    FormControlDirective,
    MatButtonModule,
    MatIconModule,
    MatDatepickerModule,
    MatDatepicker,
    MatDatepickerInput,
    MatDatepickerToggle,
    MatFormFieldModule,
    MatFormField,
    MatLabel,
    MatSuffix,
    MatInputModule,
    MatInput
  ], styles: ["/* libs/shared/form/ui/year-picker/src/lib/year-picker.component.scss */\nplastik-shared-form-ui-year-picker {\n  display: flex;\n}\n.shared-year-picker .mat-calendar-period-button {\n  pointer-events: none;\n}\n.shared-year-picker .mat-calendar-arrow {\n  display: none;\n}\n/*# sourceMappingURL=year-picker.component.css.map */\n"], encapsulation: 2 });
};
(() => {
  (typeof ngDevMode === "undefined" || ngDevMode) && setClassMetadata(YearPickerComponent, [{
    type: Component,
    args: [{ selector: "plastik-year-picker", imports: [
      FormsModule,
      ReactiveFormsModule,
      MatButtonModule,
      MatIconModule,
      MatDatepickerModule,
      MatFormFieldModule,
      MatInputModule
    ], providers: [
      { provide: MAT_DATE_LOCALE, useValue: enUS },
      provideDateFnsAdapter(YEAR_MODE_FORMATS),
      {
        provide: NG_VALUE_ACCESSOR,
        useExisting: forwardRef(() => YearPickerComponent),
        multi: true
      }
    ], encapsulation: ViewEncapsulation.None, changeDetection: ChangeDetectionStrategy.OnPush, template: '<mat-form-field\n  ><mat-label>{{ label() }}</mat-label>\n  <input\n    matInput\n    readonly\n    placeholder="YYYY"\n    [formControl]="formControl"\n    [matDatepicker]="picker"\n    (focus)="onOpenPicker(picker)"\n    (click)="onOpenPicker(picker)"\n    (keydown.arrowdown)="onOpenPicker(picker)"\n    (keydown.enter)="onOpenPicker(picker)" />\n  <mat-datepicker-toggle matIconSuffix [disabled]="disabled" [for]="picker"></mat-datepicker-toggle>\n  <mat-datepicker\n    #picker\n    startView="multi-year"\n    panelClass="shared-year-picker"\n    [touchUi]="touchUi()"\n    (yearSelected)="onYearSelected($event, picker)">\n  </mat-datepicker>\n</mat-form-field>\n', styles: ["/* libs/shared/form/ui/year-picker/src/lib/year-picker.component.scss */\nplastik-shared-form-ui-year-picker {\n  display: flex;\n}\n.shared-year-picker .mat-calendar-period-button {\n  pointer-events: none;\n}\n.shared-year-picker .mat-calendar-arrow {\n  display: none;\n}\n/*# sourceMappingURL=year-picker.component.css.map */\n"] }]
  }], null, { touchUi: [{ type: Input, args: [{ isSignal: true, alias: "touchUi", required: false }] }], label: [{ type: Input, args: [{ isSignal: true, alias: "label", required: false }] }] });
})();
(() => {
  (typeof ngDevMode === "undefined" || ngDevMode) && \u0275setClassDebugInfo(YearPickerComponent, { className: "YearPickerComponent", filePath: "libs/shared/form/ui/year-picker/src/lib/year-picker.component.ts", lineNumber: 62 });
})();

// libs/shared/form/ui/year-picker/src/lib/year-picker-type.component.ts
var YearPickerTypeComponent = class _YearPickerTypeComponent extends FieldType3 {
  static \u0275fac = /* @__PURE__ */ (() => {
    let \u0275YearPickerTypeComponent_BaseFactory;
    return function YearPickerTypeComponent_Factory(__ngFactoryType__) {
      return (\u0275YearPickerTypeComponent_BaseFactory || (\u0275YearPickerTypeComponent_BaseFactory = \u0275\u0275getInheritedFactory(_YearPickerTypeComponent)))(__ngFactoryType__ || _YearPickerTypeComponent);
    };
  })();
  static \u0275cmp = /* @__PURE__ */ \u0275\u0275defineComponent({ type: _YearPickerTypeComponent, selectors: [["plastik-year-picker-type"]], features: [\u0275\u0275InheritDefinitionFeature], decls: 1, vars: 4, consts: [[3, "formControl", "formlyAttributes", "touchUi", "label"]], template: function YearPickerTypeComponent_Template(rf, ctx) {
    if (rf & 1) {
      \u0275\u0275elementStart(0, "plastik-year-picker", 0);
      \u0275\u0275controlCreate();
      \u0275\u0275elementEnd();
    }
    if (rf & 2) {
      \u0275\u0275property("formControl", ctx.formControl)("formlyAttributes", ctx.field)("touchUi", ctx.props.touchUi || false)("label", ctx.props.label || "");
      \u0275\u0275control();
    }
  }, dependencies: [
    YearPickerComponent,
    FormsModule,
    NgControlStatus,
    ReactiveFormsModule,
    FormControlDirective,
    MatFormFieldModule,
    MatInputModule,
    FormlyModule,
    LegacyFormlyAttributes
  ], encapsulation: 2 });
};
(() => {
  (typeof ngDevMode === "undefined" || ngDevMode) && setClassMetadata(YearPickerTypeComponent, [{
    type: Component,
    args: [{ selector: "plastik-year-picker-type", imports: [
      YearPickerComponent,
      FormsModule,
      ReactiveFormsModule,
      MatFormFieldModule,
      MatInputModule,
      FormlyModule
    ], encapsulation: ViewEncapsulation.None, changeDetection: ChangeDetectionStrategy.OnPush, template: `<plastik-year-picker
  [formControl]="formControl"
  [formlyAttributes]="field"
  [touchUi]="props.touchUi || false"
  [label]="props.label || ''">
</plastik-year-picker>
` }]
  }], null, null);
})();
(() => {
  (typeof ngDevMode === "undefined" || ngDevMode) && \u0275setClassDebugInfo(YearPickerTypeComponent, { className: "YearPickerTypeComponent", filePath: "libs/shared/form/ui/year-picker/src/lib/year-picker-type.component.ts", lineNumber: 25 });
})();

// libs/shared/form/ui/year-picker/src/lib/year-picker-formly.module.ts
var YearPickerFormlyModule = class _YearPickerFormlyModule {
  static \u0275fac = function YearPickerFormlyModule_Factory(__ngFactoryType__) {
    return new (__ngFactoryType__ || _YearPickerFormlyModule)();
  };
  static \u0275mod = /* @__PURE__ */ \u0275\u0275defineNgModule({ type: _YearPickerFormlyModule });
  static \u0275inj = /* @__PURE__ */ \u0275\u0275defineInjector({ imports: [FormlyModule.forChild({
    types: [
      {
        name: "year-picker",
        component: YearPickerTypeComponent
      }
    ]
  })] });
};
(() => {
  (typeof ngDevMode === "undefined" || ngDevMode) && setClassMetadata(YearPickerFormlyModule, [{
    type: NgModule,
    args: [{
      imports: [
        FormlyModule.forChild({
          types: [
            {
              name: "year-picker",
              component: YearPickerTypeComponent
            }
          ]
        })
      ]
    }]
  }], null, null);
})();

// libs/shared/form/ui/input-search-util/src/input-search-util.ts
function addSearchInput(customProps = {}, key = "text", className = "w-full", defaultValue = "") {
  return {
    key,
    type: "input",
    defaultValue,
    modelOptions: {
      debounce: {
        default: 300
      }
    },
    hooks: {
      onInit: (config) => config.form?.valueChanges.pipe(tap(() => setAddOnRightVisibility(config))),
      onChanges: setAddOnRightVisibility
    },
    className,
    props: __spreadValues({
      type: "search",
      label: "Search",
      placeholder: "Search",
      required: false,
      maxLength: 256,
      minLength: 2,
      addonLeft: {
        icon: "search",
        aria: "search",
        ariaHidden: true,
        type: "icon"
      },
      addonRight: {
        icon: "close_small",
        aria: "empty value",
        type: "button",
        onClick: (field) => field.formControl?.setValue("")
      },
      attributes: {
        autocomplete: "off"
      }
    }, customProps)
  };
}
function setAddOnRightVisibility(config) {
  const classes = config.formControl?.value ? "" : "invisible";
  const addonRight = __spreadProps(__spreadValues({}, config.props?.["addonRight"]), { classes });
  config.props = __spreadProps(__spreadValues({}, config.props), { addonRight });
}

// libs/nasa-images/search/feature/src/lib/nasa-images-search-feature/nasa-images-search-feature-form.config.ts
function getNasaImagesSearchFeatureFormConfig() {
  return of([
    {
      fieldGroupClassName: "flex flex-col md:flex-row gap-sm",
      fieldGroup: [
        addSearchInput({ label: "Search by term", placeholder: "Search by term", required: true }, "q"),
        {
          fieldGroupClassName: "flex flex-col md:flex-row gap-sm justify-start",
          fieldGroup: [
            {
              key: "year_start",
              type: "year-picker",
              className: "w-fit",
              props: {
                label: "Start year",
                placeholder: "YYYY",
                required: true,
                startView: "multi-year"
              }
            },
            {
              key: "year_end",
              type: "year-picker",
              className: "w-fit",
              props: {
                label: "End year",
                placeholder: "YYYY",
                required: true,
                startView: "multi-year"
              }
            }
          ]
        }
      ]
    }
  ]);
}

// libs/shared/img-container/ui/src/lib/shared-img-container.component.ts
var _c03 = (a0) => [a0];
var _c13 = (a0, a1, a2) => ({ priority: a0, w: a1, h: a2 });
var _c22 = (a0) => ({ priority: a0 });
var _c32 = (a0, a1) => ({ quality: a0, availableThumbs: a1 });
var _forTrack0 = ($index, $item) => ($item?.width ?? 0) + "-" + ($item?.height ?? 0);
function SharedImgContainerComponent_Conditional_2_Template(rf, ctx) {
  if (rf & 1) {
    \u0275\u0275element(0, "div", 3);
  }
}
function SharedImgContainerComponent_Conditional_3_Template(rf, ctx) {
  if (rf & 1) {
    \u0275\u0275elementStart(0, "div", 4)(1, "mat-icon", 5);
    \u0275\u0275text(2, "image_not_supported");
    \u0275\u0275elementEnd()();
  }
}
function SharedImgContainerComponent_Conditional_4_For_1_Conditional_3_Template(rf, ctx) {
  if (rf & 1) {
    \u0275\u0275elementContainer(0, 6);
  }
  if (rf & 2) {
    \u0275\u0275nextContext();
    const width_r1 = \u0275\u0275readContextLet(0);
    const height_r2 = \u0275\u0275readContextLet(1);
    const priority_r3 = \u0275\u0275readContextLet(2);
    \u0275\u0275nextContext();
    const fixedImage_r4 = \u0275\u0275reference(3);
    \u0275\u0275property("ngTemplateOutlet", fixedImage_r4)("ngTemplateOutletContext", \u0275\u0275pureFunction3(2, _c13, priority_r3, width_r1, height_r2));
  }
}
function SharedImgContainerComponent_Conditional_4_For_1_Conditional_4_Template(rf, ctx) {
  if (rf & 1) {
    \u0275\u0275elementContainer(0, 6);
  }
  if (rf & 2) {
    \u0275\u0275nextContext();
    const priority_r3 = \u0275\u0275readContextLet(2);
    \u0275\u0275nextContext();
    const fillImage_r5 = \u0275\u0275reference(5);
    \u0275\u0275property("ngTemplateOutlet", fillImage_r5)("ngTemplateOutletContext", \u0275\u0275pureFunction1(2, _c22, priority_r3));
  }
}
function SharedImgContainerComponent_Conditional_4_For_1_Template(rf, ctx) {
  if (rf & 1) {
    \u0275\u0275declareLet(0)(1)(2);
    \u0275\u0275conditionalCreate(3, SharedImgContainerComponent_Conditional_4_For_1_Conditional_3_Template, 1, 6, "ng-container", 6)(4, SharedImgContainerComponent_Conditional_4_For_1_Conditional_4_Template, 1, 4, "ng-container", 6);
  }
  if (rf & 2) {
    const dim_r6 = ctx.$implicit;
    const ctx_r6 = \u0275\u0275nextContext(2);
    const width_r8 = \u0275\u0275storeLet(dim_r6?.width);
    \u0275\u0275advance();
    const height_r9 = \u0275\u0275storeLet(dim_r6?.height);
    \u0275\u0275advance();
    \u0275\u0275storeLet(ctx_r6.lcpImage());
    \u0275\u0275advance();
    \u0275\u0275conditional(width_r8 && height_r9 ? 3 : 4);
  }
}
function SharedImgContainerComponent_Conditional_4_ng_template_2_Template(rf, ctx) {
  if (rf & 1) {
    const _r10 = \u0275\u0275getCurrentView();
    \u0275\u0275elementStart(0, "img", 7);
    \u0275\u0275listener("load", function SharedImgContainerComponent_Conditional_4_ng_template_2_Template_img_load_0_listener() {
      \u0275\u0275restoreView(_r10);
      const ctx_r6 = \u0275\u0275nextContext(2);
      return \u0275\u0275resetView(ctx_r6.onImageLoad());
    })("error", function SharedImgContainerComponent_Conditional_4_ng_template_2_Template_img_error_0_listener() {
      \u0275\u0275restoreView(_r10);
      const ctx_r6 = \u0275\u0275nextContext(2);
      return \u0275\u0275resetView(ctx_r6.onImageError());
    });
    \u0275\u0275elementEnd();
  }
  if (rf & 2) {
    const priority_r11 = ctx.priority;
    const w_r12 = ctx.w;
    const h_r13 = ctx.h;
    const ctx_r6 = \u0275\u0275nextContext(2);
    const src_r14 = \u0275\u0275readContextLet(0);
    \u0275\u0275classMap(`object-cover transition-opacity duration-100 ${ctx_r6.imgClass()}`);
    \u0275\u0275classProp("opacity-0", ctx_r6.isLoading() && !ctx_r6.lcpImage())("opacity-100", !ctx_r6.isLoading() && !ctx_r6.hasError() || ctx_r6.lcpImage());
    \u0275\u0275property("priority", priority_r11)("ngSrc", src_r14)("width", w_r12)("height", h_r13)("alt", ctx_r6.title())("loaderParams", \u0275\u0275pureFunction2(13, _c32, ctx_r6.quality(), ctx_r6.thumbSizes()));
    \u0275\u0275attribute("fetchpriority", priority_r11 ? "high" : "low");
  }
}
function SharedImgContainerComponent_Conditional_4_ng_template_4_Template(rf, ctx) {
  if (rf & 1) {
    const _r15 = \u0275\u0275getCurrentView();
    \u0275\u0275elementStart(0, "img", 8);
    \u0275\u0275listener("load", function SharedImgContainerComponent_Conditional_4_ng_template_4_Template_img_load_0_listener() {
      \u0275\u0275restoreView(_r15);
      const ctx_r6 = \u0275\u0275nextContext(2);
      return \u0275\u0275resetView(ctx_r6.onImageLoad());
    })("error", function SharedImgContainerComponent_Conditional_4_ng_template_4_Template_img_error_0_listener() {
      \u0275\u0275restoreView(_r15);
      const ctx_r6 = \u0275\u0275nextContext(2);
      return \u0275\u0275resetView(ctx_r6.onImageError());
    });
    \u0275\u0275elementEnd();
  }
  if (rf & 2) {
    const priority_r16 = ctx.priority;
    const ctx_r6 = \u0275\u0275nextContext(2);
    const src_r14 = \u0275\u0275readContextLet(0);
    \u0275\u0275classProp("opacity-0", ctx_r6.isLoading())("opacity-100", !ctx_r6.isLoading() && !ctx_r6.hasError());
    \u0275\u0275property("priority", priority_r16)("ngSrc", src_r14)("alt", ctx_r6.title())("sizes", ctx_r6.sizes())("ngSrcset", ctx_r6.computedSrcset())("loaderParams", \u0275\u0275pureFunction2(11, _c32, ctx_r6.quality(), ctx_r6.thumbSizes()));
    \u0275\u0275attribute("fetchpriority", priority_r16 ? "high" : "low");
  }
}
function SharedImgContainerComponent_Conditional_4_Template(rf, ctx) {
  if (rf & 1) {
    \u0275\u0275repeaterCreate(0, SharedImgContainerComponent_Conditional_4_For_1_Template, 5, 4, null, null, _forTrack0);
    \u0275\u0275template(2, SharedImgContainerComponent_Conditional_4_ng_template_2_Template, 1, 16, "ng-template", null, 0, \u0275\u0275templateRefExtractor)(4, SharedImgContainerComponent_Conditional_4_ng_template_4_Template, 1, 14, "ng-template", null, 1, \u0275\u0275templateRefExtractor);
  }
  if (rf & 2) {
    const ctx_r6 = \u0275\u0275nextContext();
    \u0275\u0275repeater(\u0275\u0275pureFunction1(0, _c03, ctx_r6.dimensions()));
  }
}
var SharedImgContainerComponent = class _SharedImgContainerComponent {
  src = input.required(
    ...ngDevMode ? [{ debugName: "src" }] : (
      /* istanbul ignore next */
      []
    )
  );
  title = input.required(
    ...ngDevMode ? [{ debugName: "title" }] : (
      /* istanbul ignore next */
      []
    )
  );
  dimensions = input(
    ...ngDevMode ? [void 0, { debugName: "dimensions" }] : (
      /* istanbul ignore next */
      []
    )
  );
  quality = input(
    80,
    ...ngDevMode ? [{ debugName: "quality" }] : (
      /* istanbul ignore next */
      []
    )
  );
  lcpImage = input(
    false,
    ...ngDevMode ? [{ debugName: "lcpImage" }] : (
      /* istanbul ignore next */
      []
    )
  );
  imgClass = input(
    "object-cover",
    ...ngDevMode ? [{ debugName: "imgClass" }] : (
      /* istanbul ignore next */
      []
    )
  );
  sizes = input(
    "(max-width: 639px) 100vw, (max-width: 767px) 50vw, (max-width: 1023px) 33vw, (max-width: 1279px) 25vw, 250px",
    ...ngDevMode ? [{ debugName: "sizes" }] : (
      /* istanbul ignore next */
      []
    )
  );
  thumbSizes = input(
    [100, 300, 500, 750, 1600],
    ...ngDevMode ? [{ debugName: "thumbSizes" }] : (
      /* istanbul ignore next */
      []
    )
  );
  aspectRatio = computed(
    () => {
      const dims = this.dimensions();
      if (dims?.width && dims?.height) {
        return `${dims.width} / ${dims.height}`;
      }
      return "auto";
    },
    ...ngDevMode ? [{ debugName: "aspectRatio" }] : (
      /* istanbul ignore next */
      []
    )
  );
  computedSrcset = computed(
    () => this.thumbSizes().map((s) => `${s}w`).join(", "),
    ...ngDevMode ? [{ debugName: "computedSrcset" }] : (
      /* istanbul ignore next */
      []
    )
  );
  #loaded = signal(
    false,
    ...ngDevMode ? [{ debugName: "#loaded" }] : (
      /* istanbul ignore next */
      []
    )
  );
  #error = signal(
    false,
    ...ngDevMode ? [{ debugName: "#error" }] : (
      /* istanbul ignore next */
      []
    )
  );
  isLoading = computed(
    () => !!this.src() && !this.#loaded() && !this.#error(),
    ...ngDevMode ? [{ debugName: "isLoading" }] : (
      /* istanbul ignore next */
      []
    )
  );
  hasError = computed(
    () => this.#error() || !this.src(),
    ...ngDevMode ? [{ debugName: "hasError" }] : (
      /* istanbul ignore next */
      []
    )
  );
  constructor() {
    effect(() => {
      this.src();
      untracked(() => {
        this.#loaded.set(false);
        this.#error.set(false);
      });
    });
  }
  onImageLoad() {
    this.#loaded.set(true);
  }
  onImageError() {
    this.#error.set(true);
    this.#loaded.set(false);
  }
  static \u0275fac = function SharedImgContainerComponent_Factory(__ngFactoryType__) {
    return new (__ngFactoryType__ || _SharedImgContainerComponent)();
  };
  static \u0275cmp = /* @__PURE__ */ \u0275\u0275defineComponent({ type: _SharedImgContainerComponent, selectors: [["plastik-img-container"]], hostAttrs: [1, "relative", "block", "overflow-hidden"], hostVars: 2, hostBindings: function SharedImgContainerComponent_HostBindings(rf, ctx) {
    if (rf & 2) {
      \u0275\u0275styleProp("aspect-ratio", ctx.aspectRatio());
    }
  }, inputs: { src: [1, "src"], title: [1, "title"], dimensions: [1, "dimensions"], quality: [1, "quality"], lcpImage: [1, "lcpImage"], imgClass: [1, "imgClass"], sizes: [1, "sizes"], thumbSizes: [1, "thumbSizes"] }, decls: 5, vars: 8, consts: [["fixedImage", ""], ["fillImage", ""], [1, "absolute", "inset-0", "flex", "items-center", "justify-center", "transition-opacity", "duration-100"], [1, "border-tertiary-600", "h-8", "w-8", "animate-spin", "rounded-full", "border-b-2"], [1, "image-error", "bg-surface-container", "flex", "h-full", "w-full", "items-center", "justify-center"], [1, "scale-200"], [3, "ngTemplateOutlet", "ngTemplateOutletContext"], [3, "load", "error", "priority", "ngSrc", "width", "height", "alt", "loaderParams"], ["fill", "", 1, "h-full", "w-full", "object-cover", "transition-opacity", "duration-100", 3, "load", "error", "priority", "ngSrc", "alt", "sizes", "ngSrcset", "loaderParams"]], template: function SharedImgContainerComponent_Template(rf, ctx) {
    if (rf & 1) {
      \u0275\u0275declareLet(0);
      \u0275\u0275elementStart(1, "div", 2);
      \u0275\u0275conditionalCreate(2, SharedImgContainerComponent_Conditional_2_Template, 1, 0, "div", 3);
      \u0275\u0275conditionalCreate(3, SharedImgContainerComponent_Conditional_3_Template, 3, 0, "div", 4);
      \u0275\u0275elementEnd();
      \u0275\u0275conditionalCreate(4, SharedImgContainerComponent_Conditional_4_Template, 6, 2);
    }
    if (rf & 2) {
      const src_r17 = \u0275\u0275storeLet(ctx.src());
      \u0275\u0275advance();
      \u0275\u0275classProp("bg-surface-container-high", ctx.isLoading())("breathing", ctx.isLoading());
      \u0275\u0275advance();
      \u0275\u0275conditional(ctx.isLoading() ? 2 : -1);
      \u0275\u0275advance();
      \u0275\u0275conditional(ctx.hasError() ? 3 : -1);
      \u0275\u0275advance();
      \u0275\u0275conditional(src_r17 ? 4 : -1);
    }
  }, dependencies: [NgOptimizedImage, MatIcon, NgTemplateOutlet], styles: ["\n[_nghost-%COMP%] {\n  display: block;\n}\n[_nghost-%COMP%]   img[_ngcontent-%COMP%] {\n  transition:\n    opacity 0.6s cubic-bezier(0.22, 1, 0.36, 1),\n    transform 0.6s cubic-bezier(0.22, 1, 0.36, 1),\n    filter 0.6s cubic-bezier(0.22, 1, 0.36, 1);\n}\n[_nghost-%COMP%]   .image-error[_ngcontent-%COMP%] {\n  --%NS%mat-icon-color: var(--%NS%neutral-400);\n  background:\n    linear-gradient(\n      135deg,\n      var(--%NS%neutral-50) 0%,\n      var(--%NS%neutral-100) 100%);\n}\n/*# sourceMappingURL=shared-img-container.component.css.map */"] });
};
(() => {
  (typeof ngDevMode === "undefined" || ngDevMode) && setClassMetadata(SharedImgContainerComponent, [{
    type: Component,
    args: [{ selector: "plastik-img-container", imports: [NgOptimizedImage, MatIcon, NgTemplateOutlet], host: {
      class: "relative block overflow-hidden",
      "[style.aspect-ratio]": "aspectRatio()"
    }, changeDetection: ChangeDetectionStrategy.OnPush, template: `@let src = this.src();

<div
  class="absolute inset-0 flex items-center justify-center transition-opacity duration-100"
  [class.bg-surface-container-high]="isLoading()"
  [class.breathing]="isLoading()">
  @if (isLoading()) {
    <div class="border-tertiary-600 h-8 w-8 animate-spin rounded-full border-b-2"></div>
  }

  @if (hasError()) {
    <div class="image-error bg-surface-container flex h-full w-full items-center justify-center">
      <mat-icon class="scale-200">image_not_supported</mat-icon>
    </div>
  }
</div>

@if (src) {
  <!-- Polish: Use @for as a"key" to force re-render of NgOptimizedImage when dimensions change -->
  @for (dim of [dimensions()]; track (dim?.width ?? 0) + '-' + (dim?.height ?? 0)) {
    @let width = dim?.width;
    @let height = dim?.height;
    @let priority = lcpImage();

    @if (width && height) {
      <ng-container
        [ngTemplateOutlet]="fixedImage"
        [ngTemplateOutletContext]="{ priority, w: width, h: height }"></ng-container>
    } @else {
      <ng-container
        [ngTemplateOutlet]="fillImage"
        [ngTemplateOutletContext]="{ priority }"></ng-container>
    }
  }

  <ng-template #fixedImage let-priority="priority" let-w="w" let-h="h">
    <img
      [class]="\`object-cover transition-opacity duration-100 \${imgClass()}\`"
      [class.opacity-0]="isLoading() && !lcpImage()"
      [class.opacity-100]="(!isLoading() && !hasError()) || lcpImage()"
      [priority]="priority"
      [attr.fetchpriority]="priority ? 'high' : 'low'"
      [ngSrc]="src"
      [width]="w"
      [height]="h"
      [alt]="title()"
      [loaderParams]="{ quality: quality(), availableThumbs: thumbSizes() }"
      (load)="onImageLoad()"
      (error)="onImageError()" />
  </ng-template>

  <ng-template #fillImage let-priority="priority">
    <img
      fill
      class="h-full w-full object-cover transition-opacity duration-100"
      [class.opacity-0]="isLoading()"
      [class.opacity-100]="!isLoading() && !hasError()"
      [priority]="priority"
      [attr.fetchpriority]="priority ? 'high' : 'low'"
      [ngSrc]="src"
      [alt]="title()"
      [sizes]="sizes()"
      [ngSrcset]="computedSrcset()"
      [loaderParams]="{ quality: quality(), availableThumbs: thumbSizes() }"
      (load)="onImageLoad()"
      (error)="onImageError()" />
  </ng-template>
}
`, styles: ["/* libs/shared/img-container/ui/src/lib/shared-img-container.component.scss */\n:host {\n  display: block;\n}\n:host img {\n  transition:\n    opacity 0.6s cubic-bezier(0.22, 1, 0.36, 1),\n    transform 0.6s cubic-bezier(0.22, 1, 0.36, 1),\n    filter 0.6s cubic-bezier(0.22, 1, 0.36, 1);\n}\n:host .image-error {\n  --mat-icon-color: var(--neutral-400);\n  background:\n    linear-gradient(\n      135deg,\n      var(--neutral-50) 0%,\n      var(--neutral-100) 100%);\n}\n/*# sourceMappingURL=shared-img-container.component.css.map */\n"] }]
  }], () => [], { src: [{ type: Input, args: [{ isSignal: true, alias: "src", required: true }] }], title: [{ type: Input, args: [{ isSignal: true, alias: "title", required: true }] }], dimensions: [{ type: Input, args: [{ isSignal: true, alias: "dimensions", required: false }] }], quality: [{ type: Input, args: [{ isSignal: true, alias: "quality", required: false }] }], lcpImage: [{ type: Input, args: [{ isSignal: true, alias: "lcpImage", required: false }] }], imgClass: [{ type: Input, args: [{ isSignal: true, alias: "imgClass", required: false }] }], sizes: [{ type: Input, args: [{ isSignal: true, alias: "sizes", required: false }] }], thumbSizes: [{ type: Input, args: [{ isSignal: true, alias: "thumbSizes", required: false }] }] });
})();
(() => {
  (typeof ngDevMode === "undefined" || ngDevMode) && \u0275setClassDebugInfo(SharedImgContainerComponent, { className: "SharedImgContainerComponent", filePath: "libs/shared/img-container/ui/src/lib/shared-img-container.component.ts", lineNumber: 26 });
})();

// libs/nasa-images/search/feature/src/lib/nasa-images-search-feature/nasa-images-search-feature-table.config.ts
var index = {
  key: "index",
  title: "#",
  pathToKey: "",
  cssClasses: ["min-w-[4rem] hidden md:flex"],
  formatting: {
    type: "CUSTOM",
    execute: (_, __, index2 = 0, extraConfig) => {
      const { pageIndex, pageSize } = extraConfig;
      return String(index2 + pageIndex * pageSize);
    }
  },
  sticky: true
};
var id = {
  key: "id",
  title: "ID",
  pathToKey: "id",
  cssClasses: ["min-w-[12rem] hidden md:flex lg:min-w-[14rem]", "text-sm rounded-md p-tiny"],
  formatting: {
    type: "TEXT"
  }
};
var title = {
  key: "name",
  title: "Title",
  pathToKey: "name",
  cssClasses: ["min-w-[10rem] lg:max-w-[25rem]", "content-center line-clamp-5"],
  formatting: {
    type: "TEXT"
  }
};
var description = {
  key: "description",
  title: "Description",
  pathToKey: "description",
  cssClasses: ["min-w-[9rem] 2xl:min-w-[24rem] hidden md:flex", "content-center line-clamp-4"],
  formatting: {
    type: "TEXT"
  }
};
var dateCreated = {
  key: "dateCreated",
  title: "Created",
  pathToKey: "dateCreated",
  cssClasses: ["min-w-[6rem]"],
  formatting: {
    type: "DATE",
    extras: () => ({ numberDigitsInfo: "longDate" })
  }
};
var thumbnail = {
  key: "thumbnail",
  title: "Image",
  pathToKey: "thumbnail",
  cssClasses: ["relative h-24 w-40", "object-cover"],
  formatting: {
    type: "COMPONENT",
    execute: (src, image, index2) => ({
      component: SharedImgContainerComponent,
      inputs: {
        src,
        title: image?.name,
        lcpImage: index2 === 0,
        quality: 70,
        dimensions: { width: 200, height: 200 }
      }
    })
  }
};
var creator = {
  key: "creator",
  title: "Creator",
  pathToKey: "creator",
  cssClasses: ["max-w-[16rem] hidden md:flex", "xl:whitespace-normal content-center line-clamp-4"],
  formatting: {
    type: "TEXT"
  }
};
var center = {
  key: "center",
  title: "Center",
  pathToKey: "center",
  cssClasses: ["max-w-[5rem] hidden md:flex lg:max-w-[6rem]"],
  formatting: {
    type: "TEXT"
  }
};
var columnProperties = signal(
  [
    index,
    id,
    title,
    thumbnail,
    description,
    dateCreated,
    creator,
    center
  ],
  ...ngDevMode ? [{ debugName: "columnProperties" }] : (
    /* istanbul ignore next */
    []
  )
);
var NasaImagesSearchFeatureTableConfig = class {
  static getTableDefinition() {
    const store = inject(Store);
    const defaultTableConfig = inject(DEFAULT_TABLE_CONFIG);
    const count = toSignal(store.pipe(select(selectNasaImagesFeature.selectCount)));
    return toSignal(store.select(selectRouteQueryParams).pipe(map(({ page = 0 }) => {
      return __spreadProps(__spreadValues({}, defaultTableConfig), {
        columnProperties,
        pagination: computed(() => __spreadProps(__spreadValues({}, defaultTableConfig.pagination || {}), {
          pageSize: 100,
          pageIndex: --page
        })),
        count,
        caption: "Nasa Images Table Results"
      });
    })));
  }
};

// libs/nasa-images/search/feature/src/lib/nasa-images-search-feature/nasa-images-search-feature.component.ts
var NasaImagesSearchFeatureComponent_Defer_4_DepsFn = () => [SharedFormFeatureComponent, PushPipe];
var NasaImagesSearchFeatureComponent_Defer_7_DepsFn = () => [
  LetDirective,
  /* @ts-ignore */
  import("./src-VLJXY4FO.js").then((m) => m.SharedTableUiComponent),
  /* @ts-ignore */
  import("./src-CTOPADZX.js").then((m) => m.NasaImagesSearchUiNoResultsComponent)
];
var NasaImagesSearchFeatureComponent_Conditional_0_Defer_1_DepsFn = () => [MatIcon];
var _c04 = () => [];
var _c14 = () => ({});
var _c23 = (a0, a1) => ({ data: a0, isActiveSearch: a1 });
function NasaImagesSearchFeatureComponent_Conditional_0_Defer_0_Template(rf, ctx) {
  if (rf & 1) {
    \u0275\u0275elementStart(0, "h2", 1)(1, "mat-icon", 2);
    \u0275\u0275text(2);
    \u0275\u0275elementEnd();
    \u0275\u0275elementStart(3, "span");
    \u0275\u0275text(4);
    \u0275\u0275elementEnd()();
  }
  if (rf & 2) {
    const info_r1 = \u0275\u0275nextContext();
    \u0275\u0275advance(2);
    \u0275\u0275textInterpolate1(" ", info_r1?.icon, " ");
    \u0275\u0275advance(2);
    \u0275\u0275textInterpolate(info_r1?.title);
  }
}
function NasaImagesSearchFeatureComponent_Conditional_0_Template(rf, ctx) {
  if (rf & 1) {
    \u0275\u0275domTemplate(0, NasaImagesSearchFeatureComponent_Conditional_0_Defer_0_Template, 5, 2);
    \u0275\u0275defer(1, 0, NasaImagesSearchFeatureComponent_Conditional_0_Defer_1_DepsFn);
    \u0275\u0275deferOnIdle();
  }
}
function NasaImagesSearchFeatureComponent_Defer_3_Template(rf, ctx) {
  if (rf & 1) {
    const _r2 = \u0275\u0275getCurrentView();
    \u0275\u0275elementStart(0, "plastik-shared-form-feature", 3);
    \u0275\u0275pipe(1, "ngrxPush");
    \u0275\u0275pipe(2, "ngrxPush");
    \u0275\u0275listener("changeEvent", function NasaImagesSearchFeatureComponent_Defer_3_Template_plastik_shared_form_feature_changeEvent_0_listener($event) {
      \u0275\u0275restoreView(_r2);
      const ctx_r2 = \u0275\u0275nextContext();
      return \u0275\u0275resetView(ctx_r2.onChange($event));
    });
    \u0275\u0275elementEnd();
  }
  if (rf & 2) {
    const ctx_r2 = \u0275\u0275nextContext();
    \u0275\u0275property("fields", \u0275\u0275pipeBind1(1, 2, ctx_r2.formStructure$) || \u0275\u0275pureFunction0(6, _c04))("model", \u0275\u0275pipeBind1(2, 4, ctx_r2.formModel$) || \u0275\u0275pureFunction0(7, _c14));
  }
}
function NasaImagesSearchFeatureComponent_Defer_6_plastik_shared_table_1_Conditional_1_Template(rf, ctx) {
  if (rf & 1) {
    \u0275\u0275elementStart(0, "plastik-nasa-images-search-ui-no-results", 6)(1, "span", 7);
    \u0275\u0275text(2, " search_off ");
    \u0275\u0275elementEnd();
    \u0275\u0275elementStart(3, "span", 8);
    \u0275\u0275text(4, "No results found");
    \u0275\u0275elementEnd();
    \u0275\u0275elementStart(5, "span", 9);
    \u0275\u0275text(6, "We can't find any item matching your search.");
    \u0275\u0275elementEnd()();
  }
}
function NasaImagesSearchFeatureComponent_Defer_6_plastik_shared_table_1_Conditional_2_Template(rf, ctx) {
  if (rf & 1) {
    \u0275\u0275elementStart(0, "plastik-nasa-images-search-ui-no-results", 0)(1, "span", 7);
    \u0275\u0275text(2, " search_on ");
    \u0275\u0275elementEnd();
    \u0275\u0275elementStart(3, "span", 8);
    \u0275\u0275text(4, "NASA images search");
    \u0275\u0275elementEnd();
    \u0275\u0275elementStart(5, "span", 9);
    \u0275\u0275text(6, "Use the filter to find related NASA pictures.");
    \u0275\u0275element(7, "br");
    \u0275\u0275text(8, "You must provide a valid matching string.");
    \u0275\u0275elementEnd()();
  }
}
function NasaImagesSearchFeatureComponent_Defer_6_plastik_shared_table_1_ng_template_3_Template(rf, ctx) {
}
function NasaImagesSearchFeatureComponent_Defer_6_plastik_shared_table_1_Template(rf, ctx) {
  if (rf & 1) {
    const _r4 = \u0275\u0275getCurrentView();
    \u0275\u0275elementStart(0, "plastik-shared-table", 5);
    \u0275\u0275listener("changePagination", function NasaImagesSearchFeatureComponent_Defer_6_plastik_shared_table_1_Template_plastik_shared_table_changePagination_0_listener($event) {
      \u0275\u0275restoreView(_r4);
      const ctx_r2 = \u0275\u0275nextContext(2);
      return \u0275\u0275resetView(ctx_r2.onChangePagination($event));
    });
    \u0275\u0275conditionalCreate(1, NasaImagesSearchFeatureComponent_Defer_6_plastik_shared_table_1_Conditional_1_Template, 7, 0, "plastik-nasa-images-search-ui-no-results", 6);
    \u0275\u0275conditionalCreate(2, NasaImagesSearchFeatureComponent_Defer_6_plastik_shared_table_1_Conditional_2_Template, 9, 0, "plastik-nasa-images-search-ui-no-results", 0);
    \u0275\u0275template(3, NasaImagesSearchFeatureComponent_Defer_6_plastik_shared_table_1_ng_template_3_Template, 0, 0, "ng-template", null, 0, \u0275\u0275templateRefExtractor);
    \u0275\u0275elementEnd();
  }
  if (rf & 2) {
    const obs_r5 = ctx.ngrxLet;
    \u0275\u0275nextContext();
    const table_r6 = \u0275\u0275readContextLet(0);
    \u0275\u0275property("rows", obs_r5.data || \u0275\u0275pureFunction0(7, _c04))("caption", table_r6?.caption || "")("columnProperties", table_r6?.columnProperties() || \u0275\u0275pureFunction0(8, _c04))("resultsLength", table_r6?.count() || 0)("pagination", table_r6?.pagination());
    \u0275\u0275advance();
    \u0275\u0275conditional(obs_r5.isActiveSearch ? 1 : -1);
    \u0275\u0275advance();
    \u0275\u0275conditional(!obs_r5.isActiveSearch ? 2 : -1);
  }
}
function NasaImagesSearchFeatureComponent_Defer_6_Template(rf, ctx) {
  if (rf & 1) {
    \u0275\u0275declareLet(0);
    \u0275\u0275template(1, NasaImagesSearchFeatureComponent_Defer_6_plastik_shared_table_1_Template, 5, 9, "plastik-shared-table", 4);
  }
  if (rf & 2) {
    const ctx_r2 = \u0275\u0275nextContext();
    \u0275\u0275storeLet(ctx_r2.tableDefinition());
    \u0275\u0275advance();
    \u0275\u0275property("ngrxLet", \u0275\u0275pureFunction2(2, _c23, ctx_r2.images$, ctx_r2.isActiveSearch$));
  }
}
var NasaImagesSearchFeatureComponent = class _NasaImagesSearchFeatureComponent {
  #facade = inject(NasaImagesSearchFacade);
  images$ = this.#facade.images$;
  isActiveSearch$ = this.#facade.isActiveSearch$;
  tableDefinition = NasaImagesSearchFeatureTableConfig.getTableDefinition();
  formStructure$ = getNasaImagesSearchFeatureFormConfig();
  formModel$ = this.#facade.routeQueryParams$.pipe(map((params) => __spreadValues({}, params)));
  routeInfo$ = this.#facade.routeInfo$;
  onChange(model) {
    const length = model.q?.length ?? -1;
    if (length === 0 || length >= 2) {
      this.#facade.search(model);
    }
  }
  onChangePagination(tablePagination) {
    this.#facade.changePagination(tablePagination);
  }
  static \u0275fac = function NasaImagesSearchFeatureComponent_Factory(__ngFactoryType__) {
    return new (__ngFactoryType__ || _NasaImagesSearchFeatureComponent)();
  };
  static \u0275cmp = /* @__PURE__ */ \u0275\u0275defineComponent({ type: _NasaImagesSearchFeatureComponent, selectors: [["plastik-nasa-images-search"]], decls: 9, vars: 3, consts: [["noValidSearch", ""], ["data-test", "page-title", 1, "gap-sm", "h3", "mb-4", "flex", "items-center"], [1, "scale-150"], [3, "changeEvent", "fields", "model"], ["loadingText", "Loading data...", 3, "rows", "caption", "columnProperties", "resultsLength", "pagination", "changePagination", 4, "ngrxLet"], ["loadingText", "Loading data...", 3, "changePagination", "rows", "caption", "columnProperties", "resultsLength", "pagination"], ["noResults", ""], ["icon", ""], ["title", ""], ["message", ""]], template: function NasaImagesSearchFeatureComponent_Template(rf, ctx) {
    if (rf & 1) {
      \u0275\u0275conditionalCreate(0, NasaImagesSearchFeatureComponent_Conditional_0_Template, 3, 0);
      \u0275\u0275pipe(1, "ngrxPush");
      \u0275\u0275elementStart(2, "section");
      \u0275\u0275domTemplate(3, NasaImagesSearchFeatureComponent_Defer_3_Template, 3, 8);
      \u0275\u0275defer(4, 3, NasaImagesSearchFeatureComponent_Defer_4_DepsFn);
      \u0275\u0275deferOnIdle();
      \u0275\u0275domTemplate(6, NasaImagesSearchFeatureComponent_Defer_6_Template, 2, 5);
      \u0275\u0275defer(7, 6, NasaImagesSearchFeatureComponent_Defer_7_DepsFn);
      \u0275\u0275deferOnIdle();
      \u0275\u0275elementEnd();
    }
    if (rf & 2) {
      let tmp_0_0;
      \u0275\u0275conditional((tmp_0_0 = \u0275\u0275pipeBind1(1, 1, ctx.routeInfo$)) ? 0 : -1, tmp_0_0);
    }
  }, dependencies: [
    MatIconModule,
    SharedFormFeatureModule,
    YearPickerFormlyModule,
    PushPipe
  ], encapsulation: 2 });
};
(() => {
  (typeof ngDevMode === "undefined" || ngDevMode) && setClassMetadataAsync(NasaImagesSearchFeatureComponent, () => [
    /* @ts-ignore */
    import("./src-VLJXY4FO.js").then((m) => m.SharedTableUiComponent),
    /* @ts-ignore */
    import("./src-CTOPADZX.js").then((m) => m.NasaImagesSearchUiNoResultsComponent)
  ], (SharedTableUiComponent, NasaImagesSearchUiNoResultsComponent) => {
    setClassMetadata(NasaImagesSearchFeatureComponent, [{
      type: Component,
      args: [{ selector: "plastik-nasa-images-search", imports: [
        MatIconModule,
        PushPipe,
        LetDirective,
        SharedTableUiComponent,
        SharedFormFeatureModule,
        YearPickerFormlyModule,
        NasaImagesSearchUiNoResultsComponent
      ], changeDetection: ChangeDetectionStrategy.OnPush, template: `@if (routeInfo$ | ngrxPush; as info) {
  @defer {
    <h2 class="gap-sm h3 mb-4 flex items-center" data-test="page-title">
      <mat-icon class="scale-150"> {{ info?.icon }} </mat-icon> <span>{{ info?.title }}</span>
    </h2>
  }
}

<section>
  <!-- filtering -->
  @defer {
    <plastik-shared-form-feature
      [fields]="(formStructure$ | ngrxPush) || []"
      [model]="(formModel$ | ngrxPush) || {}"
      (changeEvent)="onChange($event)">
    </plastik-shared-form-feature>
  }

  <!-- table -->
  @defer {
    @let table = tableDefinition();
    <plastik-shared-table
      *ngrxLet="{
        data: images$,
        isActiveSearch: isActiveSearch$,
      } as obs"
      loadingText="Loading data..."
      [rows]="obs.data || []"
      [caption]="table?.caption || ''"
      [columnProperties]="table?.columnProperties() || []"
      [resultsLength]="table?.count() || 0"
      [pagination]="table?.pagination()"
      (changePagination)="onChangePagination($event)">
      @if (obs.isActiveSearch) {
        <plastik-nasa-images-search-ui-no-results noResults>
          <span icon> search_off </span>
          <span title>No results found</span>
          <span message>We can't find any item matching your search.</span>
        </plastik-nasa-images-search-ui-no-results>
      }

      @if (!obs.isActiveSearch) {
        <plastik-nasa-images-search-ui-no-results noValidSearch>
          <span icon> search_on </span>
          <span title>NASA images search</span>
          <span message
            >Use the filter to find related NASA pictures.<br />You must provide a valid matching
            string.</span
          >
        </plastik-nasa-images-search-ui-no-results>
      }

      <ng-template #noValidSearch> </ng-template>
    </plastik-shared-table>
  }
</section>
` }]
    }], null, null);
  });
})();
(() => {
  (typeof ngDevMode === "undefined" || ngDevMode) && \u0275setClassDebugInfo(NasaImagesSearchFeatureComponent, { className: "NasaImagesSearchFeatureComponent", filePath: "libs/nasa-images/search/feature/src/lib/nasa-images-search-feature/nasa-images-search-feature.component.ts", lineNumber: 30 });
})();

// libs/nasa-images/search/feature/src/lib/nasa-images-search-feature.routes.ts
var nasaImagesSearchFeatureRoutes = [
  {
    path: "",
    data: { name: "search" },
    title: NasaImagesSearchSearchRouterTitleService,
    component: NasaImagesSearchFeatureComponent,
    providers: [
      provideFormlyConfig2(),
      provideState(selectNasaImagesFeature),
      provideEffects(NasaImagesEffects),
      ...NASA_IMAGES_PROVIDERS,
      NasaImagesSearchFacade,
      {
        provide: MAT_PAGINATOR_DEFAULT_OPTIONS,
        useValue: {
          pageSize: 100,
          pageSizeOptions: [100],
          hidePageSize: true,
          showFirstLastButtons: true
        }
      }
    ],
    runGuardsAndResolvers: "paramsOrQueryParamsChange"
  }
];
export {
  NasaImagesSearchFeatureComponent,
  nasaImagesSearchFeatureRoutes
};
//# debugId=a2f2303a-f5d1-5014-8a91-2b033b9b114e
//# sourceMappingURL=src-OWIGJDSY.js.map
