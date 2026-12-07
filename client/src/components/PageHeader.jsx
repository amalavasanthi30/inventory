// Blue gradient banner at the top of every page.
// `chip` = text for the pill on the right (e.g. "👤 Admin"); `icon` = a big faded icon instead.
export default function PageHeader({ title, subtitle, chip, icon }) {
  return (
    <header className="page-header">
      <div>
        <h1>{title}</h1>
        {subtitle && <p>{subtitle}</p>}
      </div>
      {chip && <span className="chip">{chip}</span>}
      {icon && <span className="header-icon">{icon}</span>}
    </header>
  );
}
