import { motion } from 'framer-motion'
import { CheckCircle, XCircle, Clock, Loader2 } from 'lucide-react'
import type { PipelineRun } from '../../lib/api'
import { formatDateTime, formatDuration } from '../../lib/utils'
import { cn } from '../../lib/utils'

interface Props {
  runs: PipelineRun[]
  className?: string
}

const STATUS_CONFIG = {
  completed: {
    icon: <CheckCircle size={16} className="text-emerald-500" />,
    badge: 'bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-300',
  },
  failed: {
    icon: <XCircle size={16} className="text-rose-500" />,
    badge: 'bg-rose-100 dark:bg-rose-900/30 text-rose-700 dark:text-rose-300',
  },
  running: {
    icon: <Loader2 size={16} className="text-brand-500 animate-spin" />,
    badge: 'bg-brand-100 dark:bg-brand-900/30 text-brand-700 dark:text-brand-300',
  },
}

export default function RecentRuns({ runs, className }: Props) {
  return (
    <div
      className={cn(
        'rounded-2xl bg-surface dark:bg-dark-surface border border-surface-border dark:border-dark-border overflow-hidden',
        className,
      )}
    >
      <div className="px-6 py-4 border-b border-surface-border dark:border-dark-border">
        <h3 className="text-sm font-semibold text-surface-text dark:text-dark-text">
          Recent Pipeline Runs
        </h3>
      </div>

      {runs.length === 0 ? (
        <div className="py-8 text-center text-sm text-surface-text2 dark:text-dark-text2">
          No runs yet. Start your first discovery run!
        </div>
      ) : (
        <div className="divide-y divide-surface-border dark:divide-dark-border">
          {runs.slice(0, 5).map((run, i) => {
            const cfg = STATUS_CONFIG[run.status] ?? STATUS_CONFIG.completed
            return (
              <motion.div
                key={run.run_id}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: i * 0.05 }}
                className="flex items-center gap-4 px-6 py-3"
              >
                {cfg.icon}
                <div className="flex-1 min-w-0">
                  <p className="text-xs text-surface-text dark:text-dark-text font-medium truncate">
                    Run {run.run_id.slice(0, 8)}
                  </p>
                  <p className="text-xs text-surface-text2 dark:text-dark-text2">
                    {formatDateTime(run.started_at)}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-xs font-semibold text-surface-text dark:text-dark-text">
                    {run.leads_found} leads
                  </p>
                  <p className="text-xs text-surface-text2 dark:text-dark-text2">
                    {formatDuration(run.duration_seconds)}
                  </p>
                </div>
                <span
                  className={cn(
                    'px-2 py-0.5 rounded-full text-xs font-medium',
                    cfg.badge,
                  )}
                >
                  {run.status}
                </span>
              </motion.div>
            )
          })}
        </div>
      )}
    </div>
  )
}
