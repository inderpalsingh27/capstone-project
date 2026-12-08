export default function RadialCloud() {
  return (
    <div className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
      <div
        className="absolute left-1/2 top-0 h-[640px] w-[1100px] -translate-x-1/2 rounded-b-[50%]"
        style={{
          background:
            'radial-gradient(60% 60% at 50% 0%, rgba(43,127,92,0.16) 0%, rgba(43,127,92,0.07) 45%, rgba(43,127,92,0) 75%)',
        }}
      />
      <div
        className="absolute left-1/2 top-10 h-[420px] w-[860px] -translate-x-1/2 rounded-full blur-3xl"
        style={{ background: 'radial-gradient(closest-side, rgba(170,210,190,0.35), rgba(170,210,190,0))' }}
      />
    </div>
  );
}
