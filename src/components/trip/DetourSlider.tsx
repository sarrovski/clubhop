import { MAX_DETOUR, MIN_DETOUR } from "./plan";

interface DetourSliderProps {
  value: number;
  onChange: (miles: number) => void;
}

export function DetourSlider({ value, onChange }: DetourSliderProps) {
  const fill = ((value - MIN_DETOUR) / (MAX_DETOUR - MIN_DETOUR)) * 100;
  return (
    <div>
      <div className="flex items-baseline justify-between">
        <label htmlFor="detour" className="text-base font-semibold">
          Max detour
        </label>
        <span className="text-base font-semibold tabular-nums" aria-hidden="true">
          {value} mi
        </span>
      </div>
      <input
        id="detour"
        type="range"
        min={MIN_DETOUR}
        max={MAX_DETOUR}
        step={1}
        value={value}
        aria-valuetext={`${value} ${value === 1 ? "mile" : "miles"} off the route`}
        onChange={(e) => onChange(Number(e.target.value))}
        className="range -my-2 block px-1"
        style={{ "--fill": `${fill}%` } as React.CSSProperties}
      />
    </div>
  );
}
