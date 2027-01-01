import { whenIdle } from './when-idle';

describe('whenIdle', () => {
  const task = vi.fn();

  beforeEach(() => {
    vi.useFakeTimers();
    task.mockClear();
  });

  afterEach(() => vi.useRealTimers());

  /**
   * A window with the timers of the test.
   * @param {boolean} hasIdleCallback False for Safari.
   * @returns {Window} The window.
   */
  function viewOf(hasIdleCallback: boolean): Window {
    const idle = {
      requestIdleCallback: (run: () => void) => window.setTimeout(run, 50),
      cancelIdleCallback: (id: number) => window.clearTimeout(id),
    };

    return {
      setTimeout: window.setTimeout.bind(window),
      clearTimeout: window.clearTimeout.bind(window),
      ...(hasIdleCallback ? idle : {}),
    } as unknown as Window;
  }

  it.each([
    ['as soon as it can', true, 50],
    ['later in Safari', false, 1500],
  ])('runs the task %s', (_, hasIdleCallback, delay) => {
    whenIdle(viewOf(hasIdleCallback), task);

    vi.advanceTimersByTime(delay - 1);
    expect(task).not.toHaveBeenCalled();

    vi.advanceTimersByTime(1);
    expect(task).toHaveBeenCalledOnce();
  });

  it.each([true, false])('does not run it once cancelled', hasIdleCallback => {
    whenIdle(viewOf(hasIdleCallback), task)();
    vi.runAllTimers();

    expect(task).not.toHaveBeenCalled();
  });
});
