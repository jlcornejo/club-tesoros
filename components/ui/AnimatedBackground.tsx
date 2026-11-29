/** Fondo fijo: aurora de colores en movimiento y una grilla tenue. Solo CSS. */
export default function AnimatedBackground() {
  return (
    <div aria-hidden className="fixed inset-0 -z-10 overflow-hidden bg-[#1b1147]">
      <div
        className="aurora-blob w-[55vw] h-[55vw] -top-[15vw] -left-[10vw]"
        style={{ background: 'var(--stumble-purple)', animation: 'blob-a 22s ease-in-out infinite' }}
      />
      <div
        className="aurora-blob w-[45vw] h-[45vw] top-[20vh] -right-[12vw]"
        style={{ background: 'var(--stumble-pink)', opacity: 0.4, animation: 'blob-b 26s ease-in-out infinite' }}
      />
      <div
        className="aurora-blob w-[40vw] h-[40vw] -bottom-[15vw] left-[20vw]"
        style={{ background: 'var(--stumble-cyan)', opacity: 0.3, animation: 'blob-a 30s ease-in-out infinite reverse' }}
      />
      <div className="absolute inset-0 bg-grid" />
    </div>
  );
}
