import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
} from 'recharts'
import { cn } from '../../lib/utils'

interface Props {
  data: Record<string, number>
  className?: string
}

const STATUS_COLORS: Record<string, string> = {
  new:       '#7c3aed',
  scored:    '#3b82f6',
  exported:  '#10b981',
  contacted: '#f59e0b',
  unknown:   '#64748b',
}

export default function StatusDonutChart({ data, className }: Props) {
  const chartData = Object.entries(data).map(([status, count]) => ({
    name: status.charAt(0).toUpperCase() + status.slice(1),
    value: count,
    color: STATUS_COLORS[status] ?? STATUS_COLORS.unknown,
  }))

  const total = chartData.reduce((s, d) => s + d.value, 0)

  return (
    <div
      className={cn(
        'p-6 rounded-2xl bg-surface dark:bg-dark-surface border border-surface-border dark:border-dark-border',
        className,
      )}
    >
      <h3 className="text-sm font-semibold text-surface-text dark:text-dark-text mb-4">
        Leads by Status
      </h3>
      {total === 0 ? (
        <div className="h-48 flex items-center justify-center text-surface-text2 dark:text-dark-text2 text-sm">
          No data yet
        </div>
      ) : (
        <div className="relative">
          <ResponsiveContainer width="100%" height={200}>
            <PieChart>
              <Pie
                data={chartData}
                cx="50%"
                cy="50%"
                innerRadius={55}
                outerRadius={80}
                paddingAngle={3}
                dataKey="value"
              >
                {chartData.map((entry) => (
                  <Cell key={entry.name} fill={entry.color} strokeWidth={0} />
                ))}
              </Pie>
              <Tooltip
                contentStyle={{
                  background: 'var(--surface)',
                  border: '1px solid var(--border)',
                  borderRadius: '12px',
                  fontSize: 12,
                }}
                formatter={(value: number) => [value, 'leads']}
              />
              <Legend
                iconType="circle"
                iconSize={8}
                wrapperStyle={{ fontSize: 12, color: 'var(--text2)' }}
              />
            </PieChart>
          </ResponsiveContainer>
          {/* Center total */}
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-[calc(50%+10px)] text-center pointer-events-none">
            <div className="text-2xl font-extrabold text-surface-text dark:text-dark-text">
              {total}
            </div>
            <div className="text-xs text-surface-text2 dark:text-dark-text2">total</div>
          </div>
        </div>
      )}
    </div>
  )
}
