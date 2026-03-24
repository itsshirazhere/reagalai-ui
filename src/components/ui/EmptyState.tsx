import { cn } from '../../lib/utils'
import Button from './Button'

interface EmptyStateProps {
  icon?: React.ReactNode
  title: string
  description?: string
  action?: {
    label: string
    onClick: () => void
  }
  className?: string
}

export default function EmptyState({
  icon,
  title,
  description,
  action,
  className,
}: EmptyStateProps) {
  return (
    <div
      className={cn(
        'flex flex-col items-center justify-center py-16 px-8 text-center',
        className,
      )}
    >
      {icon && (
        <div className="w-16 h-16 rounded-2xl bg-surface-2 dark:bg-dark-surface2 flex items-center justify-center mb-4 text-brand-500">
          {icon}
        </div>
      )}
      <h3 className="text-base font-semibold text-surface-text dark:text-dark-text mb-1">
        {title}
      </h3>
      {description && (
        <p className="text-sm text-surface-text2 dark:text-dark-text2 max-w-xs">
          {description}
        </p>
      )}
      {action && (
        <div className="mt-4">
          <Button size="sm" onClick={action.onClick}>
            {action.label}
          </Button>
        </div>
      )}
    </div>
  )
}
