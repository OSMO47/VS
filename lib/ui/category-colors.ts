const PALETTE = [
  {
    chip: "bg-violet-100 text-violet-700 dark:bg-violet-500/15 dark:text-violet-300",
    activeChip: "bg-violet-600 text-white",
    glow: "shadow-violet-500/25",
    from: "from-violet-500",
    to: "to-violet-700",
  },
  {
    chip: "bg-rose-100 text-rose-700 dark:bg-rose-500/15 dark:text-rose-300",
    activeChip: "bg-rose-600 text-white",
    glow: "shadow-rose-500/25",
    from: "from-rose-500",
    to: "to-rose-700",
  },
  {
    chip: "bg-amber-100 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300",
    activeChip: "bg-amber-500 text-white",
    glow: "shadow-amber-500/25",
    from: "from-amber-400",
    to: "to-amber-600",
  },
  {
    chip: "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300",
    activeChip: "bg-emerald-600 text-white",
    glow: "shadow-emerald-500/25",
    from: "from-emerald-500",
    to: "to-emerald-700",
  },
  {
    chip: "bg-sky-100 text-sky-700 dark:bg-sky-500/15 dark:text-sky-300",
    activeChip: "bg-sky-600 text-white",
    glow: "shadow-sky-500/25",
    from: "from-sky-500",
    to: "to-sky-700",
  },
  {
    chip: "bg-fuchsia-100 text-fuchsia-700 dark:bg-fuchsia-500/15 dark:text-fuchsia-300",
    activeChip: "bg-fuchsia-600 text-white",
    glow: "shadow-fuchsia-500/25",
    from: "from-fuchsia-500",
    to: "to-fuchsia-700",
  },
];

export function colorForKey(key: string) {
  let hash = 0;
  for (let i = 0; i < key.length; i++) hash = (hash * 31 + key.charCodeAt(i)) >>> 0;
  return PALETTE[hash % PALETTE.length];
}
