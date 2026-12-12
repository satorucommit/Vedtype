import React from 'react';

interface KeymapProps {
  expectedKey: string | null;
  lastTypedKey: string | null;
}

const ROWS = [
  ['q', 'w', 'e', 'r', 't', 'y', 'u', 'i', 'o', 'p'],
  ['a', 's', 'd', 'f', 'g', 'h', 'j', 'k', 'l'],
  ['z', 'x', 'c', 'v', 'b', 'n', 'm'],
];

export const Keymap: React.FC<KeymapProps> = ({ expectedKey, lastTypedKey }) => {
  const normalizedExpected = expectedKey?.toLowerCase() ?? null;
  const normalizedTyped = lastTypedKey?.toLowerCase() ?? null;

  return (
    <div
      className="mt-6 hidden sm:flex flex-col items-center gap-1.5 select-none"
      aria-hidden="true"
    >
      {ROWS.map((row, rIdx) => (
        <div key={rIdx} className="flex items-center gap-1.5">
          {row.map((key) => {
            const isExpected = normalizedExpected === key;
            const isPressed = normalizedTyped === key;
            return (
              <div
                key={key}
                className="flex h-8 w-8 items-center justify-center rounded-md border text-xs font-mono uppercase transition-all duration-100"
                style={{
                  backgroundColor: isExpected
                    ? 'var(--main)'
                    : isPressed
                      ? 'color-mix(in srgb, var(--text) 16%, var(--bg-alt))'
                      : 'var(--bg-alt)',
                  color: isExpected ? 'hsl(var(--primary-foreground))' : 'var(--sub)',
                  borderColor: isExpected
                    ? 'var(--main)'
                    : 'color-mix(in srgb, var(--sub) 25%, transparent)',
                  transform: isPressed ? 'scale(0.94)' : 'scale(1)',
                }}
              >
                {key}
              </div>
            );
          })}
        </div>
      ))}
      <div
        className="flex h-7 w-48 items-center justify-center rounded-md border text-[11px] font-mono uppercase transition-all duration-100"
        style={{
          backgroundColor:
            normalizedExpected === ' ' ? 'var(--main)' : 'var(--bg-alt)',
          color:
            normalizedExpected === ' '
              ? 'hsl(var(--primary-foreground))'
              : 'var(--sub)',
          borderColor:
            normalizedExpected === ' '
              ? 'var(--main)'
              : 'color-mix(in srgb, var(--sub) 25%, transparent)',
        }}
      >
        space
      </div>
    </div>
  );
};
