import type { ComponentType, ReactNode } from "react";

export function Field({
  icon: Icon,
  placeholder,
  type = "text",
  value,
  onChange,
  minLength,
}: {
  icon: ComponentType<{ size?: number; className?: string }>;
  placeholder: string;
  type?: string;
  value: string;
  onChange: (v: string) => void;
  minLength?: number;
}) {
  return (
    <div className="flex items-center gap-2 bg-zinc-900 border border-zinc-800 rounded-lg px-3 focus-within:border-amber-500/60">
      <Icon size={16} className="text-zinc-500" />
      <input
        type={type}
        placeholder={placeholder}
        value={value}
        minLength={minLength}
        onChange={(e) => onChange(e.target.value)}
        required
        className="w-full bg-transparent py-2.5 text-sm text-zinc-100 placeholder-zinc-600 outline-none"
      />
    </div>
  );
}

export function Select({
  value,
  onChange,
  options,
}: {
  value: string;
  onChange: (v: string) => void;
  options: string[];
}) {
  return (
    <select
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="bg-zinc-900 border border-zinc-800 rounded-lg px-3 py-2.5 text-sm text-zinc-300 outline-none focus:border-amber-500/60"
    >
      {options.map((o) => (
        <option key={o} value={o}>
          {o}
        </option>
      ))}
    </select>
  );
}

export function Tag({
  children,
  color = "amber",
}: {
  children: ReactNode;
  color?: "amber" | "sky" | "zinc";
}) {
  const map = {
    amber: "bg-amber-500/10 text-amber-400 border-amber-500/30",
    sky: "bg-sky-500/10 text-sky-400 border-sky-500/30",
    zinc: "bg-zinc-800 text-zinc-400 border-zinc-700",
  };
  return (
    <span className={`text-[10px] font-medium px-2 py-0.5 rounded border ${map[color]}`}>
      {children}
    </span>
  );
}

export function StatCard({
  icon: Icon,
  label,
  value,
  accent,
}: {
  icon: ComponentType<{ size?: number; className?: string }>;
  label: string;
  value: ReactNode;
  accent: string;
}) {
  return (
    <div className="bg-zinc-950 border border-zinc-800 rounded-xl p-4">
      <Icon size={18} className={accent} />
      <p className="font-display text-2xl text-zinc-50 mt-2">{value}</p>
      <p className="text-xs text-zinc-500 mt-0.5">{label}</p>
    </div>
  );
}

export function ResultStat({
  icon: Icon,
  color,
  label,
  value,
}: {
  icon: ComponentType<{ size?: number; className?: string }>;
  color: string;
  label: string;
  value: ReactNode;
}) {
  return (
    <div className="bg-zinc-950 border border-zinc-800 rounded-xl p-4">
      <Icon size={18} className={color} />
      <p className="font-display text-xl text-zinc-50 mt-2">{value}</p>
      <p className="text-xs text-zinc-500">{label}</p>
    </div>
  );
}