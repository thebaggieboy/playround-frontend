"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useSelector } from "react-redux"
import { motion, AnimatePresence } from "framer-motion"
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  Layers,
  Loader2,
  Lock,
  Mail,
  ShieldCheck,
  Sparkles,
} from "lucide-react"
import { selectUser } from "../../features/user/userSlice"
import { selectToken } from "../../features/token/tokenSlice"
import useSignUp, { parseSignUpError } from "../../hooks/useSignUp"
import { useToast } from "@/hooks/use-toast"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Checkbox } from "@/components/ui/checkbox"

export default function SignUpPage() {
  const user = useSelector(selectUser)
  const token = useSelector(selectToken)
  const rehydrated = useSelector((state) => state?._persist?.rehydrated ?? true)
  const router = useRouter()
  const { toast } = useToast()

  const [formData, setFormData] = useState({
    email: "",
    password1: "",
    password2: "",
  })
  const [termsAccepted, setTermsAccepted] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [errorState, setErrorState] = useState(null)

  const handleSignUpSuccess = (data) => {
    if (data?.autoLoggedIn) {
      toast({
        title: "Account created",
        description: "Welcome to Playground! Redirecting to your dashboard.",
      })
      router.push("/dashboard")
    } else {
      toast({
        title: "Account created",
        description: "Please sign in with your new credentials.",
      })
      router.push("/signin?user=success")
    }
  }

  const { isPending, mutateAsync: signUpFn } = useSignUp(undefined, handleSignUpSuccess)

  useEffect(() => {
    if (!rehydrated) return
    const validToken =
      typeof token === "string"
        ? token.trim().length > 0
        : Boolean(token && typeof token === "object" && token.access)
    const validUser = user !== null && (!Array.isArray(user) || user.length > 0)
    if (validToken && validUser) {
      router.replace("/dashboard")
    }
  }, [rehydrated, token, user, router])

  const inputChangeHandler = (e) => {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value }))
    if (errorState) setErrorState(null)
  }

  const passwordsEntered = formData.password1.length > 0 && formData.password2.length > 0
  const passwordsMatch = passwordsEntered && formData.password1 === formData.password2
  const passwordTooShort = formData.password1.length > 0 && formData.password1.length < 8

  const submit = async (e) => {
    e.preventDefault()
    setErrorState(null)

    if (!formData.email.trim()) {
      setErrorState({ summary: "Please enter a valid email address.", details: [], fieldErrors: { email: "Required" } })
      return
    }
    if (formData.password1.length < 8) {
      const msg = "Password must be at least 8 characters long."
      setErrorState({ summary: msg, details: [], fieldErrors: { password: msg } })
      toast({ title: "Weak password", description: msg, variant: "destructive" })
      return
    }
    if (formData.password1 !== formData.password2) {
      const msg = "Passwords do not match. Please re-enter both fields."
      setErrorState({ summary: msg, details: [], fieldErrors: { password: msg } })
      toast({ title: "Passwords don't match", description: msg, variant: "destructive" })
      return
    }
    if (!termsAccepted) {
      const msg = "Please agree to the Terms of Service and Privacy Policy to continue."
      setErrorState({ summary: msg, details: [], fieldErrors: {} })
      return
    }

    try {
      await signUpFn({ email: formData.email, password: formData.password1 })
    } catch (error) {
      const parsed = parseSignUpError(error)
      setErrorState(parsed)
      toast({
        title: "Could not create account",
        description: parsed.summary,
        variant: "destructive",
      })
    }
  }

  return (
    <main className="relative min-h-screen overflow-hidden bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-primary/10 via-background to-background flex items-center justify-center px-4 py-12">
      {/* Subtle decorative glow */}
      <div className="pointer-events-none absolute -top-24 -left-24 h-96 w-96 rounded-full bg-primary/10 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-24 -right-24 h-96 w-96 rounded-full bg-blue-500/5 blur-3xl" />

      <div className="relative z-10 w-full max-w-5xl grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        {/* Left Branding Panel (desktop) */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.45, ease: "easeOut" }}
          className="hidden lg:flex lg:col-span-6 flex-col justify-between pr-6 space-y-8"
        >
          <div className="space-y-4">
            <div className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/5 px-3.5 py-1.5 text-xs font-medium text-primary">
              <Sparkles className="h-3.5 w-3.5" />
              Get Started Free
            </div>
            <h1 className="text-4xl font-bold tracking-tight text-foreground leading-tight">
              Financial modeling designed for clarity and speed.
            </h1>
            <p className="text-base text-muted-foreground leading-relaxed">
              Create your account to configure sector-ready projects, run sensitivities, and export investor-grade Excel and PDF reports.
            </p>
          </div>

          <div className="grid gap-4">
            {[
              {
                icon: Layers,
                title: "Multi-Sector Templates",
                desc: "Manufacturing, Energy & Power, Oil & Gas, Real Estate, Infrastructure, and more.",
              },
              {
                icon: ShieldCheck,
                title: "Validated Inputs & Outputs",
                desc: "Real-time completeness checks, balance-sheet audits, and clear error guidance.",
              },
            ].map((item) => {
              const Icon = item.icon
              return (
                <div
                  key={item.title}
                  className="flex items-start gap-3.5 rounded-xl border border-border/60 bg-card/50 p-4 backdrop-blur-sm"
                >
                  <div className="rounded-lg bg-primary/10 p-2 text-primary shrink-0">
                    <Icon className="h-4 w-4" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-foreground">{item.title}</p>
                    <p className="text-xs text-muted-foreground mt-0.5 leading-relaxed">{item.desc}</p>
                  </div>
                </div>
              )
            })}
          </div>
        </motion.div>

        {/* Right Auth Card */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, ease: "easeOut" }}
          className="lg:col-span-6 w-full max-w-md mx-auto"
        >
          <div className="rounded-2xl border border-border/80 bg-card/85 backdrop-blur-xl shadow-xl shadow-black/5 p-7 sm:p-9 space-y-6">
            <div className="space-y-1.5 text-center">
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground">
                Create your account
              </h2>
              <p className="text-sm text-muted-foreground">
                Join Playground and start building financial models
              </p>
            </div>

            <AnimatePresence mode="wait">
              {errorState && (
                <motion.div
                  key="signup-error"
                  initial={{ opacity: 0, y: -6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  className="flex items-start gap-3 rounded-xl border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive"
                  role="alert"
                >
                  <AlertCircle className="h-4 w-4 mt-0.5 shrink-0" />
                  <div className="space-y-1 leading-snug">
                    <p className="font-medium">{errorState.summary}</p>
                    {errorState.details?.length > 1 && (
                      <ul className="list-disc pl-4 space-y-0.5 text-xs opacity-90">
                        {errorState.details.slice(1).map((d, i) => (
                          <li key={i}>{d}</li>
                        ))}
                      </ul>
                    )}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            <form onSubmit={submit} className="space-y-4" noValidate>
              <div className="space-y-1.5">
                <Label htmlFor="email" className="text-sm font-medium text-foreground">
                  Email address
                </Label>
                <div className="relative">
                  <Mail className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    id="email"
                    type="email"
                    name="email"
                    value={formData.email}
                    placeholder="you@company.com"
                    autoComplete="email"
                    required
                    onChange={inputChangeHandler}
                    className={`h-11 pl-10 bg-background/70 border-border focus-visible:ring-primary/30 transition-all ${
                      errorState?.fieldErrors?.email ? "border-destructive/60 focus-visible:ring-destructive/30" : ""
                    }`}
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="password" className="text-sm font-medium text-foreground">
                  Password
                </Label>
                <div className="relative">
                  <Lock className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    id="password"
                    name="password1"
                    type={showPassword ? "text" : "password"}
                    value={formData.password1}
                    placeholder="At least 8 characters"
                    autoComplete="new-password"
                    required
                    onChange={inputChangeHandler}
                    className={`h-11 pl-10 pr-10 bg-background/70 border-border focus-visible:ring-primary/30 transition-all ${
                      errorState?.fieldErrors?.password || passwordTooShort
                        ? "border-destructive/60 focus-visible:ring-destructive/30"
                        : ""
                    }`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
                {passwordTooShort && (
                  <p className="text-xs text-amber-600 dark:text-amber-400">
                    Use at least 8 characters for a stronger password.
                  </p>
                )}
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="confirmPassword" className="text-sm font-medium text-foreground">
                  Confirm password
                </Label>
                <div className="relative">
                  <Lock className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    id="confirmPassword"
                    name="password2"
                    type={showConfirmPassword ? "text" : "password"}
                    value={formData.password2}
                    placeholder="Re-enter your password"
                    autoComplete="new-password"
                    required
                    onChange={inputChangeHandler}
                    className={`h-11 pl-10 pr-10 bg-background/70 border-border focus-visible:ring-primary/30 transition-all ${
                      passwordsEntered && !passwordsMatch
                        ? "border-destructive/60 focus-visible:ring-destructive/30"
                        : passwordsMatch
                        ? "border-emerald-500/60 focus-visible:ring-emerald-500/30"
                        : ""
                    }`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword((prev) => !prev)}
                    aria-label={showConfirmPassword ? "Hide password" : "Show password"}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                  >
                    {showConfirmPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
                {passwordsEntered && (
                  <p
                    className={`flex items-center gap-1.5 text-xs ${
                      passwordsMatch
                        ? "text-emerald-600 dark:text-emerald-400"
                        : "text-destructive"
                    }`}
                  >
                    {passwordsMatch ? (
                      <>
                        <CheckCircle2 className="h-3.5 w-3.5" /> Passwords match
                      </>
                    ) : (
                      <>
                        <AlertCircle className="h-3.5 w-3.5" /> Passwords do not match
                      </>
                    )}
                  </p>
                )}
              </div>

              <div className="flex items-start gap-2.5 pt-1">
                <Checkbox
                  id="terms"
                  checked={termsAccepted}
                  onCheckedChange={(checked) => {
                    setTermsAccepted(Boolean(checked))
                    if (errorState) setErrorState(null)
                  }}
                  className="mt-0.5 border-foreground/50 bg-background"
                />
                <Label
                  htmlFor="terms"
                  className="text-xs text-muted-foreground font-normal leading-relaxed cursor-pointer"
                >
                  I agree to the{" "}
                  <Link href="#" className="text-primary hover:underline underline-offset-4">
                    Terms of Service
                  </Link>{" "}
                  and{" "}
                  <Link href="#" className="text-primary hover:underline underline-offset-4">
                    Privacy Policy
                  </Link>
                </Label>
              </div>

              <Button
                type="submit"
                disabled={isPending}
                className="w-full h-11 font-semibold rounded-xl shadow-sm shadow-primary/20 gap-2 transition-all"
              >
                {isPending ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Creating account...
                  </>
                ) : (
                  <>
                    Create account
                    <ArrowRight className="h-4 w-4" />
                  </>
                )}
              </Button>
            </form>

            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-border/70" />
              </div>
              <div className="relative flex justify-center text-xs">
                <span className="bg-card px-3 text-muted-foreground">Already have an account?</span>
              </div>
            </div>

            <p className="text-center text-sm text-muted-foreground">
              <Link
                href="/signin"
                className="font-semibold text-primary hover:underline underline-offset-4 transition-colors"
              >
                Sign in to Playground
              </Link>
            </p>
          </div>
        </motion.div>
      </div>
    </main>
  )
}
