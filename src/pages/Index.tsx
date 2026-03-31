import { useState, useCallback } from "react";
import RouletteWheel, { RED_NUMBERS } from "@/components/RouletteWheel";
import BettingTable, { BetType } from "@/components/BettingTable";
import ChipSelector from "@/components/ChipSelector";
import GameHistory from "@/components/GameHistory";
import { toast } from "sonner";

function checkWin(bet: BetType, result: number): boolean {
  switch (bet.kind) {
    case "number": return bet.value === result;
    case "red": return result !== 0 && RED_NUMBERS.includes(result);
    case "black": return result !== 0 && !RED_NUMBERS.includes(result);
    case "odd": return result !== 0 && result % 2 !== 0;
    case "even": return result !== 0 && result % 2 === 0;
    case "1-18": return result >= 1 && result <= 18;
    case "19-36": return result >= 19 && result <= 36;
    case "1st12": return result >= 1 && result <= 12;
    case "2nd12": return result >= 13 && result <= 24;
    case "3rd12": return result >= 25 && result <= 36;
  }
}

function getPayout(bet: BetType): number {
  switch (bet.kind) {
    case "number": return 35;
    case "red": case "black": case "odd": case "even": case "1-18": case "19-36": return 1;
    case "1st12": case "2nd12": case "3rd12": return 2;
  }
}

const Index = () => {
  const [balance, setBalance] = useState(1000);
  const [selectedChip, setSelectedChip] = useState(10);
  const [bets, setBets] = useState<{ bet: BetType; amount: number }[]>([]);
  const [spinning, setSpinning] = useState(false);
  const [result, setResult] = useState<number | null>(null);
  const [lastResult, setLastResult] = useState<number | null>(null);
  const [history, setHistory] = useState<number[]>([]);

  const totalBet = bets.reduce((sum, b) => sum + b.amount, 0);

  const placeBet = useCallback((bet: BetType) => {
    if (spinning) return;
    if (balance - totalBet < selectedChip) {
      toast.error("Saldo insuficiente!");
      return;
    }
    setBets((prev) => {
      const existing = prev.findIndex(
        (b) => JSON.stringify(b.bet) === JSON.stringify(bet)
      );
      if (existing >= 0) {
        const updated = [...prev];
        updated[existing] = { ...updated[existing], amount: updated[existing].amount + selectedChip };
        return updated;
      }
      return [...prev, { bet, amount: selectedChip }];
    });
  }, [spinning, balance, totalBet, selectedChip]);

  const spin = useCallback(() => {
    if (spinning || bets.length === 0) return;
    const num = Math.floor(Math.random() * 37);
    setResult(num);
    setSpinning(true);
    setBalance((b) => b - totalBet);
  }, [spinning, bets, totalBet]);

  const onSpinEnd = useCallback(() => {
    if (result === null) return;
    setSpinning(false);
    setLastResult(result);
    setHistory((h) => [...h, result]);

    let winnings = 0;
    bets.forEach(({ bet, amount }) => {
      if (checkWin(bet, result)) {
        winnings += amount + amount * getPayout(bet);
      }
    });

    if (winnings > 0) {
      setBalance((b) => b + winnings);
      toast.success(`🎉 Você ganhou $${winnings.toLocaleString()}!`);
    } else {
      toast.error(`Número ${result} — Você perdeu $${totalBet.toLocaleString()}`);
    }

    setBets([]);
    setResult(null);
  }, [result, bets, totalBet]);

  const clearBets = () => {
    if (!spinning) setBets([]);
  };

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Header */}
      <header className="border-b border-border/50 px-6 py-4">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <h1 className="font-display text-2xl md:text-3xl font-bold text-gold-gradient">
            ♠ Royal Roulette
          </h1>
          <div className="flex items-center gap-3">
            <div className="bg-secondary rounded-lg px-4 py-2 border border-border">
              <span className="text-muted-foreground text-xs font-body uppercase tracking-wider">Saldo</span>
              <p className="text-primary font-display font-bold text-lg leading-tight">
                ${balance.toLocaleString()}
              </p>
            </div>
          </div>
        </div>
      </header>

      {/* Main */}
      <main className="flex-1 max-w-6xl mx-auto w-full px-4 py-8">
        <div className="grid lg:grid-cols-2 gap-8 items-start">
          {/* Left: Wheel + controls */}
          <div className="flex flex-col items-center gap-6">
            <RouletteWheel
              spinning={spinning}
              result={result}
              onSpinEnd={onSpinEnd}
            />

            {/* Last result */}
            {lastResult !== null && !spinning && (
              <div className="text-center animate-fade-in">
                <span className="text-muted-foreground text-sm font-body">Último número</span>
                <span
                  className="ml-2 inline-flex items-center justify-center w-10 h-10 rounded-full font-bold font-display text-lg"
                  style={{
                    backgroundColor:
                      lastResult === 0
                        ? "hsl(145, 60%, 30%)"
                        : RED_NUMBERS.includes(lastResult)
                        ? "hsl(0, 72%, 45%)"
                        : "hsl(220, 20%, 10%)",
                    color: "#fff",
                  }}
                >
                  {lastResult}
                </span>
              </div>
            )}

            {/* Chips */}
            <div className="w-full max-w-xs">
              <p className="text-muted-foreground text-xs font-body text-center mb-2 uppercase tracking-wider">
                Selecione a ficha
              </p>
              <ChipSelector selected={selectedChip} onSelect={setSelectedChip} />
            </div>

            {/* Actions */}
            <div className="flex gap-3">
              <button
                onClick={clearBets}
                disabled={spinning || bets.length === 0}
                className="px-5 py-2.5 rounded-lg border border-border bg-secondary text-secondary-foreground font-body font-semibold text-sm transition-all hover:bg-muted disabled:opacity-40"
              >
                Limpar
              </button>
              <button
                onClick={spin}
                disabled={spinning || bets.length === 0}
                className="px-8 py-2.5 rounded-lg bg-primary text-primary-foreground font-body font-bold text-sm transition-all hover:brightness-110 disabled:opacity-40 glow-gold"
              >
                {spinning ? "Girando..." : "GIRAR"}
              </button>
            </div>

            {totalBet > 0 && (
              <p className="text-muted-foreground text-sm font-body">
                Aposta total: <span className="text-primary font-semibold">${totalBet}</span>
              </p>
            )}
          </div>

          {/* Right: Betting table */}
          <div className="flex flex-col gap-6">
            <BettingTable
              bets={bets}
              onPlaceBet={placeBet}
              disabled={spinning}
            />
          </div>
        </div>

        {/* History */}
        {history.length > 0 && (
          <div className="mt-10 text-center">
            <h2 className="font-display text-lg text-muted-foreground mb-3">Histórico</h2>
            <GameHistory history={history} />
          </div>
        )}
      </main>
    </div>
  );
};

export default Index;
