import { cn } from '../../lib/utils'

type Status = 'new' | 'scored' | 'exported' | 'contacted'

interface StatusChipProps {
  status: Status | string
  className?: string
  dot?: boolean
}

const config: Record<string, { label: string; classes: string; dot: string }> = {
  new: {
    label: 'New',
    classes: 'bg-brand-100 dark:bg-brand-900/40 text-brand-700 dark:text-brand-300',
    dot: 'bg-brand-500',
  },
  scored: {
    label: 'Scored',
    classes: 'bg-blue-100 dark:bg-blue-900/40 text-blue-700 dark:text-blue-300',
    dot: 'bg-blue-500',
  },
  exported: {
    label: 'Exported',
    classes: 'bg-emerald-100 dark:bg-emerald-900/40 text-emerald-700 dark:text-emerald-300',
    dot: 'bg-emerald-500',
  },
  contacted: {
    label: 'Contacted',
    classes: 'bg-amber-100 dark:bg-amber-900/40 text-amber-700 dark:text-amber-300',
    dot: 'bg-amber-500',
  },
}

const fallback = {
  label: 'Unknown',
  classes: 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300',
  dot: 'bg-slate-400',
}

export default function StatusChip({ status, className, dot = true }: StatusChipProps) {
  const cfg = config[status] ?? fallback

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium',
        cfg.classes,
        className,
      )}
    >
      {dot && <span className={cn('w-1.5 h-1.5 rounded-full', cfg.dot)} />}
      {cfg.label}
    </span>
  )
}
