// Lite Mode detector & user-preference manager for mobile, low-end devices, and prefers-reduced-motion.
const STORAGE_KEY = 'mm.lite';

export function detectLite(search = location.search) {
  const params = new URLSearchParams(search);
  const reducedMotion =
    typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const coarsePointer =
    typeof matchMedia === 'function' &&
    matchMedia('(pointer: coarse)').matches &&
    !matchMedia('(any-pointer: fine)').matches;
  const smallScreen = typeof innerWidth === 'number' && innerWidth < 768;
  const cores = Number(navigator.hardwareConcurrency || 8);
  const memory = Number(navigator.deviceMemory || 8);
  const saveData = Boolean(navigator.connection && navigator.connection.saveData);
  const lowEnd = cores <= 4 || memory <= 4 || saveData;

  let stored = null;
  try {
    stored = localStorage.getItem(STORAGE_KEY);
  } catch (_) {}

  let lite = false;
  let reason = 'standard';

  if (params.get('lite') === '1') {
    lite = true;
    reason = 'url';
  } else if (params.get('lite') === '0') {
    lite = false;
    reason = 'url-off';
  } else if (params.has('shot')) {
    // Hero screenshot renders stay full-fidelity unless ?lite=1 or mobile viewport is under test
    lite = smallScreen;
    reason = smallScreen ? 'mobile' : 'shot';
  } else if (stored === '1') {
    lite = true;
    reason = 'manual';
  } else if (stored === '0') {
    lite = false;
    reason = 'manual-off';
  } else if (reducedMotion) {
    lite = true;
    reason = 'reduced-motion';
  } else if (smallScreen || coarsePointer) {
    lite = true;
    reason = 'mobile';
  } else if (lowEnd) {
    lite = true;
    reason = 'low-end';
  }

  return {
    lite,
    reducedMotion,
    mobile: smallScreen || coarsePointer,
    lowEnd,
    reason,
  };
}

export function setLitePreference(enabled) {
  try {
    localStorage.setItem(STORAGE_KEY, enabled ? '1' : '0');
  } catch (_) {}
}
