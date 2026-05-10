export default function Charts({ stats }) {
  const { spam = 0, genuine = 0, suspicious = 0, dailyStats = [] } = stats || {};
  const total = spam + genuine + suspicious || 1;

  // Pie chart data
  const pieData = [
    { label: 'Spam', value: spam, color: '#DC4A4A' },
    { label: 'Suspicious', value: suspicious, color: '#E5A63B' },
    { label: 'Genuine', value: genuine, color: '#2ECDA7' },
  ];

  // Calculate pie arcs
  const radius = 75;
  const cx = 95;
  const cy = 95;
  let startAngle = -90;

  const arcs = pieData.map((d) => {
    const pct = d.value / total;
    const angle = pct * 360;
    const endAngle = startAngle + angle;
    const largeArc = angle > 180 ? 1 : 0;
    const startRad = (startAngle * Math.PI) / 180;
    const endRad = (endAngle * Math.PI) / 180;
    const x1 = cx + radius * Math.cos(startRad);
    const y1 = cy + radius * Math.sin(startRad);
    const x2 = cx + radius * Math.cos(endRad);
    const y2 = cy + radius * Math.sin(endRad);
    const path = pct === 0
      ? ''
      : pct >= 1
        ? `M ${cx} ${cy - radius} A ${radius} ${radius} 0 1 1 ${cx - 0.01} ${cy - radius} Z`
        : `M ${cx} ${cy} L ${x1} ${y1} A ${radius} ${radius} 0 ${largeArc} 1 ${x2} ${y2} Z`;
    startAngle = endAngle;
    return { ...d, path, pct };
  });

  // Bar chart
  const maxDaily = Math.max(1, ...dailyStats.map(d => d.total));

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
      {/* Pie Chart */}
      <div className="card rounded-xl p-6">
        <h4 className="text-sm font-semibold text-text-primary mb-5">Call Distribution</h4>
        <div className="flex items-center gap-10 justify-center">
          <svg width="190" height="190" viewBox="0 0 190 190" className="flex-shrink-0">
            <circle cx={cx} cy={cy} r={radius} fill="#1e2533" />
            {arcs.map((arc, i) => arc.path && (
              <path key={i} d={arc.path} fill={arc.color} opacity="0.9"
                className="transition-all duration-500 hover:opacity-100" />
            ))}
            <circle cx={cx} cy={cy} r="42" fill="#161b25" />
            <text x={cx} y={cy - 4} textAnchor="middle" fill="#E8ECF2" fontSize="22" fontWeight="700" fontFamily="DM Sans, sans-serif">{total === 1 && spam === 0 ? 0 : spam + genuine + suspicious}</text>
            <text x={cx} y={cy + 14} textAnchor="middle" fill="#505B6E" fontSize="10" fontWeight="500" fontFamily="DM Sans, sans-serif">TOTAL</text>
          </svg>
          <div className="space-y-4">
            {pieData.map((d, i) => (
              <div key={i} className="flex items-center gap-3">
                <div className="w-3 h-3 rounded-sm" style={{ backgroundColor: d.color }} />
                <span className="text-sm text-text-secondary">{d.label}</span>
                <span className="text-sm font-semibold text-text-primary ml-2">{d.value}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Bar Chart */}
      <div className="card rounded-xl p-6">
        <h4 className="text-sm font-semibold text-text-primary mb-5">Daily Volume (7 days)</h4>
        <div className="flex items-end justify-between gap-3 h-44 px-2">
          {dailyStats.map((day, i) => {
            const h = (day.total / maxDaily) * 100;
            const spamH = day.total > 0 ? (day.spam / day.total) * h : 0;
            const suspH = day.total > 0 ? (day.suspicious / day.total) * h : 0;
            const genH = h - spamH - suspH;
            const label = new Date(day.date + 'T00:00:00').toLocaleDateString('en', { weekday: 'short' });
            return (
              <div key={i} className="flex flex-col items-center gap-2 flex-1 group">
                <div className="flex flex-col justify-end w-full rounded-md overflow-hidden" style={{ height: '130px' }}>
                  <div className="w-full transition-all duration-300 rounded-t-sm" style={{ height: `${spamH}%`, minHeight: spamH > 0 ? '3px' : 0, background: '#DC4A4A' }} />
                  <div className="w-full transition-all duration-300" style={{ height: `${suspH}%`, minHeight: suspH > 0 ? '3px' : 0, background: '#E5A63B' }} />
                  <div className="w-full transition-all duration-300 rounded-b-sm" style={{ height: `${genH}%`, minHeight: genH > 0 ? '3px' : 0, background: '#2ECDA7' }} />
                </div>
                <span className="text-[11px] text-text-muted font-medium">{label}</span>
              </div>
            );
          })}
        </div>
        {dailyStats.length === 0 && (
          <div className="flex items-center justify-center h-44 text-text-muted text-sm">
            No data yet
          </div>
        )}
      </div>
    </div>
  );
}
