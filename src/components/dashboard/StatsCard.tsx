import { motion } from 'framer-motion'
import { TrendingUp, TrendingDown } from 'lucide-react'
import { cn } from '../../lib/utils'
import { SkeletonCard } from '../ui/Skeleton'

interface StatsCardProps {
  icon: React.ReactNode
  label: string
  value: string | number
  trend?: number
  trendLabel?: string
  iconBg?: string
  loading?: boolean
  className?: string
}

export default function StatsCard({
  icon,
  label,
  value,
  trend,
  trendLabel,
  iconBg = 'from-brand-500 to-brand-700',
  loading = false,
  className,
}: StatsCardProps) {
  if (loading) return <SkeletonCard className={className} />

  const isPositive = trend !== undefined && trend >= 0

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -2 }}
      className={cn(
        'p-6 rounded-2xl bg-surface dark:bg-dark-surface',
        'border border-surface-border dark:border-dark-border',
        'transition-shadow duration-200 hover:shadow-brand',
        className,
      )}
    >
      <div className="flex items-start justify-between mb-4">
        <div
          className={cn(
            'w-10 h-10 rounded-xl flex items-center justify-center',
            'bg-gradient-to-br text-white',
            iconBg,
          )}
        >
          {icon}
        </div>
        {trend !== undefined && (
          <div
            className={cn(
              'flex items-center gap-1 text-xs font-medium px-2 py-1 rounded-lg',
              isPositive
                ? 'bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-300'
                : 'bg-rose-100 dark:bg-rose-900/30 text-rose-700 dark:text-rose-300',
            )}
          >
            {isPositive ? <TrendingUp size={12} /> : <TrendingDown size={12} />}
            {Math.abs(trend)}%
          </div>
        )}
      </div>
      <div className="text-2xl font-extrabold text-surface-text dark:text-dark-text mb-1">
        {value}
      </div>
      <div className="text-sm text-surface-text2 dark:text-dark-text2">{label}</div>
      {trendLabel && (
        <div className="text-xs text-surface-text2 dark:text-dark-text2 mt-1">{trendLabel}</div>
      )}
    </motion.div>
  )
}
