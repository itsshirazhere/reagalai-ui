import { useState, useCallback, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { motion } from 'framer-motion'
import {
  Search,
  Download,
  ExternalLink,
  Eye,
  Trash2,
  RefreshCw,
  ChevronLeft,
  ChevronRight,
  Users,
  FolderOpen,
  TrendingUp,
  Star,
} from 'lucide-react'
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from 'recharts'
import {
  getLeads,
  getLeadSignals,
  deleteLead,
  updateLeadStatus,
  exportLeadsCSV,
  getPipelineStats,
  type Lead,
  type LeadQueryParams,
} from '../lib/api'
import { formatDate, formatNumber } from '../lib/utils'
import { useAppStore } from '../store'
import Button from '../components/ui/Button'
import Input from '../components/ui/Input'
import Select from '../components/ui/Select'
import ScoreBadge from '../components/ui/ScoreBadge'
import StatusChip from '../components/ui/StatusChip'
import Drawer from '../components/ui/Drawer'
import EmptyState from '../components/ui/EmptyState'
import { SkeletonRow } from '../components/ui/Skeleton'
import { useToast } from '../components/ui/Toast'
import Badge from '../components/ui/Badge'

const STATUS_OPTIONS = [
  { value: '', label: 'All statuses' },
  { value: 'new', label: 'New' },
  { value: 'scored', label: 'Scored' },
  { value: 'exported', label: 'Exported' },
  { value: 'contacted', label: 'Contacted' },
]

const SORT_OPTIONS = [
  { value: 'collected_at', label: 'Date Added' },
  { value: 'score', label: 'Score' },
  { value: 'company_name', label: 'Company' },
]

const SOURCE_CHIPS = ['all', 'google_maps', 'osm']
const STATUS_CHIPS = ['all', 'new', 'scored', 'exported', 'contacted']

const SCORE_RANGES = [
  { label: '0–0.5', min: 0, max: 0.5, color: '#f43f5e' },
  { label: '0.5–1.0', min: 0.5, max: 1.0, color: '#f59e0b' },
  { label: '1.0–1.5', min: 1.0, max: 1.5, color: '#3b82f6' },
  { label: '1.5–2.0', min: 1.5, max: 2.0, color: '#10b981' },
]

function StatCard({
  icon,
  label,
  value,
  sub,
}: {
  icon: React.ReactNode
  label: string
  value: string | number
  sub?: string
}) {
  return (
    <div className="flex items-center gap-3 p-4 rounded-2xl bg-surface dark:bg-dark-surface border border-surface-border dark:border-dark-border">
      <div className="w-9 h-9 rounded-xl bg-brand-100 dark:bg-brand-900/30 flex items-center justify-center text-brand-600 dark:text-brand-400 flex-shrink-0">
        {icon}
      </div>
      <div className="min-w-0">
        <p className="text-[10px] font-semibold uppercase tracking-wide text-surface-text2 dark:text-dark-text2 truncate">
          {label}
        </p>
        <p className="text-xl font-bold text-surface-text dark:text-dark-text leading-tight">
          {value}
        </p>
        {sub && (
          <p className="text-[10px] text-surface-text2 dark:text-dark-text2">{sub}</p>
        )}
      </div>
    </div>
  )
}

function LeadDetailDrawer({
  lead,
  onClose,
  onStatusChange,
}: {
  lead: Lead | null
  onClose: () => void
  onStatusChange: (id: string, status: Lead['status']) => void
}) {
  if (!lead) return null

  return (
    <Drawer isOpen={!!lead} onClose={onClose} title="Lead Details" width="w-[520px]">
      <div className="p-6 space-y-6">
        {/* Company */}
        <div>
          <div className="flex items-start justify-between gap-4 mb-3">
            <div>
              <h2 className="text-xl font-bold text-surface-text dark:text-dark-text">
                {lead.company_name}
              </h2>
              {lead.location && (
                <p className="text-sm text-surface-text2 dark:text-dark-text2 mt-0.5">
                  {lead.location}
                </p>
              )}
            </div>
            <ScoreBadge score={lead.score} showLabel glow={!!lead.score && lead.score >= 1.5} />
          </div>
          <StatusChip status={lead.status} />
        </div>

        {/* Details grid */}
        <div className="grid grid-cols-2 gap-4">
          {[
            { label: 'Website', value: lead.website },
            { label: 'Phone', value: lead.phone },
            { label: 'Contact', value: lead.contact_name },
            { label: 'Source', value: lead.source },
            { label: 'Added', value: formatDate(lead.collected_at) },
            { label: 'LinkedIn', value: lead.contact_linkedin },
          ].map(({ label, value }) =>
            value ? (
              <div key={label}>
                <p className="text-xs font-medium text-surface-text2 dark:text-dark-text2 mb-1">
                  {label}
                </p>
                <p className="text-sm text-surface-text dark:text-dark-text font-medium break-all">
                  {label === 'Website' ? (
                    <a
                      href={value.startsWith('http') ? value : `https://${value}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-brand-600 dark:text-brand-400 hover:underline flex items-center gap-1"
                    >
                      {value}
                      <ExternalLink size={12} />
                    </a>
                  ) : (
                    value
                  )}
                </p>
              </div>
            ) : null,
          )}
        </div>

        {/* Description from raw_data */}
        {lead.fit_reason && (
          <div>
            <p className="text-xs font-medium text-surface-text2 dark:text-dark-text2 mb-2">
              AI Fit Reason
            </p>
            <p className="text-sm text-surface-text dark:text-dark-text bg-surface-2 dark:bg-dark-surface2 rounded-xl p-3 leading-relaxed">
              {lead.fit_reason}
            </p>
          </div>
        )}

        {/* Signals */}
        {lead.signals.length > 0 && (
          <div>
            <p className="text-xs font-medium text-surface-text2 dark:text-dark-text2 mb-2">
              Signals
            </p>
            <div className="flex flex-wrap gap-2">
              {lead.signals.map((s) => (
                <Badge key={s} color="purple">
                  {s}
                </Badge>
              ))}
            </div>
          </div>
        )}

        {/* Status change */}
        <div>
          <p className="text-xs font-medium text-surface-text2 dark:text-dark-text2 mb-2">
            Update Status
          </p>
          <div className="flex gap-2 flex-wrap">
            {(['new', 'scored', 'exported', 'contacted'] as Lead['status'][]).map((s) => (
              <Button
                key={s}
                size="sm"
                variant={lead.status === s ? 'primary' : 'outline'}
                onClick={() => onStatusChange(lead.id, s)}
              >
                {s}
              </Button>
            ))}
          </div>
        </div>
      </div>
    </Drawer>
  )
}

export default function Leads() {
  const toast = useToast()
  const queryClient = useQueryClient()
  const navigate = useNavigate()
  const { activeProjectId } = useAppStore()

  const [params, setParams] = useState<LeadQueryParams>({
    page: 1,
    page_size: 25,
    sort_by: 'collected_at',
    order: 'desc',
  })
  const [selectedLead, setSelectedLead] = useState<Lead | null>(null)
  const [searchInput, setSearchInput] = useState('')
  const [sourceFilter, setSourceFilter] = useState('all')
  const [statusFilter, setStatusFilter] = useState('all')
  const [signalFilter, setSignalFilter] = useState<string | null>(null)

  // Compute final params (merge project_id + chip filters)
  const effectiveParams: LeadQueryParams = {
    ...params,
    ...(activeProjectId ? { project_id: activeProjectId } : {}),
    ...(sourceFilter !== 'all' ? { source: sourceFilter } : {}),
    ...(statusFilter !== 'all' ? { status: statusFilter } : {}),
    ...(signalFilter ? { signal: signalFilter } : {}),
  }

  // Reset signal filter when project changes (signals differ per project)
  useEffect(() => {
    setSignalFilter(null)
  }, [activeProjectId])

  const { data, isLoading, refetch } = useQuery({
    queryKey: ['leads', effectiveParams],
    queryFn: () => getLeads(effectiveParams),
    placeholderData: (prev) => prev,
  })

  const { data: stats } = useQuery({
    queryKey: ['pipeline-stats', activeProjectId],
    queryFn: () => getPipelineStats(activeProjectId ?? undefined),
    staleTime: 30_000,
  })

  const { data: availableSignals = [] } = useQuery({
    queryKey: ['lead-signals', activeProjectId],
    queryFn: () => getLeadSignals(activeProjectId ?? undefined),
    staleTime: 60_000,
    enabled: !!activeProjectId,
  })

  const deleteMut = useMutation({
    mutationFn: deleteLead,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['leads'] })
      toast.success('Lead deleted')
    },
    onError: () => toast.error('Failed to delete lead'),
  })

  const statusMut = useMutation({
    mutationFn: ({ id, status }: { id: string; status: Lead['status'] }) =>
      updateLeadStatus(id, status),
    onSuccess: (updated) => {
      queryClient.invalidateQueries({ queryKey: ['leads'] })
      setSelectedLead(updated)
      toast.success('Status updated')
    },
    onError: () => toast.error('Failed to update status'),
  })

  const handleSearch = useCallback(() => {
    setParams((p) => ({ ...p, search: searchInput, page: 1 }))
  }, [searchInput])

  const handleSort = useCallback((key: string) => {
    setParams((p) => ({
      ...p,
      sort_by: key,
      order: p.sort_by === key && p.order === 'desc' ? 'asc' : 'desc',
    }))
  }, [])

  const leads = data?.items ?? []
  const total = data?.total ?? 0
  const pages = data?.pages ?? 1

  // Build score distribution data for chart
  const scoreDistData = SCORE_RANGES.map(({ label, min, max, color }) => ({
    label,
    count: leads.filter(
      (l) => l.score !== null && l.score >= min && l.score < max,
    ).length,
    color,
  }))

  // No project selected state
  if (!activeProjectId) {
    return (
      <div className="p-6">
        <EmptyState
          icon={<FolderOpen size={28} />}
          title="No project selected"
          description="Select or create a project to view its leads."
          action={{ label: 'Go to Projects', onClick: () => navigate('/app/projects') }}
        />
      </div>
    )
  }

  return (
    <div className="p-6 space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-bold text-surface-text dark:text-dark-text">
            Leads
          </h2>
          <p className="text-sm text-surface-text2 dark:text-dark-text2">
            {total > 0 ? `${formatNumber(total)} leads found` : 'No leads yet'}
          </p>
        </div>
        <div className="flex gap-2">
          <Button
            variant="outline"
            size="sm"
            leftIcon={<RefreshCw size={14} />}
            onClick={() => refetch()}
          >
            Refresh
          </Button>
          <Button
            variant="secondary"
            size="sm"
            leftIcon={<Download size={14} />}
            onClick={() =>
              exportLeadsCSV({ status: statusFilter !== 'all' ? statusFilter : undefined })
            }
          >
            Export CSV
          </Button>
        </div>
      </div>

      {/* Stats row */}
      {stats && (
        <div className="grid grid-cols-3 gap-3">
          <StatCard
            icon={<Users size={16} />}
            label="Total Leads"
            value={formatNumber(stats.total_leads)}
          />
          <StatCard
            icon={<TrendingUp size={16} />}
            label="Avg Score"
            value={stats.avg_score !== null ? stats.avg_score.toFixed(2) : '—'}
          />
          <StatCard
            icon={<Star size={16} />}
            label="High Quality"
            value={stats.high_score_leads}
            sub="score ≥ 1.5"
          />
        </div>
      )}

      {/* Score distribution chart */}
      {leads.length > 0 && (
        <div className="p-4 rounded-2xl bg-surface dark:bg-dark-surface border border-surface-border dark:border-dark-border">
          <p className="text-xs font-semibold text-surface-text2 dark:text-dark-text2 uppercase tracking-wide mb-3">
            Score Distribution
          </p>
          <ResponsiveContainer width="100%" height={80}>
            <BarChart data={scoreDistData} layout="vertical" barSize={14}>
              <XAxis type="number" hide />
              <YAxis
                dataKey="label"
                type="category"
                width={60}
                tick={{ fontSize: 10, fill: 'currentColor' }}
                className="text-surface-text2 dark:text-dark-text2"
              />
              <Tooltip
                contentStyle={{ fontSize: 11, borderRadius: 8 }}
                formatter={(val) => [`${val} leads`, 'Count']}
              />
              <Bar dataKey="count" radius={[0, 4, 4, 0]}>
                {scoreDistData.map((entry, i) => (
                  <Cell key={i} fill={entry.color} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}

      {/* Filter chips */}
      <div className="flex flex-wrap gap-4">
        {/* Source chips */}
        <div className="flex items-center gap-1.5 flex-wrap">
          <span className="text-xs text-surface-text2 dark:text-dark-text2 font-medium">Source:</span>
          {SOURCE_CHIPS.map((s) => (
            <button
              key={s}
              onClick={() => setSourceFilter(s)}
              className={`px-3 py-1 rounded-full text-xs font-medium transition-all ${
                sourceFilter === s
                  ? 'bg-brand-600 text-white'
                  : 'bg-surface-2 dark:bg-dark-surface2 text-surface-text2 dark:text-dark-text2 hover:bg-surface-border dark:hover:bg-dark-border'
              }`}
            >
              {s === 'all' ? 'All' : s}
            </button>
          ))}
        </div>

        {/* Status chips */}
        <div className="flex items-center gap-1.5 flex-wrap">
          <span className="text-xs text-surface-text2 dark:text-dark-text2 font-medium">Status:</span>
          {STATUS_CHIPS.map((s) => (
            <button
              key={s}
              onClick={() => setStatusFilter(s)}
              className={`px-3 py-1 rounded-full text-xs font-medium transition-all capitalize ${
                statusFilter === s
                  ? 'bg-brand-600 text-white'
                  : 'bg-surface-2 dark:bg-dark-surface2 text-surface-text2 dark:text-dark-text2 hover:bg-surface-border dark:hover:bg-dark-border'
              }`}
            >
              {s === 'all' ? 'All' : s}
            </button>
          ))}
        </div>

        {/* Signal chips — only shown when there are signals in the data */}
        {availableSignals.length > 0 && (
          <div className="flex items-center gap-1.5 flex-wrap w-full">
            <span className="text-xs text-surface-text2 dark:text-dark-text2 font-medium">Signal:</span>
            <button
              onClick={() => setSignalFilter(null)}
              className={`px-3 py-1 rounded-full text-xs font-medium transition-all ${
                signalFilter === null
                  ? 'bg-brand-600 text-white'
                  : 'bg-surface-2 dark:bg-dark-surface2 text-surface-text2 dark:text-dark-text2 hover:bg-surface-border dark:hover:bg-dark-border'
              }`}
            >
              All
            </button>
            {availableSignals.map((sig) => (
              <button
                key={sig}
                onClick={() => setSignalFilter(signalFilter === sig ? null : sig)}
                className={`px-3 py-1 rounded-full text-xs font-medium transition-all ${
                  signalFilter === sig
                    ? 'bg-violet-600 text-white'
                    : 'bg-violet-50 dark:bg-violet-900/20 text-violet-700 dark:text-violet-400 border border-violet-200 dark:border-violet-800 hover:bg-violet-100 dark:hover:bg-violet-900/40'
                }`}
              >
                {sig}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Search + sort */}
      <div className="flex flex-wrap gap-3 p-4 rounded-2xl bg-surface dark:bg-dark-surface border border-surface-border dark:border-dark-border">
        <div className="flex-1 min-w-48">
          <Input
            placeholder="Search company or location…"
            leftIcon={<Search size={14} />}
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
          />
        </div>
        <div className="w-36">
          <Select
            options={SORT_OPTIONS}
            value={params.sort_by ?? 'collected_at'}
            onChange={(e) =>
              setParams((p) => ({ ...p, sort_by: e.target.value, page: 1 }))
            }
          />
        </div>
        <Button size="sm" onClick={handleSearch}>
          Search
        </Button>
      </div>

      {/* Table */}
      <div className="rounded-2xl bg-surface dark:bg-dark-surface border border-surface-border dark:border-dark-border overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-surface-border dark:border-dark-border">
                {[
                  { key: 'company_name', label: 'Company' },
                  { key: 'website', label: 'Website' },
                  { key: 'location', label: 'Location' },
                  { key: 'score', label: 'Score' },
                  { key: 'status', label: 'Status' },
                  { key: 'signals', label: 'Signals' },
                  { key: 'actions', label: '' },
                ].map((col) => (
                  <th
                    key={col.key}
                    onClick={() =>
                      col.key !== 'actions' &&
                      col.key !== 'signals' &&
                      col.key !== 'website' &&
                      handleSort(col.key)
                    }
                    className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-surface-text2 dark:text-dark-text2 cursor-pointer hover:text-surface-text dark:hover:text-dark-text"
                  >
                    {col.label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                Array.from({ length: 8 }).map((_, i) => (
                  <tr key={i} className="border-b border-surface-border/40 dark:border-dark-border/40">
                    <td colSpan={7}>
                      <SkeletonRow />
                    </td>
                  </tr>
                ))
              ) : leads.length === 0 ? (
                <tr>
                  <td colSpan={7}>
                    <EmptyState
                      icon={<Users size={28} />}
                      title="No leads found"
                      description="Try adjusting your filters or run a new discovery pipeline."
                    />
                  </td>
                </tr>
              ) : (
                leads.map((lead, i) => (
                  <motion.tr
                    key={lead.id}
                    initial={{ opacity: 0, x: -8 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.03 }}
                    className="border-b border-surface-border/40 dark:border-dark-border/40 hover:bg-surface-2 dark:hover:bg-dark-surface2 transition-colors cursor-pointer"
                    onClick={() => setSelectedLead(lead)}
                  >
                    <td className="px-4 py-3 font-medium text-surface-text dark:text-dark-text max-w-[200px] truncate">
                      {lead.company_name}
                    </td>
                    <td className="px-4 py-3 text-surface-text2 dark:text-dark-text2 max-w-[160px] truncate">
                      {lead.website ? (
                        <a
                          href={
                            lead.website.startsWith('http')
                              ? lead.website
                              : `https://${lead.website}`
                          }
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={(e) => e.stopPropagation()}
                          className="text-brand-600 dark:text-brand-400 hover:underline flex items-center gap-1"
                        >
                          <span className="truncate">{lead.website}</span>
                          <ExternalLink size={11} className="flex-shrink-0" />
                        </a>
                      ) : (
                        '—'
                      )}
                    </td>
                    <td className="px-4 py-3 text-surface-text2 dark:text-dark-text2 max-w-[160px] truncate">
                      {lead.location || '—'}
                    </td>
                    <td className="px-4 py-3">
                      <ScoreBadge
                        score={lead.score}
                        glow={!!lead.score && lead.score >= 1.5}
                      />
                    </td>
                    <td className="px-4 py-3">
                      <StatusChip status={lead.status} />
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex gap-1 flex-wrap max-w-[140px]">
                        {lead.signals.slice(0, 2).map((s) => (
                          <Badge key={s} color="purple" className="text-[10px] px-1.5">
                            {s}
                          </Badge>
                        ))}
                        {lead.signals.length > 2 && (
                          <Badge color="gray" className="text-[10px] px-1.5">
                            +{lead.signals.length - 2}
                          </Badge>
                        )}
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
                        <button
                          onClick={() => setSelectedLead(lead)}
                          className="p-1.5 rounded-lg text-surface-text2 dark:text-dark-text2 hover:text-brand-600 dark:hover:text-brand-400 hover:bg-surface-2 dark:hover:bg-dark-surface2 transition-colors"
                          title="View details"
                        >
                          <Eye size={14} />
                        </button>
                        <button
                          onClick={() => {
                            if (confirm('Delete this lead?')) {
                              deleteMut.mutate(lead.id)
                            }
                          }}
                          className="p-1.5 rounded-lg text-surface-text2 dark:text-dark-text2 hover:text-danger-light hover:bg-rose-50 dark:hover:bg-rose-900/20 transition-colors"
                          title="Delete"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </td>
                  </motion.tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {pages > 1 && (
          <div className="flex items-center justify-between px-6 py-3 border-t border-surface-border dark:border-dark-border">
            <span className="text-xs text-surface-text2 dark:text-dark-text2">
              Page {params.page} of {pages}
            </span>
            <div className="flex gap-2">
              <Button
                size="sm"
                variant="outline"
                disabled={(params.page ?? 1) <= 1}
                leftIcon={<ChevronLeft size={14} />}
                onClick={() => setParams((p) => ({ ...p, page: (p.page ?? 1) - 1 }))}
              >
                Prev
              </Button>
              <Button
                size="sm"
                variant="outline"
                disabled={(params.page ?? 1) >= pages}
                rightIcon={<ChevronRight size={14} />}
                onClick={() => setParams((p) => ({ ...p, page: (p.page ?? 1) + 1 }))}
              >
                Next
              </Button>
            </div>
          </div>
        )}
      </div>

      {/* Lead detail drawer */}
      <LeadDetailDrawer
        lead={selectedLead}
        onClose={() => setSelectedLead(null)}
        onStatusChange={(id, status) => statusMut.mutate({ id, status })}
      />
    </div>
  )
}
