import { useState } from "react";
import { Calculator } from "lucide-react";
import { Card } from "@/components/ui/Feedback";
import { formatPrice, formatPriceShort } from "@/lib/utils";
import { monthlyEmi } from "../emi";


type SliderProps = {
  label: string;
  value: number;
  display: string;
  min: number;
  max: number;
  step: number;
  onChange: (value: number) => void;
};

function Slider({ label, value, display, min, max, step, onChange }: SliderProps) {
  return (
    <label className="flex flex-col gap-2">
      <span className="flex justify-between text-sm">
        <span className="text-zinc-600 dark:text-zinc-400">{label}</span>
        <span className="font-semibold tabular-nums">{display}</span>
      </span>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="h-2 w-full cursor-pointer appearance-none rounded-full bg-zinc-200 accent-brand-600 dark:bg-zinc-800"
      />
    </label>
  );
}

/** Home-loan EMI estimate for homes for sale, like on major Indian property portals. */
export function EmiCalculator({ price }: { price: number }) {
  const [downPaymentPct, setDownPaymentPct] = useState(20);
  const [rate, setRate] = useState(8.5);
  const [years, setYears] = useState(20);

  const loan = Math.round(price * (1 - downPaymentPct / 100));
  const emi = monthlyEmi(loan, rate, years);
  const totalInterest = emi * years * 12 - loan;

  return (
    <Card className="p-6">
      <h2 className="flex items-center gap-2 text-lg font-semibold">
        <Calculator className="size-5 text-brand-600 dark:text-brand-400" /> Home loan EMI estimate
      </h2>
      <div className="mt-5 grid gap-5 sm:grid-cols-3">
        <Slider label="Down payment" value={downPaymentPct} display={`${downPaymentPct}%`} min={10} max={80} step={5} onChange={setDownPaymentPct} />
        <Slider label="Interest rate" value={rate} display={`${rate.toFixed(2)}%`} min={6} max={14} step={0.25} onChange={setRate} />
        <Slider label="Tenure" value={years} display={`${years} years`} min={5} max={30} step={1} onChange={setYears} />
      </div>
      <div className="mt-6 grid gap-4 rounded-2xl bg-surface-muted p-5 sm:grid-cols-3 dark:bg-zinc-950/60">
        <div>
          <p className="text-xs text-zinc-500">Monthly EMI</p>
          <p className="text-2xl font-semibold text-brand-700 tabular-nums dark:text-brand-400">{formatPrice(Math.round(emi))}</p>
        </div>
        <div>
          <p className="text-xs text-zinc-500">Loan amount</p>
          <p className="text-lg font-semibold tabular-nums">{formatPriceShort(loan)}</p>
        </div>
        <div>
          <p className="text-xs text-zinc-500">Total interest</p>
          <p className="text-lg font-semibold tabular-nums">{formatPriceShort(Math.round(totalInterest))}</p>
        </div>
      </div>
      <p className="mt-3 text-xs text-zinc-500">An estimate only; actual rates depend on your bank and credit profile.</p>
    </Card>
  );
}
