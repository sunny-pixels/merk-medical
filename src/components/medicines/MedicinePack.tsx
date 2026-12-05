import type { Medicine, PackType } from "@/types/medicine";
import { CATEGORY_TINT } from "@/data/categories";
import { cn } from "@/lib/utils";

export function packTypeFor(m: Pick<Medicine, "form">): PackType {
  switch (m.form) {
    case "tablet":
    case "capsule":
      return "strip";
    case "syrup":
    case "suspension":
      return "bottle";
    case "gel":
    case "cream":
    case "ointment":
      return "tube";
    case "sachet":
      return "sachet";
    case "inhaler":
      return "inhaler";
  }
}

/** Consistent, illustrative pharmaceutical packaging — never a real product photo. */
export function MedicinePack({
  medicine,
  className,
  size = "md",
}: {
  medicine: Medicine;
  className?: string;
  size?: "sm" | "md" | "lg";
}) {
  const tint = CATEGORY_TINT[medicine.category];
  const type = packTypeFor(medicine);
  const label = medicine.name.split(" ")[0].toUpperCase().slice(0, 9);
  const strength = medicine.name.match(/\d+(\/\d+)?/)?.[0] ?? "";

  return (
    <div
      className={cn(
        "relative flex items-center justify-center overflow-hidden",
        size === "sm" ? "rounded-lg" : "rounded-xl",
        className,
      )}
      style={{ backgroundColor: tint.bg }}
    >
      <svg viewBox="0 0 160 120" className="h-full w-full" role="img" aria-label={`${medicine.name} pack illustration`}>
        <ellipse cx="80" cy="106" rx="46" ry="5" fill={tint.deep} opacity="0.08" />
        {type === "strip" && <Strip label={label} strength={strength} capsule={medicine.form === "capsule"} tint={tint} />}
        {type === "bottle" && <Bottle label={label} tint={tint} />}
        {type === "tube" && <Tube label={label} tint={tint} />}
        {type === "sachet" && <Sachet label={label} tint={tint} />}
        {type === "inhaler" && <Inhaler label={label} tint={tint} />}
      </svg>
      {medicine.rx && size !== "sm" && (
        <span className="absolute top-2 left-2 rounded-md bg-white/90 px-1.5 py-0.5 text-[10px] font-bold tracking-wide text-danger ring-1 ring-danger/15">
          Rx
        </span>
      )}
    </div>
  );
}

type Tint = { bg: string; base: string; deep: string };

function Strip({ label, strength, capsule, tint }: { label: string; strength: string; capsule: boolean; tint: Tint }) {
  const cols = [46, 64, 82, 100, 118];
  return (
    <g>
      {/* back strip, offset */}
      <rect x="40" y="18" width="96" height="76" rx="7" fill="#fff" stroke="#D5DEE8" transform="rotate(6 88 56)" />
      <rect x="28" y="22" width="100" height="78" rx="7" fill="#F4F7FA" stroke="#D5DEE8" />
      <rect x="28" y="22" width="100" height="20" rx="7" fill={tint.base} />
      <rect x="28" y="35" width="100" height="7" fill={tint.base} />
      <text x="36" y="36" fontSize="9.5" fontWeight="800" fill="#fff" fontFamily="system-ui, sans-serif" letterSpacing="0.6">
        {label}
      </text>
      {strength && (
        <text x="121" y="36" fontSize="8" fontWeight="700" fill="#fff" textAnchor="end" fontFamily="system-ui, sans-serif" opacity="0.9">
          {strength}
        </text>
      )}
      {[56, 80].map((y) =>
        cols.map((x) =>
          capsule ? (
            <g key={`${x}-${y}`}>
              <rect x={x - 5.5} y={y - 9} width="11" height="18" rx="5.5" fill="#fff" stroke="#CBD5E1" strokeWidth="0.8" />
              <path d={`M${x - 5.5} ${y} h11 v3.5 a5.5 5.5 0 0 1 -11 0 z`} fill={tint.base} opacity="0.85" />
            </g>
          ) : (
            <g key={`${x}-${y}`}>
              <circle cx={x} cy={y} r="7.2" fill="#fff" stroke="#CBD5E1" strokeWidth="0.8" />
              <circle cx={x} cy={y} r="4.6" fill={tint.base} opacity="0.18" />
              <path d={`M${x - 3.4} ${y} h6.8`} stroke={tint.deep} strokeWidth="0.7" opacity="0.35" />
            </g>
          ),
        ),
      )}
    </g>
  );
}

function Bottle({ label, tint }: { label: string; tint: Tint }) {
  return (
    <g>
      <rect x="66" y="10" width="28" height="16" rx="3" fill={tint.deep} />
      <rect x="64" y="22" width="32" height="6" rx="2" fill={tint.deep} opacity="0.85" />
      <path d="M62 30 h36 q8 4 8 14 v48 q0 8 -8 8 h-36 q-8 0 -8 -8 v-48 q0 -10 8 -14z" fill="#FFFFFF" stroke="#D5DEE8" />
      <path d="M62 30 h36 q8 4 8 14 v48 q0 8 -8 8 h-36 q-8 0 -8 -8 v-48 q0 -10 8 -14z" fill={tint.base} opacity="0.12" />
      <rect x="54" y="50" width="52" height="34" fill="#fff" />
      <rect x="54" y="50" width="52" height="9" fill={tint.base} />
      <text x="80" y="72" fontSize="8.5" fontWeight="800" fill={tint.deep} textAnchor="middle" fontFamily="system-ui, sans-serif">
        {label}
      </text>
      <rect x="64" y="76" width="32" height="2.5" rx="1.2" fill={tint.base} opacity="0.4" />
      <rect x="60" y="34" width="4" height="54" rx="2" fill="#fff" opacity="0.7" />
    </g>
  );
}

function Tube({ label, tint }: { label: string; tint: Tint }) {
  return (
    <g transform="rotate(-14 80 60)">
      <path d="M30 46 l86 -6 v40 l-86 -6 q-4 -2 -4 -14 q0 -12 4 -14z" fill="#fff" stroke="#D5DEE8" />
      <path d="M30 46 l40 -2.8 v33.6 l-40 -2.8 q-4 -2 -4 -14 q0 -12 4 -14z" fill={tint.base} opacity="0.9" />
      <rect x="116" y="44" width="18" height="32" rx="3" fill={tint.deep} />
      <rect x="20" y="47" width="8" height="26" rx="2" fill="#E2E8F0" />
      <text x="78" y="64" fontSize="8.5" fontWeight="800" fill={tint.deep} fontFamily="system-ui, sans-serif">
        {label}
      </text>
    </g>
  );
}

function Sachet({ label, tint }: { label: string; tint: Tint }) {
  // Zig-zag crimped edges on top and bottom
  const teeth = 12;
  const step = 72 / teeth;
  const top = Array.from({ length: teeth }, (_, i) => `L${44 + i * step + step / 2} 13 L${44 + (i + 1) * step} 17`).join(" ");
  const bottom = Array.from({ length: teeth }, (_, i) => `L${116 - i * step - step / 2} 107 L${116 - (i + 1) * step} 103`).join(" ");
  return (
    <g>
      <path d={`M44 17 ${top} L116 103 ${bottom} Z`} fill={tint.base} />
      <rect x="44" y="22" width="72" height="4" fill="#fff" opacity="0.3" />
      <rect x="44" y="94" width="72" height="4" fill="#fff" opacity="0.3" />
      <rect x="52" y="38" width="56" height="44" rx="5" fill="#fff" />
      <text x="80" y="54" fontSize="8.5" fontWeight="800" fill={tint.deep} textAnchor="middle" fontFamily="system-ui, sans-serif">
        {label}
      </text>
      <path d="M80 60 c-3 4 -5 6.5 -5 9 a5 5 0 0 0 10 0 c0 -2.5 -2 -5 -5 -9z" fill={tint.base} />
    </g>
  );
}

function Inhaler({ label, tint }: { label: string; tint: Tint }) {
  return (
    <g>
      <rect x="62" y="14" width="26" height="54" rx="6" fill="#E2E8F0" stroke="#CBD5E1" />
      <path d="M56 50 h38 v30 q0 6 -6 6 h-4 v14 h-40 q-6 0 -6 -6 v-12 q0 -6 6 -6 h12 z" fill={tint.base} />
      <rect x="58" y="56" width="34" height="18" rx="3" fill="#fff" opacity="0.92" />
      <text x="75" y="68" fontSize="7.5" fontWeight="800" fill={tint.deep} textAnchor="middle" fontFamily="system-ui, sans-serif">
        {label}
      </text>
      <rect x="40" y="88" width="10" height="12" rx="2" fill={tint.deep} />
    </g>
  );
}
