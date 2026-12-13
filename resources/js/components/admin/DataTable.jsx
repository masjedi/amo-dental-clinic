import { useId } from "react";
import { border, surface } from "./styles";

export default function DataTable({ title, columns, rows, actions, emptyMessage = "No records found." }) {
  const titleId = useId();

  return (
    <section className={surface} aria-labelledby={titleId}>
      <header className={`flex flex-wrap items-center justify-between gap-3 border-b px-4 py-4 sm:px-5 ${border}`}>
        <h1 id={titleId} className="text-lg font-medium text-[#1b174c] dark:text-white">{title}</h1>
        {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
      </header>
      <div className="overflow-x-auto">
        <table aria-labelledby={titleId} className="w-full border-collapse text-left text-sm font-normal">
          <thead className="text-slate-600 dark:text-slate-300">
            <tr className={`border-b ${border}`}>
              {columns.map(({ key, label, align }) => (
                <th key={key} scope="col" className={`whitespace-nowrap px-4 py-3 font-normal sm:px-5 ${align === "end" ? "text-right" : ""}`}>
                  {label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="text-slate-800 dark:text-slate-100">
            {rows.map((row, index) => (
              <tr key={row.id} className={`border-b last:border-b-0 hover:bg-[#1b174c]/3 dark:hover:bg-white/4 ${border}`}>
                {columns.map(({ key, render, align }) => (
                  <td key={key} className={`px-4 py-3 font-normal sm:px-5 ${align === "end" ? "text-right" : ""}`}>
                    {render ? render(row, index) : row[key]}
                  </td>
                ))}
              </tr>
            ))}
            {rows.length === 0 && (
              <tr>
                <td colSpan={columns.length} className="px-4 py-8 text-center text-slate-500 dark:text-slate-300">
                  {emptyMessage}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}
