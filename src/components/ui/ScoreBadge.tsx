import { cn } from '../../lib/utils'
import { scoreToBadgeVariant, scoreToLabel } from '../../lib/utils'

interface ScoreBadgeProps {
  score: number | null | undefined
  showLabel?: boolean
  className?: string
  glow?: boolean
}

const colorMap = {
  green: 'bg-emerald-100 dark:bg-emerald-900/40 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800',
  blue:  'bg-blue-100   dark:bg-blue-900/40   text-blue-700   dark:text-blue-300   border-blue-200   dark:border-blue-800',
  amber: 'bg-amber-100  dark:bg-amber-900/40  text-amber-700  dark:text-amber-300  border-amber-200  dark:border-amber-800',
  red:   'bg-rose-100   dark:bg-rose-900/40   text-rose-700   dark:text-rose-300   border-rose-200   dark:border-rose-800',
  gray:  'bg-slate-100  dark:bg-slate-800     text-slate-500  dark:text-slate-400  border-slate-200  dark:border-slate-700',
}

const glowMap = {
  green: 'shadow-[0_0_12px_rgba(16,185,129,0.4)]',
  blue:  'shadow-[0_0_12px_rgba(59,130,246,0.4)]',
  amber: 'shadow-[0_0_12px_rgba(245,158,11,0.4)]',
  red:   'shadow-[0_0_12px_rgba(239,68,68,0.4)]',
  gray:  '',
}

export default function ScoreBadge({
  score,
  showLabel = false,
  className,
  glow = false,
}: ScoreBadgeProps) {
  const variant = scoreToBadgeVariant(score)
  const label = scoreToLabel(score)
  const displayScore = score !== null && score !== undefined ? score.toFixed(2) : '—'

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold border',
        colorMap[variant],
        glow && variant !== 'gray' && glowMap[variant],
        className,
      )}
    >
      {displayScore}
      {showLabel && <span className="opacity-70">· {label}</span>}
    </span>
  )
}
