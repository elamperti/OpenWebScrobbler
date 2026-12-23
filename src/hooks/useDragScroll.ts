import { useRef } from 'react';

import type { MouseEvent, PointerEvent } from 'react';

const DRAG_THRESHOLD = 5; // pixels

/**
 * Lets the user scroll a horizontal container by dragging it with the mouse.
 * Spread the returned props in the scrollable element. Touch scrolling is left to the browser.
 */
export function useDragScroll<T extends HTMLElement>() {
  const dragStart = useRef<{ pointerX: number; scrollLeft: number } | null>(null);
  const isDragging = useRef(false);

  const onPointerDown = (event: PointerEvent<T>) => {
    isDragging.current = false;
    if (event.pointerType !== 'mouse' || event.button !== 0) return;
    dragStart.current = { pointerX: event.clientX, scrollLeft: event.currentTarget.scrollLeft };
  };

  const onPointerMove = (event: PointerEvent<T>) => {
    if (!dragStart.current) return;

    // The button may have been released outside the container
    if (event.buttons === 0) {
      dragStart.current = null;
      return;
    }

    const distance = event.clientX - dragStart.current.pointerX;
    if (!isDragging.current) {
      if (Math.abs(distance) < DRAG_THRESHOLD) return;
      isDragging.current = true;
      // Capturing on pointer down would steal regular clicks from the children
      event.currentTarget.setPointerCapture(event.pointerId);
    }
    event.currentTarget.scrollLeft = dragStart.current.scrollLeft - distance;
  };

  const endDrag = () => {
    dragStart.current = null;
    // The click event fires right after releasing the button, so the flag must outlive it
    setTimeout(() => {
      isDragging.current = false;
    });
  };

  const onClickCapture = (event: MouseEvent<T>) => {
    if (!isDragging.current) return;
    event.preventDefault();
    event.stopPropagation();
  };

  return { onPointerDown, onPointerMove, onPointerUp: endDrag, onPointerCancel: endDrag, onClickCapture };
}
