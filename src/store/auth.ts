import { create } from 'zustand'

export interface AuthUser {
  id: string
  email: string
  phone: string | null
  phone_verified: boolean
  role: 'user' | 'admin'
  is_active: boolean
}

interface AuthStore {
  accessToken: string | null
  refreshToken: string | null
  user: AuthUser | null
  isAuthenticated: boolean
  setTokens: (accessToken: string, refreshToken: string) => void
  setUser: (user: AuthUser) => void
  logout: () => void
}

export const useAuthStore = create<AuthStore>()((set) => ({
  accessToken: localStorage.getItem('reagal_access_token'),
  refreshToken: localStorage.getItem('reagal_refresh_token'),
  user: null,
  isAuthenticated: !!localStorage.getItem('reagal_access_token'),

  setTokens: (accessToken, refreshToken) => {
    localStorage.setItem('reagal_access_token', accessToken)
    localStorage.setItem('reagal_refresh_token', refreshToken)
    set({ accessToken, refreshToken, isAuthenticated: true })
  },

  setUser: (user) => set({ user }),

  logout: () => {
    localStorage.removeItem('reagal_access_token')
    localStorage.removeItem('reagal_refresh_token')
    set({ accessToken: null, refreshToken: null, user: null, isAuthenticated: false })
  },
}))
