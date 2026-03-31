import { useEffect, useRef, useState } from "react";

// European roulette wheel order
const WHEEL_NUMBERS = [
  0, 32, 15, 19, 4, 21, 2, 25, 17, 34, 6, 27, 13, 36,
  11, 30, 8, 23, 10, 5, 24, 16, 33, 1, 20, 14, 31, 9,
  22, 18, 29, 7, 28, 12, 35, 3, 26
];

const RED_NUMBERS = [1,3,5,7,9,12,14,16,18,19,21,23,25,27,30,32,34,36];

function getNumberColor(n: number): string {
  if (n === 0) return "hsl(145, 60%, 30%)";
  return RED_NUMBERS.includes(n) ? "hsl(0, 72%, 45%)" : "hsl(220, 20%, 10%)";
}

interface RouletteWheelProps {
  spinning: boolean;
  result: number | null;
  onSpinEnd: () => void;
}

const RouletteWheel = ({ spinning, result, onSpinEnd }: RouletteWheelProps) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [rotation, setRotation] = useState(0);
  const animRef = useRef<number>(0);
  const startTimeRef = useRef<number>(0);

  const size = 320;
  const center = size / 2;
  const outerR = size / 2 - 4;
  const innerR = outerR * 0.65;
  const segAngle = (2 * Math.PI) / WHEEL_NUMBERS.length;

  // Draw wheel
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    ctx.clearRect(0, 0, size, size);
    ctx.save();
    ctx.translate(center, center);
    ctx.rotate(rotation);

    // Draw segments
    WHEEL_NUMBERS.forEach((num, i) => {
      const startAngle = i * segAngle - Math.PI / 2;
      const endAngle = startAngle + segAngle;

      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.arc(0, 0, outerR, startAngle, endAngle);
      ctx.closePath();
      ctx.fillStyle = getNumberColor(num);
      ctx.fill();
      ctx.strokeStyle = "hsl(43, 70%, 55%)";
      ctx.lineWidth = 0.5;
      ctx.stroke();

      // Draw number text
      ctx.save();
      ctx.rotate(startAngle + segAngle / 2);
      ctx.translate(outerR * 0.82, 0);
      ctx.rotate(Math.PI / 2);
      ctx.fillStyle = "#fff";
      ctx.font = "bold 10px Montserrat, sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(String(num), 0, 0);
      ctx.restore();
    });

    // Inner circle
    const grd = ctx.createRadialGradient(0, 0, innerR * 0.3, 0, 0, innerR);
    grd.addColorStop(0, "hsl(220, 18%, 16%)");
    grd.addColorStop(1, "hsl(220, 18%, 10%)");
    ctx.beginPath();
    ctx.arc(0, 0, innerR, 0, Math.PI * 2);
    ctx.fillStyle = grd;
    ctx.fill();
    ctx.strokeStyle = "hsl(43, 80%, 50%)";
    ctx.lineWidth = 2;
    ctx.stroke();

    // Center decoration
    ctx.beginPath();
    ctx.arc(0, 0, innerR * 0.35, 0, Math.PI * 2);
    const grd2 = ctx.createRadialGradient(0, 0, 0, 0, 0, innerR * 0.35);
    grd2.addColorStop(0, "hsl(43, 70%, 55%)");
    grd2.addColorStop(1, "hsl(43, 85%, 35%)");
    ctx.fillStyle = grd2;
    ctx.fill();

    ctx.restore();

    // Pointer (triangle at top)
    ctx.beginPath();
    ctx.moveTo(center, 8);
    ctx.lineTo(center - 10, 0);
    ctx.lineTo(center + 10, 0);
    ctx.closePath();
    ctx.fillStyle = "hsl(43, 80%, 50%)";
    ctx.fill();
    ctx.strokeStyle = "hsl(43, 85%, 35%)";
    ctx.lineWidth = 1;
    ctx.stroke();

  }, [rotation]);

  // Spin animation
  useEffect(() => {
    if (!spinning || result === null) return;

    const resultIndex = WHEEL_NUMBERS.indexOf(result);
    const targetSegAngle = resultIndex * segAngle;
    // Spin multiple full rotations + land on result
    const totalRotation = Math.PI * 2 * 10 + (Math.PI * 2 - targetSegAngle);
    const duration = 4000;
    startTimeRef.current = performance.now();
    const startRot = rotation;

    const animate = (now: number) => {
      const elapsed = now - startTimeRef.current;
      const progress = Math.min(elapsed / duration, 1);
      // Ease out cubic
      const eased = 1 - Math.pow(1 - progress, 3);
      setRotation(startRot + totalRotation * eased);

      if (progress < 1) {
        animRef.current = requestAnimationFrame(animate);
      } else {
        onSpinEnd();
      }
    };

    animRef.current = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(animRef.current);
  }, [spinning, result]);

  return (
    <div className="relative inline-block">
      <div className="rounded-full glow-gold p-1" style={{ background: "linear-gradient(135deg, hsl(43,80%,50%), hsl(43,70%,35%), hsl(43,80%,50%))" }}>
        <canvas
          ref={canvasRef}
          width={size}
          height={size}
          className="rounded-full"
          style={{ background: "hsl(220, 18%, 10%)" }}
        />
      </div>
    </div>
  );
};

export default RouletteWheel;
export { RED_NUMBERS, WHEEL_NUMBERS };
