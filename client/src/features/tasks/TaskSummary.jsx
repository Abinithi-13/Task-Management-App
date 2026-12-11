const CARDS = [
  { key: 'total', label: 'Total tasks', accent: 'violet' },
  { key: 'pending', label: 'Pending', accent: 'amber' },
  { key: 'inProgress', label: 'In progress', accent: 'blue' },
  { key: 'completed', label: 'Completed', accent: 'green' },
];

export default function TaskSummary({ summary }) {
  return (
    <section className="summary-grid" aria-label="Task summary">
      {CARDS.map(({ key, label, accent }) => (
        <article className={`summary-card summary-${accent}`} key={key}>
          <span>{label}</span>
          <strong>{summary[key]}</strong>
        </article>
      ))}
    </section>
  );
}
