import React, { useMemo, useState } from 'react';
import { useI18n } from '../../contexts/i18n';
import { analyzeDependenciesTopo, TaskNodeInput } from '../../lib/algorithms/graphs';
import { exportTableToExcel } from '../../lib/export/excelExport';
import { trackCalculation } from '../../lib/analytics';
import { Network, Plus, Trash2, AlertTriangle, Download } from 'lucide-react';

const dict = {
  en: {
    title: 'Project & Course Dependency Planner (Topological Sort + CPM)',
    subtitle: 'Find Execution Order, Parallel Waves, Critical Path Bottlenecks & Circular Dependency Cycles',
    meta: 'Kahn Topological Sort · Critical Path Method (CPM) · Cycle Detector',
    presetSoftware: 'Software Launch Pipeline',
    presetDegree: 'CS Degree Prerequisites',
    taskName: 'Task / Course ID',
    duration: 'Duration (Days / Credits)',
    deps: 'Prerequisites (comma-separated)',
    addTask: 'Add Task',
    exportXlsx: 'Export Schedule (.xlsx)',
    totalDur: 'Critical Path Duration',
    wavesCount: 'Parallel Waves',
    criticalCount: 'Critical Bottleneck Tasks',
    cycleAlert: 'Circular dependency cycle detected! Fix prerequisite loop between:',
    wavesTitle: 'Execution Order by Wave (Topological Levels)',
    wavePrefix: 'Wave',
    criticalTag: 'Critical Path',
    slackTag: 'Slack',
  },
  he: {
    title: 'מנהל תלויות לפרויקטים וקורסים (מיון טופולוגי ו-CPM)',
    subtitle: 'קביעת סדר ביצוע אופטימלי, זיהוי משימות מקביליות, צווארי בקבוק בנתיב הקריטי ואיתור מעגלי תלות',
    meta: 'אלגוריתם קאן (Kahn Topological Sort) · נתיב קריטי CPM · זיהוי מעגלים',
    presetSoftware: 'תבנית השקת מוצר תוכנה',
    presetDegree: 'תבנית קורסי מדעי המחשב',
    taskName: 'שם משימה / קורס',
    duration: 'משך (ימים / נ״ז)',
    deps: 'דרישות קדם (מופרדות בפסיק)',
    addTask: 'הוסף משימה',
    exportXlsx: 'ייצוא לו״ז (.xlsx)',
    totalDur: 'משך נתיב קריטי כולל',
    wavesCount: 'גלי ביצוע מקביליים',
    criticalCount: 'משימות קריטיות (צוואר בקבוק)',
    cycleAlert: 'התגלתה תלות מעגלית בלתי אפשרית! נא לתקן קדם בין:',
    wavesTitle: 'סדר ביצוע לפי גלים (Topological Levels)',
    wavePrefix: 'שלב / גל',
    criticalTag: 'קריטי (אפס מרווח)',
    slackTag: 'מרווח גמישות',
  },
  es: {
    title: 'Gestor de Dependencias y Ruta Crítica (Orden Topológico + CPM)',
    subtitle: 'Calcula el orden de tareas o asignaturas, detecta cuellos de botella y ciclos de dependencia',
    meta: 'Ordenamiento Topológico de Kahn · Método Camino Crítico · Detector de Ciclos',
    presetSoftware: 'Lanzamiento Software',
    presetDegree: 'Plan de Estudios',
    taskName: 'Tarea / Curso',
    duration: 'Duración',
    deps: 'Prerrequisitos (por coma)',
    addTask: 'Añadir tarea',
    exportXlsx: 'Exportar Excel (.xlsx)',
    totalDur: 'Duración Ruta Crítica',
    wavesCount: 'Fases paralelas',
    criticalCount: 'Tareas críticas',
    cycleAlert: '¡Ciclo circular detectado! Revisa las dependencias entre:',
    wavesTitle: 'Orden de ejecución por fases',
    wavePrefix: 'Fase',
    criticalTag: 'Ruta Crítica',
    slackTag: 'Holgura',
  },
  fr: {
    title: 'Planificateur de Dépendances & Chemin Critique (Tri Topologique)',
    subtitle: 'Ordonnancez tâches et cours, identifiez les goulots d’étranglement et cycles circulaires',
    meta: 'Tri Topologique de Kahn · Méthode Chemin Critique · Détection de cycles',
    presetSoftware: 'Lancement Logiciel',
    presetDegree: 'Cursus Universitaire',
    taskName: 'Tâche / Cours',
    duration: 'Durée',
    deps: 'Prérequis (séparés par virgule)',
    addTask: 'Ajouter tâche',
    exportXlsx: 'Exporter Excel (.xlsx)',
    totalDur: 'Durée totale critique',
    wavesCount: 'Vagues parallèles',
    criticalCount: 'Tâches critiques',
    cycleAlert: 'Dépendance circulaire détectée entre :',
    wavesTitle: 'Ordre d’exécution par vagues',
    wavePrefix: 'Vague',
    criticalTag: 'Chemin Critique',
    slackTag: 'Marge',
  },
  ar: {
    title: 'مخطط تبعيات المشاريع والمساقات (الفرز الطوبولوجي + CPM)',
    subtitle: 'ترتيب المهام والمتطلبات السابقة، كشف المسار الحرج وعنق الزجاجة والدورات الدائرية',
    meta: 'خوارزمية كان (Kahn Topological Sort) · المسار الحرج · كشف الحلقات',
    presetSoftware: 'إطلاق برمجيات',
    presetDegree: 'مساقات جامعية',
    taskName: 'المهمة / المساق',
    duration: 'المدة',
    deps: 'المتطلبات السابقة (بفاصلة)',
    addTask: 'إضافة مهمة',
    exportXlsx: 'تصدير Excel (.xlsx)',
    totalDur: 'مدة المسار الحرج',
    wavesCount: 'المراحل المتوازية',
    criticalCount: 'المهام الحرجة',
    cycleAlert: 'تم اكتشاف حلقة اعتماد دائرية! أصلح العلاقة بين:',
    wavesTitle: 'ترتيب التنفيذ حسب المراحل',
    wavePrefix: 'مرحلة',
    criticalTag: 'مسار حرج',
    slackTag: 'هامش مرونة',
  },
  ru: {
    title: 'Планировщик зависимостей и критического пути (Kahn + CPM)',
    subtitle: 'Оптимальный порядок задач и курсов, узкие места (Critical Path) и поиск циклических зависимостей',
    meta: 'Топологическая сортировка Кана · Метод критического пути · Поиск циклов',
    presetSoftware: 'Запуск IT-проекта',
    presetDegree: 'Учебная программа',
    taskName: 'Задача / Курс',
    duration: 'Длительность',
    deps: 'Зависимости (через запятую)',
    addTask: 'Добавить задачу',
    exportXlsx: 'Экспорт Excel (.xlsx)',
    totalDur: 'Срок критического пути',
    wavesCount: 'Параллельных волн',
    criticalCount: 'Критических задач',
    cycleAlert: 'Обнаружена циклическая зависимость! Проверьте связи между:',
    wavesTitle: 'Порядок выполнения по этапам',
    wavePrefix: 'Этап',
    criticalTag: 'Критический путь',
    slackTag: 'Резерв',
  },
};

const PRESET_SW: TaskNodeInput[] = [
  { id: 'Specs', duration: 3, dependencies: [] },
  { id: 'UI Design', duration: 4, dependencies: ['Specs'] },
  { id: 'Backend API', duration: 7, dependencies: ['Specs'] },
  { id: 'Frontend App', duration: 5, dependencies: ['UI Design', 'Backend API'] },
  { id: 'Marketing Copy', duration: 2, dependencies: ['Specs'] },
  { id: 'QA & Release', duration: 3, dependencies: ['Frontend App', 'Marketing Copy'] },
];

const PRESET_CS: TaskNodeInput[] = [
  { id: 'Intro CS', duration: 1, dependencies: [] },
  { id: 'Discrete Math', duration: 1, dependencies: [] },
  { id: 'Data Structures', duration: 1, dependencies: ['Intro CS', 'Discrete Math'] },
  { id: 'Algorithms', duration: 1, dependencies: ['Data Structures'] },
  { id: 'Operating Systems', duration: 1, dependencies: ['Data Structures'] },
  { id: 'Distributed Systems', duration: 1, dependencies: ['Algorithms', 'Operating Systems'] },
];

export default function DependencyTopoPlanner() {
  const { lang } = useI18n();
  const c = dict[lang as keyof typeof dict] || dict.en;

  const [tasks, setTasks] = useState<TaskNodeInput[]>(PRESET_SW);
  const result = useMemo(() => analyzeDependenciesTopo(tasks), [tasks]);

  const handleExport = () => {
    trackCalculation('dependency-topo-planner', { tasks: tasks.length, total: result.totalDuration });
    const headers = ['Task', 'Wave', 'Duration', 'Earliest Start', 'Earliest Finish', 'Slack', 'Critical'];
    const rows = result.nodes.map((n) => [
      n.id,
      n.level + 1,
      n.duration,
      n.earliestStart,
      n.earliestFinish,
      n.slack,
      n.isCritical ? 'YES' : 'NO',
    ]);
    exportTableToExcel(headers, rows, 'dependency-critical-path', 'Schedule');
  };

  return (
    <div className="max-w-5xl mx-auto px-3 sm:px-4 py-4 space-y-6">
      <header className="space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-indigo-600 text-white flex items-center justify-center shrink-0">
              <Network className="w-5 h-5" />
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
            disabled={result.hasCycle}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white text-sm font-semibold whitespace-nowrap"
          >
            <Download className="w-4 h-4" />
            <span>{c.exportXlsx}</span>
          </button>
        </div>
        <p className="text-xs font-medium text-on-surface-variant">{c.meta}</p>
      </header>

      <div className="bg-surface-container-lowest border border-border-subtle rounded-2xl p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setTasks(PRESET_SW)}
            className="px-3 py-1.5 rounded-lg border border-border-subtle text-xs font-semibold text-on-surface hover:bg-surface-container-low"
          >
            {c.presetSoftware}
          </button>
          <button
            type="button"
            onClick={() => setTasks(PRESET_CS)}
            className="px-3 py-1.5 rounded-lg border border-border-subtle text-xs font-semibold text-on-surface hover:bg-surface-container-low"
          >
            {c.presetDegree}
          </button>
        </div>

        <div className="space-y-2">
          {tasks.map((task, idx) => (
            <div
              key={idx}
              className="grid grid-cols-12 gap-2 items-center bg-surface-container-low p-2.5 rounded-xl border border-border-subtle/70"
            >
              <input
                type="text"
                value={task.id}
                aria-label={c.taskName}
                onChange={(e) => {
                  const next = [...tasks];
                  next[idx] = { ...task, id: e.target.value };
                  setTasks(next);
                }}
                className="col-span-5 sm:col-span-4 px-2.5 py-1.5 rounded-lg border border-border-subtle bg-surface-container-lowest text-sm text-on-surface font-semibold"
              />
              <input
                type="number"
                min={1}
                value={task.duration}
                aria-label={c.duration}
                onChange={(e) => {
                  const next = [...tasks];
                  next[idx] = { ...task, duration: Math.max(1, Number(e.target.value) || 1) };
                  setTasks(next);
                }}
                className="col-span-3 sm:col-span-2 px-2.5 py-1.5 rounded-lg border border-border-subtle bg-surface-container-lowest text-sm font-mono text-on-surface"
              />
              <input
                type="text"
                value={task.dependencies.join(', ')}
                placeholder={c.deps}
                aria-label={c.deps}
                onChange={(e) => {
                  const next = [...tasks];
                  next[idx] = {
                    ...task,
                    dependencies: e.target.value.split(',').map((s) => s.trim()).filter(Boolean),
                  };
                  setTasks(next);
                }}
                className="col-span-10 sm:col-span-5 px-2.5 py-1.5 rounded-lg border border-border-subtle bg-surface-container-lowest text-xs sm:text-sm text-on-surface"
              />
              <button
                type="button"
                onClick={() => setTasks(tasks.filter((_, i) => i !== idx))}
                className="col-span-2 sm:col-span-1 p-1.5 text-red-600 rounded-lg justify-self-end"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
          <button
            type="button"
            onClick={() =>
              setTasks([...tasks, { id: `Task ${tasks.length + 1}`, duration: 2, dependencies: [] }])
            }
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-dashed border-border-subtle text-xs font-semibold text-indigo-600"
          >
            <Plus className="w-4 h-4" />
            <span>{c.addTask}</span>
          </button>
        </div>
      </div>

      {result.hasCycle ? (
        <div className="p-4 rounded-2xl bg-red-50/85 dark:bg-red-950/35 border border-red-200 dark:border-red-900 flex items-start gap-3 text-sm text-red-900 dark:text-red-200">
          <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5 text-red-600" />
          <div>
            <p className="font-bold">{c.cycleAlert}</p>
            <p className="text-xs font-mono mt-1">{result.cycleNodes.join(' ⇄ ')}</p>
          </div>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-3 gap-3">
            <div className="bg-surface-container-lowest border border-border-subtle rounded-2xl p-4">
              <div className="text-xs text-on-surface-variant">{c.totalDur}</div>
              <div className="text-2xl font-extrabold font-mono tabular-nums text-indigo-600 mt-1">
                {result.totalDuration}
              </div>
            </div>
            <div className="bg-surface-container-lowest border border-border-subtle rounded-2xl p-4">
              <div className="text-xs text-on-surface-variant">{c.wavesCount}</div>
              <div className="text-2xl font-extrabold font-mono tabular-nums text-on-surface mt-1">
                {result.levels.length}
              </div>
            </div>
            <div className="bg-surface-container-lowest border border-border-subtle rounded-2xl p-4">
              <div className="text-xs text-on-surface-variant">{c.criticalCount}</div>
              <div className="text-2xl font-extrabold font-mono tabular-nums text-amber-600 mt-1">
                {result.criticalPath.length}
              </div>
            </div>
          </div>

          <section className="bg-surface-container-lowest border border-border-subtle rounded-2xl p-4 sm:p-6 space-y-4">
            <h2 className="text-lg font-bold text-on-surface">{c.wavesTitle}</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {result.levels.map((waveIds, wIdx) => (
                <div
                  key={wIdx}
                  className="rounded-xl border border-border-subtle bg-surface-container-low p-3.5 space-y-2.5"
                >
                  <div className="text-xs font-bold uppercase tracking-wider text-on-surface-variant">
                    {c.wavePrefix} #{wIdx + 1}
                  </div>
                  {waveIds.map((id) => {
                    const node = result.nodes.find((n) => n.id === id);
                    if (!node) return null;
                    return (
                      <div
                        key={id}
                        className={`p-3 rounded-lg border ${
                          node.isCritical
                            ? 'bg-amber-50/70 dark:bg-amber-950/30 border-amber-300 dark:border-amber-800'
                            : 'bg-surface-container-lowest border-border-subtle'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-bold text-sm text-on-surface">{node.id}</span>
                          <span className="font-mono text-xs text-on-surface-variant">
                            {node.earliestStart}→{node.earliestFinish}
                          </span>
                        </div>
                        <div className="flex items-center justify-between text-[11px] mt-1">
                          <span
                            className={
                              node.isCritical
                                ? 'font-bold text-amber-700 dark:text-amber-300'
                                : 'text-on-surface-variant'
                            }
                          >
                            {node.isCritical ? c.criticalTag : `${c.slackTag}: ${node.slack}`}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              ))}
            </div>
          </section>
        </>
      )}
    </div>
  );
}
