import { type ClassValue, clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs))
}

export function scoreToColor(score: number | null | undefined): string {
  if (score === null || score === undefined) return 'text-slate-400'
  if (score >= 1.5) return 'text-emerald-500'
  if (score >= 1.0) return 'text-blue-500'
  if (score >= 0.5) return 'text-amber-500'
  return 'text-rose-500'
}

export function scoreToLabel(score: number | null | undefined): string {
  if (score === null || score === undefined) return 'Unscored'
  if (score >= 1.5) return 'High'
  if (score >= 1.0) return 'Medium'
  if (score >= 0.5) return 'Low'
  return 'Very Low'
}

export function scoreToBadgeVariant(
  score: number | null | undefined,
): 'green' | 'blue' | 'amber' | 'red' | 'gray' {
  if (score === null || score === undefined) return 'gray'
  if (score >= 1.5) return 'green'
  if (score >= 1.0) return 'blue'
  if (score >= 0.5) return 'amber'
  return 'red'
}

export function formatDate(dateStr: string | Date | null | undefined): string {
  if (!dateStr) return '—'
  const d = typeof dateStr === 'string' ? new Date(dateStr) : dateStr
  return d.toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  })
}

export function formatDateTime(dateStr: string | Date | null | undefined): string {
  if (!dateStr) return '—'
  const d = typeof dateStr === 'string' ? new Date(dateStr) : dateStr
  return d.toLocaleString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

export function formatNumber(n: number): string {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`
  if (n >= 1_000) return `${(n / 1_000).toFixed(1)}k`
  return String(n)
}

export function formatDuration(seconds: number | null | undefined): string {
  if (!seconds) return '—'
  if (seconds < 60) return `${Math.round(seconds)}s`
  const m = Math.floor(seconds / 60)
  const s = Math.round(seconds % 60)
  return `${m}m ${s}s`
}

export function capitalize(s: string): string {
  return s.charAt(0).toUpperCase() + s.slice(1)
}

export function statusColor(status: string): string {
  switch (status) {
    case 'new':       return 'purple'
    case 'scored':    return 'blue'
    case 'exported':  return 'green'
    case 'contacted': return 'amber'
    default:          return 'gray'
  }
}
