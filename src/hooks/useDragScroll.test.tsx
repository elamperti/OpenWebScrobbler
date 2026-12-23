import { fireEvent, render, screen } from '@testing-library/react';
import { vi } from 'vitest';

import { useDragScroll } from './useDragScroll';

function Carousel({ onClick }: { onClick: () => void }) {
  const dragScrollProps = useDragScroll<HTMLDivElement>();
  return (
    <div data-cy="carousel" {...dragScrollProps}>
      <button onClick={onClick}>Linkin Park</button>
    </div>
  );
}

// jsdom has no PointerEvent, so mouse events are sent with pointer event names
const firePointer = (target: Element, type: string, clientX: number, pointerType = 'mouse') => {
  const event = new MouseEvent(type, { bubbles: true, cancelable: true, button: 0, buttons: 1, clientX });
  Object.assign(event, { pointerType, pointerId: 1 });
  fireEvent(target, event);
};

describe('useDragScroll', () => {
  const onClick = vi.fn();
  let carousel: HTMLElement;
  let chip: HTMLElement;

  beforeEach(() => {
    onClick.mockClear();
    render(<Carousel onClick={onClick} />);
    carousel = screen.getByTestId('carousel');
    carousel.setPointerCapture = vi.fn();
    chip = screen.getByRole('button');
  });

  it('scrolls the container when dragging with the mouse', () => {
    firePointer(chip, 'pointerdown', 200);
    firePointer(chip, 'pointermove', 120);

    expect(carousel.scrollLeft).toBe(80);
  });

  it('stops scrolling once the button is released', () => {
    firePointer(chip, 'pointerdown', 200);
    firePointer(chip, 'pointermove', 120);
    firePointer(chip, 'pointerup', 120);
    firePointer(chip, 'pointermove', 50);

    expect(carousel.scrollLeft).toBe(80);
  });

  it('ignores the click that ends a drag', () => {
    firePointer(chip, 'pointerdown', 200);
    firePointer(chip, 'pointermove', 120);
    firePointer(chip, 'pointerup', 120);
    fireEvent.click(chip);

    expect(onClick).not.toHaveBeenCalled();
  });

  it('allows clicks with a slight pointer movement', () => {
    firePointer(chip, 'pointerdown', 200);
    firePointer(chip, 'pointermove', 198);
    firePointer(chip, 'pointerup', 198);
    fireEvent.click(chip);

    expect(carousel.scrollLeft).toBe(0);
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it('leaves touch gestures to the browser', () => {
    firePointer(chip, 'pointerdown', 200, 'touch');
    firePointer(chip, 'pointermove', 120, 'touch');

    expect(carousel.scrollLeft).toBe(0);
  });
});
