// Small helpers shared by the interactive "solution" demos (orchestration,
// marketing agent, customer service agent). Browser only.

export const wait = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

export const prefersReducedMotion = () =>
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Runs `start` the first time `root` scrolls into view; `pause` holds while it is off screen. */
export function whileOnScreen(root: HTMLElement) {
  let visible = false;
  let started = false;
  return {
    pause: async (ms: number) => {
      await wait(ms);
      while (!visible) await wait(250);
    },
    observe(start: () => void) {
      new IntersectionObserver(
        (entries) => {
          visible = entries[0].isIntersecting;
          if (visible && !started) {
            started = true;
            start();
          }
        },
        { threshold: 0.2 }
      ).observe(root);
    },
  };
}

/** Sends a dot across the stage between two points given in percent of the stage. */
export async function packet(
  stage: HTMLElement,
  from: [number, number],
  to: [number, number],
  color = '#c2410c',
  ms = 800
) {
  const dot = document.createElement('i');
  dot.className = 'sx-packet';
  dot.style.background = color;
  dot.style.boxShadow = `0 0 0 5px ${color}33`;
  dot.style.left = from[0] + '%';
  dot.style.top = from[1] + '%';
  stage.appendChild(dot);
  dot.getBoundingClientRect();
  dot.style.transition = `left ${ms}ms cubic-bezier(.45,.05,.3,1), top ${ms}ms cubic-bezier(.45,.05,.3,1)`;
  dot.style.left = to[0] + '%';
  dot.style.top = to[1] + '%';
  await wait(ms);
  dot.remove();
}
