import type { MouseEvent as ReactMouseEvent } from 'react';
import { flushSync } from 'react-dom';

import { useThemeStore, type Theme } from '@/store/theme-store';

type ClickLikeEvent = ReactMouseEvent<HTMLElement> | MouseEvent | undefined;

type ViewTransitionDoc = Document & {
  startViewTransition?: (update: () => void) => {
    ready: Promise<void>;
    finished: Promise<void>;
  };
};

function resolveOrigin(event: ClickLikeEvent): { x: number; y: number } {
  if (typeof window === 'undefined') {
    return { x: 0, y: 0 };
  }
  if (event) {
    if (event.clientX > 0 || event.clientY > 0) {
      return { x: event.clientX, y: event.clientY };
    }
    const target = event.currentTarget;
    if (target instanceof Element) {
      const rect = target.getBoundingClientRect();
      return {
        x: rect.left + rect.width / 2,
        y: rect.top + rect.height / 2,
      };
    }
  }
  return {
    x: window.innerWidth / 2,
    y: window.innerHeight / 2,
  };
}

/**
 * Switches theme with a GPU-composited circular View Transition expanding from
 * the click origin (falling back gracefully when unsupported or reduced-motion).
 */
export function switchThemeWithTransition(
  nextTheme: Theme,
  event?: ClickLikeEvent
): void {
  const store = useThemeStore.getState();
  if (store.theme === nextTheme) return;

  if (typeof document === 'undefined' || typeof window === 'undefined') {
    store.setTheme(nextTheme);
    return;
  }

  const prefersReducedMotion = window.matchMedia(
    '(prefers-reduced-motion: reduce)'
  ).matches;
  const doc = document as ViewTransitionDoc;

  if (prefersReducedMotion || typeof doc.startViewTransition !== 'function') {
    store.setTheme(nextTheme);
    return;
  }

  const root = document.documentElement;
  const { x, y } = resolveOrigin(event);
  const maxRadius = Math.hypot(
    Math.max(x, window.innerWidth - x),
    Math.max(y, window.innerHeight - y)
  );

  root.classList.add('theme-transitioning');

  const transition = doc.startViewTransition(() => {
    root.classList.toggle('dark', nextTheme === 'dark');
    flushSync(() => {
      store.setTheme(nextTheme);
    });
  });

  transition.ready
    .then(() => {
      root.animate(
        {
          clipPath: [
            `circle(0px at ${x}px ${y}px)`,
            `circle(${maxRadius}px at ${x}px ${y}px)`,
          ],
        },
        {
          duration: 680,
          easing: 'cubic-bezier(0.25, 1, 0.5, 1)',
          pseudoElement: '::view-transition-new(root)',
        }
      );
    })
    .catch(() => {
      // View transition aborted or skipped — theme already updated.
    });

  transition.finished
    .catch(() => undefined)
    .finally(() => {
      root.classList.remove('theme-transitioning');
    });
}
