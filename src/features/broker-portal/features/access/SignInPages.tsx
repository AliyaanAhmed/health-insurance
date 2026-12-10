import { BrokerBrand, LanguageToggle } from '../../components/layout/BrokerLayout'
import {
  CircleCheckIcon,
  FilePenLineIcon,
  Grid2x2Icon,
  ShieldCheckIcon,
  UploadIcon,
} from '../../components/icons'
import { IconTile, Illustration } from '../../components/ui/Illustration'
import { Alert, ImagePlaceholder } from '../../components/ui/Feedback'
import { Link, useNavigate } from 'react-router-dom'
import * as React from 'react'
import { Checkbox, PasswordInput, TextInput } from '../../components/ui/Fields'
import { Button } from '../../components/ui/Button'
import { useBroker } from '../../state/BrokerProvider'
const demoPassword = 'Demo@1234'
const isEmail = (e: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e)
function AuthLayout({ children }: React.PropsWithChildren) {
  return (
    <div className="min-h-screen bg-canvas">
      <header className="flex h-header items-center gap-4 border-b border-line bg-white px-4 md:px-8">
        <BrokerBrand />
        <div className="ms-auto flex items-center gap-3">
          <LanguageToggle />
        </div>
      </header>
      <div className="mx-auto grid max-w-content items-center gap-10 px-4 py-10 md:px-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)] lg:py-16">
        <div>
          <p className="eyebrow">{'Broker portal · SME group medical'}</p>
          <h1 className="mt-4 font-display text-[40px] font-extrabold leading-[1.05] tracking-[-2px] text-ink md:text-hero">
            {'Group health quotes,'}
            <br />
            <span className="text-primary/60">{'done in minutes.'}</span>
          </h1>
          <p className="mt-5 max-w-md text-[16px] text-muted">
            {
              'Upload a census, compare TPA plans by category, price with Basmah fee and VAT, then collect member forms online, all in one place.'
            }
          </p>
          <ul id="how" className="mt-8 grid gap-3 sm:grid-cols-3">
            {(
              [
                [UploadIcon, 'Upload census'],
                [ShieldCheckIcon, 'Compare plans'],
                [FilePenLineIcon, 'Collect MAFs'],
              ] as const
            ).map(([t, r]) => (
              <li key={r} className="flex items-center gap-2 text-[13px] font-semibold text-ink">
                <IconTile icon={t} size="sm" />
                {r}
              </li>
            ))}
          </ul>
        </div>
        <div className="relative">
          <div className="relative overflow-hidden rounded-[32px] rounded-ss-[160px] bg-primary-soft lg:min-h-[640px]">
            <ImagePlaceholder
              className="absolute inset-0 hidden rounded-none bg-transparent lg:block"
              label=""
            />
            <div className="absolute bottom-8 start-8 hidden gap-3 lg:flex">
              <Illustration name="ids" className="h-28 w-32" />
            </div>
            <div className="relative p-4 sm:p-8 lg:absolute lg:end-8 lg:top-1/2 lg:w-[400px] lg:-translate-y-1/2 lg:p-0">
              <div className="w-full rounded-lg border border-line-subtle bg-white p-6 shadow-xl sm:p-8">
                {children}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
export function SignInPage() {
  const navigate = useNavigate()
  const { setBrokerUser } = useBroker()
  const [credentials, setCredentials] = React.useState({ email: '', password: '', remember: true })
  const [fieldErrors, setFieldErrors] = React.useState<{ email?: string; password?: string }>({})
  const [signInError, setSignInError] = React.useState('')
  const [signingIn, setSigningIn] = React.useState(false)
  const signIn = (u: React.FormEvent<HTMLFormElement>) => {
    u.preventDefault()
    const m: typeof fieldErrors = {}
    if (credentials.email) {
      if (!isEmail(credentials.email)) {
        m.email = 'Enter a valid email, e.g. name@agency.ae'
      }
    } else {
      m.email = 'Enter your email address'
    }
    if (!credentials.password) {
      m.password = 'Enter your password'
    }
    setFieldErrors(m)
    setSignInError('')
    if (!Object.keys(m).length) {
      setSigningIn(true)
      setTimeout(() => {
        setSigningIn(false)
        if (credentials.password !== demoPassword) {
          setSignInError(
            'Email or password is incorrect. 4 attempts left before your account is locked.',
          )
        } else {
          setBrokerUser(credentials.email)
          navigate('/verify', { replace: true })
        }
      }, 800)
    }
  }
  return (
    <AuthLayout>
      <p className="eyebrow">{'Welcome back'}</p>
      <h2 className="mt-1 text-[28px] font-extrabold tracking-[-1px]">{'Sign in'}</h2>
      <p className="mt-1 text-muted">{'Use your Direct Sales Two broker account.'}</p>
      <form className="mt-6 space-y-4" onSubmit={signIn} noValidate>
        {signInError && (
          <Alert type="error" title="Sign in failed">
            {signInError}
          </Alert>
        )}
        <TextInput
          label="Email"
          required
          type="email"
          autoComplete="email"
          value={credentials.email}
          error={fieldErrors.email}
          onChange={(u) => setCredentials({ ...credentials, email: u.target.value })}
          placeholder="name@agency.ae"
        />
        <PasswordInput
          autoComplete="current-password"
          value={credentials.password}
          error={fieldErrors.password}
          onChange={(u) => setCredentials({ ...credentials, password: u.target.value })}
        />
        <div className="flex items-center justify-between">
          <Checkbox
            label="Remember me"
            checked={credentials.remember}
            onChange={(u) => setCredentials({ ...credentials, remember: u })}
          />
          <Link
            to="/forgot-password"
            className="text-caption font-medium text-primary hover:underline"
          >
            {'Forgot password?'}
          </Link>
        </div>
        <Button type="submit" className="w-full" loading={signingIn}>
          {signingIn ? 'Signing in…' : 'Sign in'}
        </Button>
        <div className="flex items-center gap-3 text-caption text-muted">
          <hr className="flex-1 border-line" />
          {'or'}
          <hr className="flex-1 border-line" />
        </div>
        <Button
          variant="secondary"
          className="w-full"
          icon={Grid2x2Icon}
          onClick={() => navigate('/verify')}
        >
          {'Continue with Microsoft'}
        </Button>
      </form>
      <p className="mt-6 rounded border border-dashed border-control bg-canvas p-3 text-caption text-muted">
        {'Wireframe demo: use any email and the password '}
        <button
          type="button"
          className="font-mono text-wf-700 underline"
          onClick={() =>
            setCredentials({
              email: 'muhammad.ali@directsalestwo.ae',
              password: demoPassword,
              remember: true,
            })
          }
        >
          {demoPassword}
        </button>
        {' (click to fill). Any other password shows the error state.'}
      </p>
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
