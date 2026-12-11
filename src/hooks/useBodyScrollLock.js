import { useEffect } from 'react';

let activeLockCount = 0;
let previousOverflow = '';
let previousPaddingRight = '';

/**
 * Locks `document.body` scrolling while `isLocked` is true, compensating for
 * scrollbar width to prevent horizontal layout shift and supporting stacked modals.
 * @param {boolean} isLocked
 */
export function useBodyScrollLock(isLocked) {
  useEffect(() => {
    if (!isLocked) return undefined;

    if (activeLockCount === 0) {
      const scrollbarWidth =
        window.innerWidth - document.documentElement.clientWidth;
      previousOverflow = document.body.style.overflow;
      previousPaddingRight = document.body.style.paddingRight;

      document.body.style.overflow = 'hidden';
      if (scrollbarWidth > 0) {
        const computedPaddingRight = parseFloat(
          window.getComputedStyle(document.body).paddingRight || '0'
        );
        document.body.style.paddingRight = `${computedPaddingRight + scrollbarWidth}px`;
      }
    }

    activeLockCount += 1;

    return () => {
      activeLockCount = Math.max(0, activeLockCount - 1);
      if (activeLockCount === 0) {
        document.body.style.overflow = previousOverflow;
        document.body.style.paddingRight = previousPaddingRight;
      }
    };
  }, [isLocked]);
}
