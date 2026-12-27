// @vitest-environment happy-dom
import { cleanup, fireEvent, render } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import { spec } from '../../src/shapes';
import { ShapeView } from '../../src/shapes/ShapeView';

afterEach(cleanup);
const who = { lang: 'ar', digits: 'arab' } as const;
it('a touch and a key call onHit with the documented id, every touchable part has a name', () => {
  const onHit = vi.fn(), { container } = render(<ShapeView {...who} spec={spec('equation', { tokens: ['3', '+', '4', '*', '2'], touch: true })} onHit={onHit} names={{ 'op-1': 'plus' }} />);
  const parts = [...container.querySelectorAll('[data-hit]')]; expect(parts.map((p) => p.getAttribute('data-hit'))).toEqual(['op-1', 'op-3']); expect(parts.map((p) => p.getAttribute('aria-label'))).toEqual(['plus', '×']);
  fireEvent.pointerDown(parts[1]!); fireEvent.keyDown(parts[0]!, { key: 'Enter' }); expect(onHit.mock.calls).toEqual([['op-3'], ['op-1']]);
});
it('without onHit it is one picture', () => { const { container } = render(<ShapeView {...who} spec={spec('bed', { n: 3, touch: true })} label="٣ وردات" />); expect(container.querySelector('svg')!.getAttribute('role')).toBe('img'); expect(container.querySelectorAll('[data-hit]').length).toBe(0); });
it('with less motion the next state is there at once', () => {
  const at = (n: number) => <ShapeView {...who} spec={spec('cards', { n, apart: 1 })} motion={false} />, { container, rerender } = render(at(34)); rerender(at(56));
  expect([...container.querySelectorAll('text')].map((t) => t.textContent).join('')).toBe('٥٠٦'); expect(container.querySelector('[opacity]')).toBeNull();
});
