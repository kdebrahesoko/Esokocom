import type { ChartDatum } from './dcaas-insights';

type ChartProps = {
  title: string;
  note: string;
  data: ChartDatum[];
  unit?: string;
  tone?: 'brand' | 'forest';
  className?: string;
};

const pct = (value: number, max: number) => `${max ? Math.max(4, (value / max) * 100) : 0}%`;

/**
 * Horizontal bar list. Values are always printed as text, so the chart reads
 * correctly without colour, without CSS and with a screen reader.
 */
export function DcaasBarChart({ title, note, data, unit = 'projects', tone = 'brand', className = '' }: ChartProps) {
  const max = Math.max(0, ...data.map(datum => datum.value));
  return <figure className={`dcaas-chart dcaas-chart-${tone} ${className}`.trim()}>
    <figcaption><strong>{title}</strong><span>{note}</span></figcaption>
    <ol className="dcaas-bars">
      {data.map(datum => <li key={datum.label}>
        <span className="dcaas-bar-label">{datum.label}</span>
        <span className="dcaas-bar-track" aria-hidden="true"><span style={{ width: pct(datum.value, max) }} /></span>
        <span className="dcaas-bar-value">{datum.value}<span className="sr-only"> {unit}</span></span>
      </li>)}
    </ol>
  </figure>;
}

/** Column chart over a continuous year range; empty years stay visible. */
export function DcaasYearChart({ title, note, data }: Omit<ChartProps, 'tone' | 'unit'>) {
  const max = Math.max(0, ...data.map(datum => datum.value));
  return <figure className="dcaas-chart dcaas-year-chart">
    <figcaption><strong>{title}</strong><span>{note}</span></figcaption>
    <div className="dcaas-columns" aria-hidden="true" style={{ gridTemplateColumns: `repeat(${data.length}, minmax(0, 1fr))` }}>
      {data.map((datum, index) => <div className="dcaas-column" key={datum.label}>
        <span className="dcaas-column-value">{datum.value || ''}</span>
        <span className="dcaas-column-bar" style={{ height: datum.value ? pct(datum.value, max) : '0%' }} />
        <span className={`dcaas-column-label${index % 2 ? ' dcaas-column-label-odd' : ''}`}>{datum.label}</span>
      </div>)}
    </div>
    <table className="sr-only">
      <caption>{title}</caption>
      <thead><tr><th scope="col">First year of work</th><th scope="col">Projects</th></tr></thead>
      <tbody>{data.map(datum => <tr key={datum.label}><th scope="row">{datum.label}</th><td>{datum.value}</td></tr>)}</tbody>
    </table>
  </figure>;
}
