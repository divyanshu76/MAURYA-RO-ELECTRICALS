import type { Guide } from "@/lib/services";

/** Small reference table. Real table markup, so it reads well aloud and to search engines. */
export function GuideTable({ guide }: { guide: Guide }) {
  return (
    <div>
      <h2 data-reveal="title" className="text-section">{guide.heading}</h2>
      <p data-reveal="text" className="mb-10 mt-5 max-w-[52ch] text-lead">{guide.intro}</p>
      <div className="overflow-hidden rounded-[var(--radius-card)] bg-frost shadow-card">
        <table className="w-full border-collapse text-left align-top">
          <caption className="sr-only">{guide.heading}</caption>
          <thead className="bg-deep font-ui text-frost">
            <tr>
              {guide.columns.map((column, i) => column
                ? <th key={column} scope="col" className="px-4 py-4 font-semibold first:pl-6 last:pr-6 sm:px-8 sm:first:pl-10 sm:last:pr-10">{column}</th>
                : <td key={i} />)}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate/25">
            {guide.rows.map(([name, ...cells]) => (
              <tr key={name}>
                <th scope="row" className="w-[28%] px-4 py-5 pl-6 align-top font-ui font-semibold sm:px-8 sm:pl-10">{name}</th>
                {cells.map((cell) => <td key={cell} className="px-4 py-5 align-top last:pr-6 sm:px-8 sm:last:pr-10">{cell}</td>)}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
