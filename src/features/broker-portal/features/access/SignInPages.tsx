import { BrokerBrand, LanguageToggle } from '../../components/layout/BrokerLayout'
import { CircleCheckIcon } from '../../components/icons'
import { Alert } from '../../components/ui/Feedback'
import { DashboardLoader } from '../../../../components/ui/DashboardLoader'
import { Link, useNavigate } from 'react-router-dom'
import * as React from 'react'
import { PasswordInput, TextInput } from '../../components/ui/Fields'
import { Button } from '../../components/ui/Button'
import { useBroker } from '../../state/BrokerProvider'
import { consumeHostedEntraSignIn, isDemoBrokerAuth, startEntraSignIn } from './powerPagesSession'
import doctorPortrait from '../../../../assets/optimized/broker-sign-in-portrait-hd.webp'
import signInStyles from './sign-in.css?inline'

const isEmail = (email: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)

function useAuthText() {
  const { lang } = useBroker()
  return (english: string, arabic: string) => (lang === 'ar' ? arabic : english)
}

function AuthLayout({ children, signIn = false }: React.PropsWithChildren<{ signIn?: boolean }>) {
  const text = useAuthText()
  return (
    <div className={signIn ? 'broker-auth broker-auth-sign-in' : 'broker-auth'}>
      <style>{signInStyles}</style>
      <header className="public-page-header">
        <BrokerBrand />
        <LanguageToggle />
      </header>
      <div className="broker-auth-stage">
        <section
          className="broker-auth-side"
          aria-labelledby={signIn ? 'broker-auth-title' : undefined}
        >
          <div className="broker-auth-content">{children}</div>
        </section>
        <aside className="broker-auth-visual">
          <div className="broker-auth-intro">
            <p className="broker-auth-title">
              {text(
                'Group health quotes, done in minutes.',
                'عروض التأمين الصحي الجماعي خلال دقائق',
              )}
            </p>
            <p className="broker-auth-description">
              {text(
                'Upload a census, compare TPA plans, price with Basmah fee and VAT, and collect MAFs in one place.',
                'ارفع قائمة الموظفين، وقارن الخطط، واحسب الأسعار مع رسوم بسمة والضريبة، واجمع النماذج في مكان واحد.',
              )}
            </p>
          </div>
          <div className="broker-auth-portrait">
            <img
              src={doctorPortrait}
              alt={text('Doctor reviewing a medical report', 'طبيب يراجع تقريرًا طبيًا')}
            />
          </div>
        </aside>
      </div>
    </div>
  )
}

export function SignInPage() {
  const text = useAuthText()
  const navigate = useNavigate()
  const { setSignedIn } = useBroker()
  const [starting, setStarting] = React.useState(false)
  const [failed, setFailed] = React.useState(false)
  const connect = React.useCallback(async () => {
    setStarting(true)
    setFailed(false)
    try {
      if (isDemoBrokerAuth) {
        setSignedIn(true)
        navigate('/dashboard', { replace: true })
        return
      }
      await startEntraSignIn()
    } catch {
      setStarting(false)
      setFailed(true)
    }
  }, [navigate, setSignedIn])

  React.useEffect(() => {
    if (consumeHostedEntraSignIn()) void connect()

    function resume(event: PageTransitionEvent) {
      if (event.persisted) setStarting(false)
    }

    window.addEventListener('pageshow', resume)
    return () => window.removeEventListener('pageshow', resume)
  }, [connect])

  return (
    <AuthLayout signIn>
      <h1 id="broker-auth-title" className="broker-auth-form-title">
        {text('Welcome back', 'مرحباً بعودتك')}
      </h1>
      <p className="broker-auth-form-description">
        {text(
          'Sign in with your broker work account.',
          'سجّل الدخول باستخدام حساب العمل الخاص بالوسيط.',
        )}
      </p>
      {starting ? (
        <DashboardLoader inline label="Opening Microsoft sign-in…" />
      ) : (
        <>
          <button type="button" className="broker-auth-microsoft" onClick={connect}>
            <span className="broker-auth-microsoft-mark" aria-hidden="true">
              <svg viewBox="0 0 24 24">
                <path fill="#f25022" d="M1 1h10v10H1z" />
                <path fill="#7fba00" d="M13 1h10v10H13z" />
                <path fill="#00a4ef" d="M1 13h10v10H1z" />
                <path fill="#ffb900" d="M13 13h10v10H13z" />
              </svg>
            </span>
            <span className="broker-auth-microsoft-label">
              {text('Sign in with Microsoft', 'تسجيل الدخول باستخدام مايكروسوفت')}
            </span>
            <svg className="broker-auth-microsoft-arrow" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M5 12h14m-6-6 6 6-6 6" />
            </svg>
          </button>
          <p className="broker-auth-secure-note">
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M12 22s8-4 8-11V5l-8-3-8 3v6c0 7 8 11 8 11Z" />
              <path d="m9 12 2 2 4-4" />
            </svg>
            {text(
              'Secure sign-in managed by your organization',
              'تسجيل دخول آمن تديره مؤسستك',
            )}
          </p>
          {failed && (
            <Alert
              type="error"
              title={text(
                'Microsoft sign-in could not start. Please try again.',
                'تعذر بدء تسجيل الدخول عبر مايكروسوفت. حاول مرة أخرى.',
              )}
            />
          )}
        </>
      )}
    </AuthLayout>
  )
}

export function VerifyPage() {
  const navigate = useNavigate()
  const { setSignedIn } = useBroker()
  const [digits, setDigits] = React.useState(['', '', '', '', '', ''])
  const [error, setError] = React.useState('')
  const [verifying, setVerifying] = React.useState(false)
  const digitInputs = React.useRef<(HTMLInputElement | null)[]>([])
  const changeDigit = (m: number, f: string) => {
    var h
    const v = f.replace(/\D/g, '').slice(-1)
    const b = [...digits]
    b[m] = v
    setDigits(b)
    setError('')
    if (v && m < 5) {
      if (!((h = digitInputs.current[m + 1]) == null)) {
        h.focus()
      }
    }
  }
  const verify = (m: React.FormEvent<HTMLFormElement>) => {
    m.preventDefault()
    const f = digits.join('')
    if (f.length < 6) return setError('Enter all 6 digits')
    if (f === '000000') return setError('That code is not valid or has expired. Request a new one.')
    setVerifying(true)
    setTimeout(() => {
      setSignedIn(true)
      navigate('/dashboard', { replace: true })
    }, 600)
  }
  return (
    <AuthLayout>
      <p className="eyebrow">{'Step 2 of 2'}</p>
      <h2 className="mt-1 text-[28px] font-extrabold tracking-[-1px]">{'Verify it’s you'}</h2>
      <p className="mt-1 text-muted">{'We sent a 6-digit code to +971 50 ••• •• 42.'}</p>
      <form className="mt-6 space-y-4" onSubmit={verify} noValidate>
        <fieldset>
          <legend className="wf-label">{'Verification code'}</legend>
          <div className="flex gap-2">
            {digits.map((m, f) => (
              <input
                key={f}
                ref={(v) => {
                  digitInputs.current[f] = v
                }}
                inputMode="numeric"
                aria-label={`Digit ${f + 1}`}
                value={m}
                maxLength={1}
                onChange={(v) => changeDigit(f, v.target.value)}
                onKeyDown={(v) => {
                  var b
                  return (
                    v.key === 'Backspace' &&
                    !m &&
                    f > 0 &&
                    ((b = digitInputs.current[f - 1]) == null ? undefined : b.focus())
                  )
                }}
                onPaste={(v) => {
                  const b = v.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6).split('')
                  if (b.length) {
                    v.preventDefault()
                    setDigits([...b, '', '', '', '', '', ''].slice(0, 6))
                  }
                }}
                className={`wf-input h-12 w-11 px-0 text-center text-h3 ${error ? 'wf-input-error' : ''}`}
              />
            ))}
          </div>
          {error && (
            <p className="mt-1 text-caption text-danger" role="alert">
              {error}
            </p>
          )}
        </fieldset>
        <Button type="submit" className="w-full" loading={verifying}>
          {'Verify and continue'}
        </Button>
        <p className="text-caption text-muted">
          {'Didn’t get it? '}
          <button type="button" className="font-medium text-primary hover:underline">
            {'Resend code'}
          </button>
          {' in 0:45'}
        </p>
      </form>
      <p className="mt-6 rounded border border-dashed border-control bg-canvas p-3 text-caption text-muted">
        {'Wireframe demo: any 6 digits work; 000000 shows the error state.'}
      </p>
    </AuthLayout>
  )
}
export function ForgotPasswordPage() {
  const [email, setEmail] = React.useState('')
  const [error, setError] = React.useState('')
  const [sent, setSent] = React.useState(false)
  const [sending, setSending] = React.useState(false)
  return (
    <AuthLayout>
      {sent ? (
        <div>
          <CircleCheckIcon className="h-10 w-10 text-primary" aria-hidden />
          <h2 className="mt-4 text-[28px] font-extrabold tracking-[-1px]">{'Check your email'}</h2>
          <p className="mt-1 text-muted">
            {'If an account exists for '}
            {email}
            {', you’ll get a reset link within a few minutes.'}
          </p>
          <Link
            to="/reset-password"
            className="mt-6 inline-block text-caption font-medium text-primary hover:underline"
          >
            {'Open the reset link (demo)'}
          </Link>
          <div className="mt-2">
            <Link to="/sign-in" className="text-caption text-muted hover:underline">
              {'Back to sign in'}
            </Link>
          </div>
        </div>
      ) : (
        <form
          noValidate
          onSubmit={(o) => {
            if ((o.preventDefault(), !isEmail(email)))
              return setError('Enter a valid email address')
            setSending(true)
            setTimeout(() => {
              setSending(false)
              setSent(true)
            }, 700)
          }}
        >
          <p className="eyebrow">{'Account help'}</p>
          <h2 className="mt-1 text-[28px] font-extrabold tracking-[-1px]">{'Forgot password'}</h2>
          <p className="mt-1 text-muted">
            {'Enter the email you use for the broker portal and we’ll send a reset link.'}
          </p>
          <TextInput
            className="mt-6"
            label="Email"
            required
            type="email"
            value={email}
            error={error}
            onChange={(o) => {
              setEmail(o.target.value)
              setError('')
            }}
          />
          <Button type="submit" className="mt-4 w-full" loading={sending}>
            {'Send reset link'}
          </Button>
          <Link to="/sign-in" className="mt-4 inline-block text-caption text-muted hover:underline">
            {'Back to sign in'}
          </Link>
        </form>
      )}
    </AuthLayout>
  )
}
const passwordRules: { id: string; label: string; test: (value: string) => boolean }[] = [
  { id: 'len', label: 'At least 8 characters', test: (e) => e.length >= 8 },
  { id: 'up', label: '1 uppercase letter', test: (e) => /[A-Z]/.test(e) },
  { id: 'lo', label: '1 lowercase letter', test: (e) => /[a-z]/.test(e) },
  { id: 'num', label: '1 number', test: (e) => /\d/.test(e) },
  { id: 'sp', label: '1 special character', test: (e) => /[^A-Za-z0-9]/.test(e) },
]
export function PasswordRules({ value }: { value: string }) {
  return (
    <ul className="mt-2 space-y-1 text-caption" aria-live="polite">
      {passwordRules.map((t) => {
        const r = t.test(value)
        return (
          <li
            key={t.id}
            className={`flex items-center gap-2 ${r ? 'font-semibold text-success' : 'text-muted'}`}
          >
            <span aria-hidden>{r ? '✓' : '○'}</span>
            {t.label}
            <span className="sr-only">{r ? 'met' : 'not met'}</span>
          </li>
        )
      })}
    </ul>
  )
}
export const validPassword = (e: string) => passwordRules.every((t) => t.test(e))
export function ResetPasswordPage() {
  const navigate = useNavigate()
  const [password, setPassword] = React.useState('')
  const [confirmation, setConfirmation] = React.useState('')
  const [reset, setReset] = React.useState(false)
  const canReset = validPassword(password) && password === confirmation
  return (
    <AuthLayout>
      {reset ? (
        <div>
          <CircleCheckIcon className="h-10 w-10 text-primary" aria-hidden />
          <h2 className="mt-4 text-[28px] font-extrabold tracking-[-1px]">{'Password updated'}</h2>
          <p className="mt-1 text-muted">{'You can now sign in with your new password.'}</p>
          <Button className="mt-6 w-full" onClick={() => navigate('/sign-in')}>
            {'Back to sign in'}
          </Button>
        </div>
      ) : (
        <form
          noValidate
          onSubmit={(o) => {
            o.preventDefault()
            if (canReset) {
              setReset(true)
            }
          }}
        >
          <p className="eyebrow">{'Account help'}</p>
          <h2 className="mt-1 text-[28px] font-extrabold tracking-[-1px]">
            {'Set a new password'}
          </h2>
          <div className="mt-6 space-y-4">
            <div>
              <PasswordInput
                label="New password"
                value={password}
                onChange={(o) => setPassword(o.target.value)}
              />
              <PasswordRules value={password} />
            </div>
            <PasswordInput
              label="Confirm new password"
              value={confirmation}
              onChange={(o) => setConfirmation(o.target.value)}
              error={confirmation && password !== confirmation ? 'Passwords don’t match' : ''}
            />
            <Button type="submit" className="w-full" disabled={!canReset}>
              {'Update password'}
            </Button>
          </div>
        </form>
      )}
    </AuthLayout>
  )
}
