export default function StatCard({
  label,
  value,
  helper,
  icon: Icon,
  iconBg = '#EEF2FF',
  iconColor = '#4F46E5',
}) {
  return (
    <div className="stat-card">
      <div>
        <div className="stat-label">{label}</div>
        <div className="stat-value">{value}</div>
        {helper && <div className="stat-helper">{helper}</div>}
      </div>
      <div
        className="stat-icon-box"
        style={{ backgroundColor: iconBg, color: iconColor }}
      >
        {Icon && <Icon size={23} strokeWidth={2.2} />}
      </div>
    </div>
  );
}
