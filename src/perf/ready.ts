let done = false;

/** Call when the first screen's content has laid out: logs once how long that took from JS start. */
export function markAppReady() {
  if (done) return;
  done = true;
  console.log('APP_READY', Math.round(performance.measure('app:ready', 'app:js-start').duration));
}
