import { motion } from 'framer-motion'
import { ExternalLink } from 'lucide-react'
import { Link } from 'react-router-dom'
import type { Lead } from '../../lib/api'
import ScoreBadge from '../ui/ScoreBadge'
import StatusChip from '../ui/StatusChip'
import { cn } from '../../lib/utils'

interface Props {
  leads: Lead[]
  className?: string
}

export default function TopLeadsTable({ leads, className }: Props) {
  const top = [...leads]
    .filter((l) => l.score !== null)
    .sort((a, b) => (b.score ?? 0) - (a.score ?? 0))
    .slice(0, 5)

  return (
    <div
      className={cn(
        'rounded-2xl bg-surface dark:bg-dark-surface border border-surface-border dark:border-dark-border overflow-hidden',
        className,
      )}
    >
      <div className="px-6 py-4 border-b border-surface-border dark:border-dark-border flex items-center justify-between">
        <h3 className="text-sm font-semibold text-surface-text dark:text-dark-text">
          Top Leads
        </h3>
        <Link
          to="/app/leads"
          className="text-xs text-brand-600 dark:text-brand-400 hover:underline"
        >
          View all
        </Link>
      </div>

      {top.length === 0 ? (
        <div className="py-12 text-center text-sm text-surface-text2 dark:text-dark-text2">
          No scored leads yet. Run discovery to get started.
        </div>
      ) : (
        <div className="divide-y divide-surface-border dark:divide-dark-border">
          {top.map((lead, i) => (
            <motion.div
              key={lead.id}
              initial={{ opacity: 0, x: -16 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.06 }}
              className="flex items-center gap-4 px-6 py-3 hover:bg-surface-2 dark:hover:bg-dark-surface2 transition-colors"
            >
              <span className="text-xs font-bold text-surface-text2 dark:text-dark-text2 w-4">
                {i + 1}
              </span>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-surface-text dark:text-dark-text truncate">
                  {lead.company_name}
                </p>
                <p className="text-xs text-surface-text2 dark:text-dark-text2 truncate">
                  {lead.location || lead.website || '—'}
                </p>
              </div>
              <ScoreBadge score={lead.score} glow={!!lead.score && lead.score >= 1.5} />
              <StatusChip status={lead.status} />
              {lead.website && (
                <a
                  href={lead.website.startsWith('http') ? lead.website : `https://${lead.website}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={(e) => e.stopPropagation()}
                  className="text-surface-text2 dark:text-dark-text2 hover:text-brand-600 dark:hover:text-brand-400 transition-colors"
                >
                  <ExternalLink size={14} />
                </a>
              )}
            </motion.div>
          ))}
        </div>
      )}
    </div>
  )
}
