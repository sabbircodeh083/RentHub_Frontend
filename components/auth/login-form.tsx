"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { useRouter, useSearchParams } from "next/navigation"
import {
  AlertCircle,
  Eye,
  EyeOff,
  Loader2,
  LockKeyhole,
  LogIn,
  Mail,
} from "lucide-react"
import { toast } from "sonner"
import { useSessionContext } from "@/components/session-provider"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Separator } from "@/components/ui/separator"
import { authClient } from "@/lib/auth-client"
import { DEMO_ACCOUNTS } from "@/lib/constants"
import { dashboardHome } from "@/lib/roles"
import { cn } from "@/lib/utils"

export function GoogleIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className={className}>
      <path
        fill="#4285F4"
        d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47a5.53 5.53 0 0 1-2.4 3.63v3h3.88c2.27-2.09 3.54-5.17 3.54-8.87Z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.71-4.96H1.28v3.09A11.99 11.99 0 0 0 12 24Z"
      />
      <path
        fill="#FBBC05"
        d="M5.29 14.29A7.2 7.2 0 0 1 4.91 12c0-.79.14-1.56.38-2.29V6.62H1.28A11.99 11.99 0 0 0 0 12c0 1.94.46 3.77 1.28 5.38l4.01-3.09Z"
      />
      <path
        fill="#EA4335"
        d="M12 4.75c1.76 0 3.34.61 4.59 1.79l3.44-3.44C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.69 1.28 6.62l4.01 3.09C6.23 6.86 8.88 4.75 12 4.75Z"
      />
    </svg>
  )
}

export function LoginForm() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const { isAuthenticated, isPending, user } = useSessionContext()

  const redirectParam = searchParams.get("redirect")
  const redirectTo =
    redirectParam && redirectParam.startsWith("/") && !redirectParam.startsWith("//")
      ? redirectParam
      : null

  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [showPassword, setShowPassword] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [googleLoading, setGoogleLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!isPending && isAuthenticated) {
      router.replace(redirectTo ?? dashboardHome(user?.role))
    }
  }, [isPending, isAuthenticated, user?.role, redirectTo, router])

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError(null)

    if (!email.trim() || !password) {
      setError("Enter your email address and password.")
      return
    }

    setSubmitting(true)

    const { error: signInError } = await authClient.signIn.email({
      email: email.trim(),
      password,
    })

    if (signInError) {
      setError(
        signInError.message ||
          "Could not sign you in. Check your email and password."
      )
      setSubmitting(false)
      return
    }

    toast.success("Welcome back!")
    window.location.assign(redirectTo ?? "/dashboard")
  }

  async function handleGoogleSignIn() {
    setError(null)
    setGoogleLoading(true)

    const { error: socialError } = await authClient.signIn.social({
      provider: "google",
      callbackURL: redirectTo ?? "/dashboard",
    })

    if (socialError) {
      setError(
        socialError.message || "Could not start Google sign in. Try again."
      )
      setGoogleLoading(false)
    }
  }

  function fillDemoAccount(index: number) {
    const account = DEMO_ACCOUNTS[index]
    setEmail(account.email)
    setPassword(account.password)
    setError(null)
    toast.info(`${account.label} demo credentials filled in.`)
  }

  const registerHref = redirectTo
    ? `/register?redirect=${encodeURIComponent(redirectTo)}`
    : "/register"

  return (
    <Card className="mx-auto w-full max-w-md gap-0 p-0 shadow-lg">
      <CardHeader className="px-6 pt-6 sm:px-7 sm:pt-7">
        <CardTitle className="font-heading text-2xl font-bold">
          Welcome back
        </CardTitle>
        <CardDescription>
          Sign in to book equipment, manage rentals or access your dashboard.
        </CardDescription>
      </CardHeader>

      <CardContent className="space-y-5 px-6 pt-5 pb-6 sm:px-7 sm:pb-7">
        <Button
          type="button"
          variant="outline"
          size="lg"
          className="h-11 w-full"
          disabled={googleLoading || submitting}
          onClick={handleGoogleSignIn}
        >
          {googleLoading ? (
            <Loader2 className="size-4 animate-spin" />
          ) : (
            <GoogleIcon className="size-4.5" />
          )}
          Continue with Google
        </Button>

        <div className="flex items-center gap-3">
          <Separator className="flex-1" />
          <span className="text-xs tracking-wide text-muted-foreground uppercase">
            or sign in with email
          </span>
          <Separator className="flex-1" />
        </div>

        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          <div className="space-y-2">
            <Label htmlFor="login-email">Email address</Label>
            <div className="relative">
              <Mail className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                id="login-email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="you@example.com"
                className="h-10 pl-9"
                required
              />
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label htmlFor="login-password">Password</Label>
              <span className="text-xs text-muted-foreground">
                Min. 6 chars, upper &amp; lower case
              </span>
            </div>
            <div className="relative">
              <LockKeyhole className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                id="login-password"
                type={showPassword ? "text" : "password"}
                autoComplete="current-password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                placeholder="Enter your password"
                className="h-10 pr-10 pl-9"
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword((visible) => !visible)}
                aria-label={showPassword ? "Hide password" : "Show password"}
                className="absolute top-1/2 right-2 flex size-7 -translate-y-1/2 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
              >
                {showPassword ? (
                  <EyeOff className="size-4" />
                ) : (
                  <Eye className="size-4" />
                )}
              </button>
            </div>
          </div>

          {error && (
            <div
              role="alert"
              className="flex items-start gap-2.5 rounded-xl border border-destructive/40 bg-destructive/10 p-3 text-sm text-destructive"
            >
              <AlertCircle className="mt-0.5 size-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <Button
            type="submit"
            size="lg"
            className="h-11 w-full text-sm"
            disabled={submitting || googleLoading}
          >
            {submitting ? (
              <>
                <Loader2 className="size-4 animate-spin" />
                Signing in…
              </>
            ) : (
              <>
                <LogIn className="size-4" />
                Sign in
              </>
            )}
          </Button>
        </form>

        <div className="rounded-xl border border-border bg-muted/40 p-3.5">
          <p className="text-xs font-semibold tracking-wide text-foreground uppercase">
            Try a demo account
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            Click a role to fill in its demo credentials.
          </p>
          <div className="mt-3 grid gap-2 sm:grid-cols-3">
            {DEMO_ACCOUNTS.map((account, index) => (
              <button
                key={account.label}
                type="button"
                onClick={() => fillDemoAccount(index)}
                className={cn(
                  "rounded-lg border border-border bg-background px-2.5 py-2 text-left transition-colors hover:border-primary/60 hover:bg-accent"
                )}
              >
                <span className="block text-xs font-semibold text-foreground">
                  {account.label}
                </span>
                <span className="mt-0.5 block truncate text-[11px] text-muted-foreground">
                  {account.email}
                </span>
                <span className="block truncate text-[11px] text-muted-foreground">
                  {account.password}
                </span>
              </button>
            ))}
          </div>
        </div>

        <p className="text-center text-sm text-muted-foreground">
          New to RentHub?{" "}
          <Link
            href={registerHref}
            className="font-medium text-foreground underline underline-offset-4 transition-colors hover:text-primary"
          >
            Create an account
          </Link>
        </p>
      </CardContent>
    </Card>
  )
}
