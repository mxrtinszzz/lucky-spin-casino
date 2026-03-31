import { RED_NUMBERS } from "./RouletteWheel";

interface GameHistoryProps {
  history: number[];
}

const GameHistory = ({ history }: GameHistoryProps) => {
  if (history.length === 0) return null;

  return (
    <div className="flex gap-1.5 flex-wrap justify-center max-w-md">
      {history.slice(-20).map((num, i) => {
        const isRed = RED_NUMBERS.includes(num);
        const isZero = num === 0;
        return (
          <span
            key={i}
            className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold font-body border border-border/30 animate-fade-in"
            style={{
              backgroundColor: isZero
                ? "hsl(145, 60%, 30%)"
                : isRed
                ? "hsl(0, 72%, 45%)"
                : "hsl(220, 20%, 10%)",
              color: "#fff",
            }}
          >
            {num}
          </span>
        );
      })}
    </div>
  );
};

export default GameHistory;
