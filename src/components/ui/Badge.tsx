import { cn } from '../../lib/utils'

type Color = 'purple' | 'green' | 'amber' | 'red' | 'gray' | 'blue' | 'indigo'

interface BadgeProps {
  color?: Color
  className?: string
  children: React.ReactNode
  dot?: boolean
}

const colorClasses: Record<Color, string> = {
  purple: 'bg-brand-100 dark:bg-brand-900/40 text-brand-700 dark:text-brand-300',
  green:  'bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-300',
  amber:  'bg-amber-100  dark:bg-amber-900/30  text-amber-700  dark:text-amber-300',
  red:    'bg-rose-100   dark:bg-rose-900/30   text-rose-700   dark:text-rose-300',
  gray:   'bg-slate-100  dark:bg-slate-800     text-slate-600  dark:text-slate-300',
  blue:   'bg-blue-100   dark:bg-blue-900/30   text-blue-700   dark:text-blue-300',
  indigo: 'bg-indigo-100 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-300',
}

const dotColors: Record<Color, string> = {
  purple: 'bg-brand-500',
  green:  'bg-emerald-500',
  amber:  'bg-amber-500',
  red:    'bg-rose-500',
  gray:   'bg-slate-400',
  blue:   'bg-blue-500',
  indigo: 'bg-indigo-500',
}

export default function Badge({
  color = 'gray',
  className,
  children,
  dot = false,
}: BadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium',
        colorClasses[color],
        className,
      )}
    >
      {dot && <span className={cn('w-1.5 h-1.5 rounded-full', dotColors[color])} />}
      {children}
    </span>
  )
}
