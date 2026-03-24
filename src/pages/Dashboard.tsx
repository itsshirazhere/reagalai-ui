import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import { Users, TrendingUp, Download, Star, PlayCircle } from 'lucide-react'
import { getLeads, getPipelineHistory, getPipelineStats } from '../lib/api'
import { formatDate, formatNumber } from '../lib/utils'
import StatsCard from '../components/dashboard/StatsCard'
import LeadsLineChart from '../components/dashboard/LeadsLineChart'
import StatusDonutChart from '../components/dashboard/StatusDonutChart'
import TopLeadsTable from '../components/dashboard/TopLeadsTable'
import RecentRuns from '../components/dashboard/RecentRuns'
import Button from '../components/ui/Button'

export default function Dashboard() {
  const now = new Date()
  const hour = now.getHours()
  const greeting =
    hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening'

  const { data: statsData, isLoading: statsLoading } = useQuery<import('../lib/api').PipelineStats>({
    queryKey: ['pipeline-stats'],
    queryFn: () => getPipelineStats(),
    refetchInterval: 30_000,
  })

  const { data: leadsData, isLoading: leadsLoading } = useQuery({
    queryKey: ['leads', { page_size: 200 }],
    queryFn: () => getLeads({ page_size: 200 }),
  })

  const { data: historyData, isLoading: historyLoading } = useQuery({
    queryKey: ['pipeline-history'],
    queryFn: getPipelineHistory,
    refetchInterval: 15_000,
  })

  const leads = leadsData?.items ?? []
  const stats = statsData
  const runs = historyData?.runs ?? []

  return (
    <div className="p-6 space-y-6">
      {/* Greeting */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-surface-text dark:text-dark-text">
            {greeting}, Admin 👋
          </h1>
          <p className="text-sm text-surface-text2 dark:text-dark-text2 mt-0.5">
            {formatDate(now)} · Here's what's happening with your leads.
          </p>
        </div>
        <Link to="/app/discovery">
          <Button leftIcon={<PlayCircle size={16} />}>Run Discovery</Button>
        </Link>
      </div>

      {/* Stats row */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatsCard
          icon={<Users size={18} />}
          label="Total Leads"
          value={stats ? formatNumber(stats.total_leads) : '—'}
          iconBg="from-brand-500 to-brand-700"
          loading={statsLoading}
        />
        <StatsCard
          icon={<Star size={18} />}
          label="High Score Leads"
          value={stats ? formatNumber(stats.high_score_leads) : '—'}
          iconBg="from-emerald-500 to-emerald-700"
          loading={statsLoading}
          trendLabel="Score ≥ 1.5"
        />
        <StatsCard
          icon={<TrendingUp size={18} />}
          label="Avg Score"
          value={stats?.avg_score != null ? stats.avg_score.toFixed(2) : '—'}
          iconBg="from-blue-500 to-blue-700"
          loading={statsLoading}
        />
        <StatsCard
          icon={<Download size={18} />}
          label="Exported"
          value={stats ? formatNumber(stats.by_status?.exported ?? 0) : '—'}
          iconBg="from-amber-500 to-amber-700"
          loading={statsLoading}
        />
      </div>

      {/* Charts row */}
      <div className="grid lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2">
          <LeadsLineChart leads={leads} />
        </div>
        <StatusDonutChart data={stats?.by_status ?? {}} />
      </div>

      {/* Bottom row */}
      <div className="grid lg:grid-cols-2 gap-4">
        <TopLeadsTable leads={leads} />
        <RecentRuns runs={runs} />
      </div>
    </div>
  )
}
