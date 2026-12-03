export interface ShiftEmployee {
  id: string;
  name: string;
  maxShifts: number;
  blockedShiftIds: string[];
}

export interface ShiftSlot {
  id: string;
  label: string;
  dayIndex: number;
  requiredCount: number;
}

export interface RosterResult {
  solved: boolean;
  assignments: Record<string, string[]>; // shiftId -> employee names
  countsByEmployee: Record<string, number>;
  fairnessSpread: number;
  reason?: string;
}

export function solveShiftRoster(
  employees: ShiftEmployee[],
  shifts: ShiftSlot[]
): RosterResult {
  if (employees.length === 0 || shifts.length === 0) {
    return { solved: false, assignments: {}, countsByEmployee: {}, fairnessSpread: 0, reason: 'empty_input' };
  }

  const assignments: Record<string, string[]> = {};
  const counts = new Map<string, number>(employees.map((e) => [e.id, 0]));
  const assignedDays = new Map<string, Set<number>>(employees.map((e) => [e.id, new Set()]));

  // Order slots by tightest available candidate pool first (MRV heuristic)
  const orderedShifts = [...shifts].sort((a, b) => {
    const availA = employees.filter((e) => !e.blockedShiftIds.includes(a.id)).length;
    const availB = employees.filter((e) => !e.blockedShiftIds.includes(b.id)).length;
    return availA - availB || b.requiredCount - a.requiredCount;
  });

  // Expand each required seat into an assignment slot
  const seats: Array<{ shift: ShiftSlot }> = [];
  for (const s of orderedShifts) {
    for (let k = 0; k < Math.max(1, s.requiredCount); k++) {
      seats.push({ shift: s });
    }
    assignments[s.id] = [];
  }

  let steps = 0;
  const MAX_STEPS = 40000;

  function backtrack(seatIdx: number): boolean {
    if (++steps > MAX_STEPS) return false;
    if (seatIdx >= seats.length) return true;

    const { shift } = seats[seatIdx];
    const currentAssigned = assignments[shift.id];

    // Prefer employees with fewest shifts so far for fairness balancing
    const candidates = employees
      .filter((e) => {
        if (e.blockedShiftIds.includes(shift.id)) return false;
        if (currentAssigned.includes(e.name)) return false;
        if ((counts.get(e.id) || 0) >= e.maxShifts) return false;
        if (assignedDays.get(e.id)?.has(shift.dayIndex)) return false;
        return true;
      })
      .sort((a, b) => (counts.get(a.id) || 0) - (counts.get(b.id) || 0));

    for (const emp of candidates) {
      currentAssigned.push(emp.name);
      counts.set(emp.id, (counts.get(emp.id) || 0) + 1);
      assignedDays.get(emp.id)!.add(shift.dayIndex);

      if (backtrack(seatIdx + 1)) return true;

      assignedDays.get(emp.id)!.delete(shift.dayIndex);
      counts.set(emp.id, (counts.get(emp.id) || 1) - 1);
      currentAssigned.pop();
    }

    return false;
  }

  const solved = backtrack(0);
  const countsByEmployee: Record<string, number> = {};
  const countVals: number[] = [];
  for (const e of employees) {
    const c = counts.get(e.id) || 0;
    countsByEmployee[e.name] = c;
    countVals.push(c);
  }
  const fairnessSpread = countVals.length > 0 ? Math.max(...countVals) - Math.min(...countVals) : 0;

  return {
    solved,
    assignments,
    countsByEmployee,
    fairnessSpread,
    ...(solved ? {} : { reason: 'constraints_unsatisfiable' }),
  };
}

function seededRng(seed: number): () => number {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

export function solveSudoku(grid: number[][]): number[][] | null {
  const board = grid.map((r) => [...r]);

  const isValid = (r: number, c: number, val: number) => {
    for (let i = 0; i < 9; i++) {
      if (board[r][i] === val || board[i][c] === val) return false;
    }
    const br = Math.floor(r / 3) * 3;
    const bc = Math.floor(c / 3) * 3;
    for (let i = 0; i < 3; i++) {
      for (let j = 0; j < 3; j++) {
        if (board[br + i][bc + j] === val) return false;
      }
    }
    return true;
  };

  function backtrack(): boolean {
    for (let r = 0; r < 9; r++) {
      for (let c = 0; c < 9; c++) {
        if (board[r][c] === 0) {
          for (let n = 1; n <= 9; n++) {
            if (isValid(r, c, n)) {
              board[r][c] = n;
              if (backtrack()) return true;
              board[r][c] = 0;
            }
          }
          return false;
        }
      }
    }
    return true;
  }

  return backtrack() ? board : null;
}

export function generateSudoku(
  difficulty: 'easy' | 'medium' | 'hard' = 'medium',
  seed: number = Date.now()
): { puzzle: number[][]; solution: number[][] } {
  const rng = seededRng(Math.floor(seed));
  const board: number[][] = Array.from({ length: 9 }, () => new Array(9).fill(0));

  const shuffle = <T,>(arr: T[]): T[] => {
    const a = [...arr];
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(rng() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  };

  const isValid = (r: number, c: number, val: number) => {
    for (let i = 0; i < 9; i++) {
      if (board[r][i] === val || board[i][c] === val) return false;
    }
    const br = Math.floor(r / 3) * 3;
    const bc = Math.floor(c / 3) * 3;
    for (let i = 0; i < 3; i++) {
      for (let j = 0; j < 3; j++) {
        if (board[br + i][bc + j] === val) return false;
      }
    }
    return true;
  };

  function fillBoard(): boolean {
    for (let r = 0; r < 9; r++) {
      for (let c = 0; c < 9; c++) {
        if (board[r][c] === 0) {
          for (const n of shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9])) {
            if (isValid(r, c, n)) {
              board[r][c] = n;
              if (fillBoard()) return true;
              board[r][c] = 0;
            }
          }
          return false;
        }
      }
    }
    return true;
  }

  fillBoard();
  const solution = board.map((r) => [...r]);
  const puzzle = board.map((r) => [...r]);

  const removeCount = difficulty === 'easy' ? 36 : difficulty === 'medium' ? 46 : 54;
  const cells = shuffle(Array.from({ length: 81 }, (_, idx) => idx));
  for (let i = 0; i < removeCount; i++) {
    const idx = cells[i];
    puzzle[Math.floor(idx / 9)][idx % 9] = 0;
  }

  return { puzzle, solution };
}

export function generateWordSearch(
  words: string[],
  gridSize: number = 12,
  seed: number = Date.now(),
  alphabet: string = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'
): {
  grid: string[][];
  placedWords: Array<{ word: string; row: number; col: number; dr: number; dc: number }>;
  unplacedWords: string[];
} {
  const rng = seededRng(Math.floor(seed));
  const cleanWords = Array.from(
    new Set(
      words
        .map((w) => w.trim().toUpperCase().replace(/\s+/g, ''))
        .filter((w) => w.length >= 2 && w.length <= gridSize)
    )
  ).sort((a, b) => b.length - a.length);

  const grid: string[][] = Array.from({ length: gridSize }, () => new Array(gridSize).fill(''));
  const dirs = [
    [0, 1],
    [1, 0],
    [1, 1],
    [0, -1],
    [-1, 0],
    [-1, 1],
    [1, -1],
  ];

  const placedWords: Array<{ word: string; row: number; col: number; dr: number; dc: number }> = [];
  const unplacedWords: string[] = [];

  for (const word of cleanWords) {
    let placed = false;
    for (let attempt = 0; attempt < 150 && !placed; attempt++) {
      const [dr, dc] = dirs[Math.floor(rng() * dirs.length)];
      const r0 = Math.floor(rng() * gridSize);
      const c0 = Math.floor(rng() * gridSize);
      const rEnd = r0 + dr * (word.length - 1);
      const cEnd = c0 + dc * (word.length - 1);
      if (rEnd < 0 || rEnd >= gridSize || cEnd < 0 || cEnd >= gridSize) continue;

      let fits = true;
      for (let k = 0; k < word.length; k++) {
        const ch = grid[r0 + dr * k][c0 + dc * k];
        if (ch !== '' && ch !== word[k]) {
          fits = false;
          break;
        }
      }
      if (fits) {
        for (let k = 0; k < word.length; k++) {
          grid[r0 + dr * k][c0 + dc * k] = word[k];
        }
        placedWords.push({ word, row: r0, col: c0, dr, dc });
        placed = true;
      }
    }
    if (!placed) unplacedWords.push(word);
  }

  // Detect Hebrew/Arabic/Cyrillic letters if present in placed words for realistic filler letters
  const combinedText = cleanWords.join('');
  let fillChars = alphabet;
  if (/[\u0590-\u05FF]/.test(combinedText)) {
    fillChars = 'אבגדהוזחטיכלמנסעפצקרשת';
  } else if (/[\u0600-\u06FF]/.test(combinedText)) {
    fillChars = 'ابتثجحخدذرزسشصضطظعغفقكلمنهوي';
  } else if (/[\u0400-\u04FF]/.test(combinedText)) {
    fillChars = 'АБВГДЕЖЗИЙКЛМНОПРСТУФХЦЧШЩЭЮЯ';
  }

  for (let r = 0; r < gridSize; r++) {
    for (let c = 0; c < gridSize; c++) {
      if (grid[r][c] === '') {
        grid[r][c] = fillChars[Math.floor(rng() * fillChars.length)];
      }
    }
  }

  return { grid, placedWords, unplacedWords };
}
