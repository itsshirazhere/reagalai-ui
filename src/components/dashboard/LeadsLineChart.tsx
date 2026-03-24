import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Area,
  AreaChart,
} from 'recharts'
import { cn } from '../../lib/utils'
import type { Lead } from '../../lib/api'

interface Props {
  leads: Lead[]
  className?: string
}

function groupByDate(leads: Lead[]): { date: string; count: number }[] {
  const map = new Map<string, number>()
  leads.forEach((l) => {
    const d = new Date(l.collected_at)
    const key = `${d.getMonth() + 1}/${d.getDate()}`
    map.set(key, (map.get(key) ?? 0) + 1)
  })
  return Array.from(map.entries())
    .sort((a, b) => {
      const [am, ad] = a[0].split('/').map(Number)
      const [bm, bd] = b[0].split('/').map(Number)
      return am !== bm ? am - bm : ad - bd
    })
    .slice(-14)
    .map(([date, count]) => ({ date, count }))
}

export default function LeadsLineChart({ leads, className }: Props) {
  const data = groupByDate(leads)

  return (
    <div
      className={cn(
        'p-6 rounded-2xl bg-surface dark:bg-dark-surface border border-surface-border dark:border-dark-border',
        className,
      )}
    >
      <h3 className="text-sm font-semibold text-surface-text dark:text-dark-text mb-4">
        Leads Discovered Over Time
      </h3>
      {data.length === 0 ? (
        <div className="h-48 flex items-center justify-center text-surface-text2 dark:text-dark-text2 text-sm">
          No data yet
        </div>
      ) : (
        <ResponsiveContainer width="100%" height={200}>
          <AreaChart data={data} margin={{ top: 4, right: 4, left: -24, bottom: 0 }}>
            <defs>
              <linearGradient id="colorLeads" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%"  stopColor="#7c3aed" stopOpacity={0.3} />
                <stop offset="95%" stopColor="#7c3aed" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid
              strokeDasharray="3 3"
              stroke="var(--border)"
              opacity={0.5}
            />
            <XAxis
              dataKey="date"
              tick={{ fontSize: 11, fill: 'var(--text2)' }}
              axisLine={false}
              tickLine={false}
            />
            <YAxis
              tick={{ fontSize: 11, fill: 'var(--text2)' }}
              axisLine={false}
              tickLine={false}
              allowDecimals={false}
            />
            <Tooltip
              contentStyle={{
                background: 'var(--surface)',
                border: '1px solid var(--border)',
                borderRadius: '12px',
                fontSize: 12,
              }}
              labelStyle={{ color: 'var(--text)', fontWeight: 600 }}
              itemStyle={{ color: '#7c3aed' }}
            />
            <Area
              type="monotone"
              dataKey="count"
              stroke="#7c3aed"
              strokeWidth={2.5}
              fill="url(#colorLeads)"
              dot={{ fill: '#7c3aed', r: 3 }}
              activeDot={{ r: 5, fill: '#5b21b6' }}
              name="Leads"
            />
          </AreaChart>
        </ResponsiveContainer>
      )}
    </div>
  )
}
