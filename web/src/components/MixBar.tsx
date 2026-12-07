import { LEVEL, Level } from "@/lib/data";

export default function MixBar({ mix, showLabel = true }: { mix: Record<Level, number>; showLabel?: boolean }) {
  return (
    <div>
      <div className="flex h-3 w-full overflow-hidden rounded-full bg-slate-100">
        {(["R", "Y", "G"] as Level[]).map((l) => (
          <div key={l} style={{ width: `${mix[l]}%`, background: LEVEL[l].color }} />
        ))}
      </div>
      {showLabel && (
        <div className="mt-2 flex gap-4 text-xs text-slate-500">
          {(["R", "Y", "G"] as Level[]).map((l) => (
            <span key={l} className="flex items-center gap-1">
              <i className="inline-block h-2 w-2 rounded-full" style={{ background: LEVEL[l].color }} />
              {LEVEL[l].name} {Math.round(mix[l])}%
            </span>
          ))}
        </div>
      )}
    </div>
  );
}
