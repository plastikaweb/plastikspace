import {
  ElementRef
} from "./chunk-66KNRHTA.js";

// node_modules/@angular/cdk/fesm2022/_number-property-chunk.mjs
function coerceNumberProperty(value, fallbackValue = 0) {
  if (_isNumberValue(value)) {
    return Number(value);
  }
  return arguments.length === 2 ? fallbackValue : 0;
}
function _isNumberValue(value) {
  return !isNaN(parseFloat(value)) && !isNaN(Number(value));
}

// node_modules/@angular/cdk/fesm2022/_element-chunk.mjs
function coerceElement(elementOrRef) {
  return elementOrRef instanceof ElementRef ? elementOrRef.nativeElement : elementOrRef;
}

export {
  coerceNumberProperty,
  _isNumberValue,
  coerceElement
};
//# debugId=3b0da72b-9a4e-58de-a0dc-ac822f87a358
//# sourceMappingURL=chunk-3CWM42VO.js.map
