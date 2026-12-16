"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { useRouter, useSearchParams } from "next/navigation"
import {
  AlertCircle,
  CheckCircle2,
  Circle,
  Eye,
  EyeOff,
  Loader2,
  LockKeyhole,
  Mail,
  UserPlus,
  UserRound,
} from "lucide-react"
import { toast } from "sonner"
import { GoogleIcon } from "@/components/auth/login-form"
import { useSessionContext } from "@/components/session-provider"
import { ImageUploadField } from "@/components/shared/image-upload-field"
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
import { dashboardHome } from "@/lib/roles"
import { cn } from "@/lib/utils"

type AccountType = "customer" | "owner"

const ACCOUNT_TYPES: {
  value: AccountType
  label: string
  description: string
}[] = [
  {
    value: "customer",
    label: "Customer",
    description: "Browse, favorite and book equipment.",
  },
  {
    value: "owner",
    label: "Equipment Owner",
    description: "List your equipment and earn from rentals.",
  },
]

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export function RegisterForm() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const { isAuthenticated, isPending, user } = useSessionContext()

  const redirectParam = searchParams.get("redirect")
  const redirectTo =
    redirectParam && redirectParam.startsWith("/") && !redirectParam.startsWith("//")
      ? redirectParam
      : null

  const [accountType, setAccountType] = useState<AccountType>("customer")
  const [name, setName] = useState("")
  const [email, setEmail] = useState("")
  const [photoUrl, setPhotoUrl] = useState("")
  const [password, setPassword] = useState("")
  const [confirmPassword, setConfirmPassword] = useState("")
  const [showPassword, setShowPassword] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [googleLoading, setGoogleLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!isPending && isAuthenticated) {
      router.replace(redirectTo ?? dashboardHome(user?.role))
    }
  }, [isPending, isAuthenticated, user?.role, redirectTo, router])

  const passwordChecks = [
    { label: "At least 6 characters", passed: password.length >= 6 },
    { label: "Contains an uppercase letter", passed: /[A-Z]/.test(password) },
    { label: "Contains a lowercase letter", passed: /[a-z]/.test(password) },
  ]
  const passwordValid = passwordChecks.every((check) => check.passed)
  const passwordsMatch =
    confirmPassword.length > 0 && confirmPassword === password

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError(null)

    if (name.trim().length < 2) {
      setError("Please enter your full name (at least 2 characters).")
      return
    }

    if (!EMAIL_PATTERN.test(email.trim())) {
      setError("Please enter a valid email address.")
      return
    }

    if (!passwordValid) {
      setError(
        "Password must be at least 6 characters and include both uppercase and lowercase letters."
      )
      return
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match.")
      return
    }

    const trimmedPhoto = photoUrl.trim()

    if (trimmedPhoto && !/^https?:\/\//i.test(trimmedPhoto)) {
      setError("Profile photo must be a valid http:// or https:// image URL.")
      return
    }

    setSubmitting(true)

    // `role` is a Better Auth additional field (input enabled on the server and
    // sanitised by a database hook so self-signup can only pick customer/owner).
    const roleField: Record<string, string> = { role: accountType }

    const { error: signUpError } = await authClient.signUp.email({
      name: name.trim(),
      email: email.trim(),
      password,
      image: trimmedPhoto || undefined,
      ...roleField,
    })

    if (signUpError) {
      setError(
        signUpError.message ||
          "Could not create your account. The email may already be registered."
      )
      setSubmitting(false)
      return
    }

    toast.success("Account created! Welcome to RentHub.")
    window.location.assign(redirectTo ?? dashboardHome(accountType))
  }

  async function handleGoogleSignUp() {
    setError(null)
    setGoogleLoading(true)

    const { error: socialError } = await authClient.signIn.social({
      provider: "google",
      callbackURL: redirectTo ?? "/dashboard",
    })

    if (socialError) {
      setError(
        socialError.message || "Could not start Google sign up. Try again."
      )
      setGoogleLoading(false)
    }
  }

  const loginHref = redirectTo
    ? `/login?redirect=${encodeURIComponent(redirectTo)}`
    : "/login"

  return (
    <Card className="mx-auto w-full max-w-lg gap-0 p-0 shadow-lg">
      <CardHeader className="px-6 pt-6 sm:px-7 sm:pt-7">
        <CardTitle className="font-heading text-2xl font-bold">
          Create your RentHub account
        </CardTitle>
        <CardDescription>
          Join as a customer to rent equipment or as an owner to list it.
        </CardDescription>
      </CardHeader>

      <CardContent className="space-y-5 px-6 pt-5 pb-6 sm:px-7 sm:pb-7">
        <div className="space-y-2">
          <Label>Account type</Label>
          <div className="grid gap-2 sm:grid-cols-2" role="radiogroup" aria-label="Account type">
            {ACCOUNT_TYPES.map((option) => {
              const selected = accountType === option.value
              return (
                <button
                  key={option.value}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  onClick={() => setAccountType(option.value)}
                  disabled={submitting}
                  className={cn(
                    "rounded-xl border px-3.5 py-3 text-left transition-all",
                    selected
                      ? "border-primary bg-primary/10 ring-2 ring-primary/30"
                      : "border-border bg-background hover:border-primary/40 hover:bg-muted/50"
                  )}
                >
                  <span className="flex items-center gap-2 text-sm font-semibold text-foreground">
                    <span
                      className={cn(
                        "flex size-4 items-center justify-center rounded-full border",
                        selected ? "border-primary" : "border-muted-foreground/50"
                      )}
                    >
                      {selected && <span className="size-2 rounded-full bg-primary" />}
                    </span>
                    {option.label}
                  </span>
                  <span className="mt-1 block pl-6 text-xs leading-relaxed text-muted-foreground">
                    {option.description}
                  </span>
                </button>
              )
            })}
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="register-name">Full name</Label>
              <div className="relative">
                <UserRound className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  id="register-name"
                  autoComplete="name"
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  placeholder="Jane Doe"
                  className="h-10 pl-9"
                  required
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="register-email">Email address</Label>
              <div className="relative">
                <Mail className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  id="register-email"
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
          </div>

          <ImageUploadField
            id="register-photo"
            label="Profile photo (optional)"
            hint="Upload a photo or paste an image URL. JPEG, PNG, WEBP or GIF up to 5 MB."
            value={photoUrl}
            onChange={setPhotoUrl}
            aspect="square"
            disabled={submitting}
          />

          <div className="space-y-2">
            <Label htmlFor="register-password">Password</Label>
            <div className="relative">
              <LockKeyhole className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                id="register-password"
                type={showPassword ? "text" : "password"}
                autoComplete="new-password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                placeholder="Create a strong password"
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
            <ul className="grid gap-1 sm:grid-cols-3">
              {passwordChecks.map((check) => (
                <li
                  key={check.label}
                  className={cn(
                    "flex items-center gap-1.5 text-xs",
                    check.passed ? "text-foreground" : "text-muted-foreground"
                  )}
                >
                  {check.passed ? (
                    <CheckCircle2 className="size-3.5 shrink-0 text-primary" />
                  ) : (
                    <Circle className="size-3.5 shrink-0" />
                  )}
                  {check.label}
                </li>
              ))}
            </ul>
          </div>

          <div className="space-y-2">
            <Label htmlFor="register-confirm">Confirm password</Label>
            <div className="relative">
              <LockKeyhole className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                id="register-confirm"
                type={showPassword ? "text" : "password"}
                autoComplete="new-password"
                value={confirmPassword}
                onChange={(event) => setConfirmPassword(event.target.value)}
                placeholder="Re-enter your password"
                className="h-10 pl-9"
                aria-invalid={
                  confirmPassword.length > 0 && !passwordsMatch ? true : undefined
                }
                required
              />
            </div>
            {confirmPassword.length > 0 && !passwordsMatch && (
              <p className="text-xs font-medium text-destructive">
                Passwords do not match yet.
              </p>
            )}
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
                Creating account…
              </>
            ) : (
              <>
                <UserPlus className="size-4" />
                Create account
              </>
            )}
          </Button>
        </form>

        <div className="flex items-center gap-3">
          <Separator className="flex-1" />
          <span className="text-xs tracking-wide text-muted-foreground uppercase">
            or continue with
          </span>
          <Separator className="flex-1" />
        </div>

        <Button
          type="button"
          variant="outline"
          size="lg"
          className="h-11 w-full"
          disabled={googleLoading || submitting}
          onClick={handleGoogleSignUp}
        >
          {googleLoading ? (
            <Loader2 className="size-4 animate-spin" />
          ) : (
            <GoogleIcon className="size-4.5" />
          )}
          Sign up with Google
        </Button>
        <p className="-mt-2 text-center text-xs text-muted-foreground">
          Google accounts start with the customer role. An admin can upgrade
          you to owner later.
        </p>

        <p className="text-center text-sm text-muted-foreground">
          Already have an account?{" "}
          <Link
            href={loginHref}
            className="font-medium text-foreground underline underline-offset-4 transition-colors hover:text-primary"
          >
            Sign in
          </Link>
        </p>
      </CardContent>
    </Card>
  )
}
