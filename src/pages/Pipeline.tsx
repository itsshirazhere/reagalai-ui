import { useEffect, useRef, useState, useCallback } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { motion, AnimatePresence } from 'framer-motion'
import {
  PlayCircle,
  Square,
  RefreshCw,
  CheckCircle,
  XCircle,
  Loader2,
  Activity,
  Clock,
  Users,
  Terminal,
  ChevronDown,
  ChevronUp,
} from 'lucide-react'
import { runPipeline, stopPipeline, getPipelineHistory, getPipelineStatus } from '../lib/api'
import { formatDateTime, formatDuration, formatNumber } from '../lib/utils'
import Button from '../components/ui/Button'
import { useToast } from '../components/ui/Toast'
import { cn } from '../lib/utils'
import type { PipelineRun, PipelineStatus } from '../lib/api'

// ─── Types ────────────────────────────────────────────────────────────────────

type WsMessage =
  | { type: 'status'; data: PipelineStatus }
  | { type: 'log'; message: string }
  | { type: 'ping' }

// ─── Stage tracker ────────────────────────────────────────────────────────────
// We use the backend's `step` and `progress` fields — no fragile log parsing.

interface Stage {
  label: string
  progress: number  // the progress value at which this stage was first seen
  status: 'done' | 'active' | 'pending'
}

function deriveStages(status: PipelineStatus | undefined, isRunning: boolean): Stage[] {
  const p = status?.progress ?? 0
  const step = status?.step ?? ''
  const state = status?.state ?? 'idle'

  const checkpoints = [
    { label: 'Initializing',    threshold: 2  },
    { label: 'Fetching sources', threshold: 10 },
    { label: 'Scoring leads',   threshold: 55 },
    { label: 'Saving results',  threshold: 83 },
    { label: 'Exporting',       threshold: 93 },
    { label: 'Complete',        threshold: 100 },
  ]

  return checkpoints.map((cp) => {
    if (state === 'idle') return { label: cp.label, progress: cp.threshold, status: 'pending' }
    if (p >= cp.threshold) {
      // If this is the furthest reached checkpoint and still running, mark active
      const passed = checkpoints.filter((x) => p >= x.threshold)
    const isLast = passed[passed.length - 1] === cp
      return {
        label: isLast && isRunning ? (step || cp.label) : cp.label,
        progress: cp.threshold,
        status: isLast && isRunning ? 'active' : 'done',
      }
    }
    return { label: cp.label, progress: cp.threshold, status: 'pending' }
  })
}

// ─── Log line renderer ────────────────────────────────────────────────────────

function parseLogLine(raw: string): { level: string; message: string } {
  try {
    const obj = JSON.parse(raw)
    const level = (obj.level ?? obj.severity ?? 'info').toLowerCase()
    const event = obj.event ?? obj.msg ?? ''
    // Build a human-readable message from key fields
    const extras = Object.entries(obj)
      .filter(([k]) => !['event', 'msg', 'level', 'severity', 'timestamp', 'logger'].includes(k))
      .map(([k, v]) => `${k}=${JSON.stringify(v)}`)
      .join(' ')
    return { level, message: extras ? `${event}  ${extras}` : event }
  } catch {
    return { level: 'info', message: raw }
  }
}

const LEVEL_STYLE: Record<string, string> = {
  error:   'text-rose-400',
  warning: 'text-amber-400',
  warn:    'text-amber-400',
  info:    'text-slate-300',
  debug:   'text-slate-500',
}

// ─── Run history config ───────────────────────────────────────────────────────

const RUN_STATUS_CONFIG = {
  completed: {
    icon: <CheckCircle size={18} className="text-emerald-500" />,
    badge: 'bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-300',
    label: 'Completed',
  },
  failed: {
    icon: <XCircle size={18} className="text-rose-500" />,
    badge: 'bg-rose-100 dark:bg-rose-900/30 text-rose-700 dark:text-rose-300',
    label: 'Failed',
  },
  running: {
    icon: <Loader2 size={18} className="text-brand-500 animate-spin" />,
    badge: 'bg-brand-100 dark:bg-brand-900/30 text-brand-700 dark:text-brand-300',
    label: 'Running',
  },
}

// ─── Main component ───────────────────────────────────────────────────────────

export default function Pipeline() {
  const toast = useToast()
  const queryClient = useQueryClient()
  const logsRef = useRef<HTMLDivElement>(null)

  const [wsLogs, setWsLogs] = useState<string[]>([])
  const [wsConnected, setWsConnected] = useState(false)
  const [wsStatus, setWsStatus] = useState<PipelineStatus | null>(null)
  const [showLogs, setShowLogs] = useState(false)
  const wsRef = useRef<WebSocket | null>(null)
  const reconnectTimer = useRef<ReturnType<typeof setTimeout> | null>(null)

  const { data: polledStatus, refetch: refetchStatus } = useQuery({
    queryKey: ['pipeline-status'],
    queryFn: getPipelineStatus,
    refetchInterval: (q) => (q.state.data?.state === 'running' ? 2000 : 15000),
  })

  const { data: historyData } = useQuery({
    queryKey: ['pipeline-history'],
    queryFn: getPipelineHistory,
    refetchInterval: 15000,
  })

  // WS status takes precedence when connected (fresher)
  const status = wsStatus ?? polledStatus

  const isRunning = status?.state === 'running'
  const runs: PipelineRun[] = historyData?.runs ?? []
  const stages = deriveStages(status, isRunning)

  // Combine backend stored logs + live WS logs, deduplicated
  const allLogs = [...new Set([...(polledStatus?.logs ?? []), ...wsLogs])]

  const runMut = useMutation({
    mutationFn: () => runPipeline({ config_dir: 'config' }),
    onSuccess: () => {
      setWsLogs([])
      setWsStatus(null)
      refetchStatus()
      queryClient.invalidateQueries({ queryKey: ['pipeline-history'] })
      toast.info('Pipeline started', 'Watch the stages below for live progress.')
    },
    onError: (e) => toast.error('Failed to start', (e as Error).message),
  })

  const stopMut = useMutation({
    mutationFn: stopPipeline,
    onSuccess: () => {
      refetchStatus()
      queryClient.invalidateQueries({ queryKey: ['pipeline-history'] })
      toast.info('Pipeline stopped', 'The discovery run was terminated.')
    },
    onError: (e) => toast.error('Could not stop', (e as Error).message),
  })

  // Auto-scroll logs terminal
  useEffect(() => {
    if (showLogs && logsRef.current) {
      logsRef.current.scrollTop = logsRef.current.scrollHeight
    }
  }, [wsLogs, showLogs])

  // WebSocket
  const connectWs = useCallback(() => {
    if (wsRef.current?.readyState === WebSocket.OPEN) return
    const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:'
    const ws = new WebSocket(`${protocol}//${window.location.host}/ws/pipeline`)
    wsRef.current = ws

    ws.onopen = () => setWsConnected(true)

    ws.onmessage = (evt) => {
      try {
        const msg: WsMessage = JSON.parse(evt.data as string)
        if (msg.type === 'log') {
          setWsLogs((prev) => [...prev.slice(-1000), msg.message])
        } else if (msg.type === 'status') {
          setWsStatus(msg.data)
          if (msg.data.state === 'completed' || msg.data.state === 'failed') {
            refetchStatus()
            queryClient.invalidateQueries({ queryKey: ['pipeline-stats'] })
            queryClient.invalidateQueries({ queryKey: ['pipeline-history'] })
          }
        }
      } catch {
        // ignore malformed
      }
    }

    ws.onclose = () => {
      setWsConnected(false)
      reconnectTimer.current = setTimeout(connectWs, 3000)
    }
    ws.onerror = () => ws.close()
  }, [queryClient, refetchStatus])

  useEffect(() => {
    connectWs()
    return () => {
      if (reconnectTimer.current) clearTimeout(reconnectTimer.current)
      wsRef.current?.close()
    }
  }, [connectWs])

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-bold text-surface-text dark:text-dark-text flex items-center gap-2">
            <Activity size={20} className="text-brand-600 dark:text-brand-400" />
            Pipeline
          </h2>
          <p className="text-sm text-surface-text2 dark:text-dark-text2 mt-0.5">
            Run and monitor your discovery pipeline in real time.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <div className={cn(
            'flex items-center gap-1.5 text-xs px-2.5 py-1 rounded-full border',
            wsConnected
              ? 'bg-emerald-50 dark:bg-emerald-900/20 border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300'
              : 'bg-rose-50 dark:bg-rose-900/20 border-rose-200 dark:border-rose-800 text-rose-600 dark:text-rose-400',
          )}>
            <div className={cn('w-1.5 h-1.5 rounded-full', wsConnected ? 'bg-emerald-500 animate-pulse' : 'bg-rose-500')} />
            {wsConnected ? 'Live' : 'Disconnected'}
          </div>
          <Button variant="outline" size="sm" leftIcon={<RefreshCw size={14} />} onClick={() => refetchStatus()}>
            Refresh
          </Button>
        </div>
      </div>

      {/* Active run card */}
      <div className={cn(
        'rounded-2xl border p-6',
        isRunning
          ? 'bg-brand-50 dark:bg-brand-900/10 border-brand-200 dark:border-brand-800'
          : 'bg-surface dark:bg-dark-surface border-surface-border dark:border-dark-border',
      )}>
        {/* Top row */}
        <div className="flex items-center justify-between mb-5">
          <div className="flex items-center gap-3">
            {isRunning ? (
              <motion.div animate={{ rotate: 360 }} transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}>
                <Loader2 size={20} className="text-brand-600 dark:text-brand-400" />
              </motion.div>
            ) : status?.state === 'completed' ? (
              <CheckCircle size={20} className="text-emerald-500" />
            ) : status?.state === 'failed' ? (
              <XCircle size={20} className="text-rose-500" />
            ) : (
              <div className="w-5 h-5 rounded-full border-2 border-surface-border dark:border-dark-border" />
            )}
            <div>
              <p className="text-sm font-semibold text-surface-text dark:text-dark-text">
                {isRunning
                  ? 'Pipeline Running…'
                  : status?.state === 'completed'
                    ? 'Last Run Completed'
                    : status?.state === 'failed'
                      ? 'Last Run Failed'
                      : 'Ready to Run'}
              </p>
              {status?.started_at && (
                <p className="text-xs text-surface-text2 dark:text-dark-text2">
                  Started {formatDateTime(status.started_at)}
                  {status.leads_found > 0 && ` · ${status.leads_found} leads found`}
                </p>
              )}
            </div>
          </div>
          <div className="flex gap-2">
            {isRunning ? (
              <Button variant="danger" size="sm" leftIcon={<Square size={14} />} loading={stopMut.isPending} onClick={() => stopMut.mutate()}>
                Stop
              </Button>
            ) : (
              <Button size="sm" leftIcon={<PlayCircle size={14} />} loading={runMut.isPending} onClick={() => runMut.mutate()}>
                Run Pipeline
              </Button>
            )}
          </div>
        </div>

        {/* Progress bar — only when running or recently finished */}
        {(isRunning || (status?.state === 'completed' && (status?.progress ?? 0) > 0)) && (
          <div className="mb-5">
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-xs text-surface-text2 dark:text-dark-text2">
                {status?.step || 'Running…'}
              </span>
              <span className="text-xs font-semibold tabular-nums text-brand-600 dark:text-brand-400">
                {status?.progress ?? 0}%
              </span>
            </div>
            <div className="w-full h-2 rounded-full bg-surface-border dark:bg-dark-border overflow-hidden">
              <motion.div
                className={cn(
                  'h-full rounded-full bg-gradient-to-r',
                  status?.state === 'failed'
                    ? 'from-rose-500 to-rose-600'
                    : 'from-brand-600 to-accent-600',
                )}
                initial={false}
                animate={{ width: `${status?.progress ?? 0}%` }}
                transition={{ duration: 0.5, ease: 'easeOut' }}
              />
            </div>
          </div>
        )}

        {/* Stage checklist */}
        {status && status.state !== 'idle' && (
          <div className="flex items-center gap-1 flex-wrap">
            {stages.map((stage, i) => (
              <div key={i} className="flex items-center gap-1">
                <div className={cn(
                  'flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium transition-all',
                  stage.status === 'done'    && 'bg-emerald-50 dark:bg-emerald-900/20 text-emerald-700 dark:text-emerald-400',
                  stage.status === 'active'  && 'bg-brand-100 dark:bg-brand-900/30 text-brand-700 dark:text-brand-300',
                  stage.status === 'pending' && 'bg-surface-2 dark:bg-dark-surface2 text-surface-text2 dark:text-dark-text2 opacity-50',
                )}>
                  {stage.status === 'done'   && <CheckCircle size={11} />}
                  {stage.status === 'active' && <Loader2 size={11} className="animate-spin" />}
                  {stage.status === 'pending' && <div className="w-2.5 h-2.5 rounded-full border border-current opacity-50" />}
                  {stage.label}
                </div>
                {i < stages.length - 1 && (
                  <div className={cn('w-4 h-px', stage.status === 'pending' ? 'bg-surface-border dark:bg-dark-border' : 'bg-emerald-300 dark:bg-emerald-700')} />
                )}
              </div>
            ))}
          </div>
        )}

        {/* Error message */}
        {status?.state === 'failed' && status.error && (
          <div className="mt-4 px-3 py-2 rounded-xl bg-rose-50 dark:bg-rose-900/20 border border-rose-200 dark:border-rose-800 text-xs text-rose-600 dark:text-rose-400 font-mono">
            {status.error}
          </div>
        )}
      </div>

      {/* Raw logs panel */}
      {allLogs.length > 0 && (
        <div className="rounded-2xl bg-surface dark:bg-dark-surface border border-surface-border dark:border-dark-border overflow-hidden">
          <button
            onClick={() => setShowLogs((v) => !v)}
            className="w-full flex items-center justify-between px-4 py-3 border-b border-surface-border dark:border-dark-border bg-surface-2 dark:bg-dark-surface2 hover:bg-surface dark:hover:bg-dark-surface transition-colors"
          >
            <div className="flex items-center gap-2">
              <Terminal size={14} className="text-brand-500" />
              <span className="text-xs font-semibold text-surface-text dark:text-dark-text">
                Raw Logs
              </span>
              <span className="text-[10px] px-1.5 py-0.5 rounded-md bg-surface-border dark:bg-dark-border text-surface-text2 dark:text-dark-text2 tabular-nums">
                {allLogs.length}
              </span>
            </div>
            {showLogs ? <ChevronUp size={14} className="text-surface-text2 dark:text-dark-text2" /> : <ChevronDown size={14} className="text-surface-text2 dark:text-dark-text2" />}
          </button>

          <AnimatePresence>
            {showLogs && (
              <motion.div
                initial={{ height: 0 }}
                animate={{ height: 320 }}
                exit={{ height: 0 }}
                className="overflow-hidden"
              >
                <div
                  ref={logsRef}
                  className="h-80 overflow-y-auto p-4 font-mono text-[11px] leading-relaxed bg-slate-950 space-y-0.5"
                >
                  {allLogs.map((line, i) => {
                    const { level, message } = parseLogLine(line)
                    return (
                      <div key={i} className={cn('whitespace-pre-wrap break-all', LEVEL_STYLE[level] ?? 'text-slate-300')}>
                        <span className="text-slate-600 mr-2 select-none">{String(i + 1).padStart(3, '0')}</span>
                        {message}
                      </div>
                    )
                  })}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      )}

      {/* Run history */}
      <div className="rounded-2xl bg-surface dark:bg-dark-surface border border-surface-border dark:border-dark-border overflow-hidden">
        <div className="px-6 py-4 border-b border-surface-border dark:border-dark-border">
          <h3 className="text-sm font-semibold text-surface-text dark:text-dark-text">Run History</h3>
        </div>

        {runs.length === 0 ? (
          <div className="py-12 text-center text-sm text-surface-text2 dark:text-dark-text2">
            No pipeline runs yet.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-surface-border dark:border-dark-border">
                  {['Run ID', 'Started', 'Duration', 'Leads Found', 'Status'].map((h) => (
                    <th key={h} className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-surface-text2 dark:text-dark-text2">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {runs.map((run, i) => {
                  const cfg = RUN_STATUS_CONFIG[run.status] ?? RUN_STATUS_CONFIG.completed
                  return (
                    <motion.tr
                      key={run.run_id}
                      initial={{ opacity: 0, x: -8 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: i * 0.04 }}
                      className="border-b border-surface-border/50 dark:border-dark-border/50 hover:bg-surface-2 dark:hover:bg-dark-surface2 transition-colors"
                    >
                      <td className="px-4 py-3 font-mono text-xs text-surface-text2 dark:text-dark-text2">
                        {run.run_id.slice(0, 12)}…
                      </td>
                      <td className="px-4 py-3 text-surface-text dark:text-dark-text">
                        <div className="flex items-center gap-1.5">
                          <Clock size={12} className="text-surface-text2 dark:text-dark-text2 flex-shrink-0" />
                          {formatDateTime(run.started_at)}
                        </div>
                      </td>
                      <td className="px-4 py-3 text-surface-text2 dark:text-dark-text2">
                        {formatDuration(run.duration_seconds)}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-1.5">
                          <Users size={12} className="text-surface-text2 dark:text-dark-text2" />
                          <span className="font-semibold text-surface-text dark:text-dark-text">
                            {formatNumber(run.leads_found)}
                          </span>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-1.5">
                          {cfg.icon}
                          <span className={cn('text-xs px-2 py-0.5 rounded-full font-medium', cfg.badge)}>
                            {cfg.label}
                          </span>
                        </div>
                        {run.error && (
                          <p className="text-xs text-rose-500 mt-0.5 max-w-xs truncate">{run.error}</p>
                        )}
                      </td>
                    </motion.tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}
