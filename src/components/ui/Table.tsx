import { ChevronUp, ChevronDown, ChevronsUpDown } from 'lucide-react'
import { cn } from '../../lib/utils'
import { SkeletonRow } from './Skeleton'

export interface Column<T> {
  key: string
  header: string
  accessor: (row: T) => React.ReactNode
  sortable?: boolean
  className?: string
  headerClassName?: string
}

interface TableProps<T> {
  columns: Column<T>[]
  data: T[]
  keyExtractor: (row: T) => string
  loading?: boolean
  loadingRows?: number
  sortBy?: string
  sortOrder?: 'asc' | 'desc'
  onSort?: (key: string) => void
  onRowClick?: (row: T) => void
  emptyState?: React.ReactNode
  className?: string
  rowClassName?: (row: T) => string
}

export default function Table<T>({
  columns,
  data,
  keyExtractor,
  loading = false,
  loadingRows = 6,
  sortBy,
  sortOrder,
  onSort,
  onRowClick,
  emptyState,
  className,
  rowClassName,
}: TableProps<T>) {
  return (
    <div className={cn('w-full overflow-x-auto', className)}>
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-surface-border dark:border-dark-border">
            {columns.map((col) => (
              <th
                key={col.key}
                className={cn(
                  'px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider',
                  'text-surface-text2 dark:text-dark-text2',
                  col.sortable && 'cursor-pointer select-none hover:text-surface-text dark:hover:text-dark-text',
                  col.headerClassName,
                )}
                onClick={() => col.sortable && onSort?.(col.key)}
              >
                <div className="flex items-center gap-1">
                  {col.header}
                  {col.sortable && (
                    <span className="text-surface-text2 dark:text-dark-text2">
                      {sortBy === col.key ? (
                        sortOrder === 'asc' ? (
                          <ChevronUp size={14} />
                        ) : (
                          <ChevronDown size={14} />
                        )
                      ) : (
                        <ChevronsUpDown size={14} className="opacity-40" />
                      )}
                    </span>
                  )}
                </div>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {loading ? (
            Array.from({ length: loadingRows }).map((_, i) => (
              <tr key={i} className="border-b border-surface-border/50 dark:border-dark-border/50">
                <td colSpan={columns.length} className="p-0">
                  <SkeletonRow />
                </td>
              </tr>
            ))
          ) : data.length === 0 ? (
            <tr>
              <td colSpan={columns.length}>
                {emptyState || (
                  <div className="py-12 text-center text-surface-text2 dark:text-dark-text2 text-sm">
                    No data to display
                  </div>
                )}
              </td>
            </tr>
          ) : (
            data.map((row) => (
              <tr
                key={keyExtractor(row)}
                onClick={() => onRowClick?.(row)}
                className={cn(
                  'border-b border-surface-border/50 dark:border-dark-border/50',
                  'transition-colors duration-100',
                  'hover:bg-surface-2 dark:hover:bg-dark-surface2',
                  onRowClick && 'cursor-pointer',
                  rowClassName?.(row),
                )}
              >
                {columns.map((col) => (
                  <td
                    key={col.key}
                    className={cn(
                      'px-4 py-3 text-surface-text dark:text-dark-text',
                      col.className,
                    )}
                  >
                    {col.accessor(row)}
                  </td>
                ))}
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  )
}
