// Decorative SVG warehouse scenes used on the login page.

const BOX_COLORS = ["#a8793a", "#6e4a3c", "#b98a3e", "#8a5a3a", "#7a5a3a"];

function Shelf({ x, rows = 3, w = 150, h = 150, seed = 0 }) {
  const rowH = h / rows;
  const items = [];
  for (let r = 0; r < rows; r++) {
    let cx = x + 8;
    for (let i = 0; i < 4; i++) {
      const bw = 28 + ((seed + r * 3 + i * 5) % 4) * 6;
      const bh = 22 + ((seed + r + i * 7) % 3) * 8;
      const y = r * rowH + rowH - bh - 4;
      const color = BOX_COLORS[(seed + r + i) % BOX_COLORS.length];
      items.push(
        <g key={`${r}-${i}`}>
          <rect x={cx} y={y} width={bw} height={bh} rx="2" fill={color} />
          <rect x={cx + bw / 2 - 4} y={y} width="8" height={bh * 0.45} fill="rgba(255,255,255,.35)" />
          <rect x={cx + 4} y={y + bh - 8} width="10" height="4" fill="rgba(180,200,230,.6)" />
        </g>
      );
      cx += bw + 4;
      if (cx > x + w - 20) break;
    }
  }
  return (
    <g>
      {items}
      {Array.from({ length: rows + 1 }).map((_, i) => (
        <rect key={i} x={x} y={i * rowH - 2} width={w} height="5" fill="#1d3f8f" />
      ))}
      <rect x={x} y="0" width="7" height={h + 4} fill="#1d3f8f" />
      <rect x={x + w - 7} y="0" width="7" height={h + 4} fill="#1d3f8f" />
    </g>
  );
}

// Full-screen blurred warehouse behind the login card
export function WarehouseBackground() {
  return (
    <svg className="login-bg" viewBox="0 0 1000 560" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <rect width="1000" height="560" fill="#5b7fb0" />
      <g transform="translate(20 20)">
        <Shelf x={0} w={270} h={430} rows={3} seed={1} />
        <Shelf x={365} w={270} h={430} rows={3} seed={4} />
        <Shelf x={730} w={250} h={430} rows={3} seed={2} />
      </g>
      <rect y="470" width="1000" height="90" fill="#3d5f90" />
      <g fill="#c9b84a" opacity=".55">
        {Array.from({ length: 14 }).map((_, i) => (
          <rect key={i} x={i * 75 + 5} y="538" width="45" height="6" />
        ))}
      </g>
      {/* forklift */}
      <g transform="translate(400 440)">
        <rect x="0" y="40" width="130" height="50" rx="6" fill="#8a5a4a" />
        <circle cx="30" cy="92" r="26" fill="#0f2a55" />
        <circle cx="30" cy="92" r="9" fill="#5b8ccf" />
        <circle cx="105" cy="92" r="26" fill="#0f2a55" />
        <circle cx="105" cy="92" r="9" fill="#5b8ccf" />
        <rect x="150" y="20" width="12" height="80" fill="#0f2a55" />
        <rect x="160" y="85" width="80" height="8" fill="#0f2a55" />
        <rect x="175" y="45" width="55" height="38" fill="#7a5a50" />
      </g>
    </svg>
  );
}

// Small flat illustration at the top of the login card
export function WarehouseBanner() {
  return (
    <svg viewBox="0 0 390 90" className="login-banner" aria-hidden="true">
      <rect width="390" height="90" fill="#dce9fd" />
      <g transform="translate(115 9) scale(.5)">
        <Shelf x={0} w={90} h={140} rows={3} seed={1} />
        <Shelf x={110} w={90} h={140} rows={3} seed={3} />
        <Shelf x={220} w={90} h={140} rows={3} seed={5} />
      </g>
      <rect x="115" y="78" width="160" height="12" fill="#a7b0bd" />
      <g fill="#d4b94a">
        {Array.from({ length: 8 }).map((_, i) => (
          <rect key={i} x={118 + i * 20} y="83" width="10" height="2" />
        ))}
      </g>
      {/* forklift */}
      <g transform="translate(168 64)">
        <rect x="0" y="4" width="22" height="9" rx="2" fill="#f26b1d" />
        <rect x="4" y="-2" width="9" height="6" fill="#f26b1d" />
        <circle cx="5" cy="14" r="3.5" fill="#222" />
        <circle cx="17" cy="14" r="3.5" fill="#222" />
        <rect x="24" y="-4" width="2" height="16" fill="#555" />
      </g>
    </svg>
  );
}
