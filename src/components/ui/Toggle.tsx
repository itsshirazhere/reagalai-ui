import { motion } from 'framer-motion'
import { cn } from '../../lib/utils'

interface ToggleProps {
  checked: boolean
  onChange: (checked: boolean) => void
  label?: string
  description?: string
  disabled?: boolean
  size?: 'sm' | 'md'
}

export default function Toggle({
  checked,
  onChange,
  label,
  description,
  disabled = false,
  size = 'md',
}: ToggleProps) {
  const trackW = size === 'sm' ? 'w-8'  : 'w-11'
  const trackH = size === 'sm' ? 'h-4'  : 'h-6'
  const thumbS = size === 'sm' ? 'w-3 h-3' : 'w-4 h-4'
  const thumbX = size === 'sm' ? 16 : 20
  const thumbOff = size === 'sm' ? 2 : 4

  return (
    <div className={cn('flex items-start gap-3', disabled && 'opacity-50')}>
      <button
        role="switch"
        aria-checked={checked}
        disabled={disabled}
        onClick={() => !disabled && onChange(!checked)}
        className={cn(
          'relative flex-shrink-0 rounded-full transition-colors duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500',
          trackW, trackH,
          checked
            ? 'bg-gradient-to-r from-brand-600 to-accent-600'
            : 'bg-surface-border dark:bg-dark-border',
        )}
      >
        <motion.span
          className={cn(
            'absolute top-1/2 -translate-y-1/2 rounded-full bg-white shadow-sm',
            thumbS,
          )}
          animate={{ x: checked ? thumbX : thumbOff }}
          transition={{ type: 'spring', stiffness: 500, damping: 30 }}
        />
      </button>
      {(label || description) && (
        <div className="flex flex-col min-w-0">
          {label && (
            <span className="text-sm font-medium text-surface-text dark:text-dark-text">
              {label}
            </span>
          )}
          {description && (
            <span className="text-xs text-surface-text2 dark:text-dark-text2 mt-0.5">
              {description}
            </span>
          )}
        </div>
      )}
    </div>
  )
}
