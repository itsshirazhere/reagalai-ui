import { useState, useRef } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { Zap, Mail, Lock, Phone, ArrowRight, RefreshCw, ShieldCheck } from 'lucide-react'
import { authRegister, authVerifyPhone, authSendOtp } from '../lib/api'
import { useAuthStore } from '../store/auth'
import Button from '../components/ui/Button'
import Input from '../components/ui/Input'
import { cn } from '../lib/utils'

type Step = 'form' | 'otp'

export default function Register() {
  const navigate = useNavigate()
  const { setTokens, setUser } = useAuthStore()

  const [step, setStep] = useState<Step>('form')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [phone, setPhone] = useState('')
  const [otp, setOtp] = useState(['', '', '', '', '', ''])
  const [userId, setUserId] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [resending, setResending] = useState(false)

  const otpRefs = useRef<(HTMLInputElement | null)[]>([])

  async function handleRegister() {
    setError('')
    setLoading(true)
    try {
      const res = await authRegister(email, password, phone)
      setUserId(res.user_id)
      setStep('otp')
    } catch (e) {
      setError((e as Error).message || 'Registration failed')
    } finally {
      setLoading(false)
    }
  }

  async function handleVerifyOtp() {
    const code = otp.join('')
    if (code.length < 6) return
    setError('')
    setLoading(true)
    try {
      const res = await authVerifyPhone(userId, code)
      setTokens(res.access_token, res.refresh_token)
      setUser(res.user)
      navigate('/app/projects', { replace: true })
    } catch {
      setError('Invalid or expired code. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  async function handleResend() {
    setResending(true)
    try {
      await authSendOtp(userId)
      setOtp(['', '', '', '', '', ''])
      otpRefs.current[0]?.focus()
    } catch {
      setError('Failed to resend code.')
    } finally {
      setResending(false)
    }
  }

  function handleOtpChange(i: number, val: string) {
    if (!/^\d*$/.test(val)) return
    const next = [...otp]
    next[i] = val.slice(-1)
    setOtp(next)
    if (val && i < 5) otpRefs.current[i + 1]?.focus()
  }

  function handleOtpKeyDown(i: number, e: React.KeyboardEvent) {
    if (e.key === 'Backspace' && !otp[i] && i > 0) {
      otpRefs.current[i - 1]?.focus()
    }
    if (e.key === 'Enter' && otp.join('').length === 6) handleVerifyOtp()
  }

  const canSubmit = email && password.length >= 8 && phone.startsWith('+')

  return (
    <div className="min-h-screen flex items-center justify-center bg-surface-bg dark:bg-dark-bg px-4">
      <div className="w-full max-w-sm">
        {/* Logo */}
        <div className="flex flex-col items-center mb-8">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-brand-600 to-accent-600 flex items-center justify-center shadow-brand mb-4">
            <Zap size={24} className="text-white" />
          </div>
          <h1 className="text-2xl font-bold text-surface-text dark:text-dark-text">Reagal AI</h1>
        </div>

        <AnimatePresence mode="wait">
          {/* ── Step 1: Registration form ── */}
          {step === 'form' && (
            <motion.div
              key="form"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              className="bg-surface dark:bg-dark-surface rounded-2xl border border-surface-border dark:border-dark-border p-8 shadow-xl"
            >
              <h2 className="text-lg font-semibold text-surface-text dark:text-dark-text mb-1">
                Create account
              </h2>
              <p className="text-sm text-surface-text2 dark:text-dark-text2 mb-6">
                Get started with Reagal AI — free to try.
              </p>

              <div className="space-y-4">
                <Input
                  label="Email"
                  type="email"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  leftIcon={<Mail size={15} />}
                  autoFocus
                />
                <Input
                  label="Password"
                  type="password"
                  placeholder="Min. 8 characters"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  leftIcon={<Lock size={15} />}
                />
                <Input
                  label="Phone number"
                  type="tel"
                  placeholder="+12125551234"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && canSubmit && handleRegister()}
                  leftIcon={<Phone size={15} />}
                  hint="E.164 format, e.g. +12125551234"
                />
              </div>

              {error && (
                <p className="mt-3 text-sm text-rose-500">{error}</p>
              )}

              <Button
                className="w-full mt-5"
                loading={loading}
                disabled={!canSubmit}
                onClick={handleRegister}
                rightIcon={<ArrowRight size={16} />}
              >
                Create account
              </Button>

              <p className="mt-6 text-center text-sm text-surface-text2 dark:text-dark-text2">
                Already have an account?{' '}
                <Link to="/login" className="text-brand-600 dark:text-brand-400 font-medium hover:underline">
                  Sign in
                </Link>
              </p>
            </motion.div>
          )}

          {/* ── Step 2: OTP ── */}
          {step === 'otp' && (
            <motion.div
              key="otp"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              className="bg-surface dark:bg-dark-surface rounded-2xl border border-surface-border dark:border-dark-border p-8 shadow-xl"
            >
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 rounded-xl bg-brand-100 dark:bg-brand-900/30 flex items-center justify-center">
                  <ShieldCheck size={20} className="text-brand-600 dark:text-brand-400" />
                </div>
                <div>
                  <h2 className="text-lg font-semibold text-surface-text dark:text-dark-text">
                    Verify your phone
                  </h2>
                  <p className="text-xs text-surface-text2 dark:text-dark-text2">
                    Code sent to {phone}
                  </p>
                </div>
              </div>

              <div className="flex gap-2 justify-center my-6">
                {otp.map((digit, i) => (
                  <input
                    key={i}
                    ref={(el) => { otpRefs.current[i] = el }}
                    type="text"
                    inputMode="numeric"
                    maxLength={1}
                    value={digit}
                    onChange={(e) => handleOtpChange(i, e.target.value)}
                    onKeyDown={(e) => handleOtpKeyDown(i, e)}
                    className={cn(
                      'w-11 h-13 text-center text-xl font-bold rounded-xl border-2 transition-colors outline-none',
                      'bg-surface-2 dark:bg-dark-surface2',
                      'text-surface-text dark:text-dark-text',
                      digit
                        ? 'border-brand-500'
                        : 'border-surface-border dark:border-dark-border',
                      'focus:border-brand-500',
                    )}
                    autoFocus={i === 0}
                  />
                ))}
              </div>

              {error && (
                <p className="mb-3 text-sm text-rose-500 text-center">{error}</p>
              )}

              <Button
                className="w-full"
                loading={loading}
                disabled={otp.join('').length < 6}
                onClick={handleVerifyOtp}
              >
                Verify &amp; continue
              </Button>

              <div className="mt-4 text-center">
                <button
                  onClick={handleResend}
                  disabled={resending}
                  className="text-sm text-surface-text2 dark:text-dark-text2 hover:text-brand-600 dark:hover:text-brand-400 transition-colors flex items-center gap-1 mx-auto"
                >
                  <RefreshCw size={13} className={resending ? 'animate-spin' : ''} />
                  {resending ? 'Sending…' : 'Resend code'}
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  )
}
