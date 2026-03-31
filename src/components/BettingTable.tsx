import { RED_NUMBERS } from "./RouletteWheel";

export type BetType =
  | { kind: "number"; value: number }
  | { kind: "red" }
  | { kind: "black" }
  | { kind: "odd" }
  | { kind: "even" }
  | { kind: "1-18" }
  | { kind: "19-36" }
  | { kind: "1st12" }
  | { kind: "2nd12" }
  | { kind: "3rd12" };

interface BettingTableProps {
  bets: { bet: BetType; amount: number }[];
  onPlaceBet: (bet: BetType) => void;
  disabled: boolean;
}

const NumberCell = ({
  num,
  onClick,
  hasBet,
}: {
  num: number;
  onClick: () => void;
  hasBet: boolean;
}) => {
  const isRed = RED_NUMBERS.includes(num);
  return (
    <button
      onClick={onClick}
      className={`relative h-12 w-full font-body font-bold text-sm border border-border transition-all duration-150 hover:brightness-125 hover:scale-105 ${
        hasBet ? "ring-2 ring-primary animate-chip-bounce" : ""
      }`}
      style={{
        backgroundColor: num === 0 ? "hsl(145, 60%, 30%)" : isRed ? "hsl(0, 72%, 45%)" : "hsl(220, 20%, 10%)",
        color: "#fff",
      }}
    >
      {num}
      {hasBet && (
        <span className="absolute -top-1 -right-1 w-3 h-3 rounded-full bg-primary" />
      )}
    </button>
  );
};

const OutsideBet = ({
  label,
  onClick,
  hasBet,
}: {
  label: string;
  onClick: () => void;
  hasBet: boolean;
}) => (
  <button
    onClick={onClick}
    className={`h-10 px-3 font-body text-xs font-semibold border border-border bg-secondary text-secondary-foreground transition-all hover:bg-primary hover:text-primary-foreground ${
      hasBet ? "ring-2 ring-primary" : ""
    }`}
  >
    {label}
  </button>
);

const BettingTable = ({ bets, onPlaceBet, disabled }: BettingTableProps) => {
  const hasBetOn = (bet: BetType) =>
    bets.some((b) => JSON.stringify(b.bet) === JSON.stringify(bet));

  const handleClick = (bet: BetType) => {
    if (!disabled) onPlaceBet(bet);
  };

  // Build 3-column grid (rows 1-12, each row has 3 numbers)
  const rows: number[][] = [];
  for (let i = 0; i < 12; i++) {
    rows.push([i * 3 + 3, i * 3 + 2, i * 3 + 1]);
  }

  return (
    <div className="felt-bg rounded-lg p-4 border border-casino-gold-dark/30">
      {/* Zero */}
      <div className="mb-2 w-full">
        <NumberCell
          num={0}
          onClick={() => handleClick({ kind: "number", value: 0 })}
          hasBet={hasBetOn({ kind: "number", value: 0 })}
        />
      </div>

      {/* Number grid */}
      <div className="grid grid-cols-3 gap-0.5 mb-3">
        {rows.map((row) =>
          row.map((num) => (
            <NumberCell
              key={num}
              num={num}
              onClick={() => handleClick({ kind: "number", value: num })}
              hasBet={hasBetOn({ kind: "number", value: num })}
            />
          ))
        )}
      </div>

      {/* Dozens */}
      <div className="grid grid-cols-3 gap-1 mb-2">
        <OutsideBet label="1ª Dúzia" onClick={() => handleClick({ kind: "1st12" })} hasBet={hasBetOn({ kind: "1st12" })} />
        <OutsideBet label="2ª Dúzia" onClick={() => handleClick({ kind: "2nd12" })} hasBet={hasBetOn({ kind: "2nd12" })} />
        <OutsideBet label="3ª Dúzia" onClick={() => handleClick({ kind: "3rd12" })} hasBet={hasBetOn({ kind: "3rd12" })} />
      </div>

      {/* Outside bets */}
      <div className="grid grid-cols-3 gap-1 mb-2">
        <OutsideBet label="1-18" onClick={() => handleClick({ kind: "1-18" })} hasBet={hasBetOn({ kind: "1-18" })} />
        <OutsideBet label="Par" onClick={() => handleClick({ kind: "even" })} hasBet={hasBetOn({ kind: "even" })} />
        <OutsideBet
          label="Vermelho"
          onClick={() => handleClick({ kind: "red" })}
          hasBet={hasBetOn({ kind: "red" })}
        />
      </div>
      <div className="grid grid-cols-3 gap-1">
        <OutsideBet label="19-36" onClick={() => handleClick({ kind: "19-36" })} hasBet={hasBetOn({ kind: "19-36" })} />
        <OutsideBet label="Ímpar" onClick={() => handleClick({ kind: "odd" })} hasBet={hasBetOn({ kind: "odd" })} />
        <OutsideBet
          label="Preto"
          onClick={() => handleClick({ kind: "black" })}
          hasBet={hasBetOn({ kind: "black" })}
        />
      </div>
    </div>
  );
};

export default BettingTable;
