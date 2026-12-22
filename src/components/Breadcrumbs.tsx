import React from "react";
import { Link } from "react-router-dom";
import { useI18n } from "../contexts/i18n";

export type BreadcrumbItem = {
  label: string;
  path?: string;
};

export default function Breadcrumbs({ items }: { items: BreadcrumbItem[] }) {
  const { lang } = useI18n();

  const homeLabels: Record<string, string> = {
    he: 'ראשי',
    en: 'Home',
    es: 'Inicio',
    fr: 'Accueil',
    ar: 'الرئيسية',
    ru: 'Главная'
  };

  const homeLabel = homeLabels[lang] || 'Home';

  return (
    <nav
      className="mb-6"
      aria-label="Breadcrumb"
    >
      <ol className="flex items-center text-xs font-semibold text-stone-500 flex-wrap gap-1.5 list-none p-0 m-0">
        <li>
          <Link
            to={`/${lang}/all`}
            className="hover:text-primary transition-colors inline-flex items-center gap-1 text-stone-600 hover:underline"
          >
            <span className="material-symbols-outlined text-[15px]" aria-hidden="true">home</span>
            <span>{homeLabel}</span>
          </Link>
        </li>
        {items.map((item, index) => {
          const isLast = index === items.length - 1;
          return (
            <li
              key={index}
              className="flex items-center gap-1.5 text-stone-400"
            >
              <span className="material-symbols-outlined text-[13px] text-stone-400 rtl:rotate-180 select-none" aria-hidden="true">
                chevron_right
              </span>
              {item.path && !isLast ? (
                <Link
                  to={item.path}
                  className="hover:text-primary transition-colors text-stone-600 hover:underline"
                >
                  {item.label}
                </Link>
              ) : (
                <span className="text-stone-900 font-bold" aria-current={isLast ? 'page' : undefined}>
                  {item.label}
                </span>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
