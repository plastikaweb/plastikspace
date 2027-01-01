/**
 * How long a browser without `requestIdleCallback`, which is Safari, waits.
 */
const IDLE_DELAY_MS = 1500;

/**
 * Runs a task once the browser has nothing else to do, so it does not delay the first screen.
 * @param {Window | null} view The window of the document.
 * @param {() => void} task The task.
 * @returns {() => void} What cancels it. Once it has started it does nothing.
 */
export function whenIdle(view: Window | null, task: () => void): () => void {
  if (view?.requestIdleCallback) {
    const id = view.requestIdleCallback(task);

    return () => view.cancelIdleCallback(id);
  }

  const id = view?.setTimeout(task, IDLE_DELAY_MS);

  return () => view?.clearTimeout(id);
}
