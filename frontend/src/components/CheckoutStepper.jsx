import { Check } from 'lucide-react';

const STEPS = [
  { number: 1, label: 'Shopping Cart' },
  { number: 2, label: 'Checkout Details' },
  { number: 3, label: 'Order Complete' },
];

export default function CheckoutStepper({ currentStep = 1 }) {
  return (
    <nav aria-label="Checkout progress" className="mx-auto max-w-2xl">
      <ol className="grid grid-cols-3 gap-3 sm:gap-6">
        {STEPS.map((step) => {
          const isCompleted = currentStep > step.number;
          const isCurrent = currentStep === step.number;

          return (
            <li
              key={step.number}
              className={`flex items-center gap-2.5 border-b-2 pb-3 transition-colors ${
                isCurrent
                  ? 'border-[#141413]'
                  : isCompleted
                    ? 'border-[#1E7E5A]'
                    : 'border-[#E7E4DD]'
              }`}
            >
              <span
                className={`tabular-nums flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-semibold ${
                  isCompleted
                    ? 'bg-[#1E7E5A] text-white'
                    : isCurrent
                      ? 'bg-[#141413] text-white'
                      : 'bg-[#E7E4DD] text-[#8C8982]'
                }`}
              >
                {isCompleted ? <Check className="h-3.5 w-3.5" /> : step.number}
              </span>
              <span
                className={`truncate text-xs font-medium sm:text-sm ${
                  isCurrent
                    ? 'font-semibold text-[#141413]'
                    : isCompleted
                      ? 'text-[#1E7E5A]'
                      : 'text-[#8C8982]'
                }`}
              >
                {step.label}
              </span>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
