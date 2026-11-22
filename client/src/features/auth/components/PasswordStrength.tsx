import { cn } from "@/lib/utils";
import { passwordStrength } from "../password-strength";


const COLORS = ["bg-red-500", "bg-red-500", "bg-amber-500", "bg-brand-500", "bg-brand-600"];

/** Four-segment strength bar shown under new-password fields. */
export function PasswordStrength({ password }: { password: string }) {
  const { score, label } = passwordStrength(password);
  if (!password) return null;
  return (
    <div className="flex items-center gap-3" aria-live="polite">
      <div className="flex flex-1 gap-1">
        {[1, 2, 3, 4].map((segment) => (
          <span
            key={segment}
            className={cn(
              "h-1.5 flex-1 rounded-full transition-colors duration-300",
              segment <= Math.max(score, 1) ? COLORS[score] : "bg-zinc-200 dark:bg-zinc-800",
            )}
          />
        ))}
      </div>
      <span className="w-16 text-right text-xs font-medium text-zinc-500">{label}</span>
    </div>
  );
}
