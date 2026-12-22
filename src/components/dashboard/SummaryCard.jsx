function SummaryCard({ title, value, unit, subtitle, tone = 'primary', icon }) {
  return (
    <article className={`summary-card summary-card-${tone}`}>
      <div className="summary-card-top">
        <span className="summary-card-title">{title}</span>
        {icon ? <span className="summary-card-icon" aria-hidden="true">{icon}</span> : null}
      </div>
      <div className="summary-card-value-row">
        <span className="summary-card-value">{value}</span>
        {unit && value !== '—' ? (
          <span className="summary-card-unit">{unit}</span>
        ) : null}
      </div>
      {subtitle ? <p className="summary-card-subtitle">{subtitle}</p> : null}
    </article>
  );
}

export default SummaryCard;
