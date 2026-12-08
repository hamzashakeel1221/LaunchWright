/**
 * Decorative line drawing behind the hero: a set of paths that draw in once and then
 * carry a small signal dash along them, like routes leading to one door.
 */
export function HeroPaths() {
  const paths = Array.from({ length: 9 }, (_, i) => {
    const o = i * 26;
    return `M-40 ${120 + o} C 260 ${100 + o}, 420 ${420 - o * 0.4}, 700 ${360 + o * 0.15} S 1080 ${210 + o * 0.6}, 1180 ${300 + o * 0.25}`;
  });
  return (
    <svg viewBox="0 0 1200 640" preserveAspectRatio="none" className="h-full w-full" aria-hidden="true" fill="none">
      {paths.map((d, i) => (
        <path
          key={i}
          d={d}
          pathLength={1}
          className="path-draw"
          stroke="#141312"
          strokeOpacity={0.07 + i * 0.012}
          strokeWidth={1.2}
          style={{ animationDelay: `${i * 90}ms` }}
        />
      ))}
      {paths
        .filter((_, i) => i % 3 === 1)
        .map((d, i) => (
          <path
            key={`f${i}`}
            d={d}
            pathLength={1}
            className="path-flow"
            stroke="#FF4D1A"
            strokeWidth={2}
            strokeLinecap="round"
            style={{ animationDelay: `${-i * 3}s` }}
          />
        ))}
    </svg>
  );
}
