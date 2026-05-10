export default function AudioWave({ active = false, color = '#4E8AE6', barCount = 9 }) {
  if (!active) {
    return (
      <div className="flex items-center justify-center gap-[3px] h-8">
        {Array.from({ length: barCount }).map((_, i) => (
          <div
            key={i}
            className="w-[2.5px] rounded-full bg-dark-500"
            style={{ height: '6px' }}
          />
        ))}
      </div>
    );
  }

  return (
    <div className="flex items-center justify-center gap-[3px] h-8">
      {Array.from({ length: barCount }).map((_, i) => (
        <div
          key={i}
          className="w-[2.5px] rounded-full wave-bar"
          style={{
            backgroundColor: color,
            minHeight: '4px',
            opacity: 0.7,
          }}
        />
      ))}
    </div>
  );
}
