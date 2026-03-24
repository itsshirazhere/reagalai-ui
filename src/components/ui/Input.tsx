import { forwardRef } from 'react'
import { cn } from '../../lib/utils'

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string
  error?: string
  hint?: string
  leftIcon?: React.ReactNode
  rightIcon?: React.ReactNode
}

const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ label, error, hint, leftIcon, rightIcon, className, id, ...props }, ref) => {
    const inputId = id || label?.toLowerCase().replace(/\s+/g, '-')

    return (
      <div className="flex flex-col gap-1.5">
        {label && (
          <label
            htmlFor={inputId}
            className="text-sm font-medium text-surface-text dark:text-dark-text"
          >
            {label}
          </label>
        )}
        <div className="relative">
          {leftIcon && (
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-surface-text2 dark:text-dark-text2">
              {leftIcon}
            </span>
          )}
          <input
            ref={ref}
            id={inputId}
            className={cn(
              'w-full rounded-xl border bg-surface dark:bg-dark-surface',
              'text-surface-text dark:text-dark-text',
              'placeholder:text-surface-text2 dark:placeholder:text-dark-text2',
              'border-surface-border dark:border-dark-border',
              'px-3 py-2 text-sm',
              'transition-all duration-200',
              'focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent',
              error && 'border-danger-light focus:ring-danger-light',
              leftIcon && 'pl-10',
              rightIcon && 'pr-10',
              className,
            )}
            {...props}
          />
          {rightIcon && (
            <span className="absolute right-3 top-1/2 -translate-y-1/2 text-surface-text2 dark:text-dark-text2">
              {rightIcon}
            </span>
          )}
        </div>
        {error && <p className="text-xs text-danger-light">{error}</p>}
        {hint && !error && <p className="text-xs text-surface-text2 dark:text-dark-text2">{hint}</p>}
      </div>
    )
  },
)

Input.displayName = 'Input'
export default Input
