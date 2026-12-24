import { Component, type ErrorInfo, type ReactNode, useEffect, useRef, useState } from 'react';

export interface InteractivePlotProps {
  expression: string;
  derivativeExpression?: string | null;
  xDomain?: [number, number];
  yDomain?: [number, number];
  height?: number;
  title?: string;
  showDerivative?: boolean;
  className?: string;
}

interface PlotErrorBoundaryState {
  hasError: boolean;
}

class PlotErrorBoundary extends Component<{ children: ReactNode }, PlotErrorBoundaryState> {
  state: PlotErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): PlotErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(_error: Error, _info: ErrorInfo) {
    // Handled gracefully by fallback UI
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
          Unable to render interactive plot for this expression.
        </div>
      );
    }
    return this.props.children;
  }
}

type FunctionPlotFn = (options: Record<string, unknown>) => unknown;

function normalizePlotExpression(expr: string): string {
  return (expr || '')
    .trim()
    .replace(/\u00b2/g, '^2')
    .replace(/\u00b3/g, '^3')
    .replace(/\u2212/g, '-');
}

function InteractivePlotInner({
  expression,
  derivativeExpression,
  xDomain = [-10, 10],
  yDomain,
  height = 300,
  title,
  showDerivative = true,
  className = '',
}: InteractivePlotProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [width, setWidth] = useState<number>(600);
  const [plotError, setPlotError] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  const normalizedExpr = normalizePlotExpression(expression);
  const normalizedDeriv = derivativeExpression ? normalizePlotExpression(derivativeExpression) : null;
  const xMin = xDomain[0];
  const xMax = xDomain[1];
  const yMin = yDomain ? yDomain[0] : undefined;
  const yMax = yDomain ? yDomain[1] : undefined;

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const updateWidth = () => {
      const next = Math.max(240, Math.floor(el.clientWidth || 600));
      setWidth(next);
    };
    updateWidth();

    if (typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver(updateWidth);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const el = containerRef.current;
    if (!el || !normalizedExpr) {
      setLoading(false);
      return;
    }

    let cancelled = false;
    setLoading(true);
    setPlotError(null);

    import('function-plot')
      .then((mod) => {
        if (cancelled || !containerRef.current) return;
        const rawDefault = (mod as unknown as { default?: unknown }).default;
        const functionPlot = (
          typeof rawDefault === 'function'
            ? rawDefault
            : typeof (rawDefault as { default?: unknown } | undefined)?.default === 'function'
              ? (rawDefault as { default: unknown }).default
              : typeof mod === 'function'
                ? mod
                : null
        ) as FunctionPlotFn | null;

        if (!functionPlot) {
          throw new Error('Plot engine unavailable.');
        }

        // Clear previous SVG cleanly without raw HTML injection
        while (containerRef.current.firstChild) {
          containerRef.current.removeChild(containerRef.current.firstChild);
        }

        const dataSeries: Array<Record<string, unknown>> = [
          {
            fn: normalizedExpr,
            color: '#0f766e',
            graphType: 'polyline',
          },
        ];

        if (showDerivative) {
          if (normalizedDeriv) {
            dataSeries.push({
              fn: normalizedDeriv,
              color: '#2563eb',
              graphType: 'polyline',
            });
          } else {
            dataSeries[0].derivative = {
              fn: normalizedExpr,
              updateOnMouseMove: true,
            };
          }
        }

        const options: Record<string, unknown> = {
          target: containerRef.current,
          width,
          height,
          grid: true,
          xAxis: { domain: [xMin, xMax] },
          data: dataSeries,
        };

        if (yMin !== undefined && yMax !== undefined) {
          options.yAxis = { domain: [yMin, yMax] };
        }

        functionPlot(options);
        setLoading(false);
      })
      .catch((err) => {
        if (cancelled) return;
        setPlotError(err instanceof Error ? err.message : 'Invalid function expression.');
        setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [normalizedExpr, normalizedDeriv, width, height, xMin, xMax, yMin, yMax, showDerivative]);

  return (
    <div className={`w-full rounded-2xl border border-stone-200 bg-white p-4 ${className}`} dir="ltr">
      {title && (
        <div className="mb-2 flex items-center justify-between gap-2">
          <span className="text-xs font-bold uppercase tracking-wider text-stone-600">{title}</span>
          <span className="font-mono text-xs text-teal-700 truncate">f(x) = {normalizedExpr}</span>
        </div>
      )}
      {plotError ? (
        <div className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs text-rose-800">
          {plotError}
        </div>
      ) : (
        <div className="relative w-full overflow-hidden" style={{ minHeight: `${height}px` }}>
          {loading && (
            <div className="absolute inset-0 flex items-center justify-center bg-white/80 text-xs font-medium text-stone-500">
              Loading interactive graph...
            </div>
          )}
          <div ref={containerRef} className="w-full" />
        </div>
      )}
      {showDerivative && (
        <div className="mt-2 flex flex-wrap items-center gap-4 text-[11px] font-medium text-stone-500">
          <span className="flex items-center gap-1.5">
            <span className="inline-block h-2 w-2 rounded-full bg-teal-700" />
            f(x)
          </span>
          {normalizedDeriv ? (
            <span className="flex items-center gap-1.5">
              <span className="inline-block h-2 w-2 rounded-full bg-blue-600" />
              f&#39;(x) = {normalizedDeriv}
            </span>
          ) : null}
        </div>
      )}
    </div>
  );
}

export default function InteractivePlot(props: InteractivePlotProps) {
  return (
    <PlotErrorBoundary>
      <InteractivePlotInner {...props} />
    </PlotErrorBoundary>
  );
}
