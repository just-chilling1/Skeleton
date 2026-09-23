import { FeatureGuard } from "@/components/layout/FeatureGuard";
import IncomeCalculatorPage from "@/features/income-calculator/pages/IncomeCalculatorPage";

export default function CalculatorPage() {
  return (
    <FeatureGuard feature="income-calculator">
      <div className="mx-auto flex w-full max-w-5xl flex-col gap-8">
        <header>
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-accent">Income planner</p>
          <h1 className="mt-2 brand-font text-3xl text-text-primary sm:text-4xl">Plan from realistic inputs</h1>
          <p className="mt-3 subtitle">Adjust traffic, conversion, and commission to see a transparent projection.</p>
        </header>
        <IncomeCalculatorPage />
      </div>
    </FeatureGuard>
  );
}
