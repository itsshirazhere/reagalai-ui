import { cn } from '../../lib/utils'

interface SkeletonProps {
  className?: string
  lines?: number
  height?: string
}

export function SkeletonLine({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        'rounded-lg shimmer',
        'bg-surface-border dark:bg-dark-border',
        className,
      )}
    />
  )
}

export default function Skeleton({ className, lines = 1, height = 'h-4' }: SkeletonProps) {
  if (lines === 1) {
    return <SkeletonLine className={cn(height, 'w-full', className)} />
  }
  return (
    <div className={cn('flex flex-col gap-2', className)}>
      {Array.from({ length: lines }).map((_, i) => (
        <SkeletonLine
          key={i}
          className={cn(height, i === lines - 1 ? 'w-3/4' : 'w-full')}
        />
      ))}
    </div>
  )
}

export function SkeletonCard({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        'rounded-2xl p-6 border border-surface-border dark:border-dark-border bg-surface dark:bg-dark-surface',
        className,
      )}
    >
      <div className="flex items-center gap-4 mb-4">
        <SkeletonLine className="w-10 h-10 rounded-xl" />
        <div className="flex-1 space-y-2">
          <SkeletonLine className="h-4 w-24" />
          <SkeletonLine className="h-3 w-16" />
        </div>
      </div>
      <SkeletonLine className="h-8 w-32 mb-2" />
      <SkeletonLine className="h-3 w-20" />
    </div>
  )
}

export function SkeletonRow() {
  return (
    <div className="flex items-center gap-4 py-3 px-4">
      <SkeletonLine className="h-4 w-4 rounded" />
      <SkeletonLine className="h-4 flex-1" />
      <SkeletonLine className="h-4 w-24" />
      <SkeletonLine className="h-4 w-16" />
      <SkeletonLine className="h-6 w-16 rounded-full" />
      <SkeletonLine className="h-6 w-16 rounded-full" />
      <SkeletonLine className="h-8 w-16 rounded-lg" />
    </div>
  )
}
