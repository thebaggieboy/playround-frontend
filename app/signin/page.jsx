"use client"

import { Suspense, useEffect, useState } from "react"
import Link from "next/link"
import { useRouter, useSearchParams } from "next/navigation"
import { useSelector } from "react-redux"
import { motion, AnimatePresence } from "framer-motion"
import {
  AlertCircle,
  ArrowRight,
  BarChart3,
  CheckCircle2,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  Mail,
  ShieldCheck,
  TrendingUp,
} from "lucide-react"
import { selectUser } from "../../features/user/userSlice"
import { selectToken } from "../../features/token/tokenSlice"
import useLogin, { parseLoginError } from "../../hooks/useLogin"
import { useToast } from "@/hooks/use-toast"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

function SignInContent() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const signupStatus = searchParams.get("user")
  const sessionStatus = searchParams.get("session")
  const user = useSelector(selectUser)
  const token = useSelector(selectToken)
  const rehydrated = useSelector((state) => state?._persist?.rehydrated ?? true)
  const { toast } = useToast()

  const [formData, setFormData] = useState({ email: "", password: "" })
  const [showPassword, setShowPassword] = useState(false)
  const [errorMessage, setErrorMessage] = useState("")

  const handleLoginSuccess = () => {
    const today = new Date()
    const oneMonthFromToday = new Date(today.getFullYear(), today.getMonth() + 1, today.getDate())
    document.cookie = `user_type=user; expires=${oneMonthFromToday.toUTCString()}; Path=/`
    toast({
      title: "Welcome back",
      description: "You have signed in to your Playground workspace.",
    })
    router.push("/dashboard")
  }

  const { isPending, mutateAsync: loginFn } = useLogin(undefined, handleLoginSuccess)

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
    if (errorMessage) setErrorMessage("")
  }

  const submit = async (e) => {
    e.preventDefault()
    setErrorMessage("")

    if (!formData.email.trim()) {
      setErrorMessage("Please enter your email address.")
      return
    }
    if (!formData.password) {
      setErrorMessage("Please enter your password.")
      return
    }

    try {
      await loginFn(formData)
    } catch (error) {
      const friendly = parseLoginError(error)
      setErrorMessage(friendly)
      toast({
        title: "Sign in failed",
        description: friendly,
        variant: "destructive",
      })
    }
  }

  return (
    <main className="relative min-h-screen overflow-hidden bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-primary/10 via-background to-background flex items-center justify-center px-4 py-12">
      {/* Subtle decorative glow */}
      <div className="pointer-events-none absolute -top-24 -right-24 h-96 w-96 rounded-full bg-primary/10 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-24 -left-24 h-96 w-96 rounded-full bg-blue-500/5 blur-3xl" />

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
              <TrendingUp className="h-3.5 w-3.5" />
              Enterprise Financial Modeling
            </div>
            <h1 className="text-4xl font-bold tracking-tight text-foreground leading-tight">
              Build audit-ready models in minutes, not weeks.
            </h1>
            <p className="text-base text-muted-foreground leading-relaxed">
              Sign in to access your 3-statement forecasts, debt schedules, scenario comparisons, and board-ready exports.
            </p>
          </div>

          <div className="grid gap-4">
            {[
              {
                icon: BarChart3,
                title: "Integrated 3-Statement Engine",
                desc: "Income statement, balance sheet, and cash flow dynamically linked and balanced.",
              },
              {
                icon: ShieldCheck,
                title: "Bankable Debt & Tax Schedules",
                desc: "DSCR lock-ups, capital allowances, tax holidays, and capitalized interest.",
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
                Welcome back
              </h2>
              <p className="text-sm text-muted-foreground">
                Sign in to your Playground account
              </p>
            </div>

            <AnimatePresence mode="wait">
              {sessionStatus === "expired" && !errorMessage && (
                <motion.div
                  key="session-expired"
                  initial={{ opacity: 0, y: -6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  className="flex items-start gap-3 rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-sm text-amber-800 dark:text-amber-300"
                  role="status"
                >
                  <AlertCircle className="h-4 w-4 mt-0.5 shrink-0" />
                  <p className="leading-snug">
                    Your session has expired. Please sign in again to continue.
                  </p>
                </motion.div>
              )}

              {signupStatus === "success" && !errorMessage && (
                <motion.div
                  key="signup-success"
                  initial={{ opacity: 0, y: -6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  className="flex items-start gap-3 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-700 dark:text-emerald-300"
                  role="status"
                >
                  <CheckCircle2 className="h-4 w-4 mt-0.5 shrink-0" />
                  <p className="leading-snug">
                    Your account has been created. Please sign in to access your workspace.
                  </p>
                </motion.div>
              )}

              {errorMessage && (
                <motion.div
                  key="login-error"
                  initial={{ opacity: 0, y: -6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  className="flex items-start gap-3 rounded-xl border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive"
                  role="alert"
                >
                  <AlertCircle className="h-4 w-4 mt-0.5 shrink-0" />
                  <p className="leading-snug font-medium">{errorMessage}</p>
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
                      errorMessage ? "border-destructive/60 focus-visible:ring-destructive/30" : ""
                    }`}
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <Label htmlFor="password" className="text-sm font-medium text-foreground">
                    Password
                  </Label>
                  <Link
                    href="/signin"
                    className="text-xs font-medium text-primary hover:underline underline-offset-4 transition-colors"
                  >
                    Forgot password?
                  </Link>
                </div>
                <div className="relative">
                  <Lock className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    name="password"
                    value={formData.password}
                    placeholder="••••••••"
                    autoComplete="current-password"
                    required
                    onChange={inputChangeHandler}
                    className={`h-11 pl-10 pr-10 bg-background/70 border-border focus-visible:ring-primary/30 transition-all ${
                      errorMessage ? "border-destructive/60 focus-visible:ring-destructive/30" : ""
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
              </div>

              <Button
                type="submit"
                disabled={isPending}
                className="w-full h-11 font-semibold rounded-xl shadow-sm shadow-primary/20 gap-2 transition-all"
              >
                {isPending ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Signing in...
                  </>
                ) : (
                  <>
                    Sign in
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
                <span className="bg-card px-3 text-muted-foreground">New to Playground?</span>
              </div>
            </div>

            <p className="text-center text-sm text-muted-foreground">
              Don&apos;t have an account?{" "}
              <Link
                href="/signup"
                className="font-semibold text-primary hover:underline underline-offset-4 transition-colors"
              >
                Create an account
              </Link>
            </p>
          </div>
        </motion.div>
      </div>
    </main>
  )
}

export default function SignIn() {
  return (
    <Suspense
      fallback={
        <main className="min-h-screen bg-background flex items-center justify-center">
          <Loader2 className="h-7 w-7 animate-spin text-primary" />
        </main>
      }
    >
      <SignInContent />
    </Suspense>
  )
}
