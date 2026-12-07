import { LEVEL, Level } from "@/lib/data";

export default function MixBar({ mix, legend = false, height = 4 }: { mix: Record<Level, number>; legend?: boolean; height?: number }) {
  return (
    <div>
      <div className="flex w-full gap-[2px]" style={{ height }}>
        {(["R", "Y", "G"] as Level[]).map((l) => (
          <div key={l} style={{ width: `${mix[l]}%`, background: LEVEL[l].color }} />
        ))}
      </div>
      {legend && (
        <div className="mt-3 flex flex-wrap gap-x-6 gap-y-1 text-[12px] text-mute">
          {(["R", "Y", "G"] as Level[]).map((l) => (
            <span key={l} className="flex items-center gap-2">
              <i className="inline-block h-[7px] w-[7px]" style={{ background: LEVEL[l].color }} />
              {LEVEL[l].name} <span className="tabular-nums text-ink">{Math.round(mix[l])}%</span>
            </span>
          ))}
        </div>
      )}
    </div>
  );
}
