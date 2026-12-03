import React, { useMemo, useState } from 'react';
import { useI18n } from '../../contexts/i18n';
import { solveShiftRoster, ShiftEmployee, ShiftSlot } from '../../lib/algorithms/cspPuzzles';
import { exportTableToExcel } from '../../lib/export/excelExport';
import { trackCalculation } from '../../lib/analytics';
import { CalendarCheck2, Plus, Trash2, Download, AlertTriangle } from 'lucide-react';

const dict = {
  en: {
    title: 'Fair Shift & Duty Roster Scheduler (Backtracking CSP)',
    subtitle: 'Assign Team Shifts Automatically Without Double-Booking, Blocked Slots or Unfair Overload',
    meta: 'MRV Constraint Satisfaction · One-Shift-Per-Day Rule · Balanced Fairness Spread',
    employeesTitle: 'Team Members & Blocked Shifts',
    addEmp: 'Add Member',
    maxShifts: 'Max Shifts',
    exportXlsx: 'Export Roster (.xlsx)',
    status: 'Solver Status',
    solved: 'Valid Fair Schedule Found',
    unsolved: 'Constraints Conflict — Relax Blocks or Increase Max Shifts',
    spread: 'Fairness Spread (Max − Min)',
    assignedShifts: 'Total Shifts Assigned',
    rosterTitle: 'Generated Duty Schedule & Fairness Summary',
  },
  he: {
    title: 'מחולל סידור עבודה ותורנויות הוגן (Backtracking CSP)',
    subtitle: 'שיבוץ אוטומטי של משמרות תוך אכיפת חסימות עובדים, איסור שתי משמרות ביום ואיזון עומס',
    meta: 'פותר אילוצים Backtracking עם MRV · חישוב הוגנות · ייצוא לאקסל',
    employeesTitle: 'חברי צוות ואילוצי חסימה',
    addEmp: 'הוסף עובד/ת',
    maxShifts: 'מקס׳ משמרות',
    exportXlsx: 'ייצוא סידור (.xlsx)',
    status: 'סטטוס שיבוץ',
    solved: 'נמצא סידור הוגן וחוקי',
    unsolved: 'האילוצים סותרים — בטל חסימה או הגדל מכסת משמרות',
    spread: 'פער הוגנות (מקס׳ − מינ׳)',
    assignedShifts: 'משמרות ששובצו',
    rosterTitle: 'לוח משמרות סופי ומאזן שעות',
  },
  es: {
    title: 'Planificador de Turnos y Guardias Justo (Backtracking CSP)',
    subtitle: 'Asigna turnos respetando bloqueos, límite semanal y regla de un turno por día',
    meta: 'Satisfacción de Restricciones MRV · Equidad · Exportación Excel',
    employeesTitle: 'Equipo y bloqueos',
    addEmp: 'Añadir persona',
    maxShifts: 'Turnos máx.',
    exportXlsx: 'Exportar Turnos (.xlsx)',
    status: 'Estado',
    solved: 'Horario Válido Generado',
    unsolved: 'Conflicto de restricciones — ajusta los límites',
    spread: 'Brecha de Equidad',
    assignedShifts: 'Turnos asignados',
    rosterTitle: 'Cuadrante de Turnos y Balance',
  },
  fr: {
    title: 'Planificateur d’Équipes et Gardes Équitables (Backtracking CSP)',
    subtitle: 'Générez des plannings sans double rotation quotidienne ni dépassement de charge',
    meta: 'Solveur par contraintes MRV · Équité · Export Excel',
    employeesTitle: 'Membres et indisponibilités',
    addEmp: 'Ajouter un membre',
    maxShifts: 'Gardes max',
    exportXlsx: 'Exporter Planning (.xlsx)',
    status: 'Statut',
    solved: 'Planning Valide Trouvé',
    unsolved: 'Contraintes insolubles — assouplir les blocages',
    spread: 'Écart d’équité',
    assignedShifts: 'Postes pourvus',
    rosterTitle: 'Planning Généré & Répartition',
  },
  ar: {
    title: 'مُجدول المناوبات والعمل العادل (Backtracking CSP)',
    subtitle: 'توزيع المناوبات تلقائياً مع مراعاة الأوقات المحظورة ومنع المناوبتين في يوم واحد',
    meta: 'حل القيود Backtracking · توازن العدالة · تصدير Excel',
    employeesTitle: 'أعضاء الفريق والأوقات المحظورة',
    addEmp: 'إضافة عضو',
    maxShifts: 'أقصى مناوبات',
    exportXlsx: 'تصدير الجدول (.xlsx)',
    status: 'الحالة',
    solved: 'تم إنشاء جدول متوازن',
    unsolved: 'تعارض في القيود — يرجى تعديل الحد الأقصى أو الحظر',
    spread: 'فارق العدالة',
    assignedShifts: 'إجمالي المناوبات',
    rosterTitle: 'جدول المناوبات النهائي وتوزيع العبء',
  },
  ru: {
    title: 'Честный генератор графика смен и дежурств (Backtracking CSP)',
    subtitle: 'Автоматическое распределение смен без накладок в один день и перегрузки сотрудников',
    meta: 'CSP Backtracking (MRV) · Баланс справедливости · Экспорт Excel',
    employeesTitle: 'Сотрудники и недоступные смены',
    addEmp: 'Добавить сотрудника',
    maxShifts: 'Макс. смен',
    exportXlsx: 'Экспорт Excel (.xlsx)',
    status: 'Статус',
    solved: 'Справедливый график составлен',
    unsolved: 'Конфликт ограничений — ослабьте блокировки',
    spread: 'Разброс нагрузки',
    assignedShifts: 'Назначено смен',
    rosterTitle: 'Готовый график дежурств и баланс',
  },
};

const DEFAULT_SHIFTS: ShiftSlot[] = [
  { id: 'sun-am', label: 'Sun Morning', dayIndex: 0, requiredCount: 1 },
  { id: 'sun-pm', label: 'Sun Evening', dayIndex: 0, requiredCount: 1 },
  { id: 'mon-am', label: 'Mon Morning', dayIndex: 1, requiredCount: 1 },
  { id: 'mon-pm', label: 'Mon Evening', dayIndex: 1, requiredCount: 1 },
  { id: 'tue-am', label: 'Tue Morning', dayIndex: 2, requiredCount: 1 },
  { id: 'tue-pm', label: 'Tue Evening', dayIndex: 2, requiredCount: 1 },
];

const DEFAULT_EMPLOYEES: ShiftEmployee[] = [
  { id: 'e1', name: 'Noa', maxShifts: 3, blockedShiftIds: ['sun-pm'] },
  { id: 'e2', name: 'Daniel', maxShifts: 3, blockedShiftIds: ['mon-am'] },
  { id: 'e3', name: 'Maya', maxShifts: 3, blockedShiftIds: [] },
  { id: 'e4', name: 'Tom', maxShifts: 3, blockedShiftIds: ['tue-pm'] },
];

export default function ShiftRosterScheduler() {
  const { lang } = useI18n();
  const c = dict[lang as keyof typeof dict] || dict.en;

  const [shifts] = useState<ShiftSlot[]>(DEFAULT_SHIFTS);
  const [employees, setEmployees] = useState<ShiftEmployee[]>(DEFAULT_EMPLOYEES);

  const result = useMemo(() => solveShiftRoster(employees, shifts), [employees, shifts]);

  const toggleBlocked = (empIdx: number, shiftId: string) => {
    const next = [...employees];
    const emp = next[empIdx];
    const has = emp.blockedShiftIds.includes(shiftId);
    next[empIdx] = {
      ...emp,
      blockedShiftIds: has
        ? emp.blockedShiftIds.filter((s) => s !== shiftId)
        : [...emp.blockedShiftIds, shiftId],
    };
    setEmployees(next);
  };

  const handleExport = () => {
    trackCalculation('shift-roster-scheduler', { solved: result.solved });
    const headers = ['Shift', 'Assigned Staff'];
    const rows = shifts.map((s) => [s.label, (result.assignments[s.id] || []).join(', ')]);
    exportTableToExcel(headers, rows, 'fair-shift-roster', 'Roster');
  };

  return (
    <div className="max-w-5xl mx-auto px-3 sm:px-4 py-4 space-y-6">
      <header className="space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-amber-600 text-white flex items-center justify-center shrink-0">
              <CalendarCheck2 className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-on-surface tracking-tight">
                {c.title}
              </h1>
              <p className="text-sm text-on-surface-variant">{c.subtitle}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleExport}
            disabled={!result.solved}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 disabled:opacity-50 text-white text-sm font-semibold whitespace-nowrap"
          >
            <Download className="w-4 h-4" />
            <span>{c.exportXlsx}</span>
          </button>
        </div>
        <p className="text-xs font-medium text-on-surface-variant">{c.meta}</p>
      </header>

      <div className="bg-surface-container-lowest border border-border-subtle rounded-2xl p-4 sm:p-5 space-y-4">
        <h2 className="text-sm font-bold text-on-surface">{c.employeesTitle}</h2>
        <div className="space-y-2.5">
          {employees.map((emp, idx) => (
            <div
              key={emp.id}
              className="p-3 rounded-xl bg-surface-container-low border border-border-subtle/70 space-y-2"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={emp.name}
                    onChange={(e) => {
                      const next = [...employees];
                      next[idx] = { ...emp, name: e.target.value };
                      setEmployees(next);
                    }}
                    className="px-2.5 py-1.5 rounded-lg border border-border-subtle bg-surface-container-lowest text-sm font-bold text-on-surface"
                  />
                  <label className="flex items-center gap-1.5 text-xs text-on-surface-variant">
                    <span>{c.maxShifts}:</span>
                    <input
                      type="number"
                      min={0}
                      max={10}
                      value={emp.maxShifts}
                      onChange={(e) => {
                        const next = [...employees];
                        next[idx] = { ...emp, maxShifts: Math.max(0, Number(e.target.value) || 0) };
                        setEmployees(next);
                      }}
                      className="w-14 px-2 py-1 rounded-lg border border-border-subtle bg-surface-container-lowest font-mono text-on-surface"
                    />
                  </label>
                </div>
                <button
                  type="button"
                  onClick={() => employees.length > 2 && setEmployees(employees.filter((_, i) => i !== idx))}
                  className="p-1.5 text-red-600 rounded-lg"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
              <div className="flex flex-wrap gap-2">
                {shifts.map((s) => {
                  const blocked = emp.blockedShiftIds.includes(s.id);
                  return (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => toggleBlocked(idx, s.id)}
                      className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold border transition-colors ${
                        blocked
                          ? 'bg-red-100 dark:bg-red-950/40 border-red-300 dark:border-red-800 text-red-800 dark:text-red-200 line-through'
                          : 'bg-surface-container-lowest border-border-subtle text-on-surface'
                      }`}
                    >
                      {s.label}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
          <button
            type="button"
            onClick={() =>
              setEmployees([
                ...employees,
                { id: String(Date.now()), name: `Member ${employees.length + 1}`, maxShifts: 3, blockedShiftIds: [] },
              ])
            }
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-dashed border-border-subtle text-xs font-semibold text-amber-600"
          >
            <Plus className="w-4 h-4" />
            <span>{c.addEmp}</span>
          </button>
        </div>
      </div>

      {/* Solver Summary */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="bg-surface-container-lowest border border-border-subtle rounded-2xl p-4">
          <div className="text-xs text-on-surface-variant">{c.status}</div>
          <div
            className={`text-sm font-extrabold mt-1 ${
              result.solved ? 'text-emerald-600' : 'text-red-600'
            }`}
          >
            {result.solved ? c.solved : c.unsolved}
          </div>
        </div>
        <div className="bg-surface-container-lowest border border-border-subtle rounded-2xl p-4">
          <div className="text-xs text-on-surface-variant">{c.assignedShifts}</div>
          <div className="text-2xl font-extrabold font-mono tabular-nums text-on-surface mt-1">
            {Object.values(result.assignments).flat().length} / {shifts.length}
          </div>
        </div>
        <div className="bg-surface-container-lowest border border-border-subtle rounded-2xl p-4">
          <div className="text-xs text-on-surface-variant">{c.spread}</div>
          <div className="text-2xl font-extrabold font-mono tabular-nums text-amber-600 mt-1">
            {result.fairnessSpread}
          </div>
        </div>
      </div>

      {!result.solved ? (
        <div className="p-4 rounded-2xl bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900 flex items-center gap-3 text-sm text-red-900 dark:text-red-200">
          <AlertTriangle className="w-5 h-5 shrink-0 text-red-600" />
          <span>{c.unsolved}</span>
        </div>
      ) : (
        <section className="bg-surface-container-lowest border border-border-subtle rounded-2xl p-4 sm:p-6 space-y-4">
          <h2 className="text-lg font-bold text-on-surface">{c.rosterTitle}</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              {shifts.map((s) => (
                <div
                  key={s.id}
                  className="flex items-center justify-between p-3 rounded-xl bg-surface-container-low border border-border-subtle text-sm"
                >
                  <span className="font-semibold text-on-surface">{s.label}</span>
                  <span className="font-bold text-amber-700 dark:text-amber-300">
                    {(result.assignments[s.id] || []).join(', ')}
                  </span>
                </div>
              ))}
            </div>
            <div className="space-y-2">
              {Object.entries(result.countsByEmployee).map(([name, cnt]) => (
                <div
                  key={name}
                  className="flex items-center justify-between p-3 rounded-xl bg-surface-container-low border border-border-subtle text-sm"
                >
                  <span className="font-semibold text-on-surface">{name}</span>
                  <span className="font-mono font-bold tabular-nums text-on-surface-variant">
                    {cnt} shifts
                  </span>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
