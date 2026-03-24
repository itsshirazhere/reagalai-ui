import { cn } from '../../lib/utils'

interface SliderProps {
  label?: string
  min?: number
  max?: number
  step?: number
  value: number
  onChange: (value: number) => void
  formatValue?: (value: number) => string
  className?: string
}

export default function Slider({
  label,
  min = 0,
  max = 100,
  step = 1,
  value,
  onChange,
  formatValue,
  className,
}: SliderProps) {
  const pct = ((value - min) / (max - min)) * 100

  return (
    <div className={cn('flex flex-col gap-2', className)}>
      {label && (
        <div className="flex items-center justify-between">
          <label className="text-sm font-medium text-surface-text dark:text-dark-text">
            {label}
          </label>
          <span className="text-sm font-semibold text-brand-600 dark:text-brand-400">
            {formatValue ? formatValue(value) : value}
          </span>
        </div>
      )}
      <div className="relative h-6 flex items-center">
        <div className="absolute inset-x-0 h-1.5 rounded-full bg-surface-border dark:bg-dark-border">
          <div
            className="h-full rounded-full bg-gradient-to-r from-brand-600 to-accent-600 transition-all duration-150"
            style={{ width: `${pct}%` }}
          />
        </div>
        <input
          type="range"
          min={min}
          max={max}
          step={step}
          value={value}
          onChange={(e) => onChange(Number(e.target.value))}
          className="absolute inset-0 w-full opacity-0 cursor-pointer h-6"
        />
        <div
          className="absolute w-4 h-4 rounded-full bg-brand-600 shadow-brand border-2 border-white dark:border-dark-surface pointer-events-none transition-all duration-150"
          style={{ left: `calc(${pct}% - 8px)` }}
        />
      </div>
    </div>
  )
}
