// Plassholdere som vises mens en side lastes (brukes i loading.tsx).
export function Sk({ w = "100%", h = 14, r, style }: { w?: number | string; h?: number | string; r?: number; style?: React.CSSProperties }) {
  return <span className="sk" aria-hidden="true" style={{ width: w, height: h, borderRadius: r, ...style }} />;
}

export function SkCard({ lines = 3, children }: { lines?: number; children?: React.ReactNode }) {
  return (
    <div className="sk-card" aria-hidden="true">
      {children ?? (
        <>
          <Sk w="45%" h={18} />
          {Array.from({ length: lines }, (_, i) => <Sk key={i} w={i === lines - 1 ? "60%" : "100%"} />)}
        </>
      )}
    </div>
  );
}

// Skjermleserne får beskjed om at noe lastes.
export function Loading({ children, label = "Laster …" }: { children: React.ReactNode; label?: string }) {
  return (
    <div role="status" aria-busy="true" className="stack" style={{ gap: 24 }}>
      <span className="sr">{label}</span>
      {children}
    </div>
  );
}
