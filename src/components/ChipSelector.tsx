const CHIP_VALUES = [1, 5, 10, 25, 50, 100];

const CHIP_COLORS: Record<number, string> = {
  1: "from-foreground/80 to-foreground/60",
  5: "from-casino-red to-casino-red/80",
  10: "from-blue-600 to-blue-500",
  25: "from-casino-green to-green-600",
  50: "from-orange-500 to-orange-400",
  100: "from-casino-gold to-casino-gold-dark",
};

interface ChipSelectorProps {
  selected: number;
  onSelect: (value: number) => void;
}

const ChipSelector = ({ selected, onSelect }: ChipSelectorProps) => (
  <div className="flex gap-2 flex-wrap justify-center">
    {CHIP_VALUES.map((v) => (
      <button
        key={v}
        onClick={() => onSelect(v)}
        className={`w-12 h-12 rounded-full bg-gradient-to-br ${CHIP_COLORS[v]} border-2 font-body font-bold text-xs flex items-center justify-center transition-all duration-150 hover:scale-110 ${
          selected === v
            ? "border-primary ring-2 ring-primary/50 scale-110"
            : "border-border/50"
        }`}
        style={{ color: "#fff", textShadow: "0 1px 2px rgba(0,0,0,0.5)" }}
      >
        {v}
      </button>
    ))}
  </div>
);

export default ChipSelector;
