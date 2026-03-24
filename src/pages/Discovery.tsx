import { useState, useEffect } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { motion, AnimatePresence } from 'framer-motion'
import {
  PlayCircle,
  Settings2,
  Sliders,
  FileOutput,
  Cpu,
  AlertCircle,
  Map,
  Globe,
  CheckCircle2,
  XCircle,
  ChevronDown,
  ChevronUp,
  Info,
  KeyRound,
} from 'lucide-react'
import {
  getAllSourcesConfig,
  updateSourceConfig,
  getFiltersConfig,
  getOutputConfig,
  runPipeline,
  getPipelineStats,
  type SourceConfig,
  type AllSourcesConfig,
} from '../lib/api'
import Button from '../components/ui/Button'
import Input from '../components/ui/Input'
import Select from '../components/ui/Select'
import Toggle from '../components/ui/Toggle'
import Slider from '../components/ui/Slider'
import Card from '../components/ui/Card'
import { useToast } from '../components/ui/Toast'
import { formatNumber, cn } from '../lib/utils'

// ─── Source metadata ───────────────────────────────────────────────────────

interface SourceMeta {
  id: string
  label: string
  description: string
  icon: React.ReactNode
  color: string
  requiresKey: boolean
  keyLabel: string
  keyHint: string
  hasWebsite: boolean
  note?: string
}

const SOURCE_META: SourceMeta[] = [
  {
    id: 'google_maps',
    label: 'Google Maps',
    description: 'Official Google Places API — name, website, phone, address, rating, reviews, hours, coordinates, postcode, description and more.',
    icon: <Map size={18} />,
    color: 'text-blue-500',
    requiresKey: true,
    keyLabel: 'Google Places API Key',
    keyHint: 'Set GOOGLE_PLACES_API_KEY in your .env file',
    hasWebsite: true,
  },
  {
    id: 'osm',
    label: 'OpenStreetMap',
    description: 'Free, community-maintained business data — name, website, phone, email, social links, address, hours, Companies House ref and more.',
    icon: <Globe size={18} />,
    color: 'text-emerald-500',
    requiresKey: false,
    keyLabel: '',
    keyHint: '',
    hasWebsite: true,
    note: 'OSM data quality varies by location. UK/EU cities are generally well-mapped. Businesses that self-listed a website are included automatically.',
  },
]

// ─── Source Config Panel ───────────────────────────────────────────────────

interface SourcePanelProps {
  meta: SourceMeta
  config: SourceConfig | undefined
  onSave: (updated: SourceConfig) => void
  saving: boolean
}

function SourcePanel({ meta, config, onSave, saving }: SourcePanelProps) {
  const [expanded, setExpanded] = useState(false)
  const [localCfg, setLocalCfg] = useState<SourceConfig | null>(null)

  useEffect(() => {
    if (config) setLocalCfg(config)
  }, [config])

  if (!localCfg) {
    return (
      <div className="rounded-2xl border border-surface-border dark:border-dark-border bg-surface dark:bg-dark-surface p-4 animate-pulse h-20" />
    )
  }

  const toggleEnabled = () => {
    const updated = { ...localCfg, enabled: !localCfg.enabled }
    setLocalCfg(updated)
    onSave(updated)
  }

  const updateQuery = (field: string, value: string | number) => {
    setLocalCfg(prev => prev ? {
      ...prev,
      query: { ...prev.query, [field]: value },
    } : prev)
  }

  const handleBlurSave = () => {
    if (localCfg) onSave(localCfg)
  }

  return (
    <motion.div
      layout
      className={cn(
        'rounded-2xl border transition-colors duration-200',
        localCfg.enabled
          ? 'border-brand-300 dark:border-brand-700 bg-surface dark:bg-dark-surface'
          : 'border-surface-border dark:border-dark-border bg-surface dark:bg-dark-surface opacity-80',
      )}
    >
      {/* Header row */}
      <div className="flex items-center gap-3 p-4">
        <div className={cn('flex-shrink-0', meta.color)}>{meta.icon}</div>

        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <span className="text-sm font-semibold text-surface-text dark:text-dark-text">
              {meta.label}
            </span>
            {/* Key status badge */}
            {meta.requiresKey && (
              <span className={cn(
                'flex items-center gap-1 text-xs px-1.5 py-0.5 rounded-full',
                'bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-300',
              )}>
                <KeyRound size={10} />
                API Key Required
              </span>
            )}
            {!meta.requiresKey && (
              <span className="flex items-center gap-1 text-xs px-1.5 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-300">
                <CheckCircle2 size={10} />
                Free
              </span>
            )}
            {/* Website availability */}
            {!meta.hasWebsite && (
              <span className="flex items-center gap-1 text-xs px-1.5 py-0.5 rounded-full bg-rose-100 dark:bg-rose-900/30 text-rose-600 dark:text-rose-400">
                <XCircle size={10} />
                No website field
              </span>
            )}
          </div>
          <p className="text-xs text-surface-text2 dark:text-dark-text2 mt-0.5 truncate">
            {meta.description}
          </p>
        </div>

        <div className="flex items-center gap-2 flex-shrink-0">
          <Toggle
            checked={localCfg.enabled}
            onChange={toggleEnabled}
            label=""
          />
          <button
            onClick={() => setExpanded(v => !v)}
            className="p-1.5 rounded-lg hover:bg-surface-2 dark:hover:bg-dark-surface2 text-surface-text2 dark:text-dark-text2 transition-colors"
          >
            {expanded ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
          </button>
        </div>
      </div>

      {/* Expanded config */}
      <AnimatePresence>
        {expanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden"
          >
            <div className="border-t border-surface-border dark:border-dark-border px-4 pb-4 pt-3 space-y-3">
              {/* Warning note */}
              {meta.note && (
                <div className="flex items-start gap-2 p-2.5 rounded-xl bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800">
                  <Info size={13} className="text-amber-600 dark:text-amber-400 flex-shrink-0 mt-0.5" />
                  <p className="text-xs text-amber-700 dark:text-amber-300">{meta.note}</p>
                </div>
              )}

              {/* API key info */}
              {meta.requiresKey && (
                <div className="flex items-start gap-2 p-2.5 rounded-xl bg-surface-2 dark:bg-dark-surface2">
                  <KeyRound size={13} className="text-surface-text2 dark:text-dark-text2 flex-shrink-0 mt-0.5" />
                  <div>
                    <p className="text-xs font-medium text-surface-text dark:text-dark-text">{meta.keyLabel}</p>
                    <p className="text-xs text-surface-text2 dark:text-dark-text2 mt-0.5">{meta.keyHint}</p>
                  </div>
                </div>
              )}

              <div className="grid grid-cols-2 gap-3">
                <div className="col-span-2">
                  <Input
                    label="Category / Business Type"
                    placeholder="e.g. web design agency"
                    value={localCfg.query.category}
                    onChange={e => updateQuery('category', e.target.value)}
                    onBlur={handleBlurSave}
                  />
                </div>
                <div className="col-span-2">
                  <Input
                    label="Location"
                    placeholder="e.g. Manchester, UK"
                    value={localCfg.query.location}
                    onChange={e => updateQuery('location', e.target.value)}
                    onBlur={handleBlurSave}
                  />
                </div>

                {/* Radius only for Google Maps (uses meters) */}
                {meta.id === 'google_maps' && (
                  <div className="col-span-2">
                    <Slider
                      label="Search Radius"
                      min={1000}
                      max={50000}
                      step={1000}
                      value={localCfg.query.radius_meters}
                      onChange={v => updateQuery('radius_meters', v)}
                      formatValue={v => `${(v / 1000).toFixed(0)} km`}
                    />
                  </div>
                )}

                <div className="col-span-2">
                  <Slider
                    label="Max Results"
                    min={5}
                    max={200}
                    step={5}
                    value={localCfg.query.max_results}
                    onChange={v => updateQuery('max_results', v)}
                    formatValue={v => String(v)}
                  />
                </div>
              </div>

              <Button
                size="sm"
                variant="outline"
                className="w-full"
                loading={saving}
                onClick={handleBlurSave}
              >
                Save Config
              </Button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  )
}

// ─── Main page ─────────────────────────────────────────────────────────────

export default function Discovery() {
  const toast = useToast()
  const queryClient = useQueryClient()
  const [enableAI, setEnableAI] = useState(true)
  const [savingSource, setSavingSource] = useState<string | null>(null)

  const { data: allSources, isLoading: loadingSources } = useQuery({
    queryKey: ['config-sources-all'],
    queryFn: getAllSourcesConfig,
  })

  const { data: filtersConfig } = useQuery({
    queryKey: ['config-filters'],
    queryFn: getFiltersConfig,
  })

  const { data: outputConfig } = useQuery({
    queryKey: ['config-output'],
    queryFn: getOutputConfig,
  })

  const { data: stats } = useQuery<import('../lib/api').PipelineStats>({
    queryKey: ['pipeline-stats'],
    queryFn: () => getPipelineStats(),
  })

  const saveSourceMut = useMutation({
    mutationFn: ({ id, cfg }: { id: string; cfg: SourceConfig }) =>
      updateSourceConfig(id, cfg),
    onMutate: ({ id }) => setSavingSource(id),
    onSuccess: (_, { id }) => {
      setSavingSource(null)
      queryClient.invalidateQueries({ queryKey: ['config-sources-all'] })
      toast.success('Saved', `${id} config updated.`)
    },
    onError: (err, { id }) => {
      setSavingSource(null)
      toast.error(`Failed to save ${id}`, (err as Error).message)
    },
  })

  const runMut = useMutation({
    mutationFn: () => runPipeline({ config_dir: 'config' }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['pipeline-stats'] })
      toast.success('Discovery started!', 'Check the Pipeline page for live progress.')
    },
    onError: (err) => toast.error('Failed to start', (err as Error).message),
  })

  const enabledSources = allSources
    ? Object.values(allSources.sources).filter(s => s.enabled)
    : []

  const canRun = enabledSources.length > 0

  return (
    <div className="p-6">
      <div className="grid lg:grid-cols-5 gap-6">

        {/* ── Left: Config panel ────────────────────────────────── */}
        <div className="lg:col-span-3 space-y-5">

          {/* Sources */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-semibold text-surface-text dark:text-dark-text flex items-center gap-2">
                <Settings2 size={15} className="text-brand-600 dark:text-brand-400" />
                Data Sources
              </h3>
              <span className="text-xs px-2 py-0.5 rounded-full bg-brand-100 dark:bg-brand-900/30 text-brand-700 dark:text-brand-300">
                {enabledSources.length} enabled
              </span>
            </div>

            <div className="space-y-3">
              {loadingSources ? (
                [1, 2, 3].map(i => (
                  <div key={i} className="h-16 rounded-2xl bg-surface-2 dark:bg-dark-surface2 animate-pulse" />
                ))
              ) : (
                SOURCE_META.map(meta => (
                  <SourcePanel
                    key={meta.id}
                    meta={meta}
                    config={allSources?.sources[meta.id]}
                    onSave={(cfg) => saveSourceMut.mutate({ id: meta.id, cfg })}
                    saving={savingSource === meta.id}
                  />
                ))
              )}
            </div>
          </div>

          {/* Active Filters */}
          <Card
            header={
              <div className="flex items-center gap-2">
                <Sliders size={15} className="text-brand-600 dark:text-brand-400" />
                <span className="text-sm font-semibold text-surface-text dark:text-dark-text">
                  Active Filters
                </span>
                {filtersConfig && (
                  <span className="ml-auto text-xs text-surface-text2 dark:text-dark-text2">
                    {filtersConfig.filters.length} rules
                  </span>
                )}
              </div>
            }
          >
            {filtersConfig && filtersConfig.filters.length > 0 ? (
              <div className="space-y-2">
                {filtersConfig.filters.map((filter) => (
                  <motion.div
                    key={filter.name}
                    initial={{ opacity: 0, x: -8 }}
                    animate={{ opacity: 1, x: 0 }}
                    className="flex items-center justify-between p-2.5 rounded-xl bg-surface-2 dark:bg-dark-surface2"
                  >
                    <div>
                      <p className="text-xs font-medium text-surface-text dark:text-dark-text">
                        {filter.name.replace(/_/g, ' ')}
                      </p>
                      <p className="text-xs text-surface-text2 dark:text-dark-text2">
                        {filter.field} {filter.operator}{' '}
                        {filter.value !== undefined && filter.value !== null
                          ? Array.isArray(filter.value)
                            ? filter.value.join(', ')
                            : String(filter.value)
                          : ''}
                      </p>
                    </div>
                    <div className="flex items-center gap-1.5">
                      {filter.required && (
                        <span className="text-xs px-1.5 py-0.5 rounded-full bg-brand-100 dark:bg-brand-900/30 text-brand-700 dark:text-brand-300">
                          Required
                        </span>
                      )}
                      {filter.bonus != null && (
                        <span className="text-xs px-1.5 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-300">
                          +{filter.bonus}
                        </span>
                      )}
                      {filter.penalty != null && (
                        <span className="text-xs px-1.5 py-0.5 rounded-full bg-rose-100 dark:bg-rose-900/30 text-rose-700 dark:text-rose-300">
                          {filter.penalty}
                        </span>
                      )}
                    </div>
                  </motion.div>
                ))}
                <p className="text-xs text-surface-text2 dark:text-dark-text2 pt-1">
                  Edit rules in{' '}
                  <code className="text-brand-600 dark:text-brand-400">config/filters.yaml</code>
                </p>
              </div>
            ) : (
              <p className="text-sm text-surface-text2 dark:text-dark-text2">
                No filters configured.{' '}
                <code className="text-brand-600 dark:text-brand-400">config/filters.yaml</code>
              </p>
            )}
          </Card>

          {/* AI Scoring */}
          <Card
            header={
              <div className="flex items-center gap-2">
                <Cpu size={15} className="text-brand-600 dark:text-brand-400" />
                <span className="text-sm font-semibold text-surface-text dark:text-dark-text">
                  AI Scoring
                </span>
              </div>
            }
          >
            <div className="space-y-3">
              <Toggle
                checked={enableAI}
                onChange={setEnableAI}
                label="Enable AI Scoring"
                description="Use LLM to score each lead and generate a fit reason"
              />
              {enableAI && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="space-y-3"
                >
                  <Select
                    label="Model"
                    options={[
                      { value: 'ollama/llama3.1',   label: 'Llama 3.1 (Ollama — local)' },
                      { value: 'gpt-4o-mini',        label: 'GPT-4o Mini (OpenAI)' },
                      { value: 'claude-haiku-4-5',   label: 'Claude Haiku (Anthropic)' },
                    ]}
                    value={
                      (filtersConfig?.ai_scoring?.model as string) ?? 'ollama/llama3.1'
                    }
                    onChange={() => {}}
                  />
                  <div className="p-2.5 rounded-xl bg-surface-2 dark:bg-dark-surface2 text-xs text-surface-text2 dark:text-dark-text2">
                    Prompt template:{' '}
                    <code className="text-brand-600 dark:text-brand-400">
                      config/prompts/scorer.txt
                    </code>
                  </div>
                </motion.div>
              )}
            </div>
          </Card>

          {/* Output */}
          <Card
            header={
              <div className="flex items-center gap-2">
                <FileOutput size={15} className="text-brand-600 dark:text-brand-400" />
                <span className="text-sm font-semibold text-surface-text dark:text-dark-text">
                  Output
                </span>
              </div>
            }
          >
            <div className="space-y-3">
              <Select
                label="Format"
                options={[
                  { value: 'csv',  label: 'CSV' },
                  { value: 'json', label: 'JSON' },
                ]}
                value={outputConfig?.format ?? 'csv'}
                onChange={() => {}}
              />
              <Input
                label="Output Path"
                value={outputConfig?.output_path ?? './output/leads.csv'}
                onChange={() => {}}
                hint="Relative to project root"
              />
            </div>
          </Card>

          {/* Run button */}
          <div className="space-y-2">
            {!canRun && (
              <div className="flex items-center gap-2 p-3 rounded-xl bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 text-sm text-amber-700 dark:text-amber-300">
                <AlertCircle size={15} />
                Enable at least one source to run discovery.
              </div>
            )}
            <Button
              size="lg"
              className="w-full"
              leftIcon={<PlayCircle size={20} />}
              loading={runMut.isPending}
              disabled={!canRun}
              onClick={() => runMut.mutate()}
            >
              {runMut.isPending ? 'Starting…' : `Run Discovery (${enabledSources.length} source${enabledSources.length !== 1 ? 's' : ''})`}
            </Button>
          </div>

          {runMut.isError && (
            <div className="flex items-center gap-2 p-3 rounded-xl bg-rose-50 dark:bg-rose-900/20 border border-rose-200 dark:border-rose-800 text-sm text-rose-700 dark:text-rose-300">
              <AlertCircle size={15} />
              {(runMut.error as Error).message}
            </div>
          )}
        </div>

        {/* ── Right: Stats & preview ────────────────────────────── */}
        <div className="lg:col-span-2 space-y-4">

          {/* Stats */}
          <Card variant="bordered">
            <h3 className="text-sm font-semibold text-surface-text dark:text-dark-text mb-4">
              Database Stats
            </h3>
            <div className="space-y-3">
              {[
                { label: 'Total Leads',      value: stats ? formatNumber(stats.total_leads) : '—' },
                { label: 'High Score (≥1.5)', value: stats ? formatNumber(stats.high_score_leads) : '—' },
                { label: 'Avg Score',         value: stats?.avg_score != null ? stats.avg_score.toFixed(2) : '—' },
                { label: 'Exported',          value: stats ? formatNumber(stats.by_status?.exported ?? 0) : '—' },
              ].map(({ label, value }) => (
                <div key={label} className="flex items-center justify-between">
                  <span className="text-sm text-surface-text2 dark:text-dark-text2">{label}</span>
                  <span className="text-sm font-semibold text-surface-text dark:text-dark-text">
                    {value}
                  </span>
                </div>
              ))}
            </div>
          </Card>

          {/* By source breakdown */}
          {stats?.by_source && Object.keys(stats.by_source).length > 0 && (
            <Card>
              <h3 className="text-sm font-semibold text-surface-text dark:text-dark-text mb-3">
                Leads by Source
              </h3>
              <div className="space-y-2">
                {Object.entries(stats.by_source).map(([src, count]) => {
                  const meta = SOURCE_META.find(m => m.id === src)
                  return (
                    <div key={src} className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className={cn('flex-shrink-0', meta?.color ?? 'text-surface-text2')}>
                          {meta?.icon ?? <Globe size={14} />}
                        </span>
                        <span className="text-sm text-surface-text dark:text-dark-text capitalize">
                          {meta?.label ?? src}
                        </span>
                      </div>
                      <span className="text-sm font-semibold text-surface-text dark:text-dark-text">
                        {formatNumber(count)}
                      </span>
                    </div>
                  )
                })}
              </div>
            </Card>
          )}

          {/* Active config preview */}
          <Card>
            <h3 className="text-sm font-semibold text-surface-text dark:text-dark-text mb-3">
              Active Config
            </h3>
            <div className="p-3 rounded-xl bg-dark-bg text-xs text-slate-300 font-mono space-y-1.5 overflow-x-auto">
              {enabledSources.length === 0 ? (
                <span className="text-slate-500">No sources enabled</span>
              ) : (
                enabledSources.map(s => (
                  <div key={s.source}>
                    <span className="text-brand-400">{s.source}:</span>
                    <span className="text-slate-400"> {s.query.category}</span>
                    <span className="text-slate-500"> @ {s.query.location}</span>
                    <span className="text-slate-600"> (max {s.query.max_results})</span>
                  </div>
                ))
              )}
              <div className="border-t border-slate-700/50 pt-1.5 mt-1.5">
                <span className="text-brand-400">ai_scoring:</span>
                <span className="text-slate-400"> {enableAI ? 'on' : 'off'}</span>
              </div>
            </div>
          </Card>

          {/* Pipeline steps */}
          <Card>
            <h3 className="text-sm font-semibold text-surface-text dark:text-dark-text mb-3">
              What Happens Next
            </h3>
            <div className="space-y-2">
              {[
                `${enabledSources.length || 'N'} source${enabledSources.length !== 1 ? 's' : ''} queried`,
                'Results field-mapped to standard schema',
                'Filter rules applied',
                enableAI ? 'AI scores each lead' : 'Rule-based scoring only',
                'Results saved to SQLite',
                'CSV exported to output/',
              ].map((step, i) => (
                <div key={step} className="flex items-center gap-2.5">
                  <div className="w-5 h-5 rounded-full bg-brand-100 dark:bg-brand-900/30 text-brand-600 dark:text-brand-400 flex items-center justify-center text-xs font-bold flex-shrink-0">
                    {i + 1}
                  </div>
                  <span className="text-sm text-surface-text2 dark:text-dark-text2">{step}</span>
                </div>
              ))}
            </div>
          </Card>
        </div>
      </div>
    </div>
  )
}
