import { describe, it, expect } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import InteractivePlot from './InteractivePlot';

describe('InteractivePlot (function-plot)', () => {
  it('renders an SSR-safe LTR shell with expression label', () => {
    const html = renderToStaticMarkup(
      <InteractivePlot expression="x^2 - 5*x + 6" derivativeExpression="2*x - 5" title="Interactive Plot" />,
    );
    expect(html).toContain('dir="ltr"');
    expect(html).toContain('Interactive Plot');
    expect(html).toContain('x^2 - 5*x + 6');
    expect(html).toContain('2*x - 5');
  });
});
