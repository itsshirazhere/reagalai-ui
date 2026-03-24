import { motion } from 'framer-motion'
import { cn } from '../../lib/utils'

interface ProgressBarProps {
  value: number
  max?: number
  label?: string
  showPercent?: boolean
  color?: 'brand' | 'green' | 'amber' | 'red' | 'blue'
  size?: 'sm' | 'md' | 'lg'
  animated?: boolean
  className?: string
}

const colorClasses = {
  brand: 'from-brand-600 to-accent-600',
  green: 'from-emerald-500 to-emerald-600',
  amber: 'from-amber-400 to-amber-500',
  red:   'from-rose-500 to-rose-600',
  blue:  'from-blue-500 to-blue-600',
}

const sizeClasses = {
  sm: 'h-1.5',
  md: 'h-2.5',
  lg: 'h-4',
}

export default function ProgressBar({
  value,
  max = 100,
  label,
  showPercent = false,
  color = 'brand',
  size = 'md',
  animated = true,
  className,
}: ProgressBarProps) {
  const pct = Math.min(100, Math.max(0, (value / max) * 100))

  return (
    <div className={cn('w-full', className)}>
      {(label || showPercent) && (
        <div className="flex items-center justify-between mb-1.5">
          {label && (
            <span className="text-sm text-surface-text dark:text-dark-text">{label}</span>
          )}
          {showPercent && (
            <span className="text-sm font-medium text-surface-text dark:text-dark-text">
              {Math.round(pct)}%
            </span>
          )}
        </div>
      )}
      <div
        className={cn(
          'w-full rounded-full bg-surface-border dark:bg-dark-border overflow-hidden',
          sizeClasses[size],
        )}
      >
        <motion.div
          className={cn(
            'h-full rounded-full bg-gradient-to-r',
            colorClasses[color],
            animated && 'animate-pulse',
          )}
          initial={{ width: 0 }}
          animate={{ width: `${pct}%` }}
          transition={{ duration: 0.8, ease: 'easeOut' }}
        />
      </div>
    </div>
  )
}
