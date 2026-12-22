// Decorative sketches of the requested fittings. Dimensions come from the order.
export function Product({ id }: { id: number }) {
  const tube = (
    x: number,
    y: number,
    length: number,
    angle = 0,
    socket = true,
  ) => (
    <g transform={`translate(${x} ${y}) rotate(${angle})`}>
      <rect x={-length} y="-8" width={length} height="16" fill="url(#pvc)" />
      <ellipse cx={-length} rx="3.3" ry="8" fill="url(#pvc)" />
      {socket && (
        <>
          <rect
            x="-11"
            y="-9.4"
            width="11"
            height="18.8"
            rx="1"
            fill="url(#pvc)"
            stroke="#b34716"
            strokeWidth=".5"
          />
          <rect
            x="-5"
            y="-10"
            width="4"
            height="20"
            rx=".8"
            fill="url(#pvc)"
            stroke="#a73c11"
            strokeWidth=".5"
          />
        </>
      )}
      <ellipse
        rx="4"
        ry={socket ? 9.5 : 8}
        fill="#84320f"
        stroke="#fd8a3c"
        strokeWidth="1.3"
      />
      <ellipse cx="1" rx="2.6" ry="7" fill="#50230f" />
    </g>
  );
  let shape;
  switch (id) {
    case 3:
      shape = (
        <>
          {tube(31, 30, 19, -45, false)}
          {tube(49, 30, 20)}
        </>
      );
      break;
    case 4:
      shape = (
        <>
          {tube(28, 32, 21, -90, false)}
          {tube(47, 32, 20)}
        </>
      );
      break;
    case 5:
    case 10:
      shape = (
        <>
          {tube(48, 37, 35)}
          {tube(41, 17, 25, -50)}
        </>
      );
      break;
    case 6:
      shape = tube(44, 30, 27);
      break;
    case 7:
      shape = tube(38, 30, 12);
      break;
    case 9:
      shape = (
        <>
          {tube(50, 30, 39)}
          <rect x="17" y="16" width="22" height="25" rx="4" fill="url(#pvc)" />
          <rect x="16" y="14" width="24" height="5" rx="2" fill="#a33b11" />
        </>
      );
      break;
    default:
      shape = tube(52, 30, id === 2 ? 37 : 44);
  }
  return (
    <svg className="thumb" aria-hidden="true" viewBox="0 0 60 60">
      <g transform="rotate(-33 30 30)">{shape}</g>
    </svg>
  );
}
export function ProductGradient() {
  return (
    <svg
      width="0"
      height="0"
      style={{ position: "absolute" }}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="pvc" x2="0" y2="1">
          {[
            "#b0400f",
            "#f07225",
            "#ffa15a",
            "#f16a19",
            "#d34a0c",
            "#91300d",
            "#bd4916",
          ].map((color, i) => (
            <stop key={color} offset={i / 6} stopColor={color} />
          ))}
        </linearGradient>
      </defs>
    </svg>
  );
}
