export interface MathEvalResult {
  expression: string;
  result: string;
  numericValue: number | null;
  fraction: string | null;
  simplified: string | null;
  derivative: string | null;
  error: string | null;
}

type SandboxedMath = {
  evaluate: (expr: string, scope?: Record<string, unknown>) => unknown;
  simplify: (expr: string) => { toString: () => string };
  derivative: (expr: string, variable: string) => { toString: () => string };
  fraction: (val: number) => { toFraction: (mixed?: boolean) => string };
  format: (val: unknown, options?: { precision?: number }) => string;
  import: (obj: Record<string, unknown>, options?: { override?: boolean }) => void;
};

let cachedMathPromise: Promise<SandboxedMath> | null = null;

const BLOCKED_PATTERN = /\b(import|createUnit|reviver|constructor|prototype|__proto__|process|globalThis|window|document)\b|\[|\{|;/i;
const MAX_EXPR_LENGTH = 200;

async function getSandboxedMath(): Promise<SandboxedMath> {
  if (!cachedMathPromise) {
    cachedMathPromise = import('mathjs').then((mod) => {
      const math = mod.create(mod.all, {
        number: 'BigNumber',
        precision: 32,
      }) as unknown as SandboxedMath;

      const disabled = (name: string) => () => {
        throw new Error(`Function "${name}" is disabled for security.`);
      };

      // Disable dynamic code / unit / meta extensions
      math.import(
        {
          import: disabled('import'),
          createUnit: disabled('createUnit'),
          reviver: disabled('reviver'),
        },
        { override: true },
      );

      return math;
    });
  }
  return cachedMathPromise;
}

function validateExpression(expr: string): string | null {
  const trimmed = (expr || '').trim();
  if (!trimmed) return 'Expression is empty.';
  if (trimmed.length > MAX_EXPR_LENGTH) return `Expression exceeds ${MAX_EXPR_LENGTH} characters.`;
  if (BLOCKED_PATTERN.test(trimmed)) return 'Expression contains unsupported or disallowed tokens.';
  return null;
}

function toPlainNumber(value: unknown): number | null {
  if (typeof value === 'number' && Number.isFinite(value)) return value;
  if (value && typeof value === 'object' && 'toNumber' in value && typeof (value as { toNumber: unknown }).toNumber === 'function') {
    const n = (value as { toNumber: () => number }).toNumber();
    return Number.isFinite(n) ? n : null;
  }
  const parsed = Number(String(value));
  return Number.isFinite(parsed) ? parsed : null;
}

/**
 * Evaluates a mathematical expression using a lazy-loaded, sandboxed mathjs instance (no JS eval).
 * Computes simplified form, exact rational fraction (when applicable), and symbolic derivative with respect to x.
 */
export async function evaluateMathExpression(expr: string, scope?: Record<string, number>): Promise<MathEvalResult> {
  const validationError = validateExpression(expr);
  if (validationError) {
    return {
      expression: expr,
      result: '',
      numericValue: null,
      fraction: null,
      simplified: null,
      derivative: null,
      error: validationError,
    };
  }

  const trimmed = expr.trim();
  const math = await getSandboxedMath();
  const usesVariableX = /\bx\b/i.test(trimmed) && !/\bmax\b/i.test(trimmed.replace(/\bx\b/gi, ''));

  let simplified: string | null;
  let derivative: string | null = null;

  try {
    simplified = math.simplify(trimmed).toString();
  } catch {
    simplified = null;
  }

  if (usesVariableX) {
    try {
      derivative = math.derivative(trimmed, 'x').toString();
    } catch {
      derivative = null;
    }
  }

  try {
    const evalScope: Record<string, unknown> = scope ? { ...scope } : {};
    if (usesVariableX && evalScope.x === undefined) {
      evalScope.x = 1;
    }
    const raw = math.evaluate(trimmed, evalScope);
    const numericValue = toPlainNumber(raw);
    const formatted = math.format(raw, { precision: 14 });
    let fraction: string | null = null;
    if (numericValue !== null && Math.abs(numericValue) < 1e6 && Math.abs(numericValue) > 0 && !Number.isInteger(numericValue)) {
      try {
        const candidate = math.fraction(numericValue).toFraction(false);
        if (candidate.length <= 24) {
          fraction = candidate;
        }
      } catch {
        fraction = null;
      }
    }

    return {
      expression: trimmed,
      result: formatted,
      numericValue,
      fraction,
      simplified,
      derivative,
      error: null,
    };
  } catch (err) {
    return {
      expression: trimmed,
      result: '',
      numericValue: null,
      fraction: null,
      simplified,
      derivative,
      error: err instanceof Error ? err.message : 'Unable to evaluate expression.',
    };
  }
}

/**
 * Safely computes symbolic derivative f'(x) via lazy-loaded sandboxed mathjs.
 */
export async function computeSymbolicDerivative(expr: string, variable: string = 'x'): Promise<string | null> {
  if (validateExpression(expr)) return null;
  if (!/^[a-zA-Z]$/.test(variable)) return null;
  try {
    const math = await getSandboxedMath();
    return math.derivative(expr.trim(), variable).toString();
  } catch {
    return null;
  }
}
