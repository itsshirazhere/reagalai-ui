/** Typed API client for Reagal AI backend */

import { useAuthStore } from '../store/auth'

const BASE = '/api'

async function doFetch(path: string, options?: RequestInit, token?: string | null) {
  return fetch(`${BASE}${path}`, {
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options?.headers,
    },
    ...options,
  })
}

async function tryRefresh(): Promise<boolean> {
  const refreshToken = localStorage.getItem('reagal_refresh_token')
  if (!refreshToken) return false
  try {
    const res = await fetch(`${BASE}/auth/refresh`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ refresh_token: refreshToken }),
    })
    if (!res.ok) return false
    const data = await res.json() as { access_token: string; refresh_token: string }
    useAuthStore.getState().setTokens(data.access_token, data.refresh_token)
    return true
  } catch {
    return false
  }
}

async function request<T>(
  path: string,
  options?: RequestInit,
): Promise<T> {
  const token = useAuthStore.getState().accessToken
  let res = await doFetch(path, options, token)

  if (res.status === 401) {
    const refreshed = await tryRefresh()
    if (refreshed) {
      const newToken = useAuthStore.getState().accessToken
      res = await doFetch(path, options, newToken)
    } else {
      useAuthStore.getState().logout()
      window.location.href = '/login'
      throw new Error('Session expired')
    }
  }

  if (!res.ok) {
    const text = await res.text().catch(() => res.statusText)
    throw new Error(text || `HTTP ${res.status}`)
  }
  if (res.status === 204) return undefined as T
  return res.json() as Promise<T>
}

// ─── Auth Types ───────────────────────────────────────────────────────────────

export interface AuthUser {
  id: string
  email: string
  phone: string | null
  phone_verified: boolean
  role: 'user' | 'admin'
  is_active: boolean
}

export interface TokenResponse {
  access_token: string
  refresh_token: string
  token_type: 'bearer'
  user: AuthUser
}

export interface OTPSentResponse {
  user_id: string
  message: string
  requires_verification: true
}

export interface NeedsPhoneResponse {
  user_id: string
  message: string
  requires_phone: true
}

// ─── Auth API ─────────────────────────────────────────────────────────────────

export const authRegister = (email: string, password: string, phone: string) =>
  request<OTPSentResponse>('/auth/register', {
    method: 'POST',
    body: JSON.stringify({ email, password, phone }),
  })

export const authLogin = (email: string, password: string) =>
  request<TokenResponse | OTPSentResponse>('/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  })

export const authGoogleLogin = (idToken: string, phone?: string) =>
  request<TokenResponse | OTPSentResponse | NeedsPhoneResponse>('/auth/google', {
    method: 'POST',
    body: JSON.stringify({ id_token: idToken, ...(phone ? { phone } : {}) }),
  })

export const authVerifyPhone = (userId: string, code: string) =>
  request<TokenResponse>('/auth/verify-phone', {
    method: 'POST',
    body: JSON.stringify({ user_id: userId, code }),
  })

export const authSendOtp = (userId: string) =>
  request<OTPSentResponse>('/auth/send-otp', {
    method: 'POST',
    body: JSON.stringify({ user_id: userId }),
  })

export const authMe = () =>
  request<AuthUser>('/auth/me')

export const authLogout = () =>
  request<{ message: string }>('/auth/logout', { method: 'POST' })

// ─── Types ────────────────────────────────────────────────────────────────────

export interface Lead {
  id: string
  source: string
  company_name: string
  website: string | null
  contact_name: string | null
  contact_linkedin: string | null
  location: string | null
  phone: string | null
  signals: string[]
  score: number | null
  fit_reason: string | null
  collected_at: string
  status: 'new' | 'scored' | 'exported' | 'contacted'
  project_id: string | null
}

export interface LeadList {
  items: Lead[]
  total: number
  page: number
  page_size: number
  pages: number
}

export interface LeadQueryParams {
  status?: string
  min_score?: number
  max_score?: number
  search?: string
  signal?: string
  sort_by?: string
  order?: 'asc' | 'desc'
  page?: number
  page_size?: number
  project_id?: string
}

export const getLeadSignals = (project_id?: string): Promise<string[]> => {
  const qs = project_id ? `?project_id=${encodeURIComponent(project_id)}` : ''
  return request<string[]>(`/leads/signals${qs}`)
}

export interface PipelineRunRequest {
  config_dir?: string
  use_prefect?: boolean
  query_override?: Record<string, unknown> | null
  project_id?: string
}

// ─── Project Types ────────────────────────────────────────────────────────────

export interface Project {
  id: string
  name: string
  created_at: string
  updated_at: string
}

export interface ProjectProfile {
  id: string
  project_id: string
  service_name: string | null
  service_description: string | null
  price_range: string | null
  target_industries: string[]
  target_locations: string[]
  target_company_size: string | null
  ideal_contact_role: string | null
  search_keywords: string[]
  exclude_keywords: string[]
  ideal_client_description: string | null
  pain_points: string[]
  positive_signals: string[]
  negative_signals: string[]
  updated_at: string
}

export interface ChatMessage {
  id: string
  role: 'user' | 'assistant'
  content: string
  created_at: string
}

export interface ChatResponse {
  message: string
  profile_update: Partial<ProjectProfile>
  is_profile_complete: boolean
}

export interface ProjectStats {
  total_leads: number
  avg_score: number | null
  high_score_leads: number
  by_status: Record<string, number>
  by_source: Record<string, number>
  last_run_at: string | null
}

export interface PipelineStatus {
  state: 'idle' | 'running' | 'completed' | 'failed'
  run_id: string | null
  started_at: string | null
  finished_at: string | null
  leads_found: number
  error: string | null
  logs: string[]
  progress: number   // 0–100
  step: string       // current stage label
}

export interface PipelineRun {
  run_id: string
  started_at: string
  finished_at: string | null
  duration_seconds: number | null
  leads_found: number
  status: 'running' | 'completed' | 'failed'
  error: string | null
}

export interface PipelineHistory {
  runs: PipelineRun[]
}

export interface PipelineStats {
  total_leads: number
  avg_score: number | null
  high_score_leads: number
  by_status: Record<string, number>
  by_source: Record<string, number>
  last_run_at: string | null
}

export interface SourceConfig {
  source: string
  enabled: boolean
  client: string
  query: {
    category: string
    location: string
    radius_meters: number
    max_results: number
  }
  field_mapping: Record<string, string>
  rate_limit: Record<string, unknown>
}

export interface AllSourcesConfig {
  sources: Record<string, SourceConfig>
}

export interface FilterRule {
  name: string
  field: string
  operator: string
  value: unknown
  required: boolean
  penalty: number | null
  bonus: number | null
}

export interface FiltersConfig {
  filters: FilterRule[]
  ai_scoring: Record<string, unknown>
}

export interface OutputConfig {
  format: 'csv' | 'json'
  output_path: string
  include_raw_data: boolean
  include_fields: string[]
}

// ─── Projects ─────────────────────────────────────────────────────────────────

export const getProjects = (): Promise<Project[]> =>
  request<Project[]>('/projects')

export const createProject = (name: string): Promise<Project> =>
  request<Project>('/projects', {
    method: 'POST',
    body: JSON.stringify({ name }),
  })

export const getProject = (id: string): Promise<Project> =>
  request<Project>(`/projects/${id}`)

export const deleteProject = (id: string): Promise<void> =>
  request<void>(`/projects/${id}`, { method: 'DELETE' })

export const getProjectProfile = (id: string): Promise<ProjectProfile> =>
  request<ProjectProfile>(`/projects/${id}/profile`)

export const updateProjectProfile = (
  id: string,
  data: Partial<ProjectProfile>,
): Promise<ProjectProfile> =>
  request<ProjectProfile>(`/projects/${id}/profile`, {
    method: 'PATCH',
    body: JSON.stringify(data),
  })

export const sendChatMessage = (
  projectId: string,
  message: string,
): Promise<ChatResponse> =>
  request<ChatResponse>(`/projects/${projectId}/chat`, {
    method: 'POST',
    body: JSON.stringify({ message }),
  })

export const getChatHistory = (projectId: string): Promise<ChatMessage[]> =>
  request<ChatMessage[]>(`/projects/${projectId}/chat/history`)

export const clearChatHistory = (projectId: string): Promise<void> =>
  request<void>(`/projects/${projectId}/chat`, { method: 'DELETE' })

export const getProjectStats = (projectId: string): Promise<ProjectStats> =>
  request<ProjectStats>(`/projects/${projectId}/stats`)

// ─── Leads ────────────────────────────────────────────────────────────────────

export const getLeads = (params: LeadQueryParams = {}): Promise<LeadList> => {
  const qs = new URLSearchParams()
  Object.entries(params).forEach(([k, v]) => {
    if (v !== undefined && v !== null && v !== '') qs.set(k, String(v))
  })
  const q = qs.toString()
  return request<LeadList>(`/leads${q ? `?${q}` : ''}`)
}

export const getLead = (id: string): Promise<Lead> =>
  request<Lead>(`/leads/${id}`)

export const updateLeadStatus = (
  id: string,
  status: Lead['status'],
): Promise<Lead> =>
  request<Lead>(`/leads/${id}/status`, {
    method: 'PATCH',
    body: JSON.stringify({ status }),
  })

export const deleteLead = (id: string): Promise<void> =>
  request<void>(`/leads/${id}`, { method: 'DELETE' })

export const exportLeadsCSV = (
  params: { status?: string; min_score?: number } = {},
): void => {
  const qs = new URLSearchParams()
  if (params.status) qs.set('status', params.status)
  if (params.min_score !== undefined) qs.set('min_score', String(params.min_score))
  const q = qs.toString()
  window.open(`${BASE}/leads/export/csv${q ? `?${q}` : ''}`, '_blank')
}

// ─── Pipeline ─────────────────────────────────────────────────────────────────

export const runPipeline = (config: PipelineRunRequest = {}): Promise<PipelineStatus> =>
  request<PipelineStatus>('/pipeline/run', {
    method: 'POST',
    body: JSON.stringify(config),
  })

export const getPipelineStatus = (): Promise<PipelineStatus> =>
  request<PipelineStatus>('/pipeline/status')

export const stopPipeline = (): Promise<PipelineStatus> =>
  request<PipelineStatus>('/pipeline/stop', { method: 'POST' })

export const getPipelineHistory = (): Promise<PipelineHistory> =>
  request<PipelineHistory>('/pipeline/history')

export const getPipelineStats = (project_id?: string): Promise<PipelineStats> => {
  const qs = project_id ? `?project_id=${encodeURIComponent(project_id)}` : ''
  return request<PipelineStats>(`/pipeline/stats${qs}`)
}

// ─── Config ───────────────────────────────────────────────────────────────────

export const getAllSourcesConfig = (): Promise<AllSourcesConfig> =>
  request<AllSourcesConfig>('/config/sources')

export const getSourceConfig = (sourceId: string): Promise<SourceConfig> =>
  request<SourceConfig>(`/config/sources/${sourceId}`)

export const updateSourceConfig = (sourceId: string, data: SourceConfig): Promise<SourceConfig> =>
  request<SourceConfig>(`/config/sources/${sourceId}`, {
    method: 'PUT',
    body: JSON.stringify(data),
  })

// Keep for backwards compat
export const getSourcesConfig = (): Promise<SourceConfig> =>
  request<SourceConfig>('/config/sources/google_maps')

export const updateSourcesConfig = (data: SourceConfig): Promise<SourceConfig> =>
  request<SourceConfig>('/config/sources/google_maps', {
    method: 'PUT',
    body: JSON.stringify(data),
  })

export const getFiltersConfig = (): Promise<FiltersConfig> =>
  request<FiltersConfig>('/config/filters')

export const updateFiltersConfig = (data: FiltersConfig): Promise<FiltersConfig> =>
  request<FiltersConfig>('/config/filters', {
    method: 'PUT',
    body: JSON.stringify(data),
  })

export const getOutputConfig = (): Promise<OutputConfig> =>
  request<OutputConfig>('/config/output')

export const updateOutputConfig = (data: OutputConfig): Promise<OutputConfig> =>
  request<OutputConfig>('/config/output', {
    method: 'PUT',
    body: JSON.stringify(data),
  })
