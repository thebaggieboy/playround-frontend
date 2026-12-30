"use client"

import type React from "react"
import { motion } from "framer-motion"
import DashboardSidebar from "@/components/dashboard/sidebar"
import { CommandPalette } from "@/components/CommandPalette"
import OnboardingTour from "@/components/onboarding-tour"
import { useSelector } from "react-redux"
import { selectToken } from "@/features/token/tokenSlice"
import { useRouter } from "next/navigation"
import { useEffect } from "react"

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.08,
      delayChildren: 0.2,
    },
  },
}

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const token = useSelector(selectToken)
  const rehydrated = useSelector((state: any) => state?._persist?.rehydrated ?? true)
  const router = useRouter()

  const normalizedToken =
    typeof token === "string"
      ? token.trim()
      : token && typeof token === "object" && typeof (token as any).access === "string"
      ? (token as any).access.trim()
      : ""

  useEffect(() => {
    if (!rehydrated) return
    if (!normalizedToken) {
      router.replace("/signin")
    }
  }, [rehydrated, normalizedToken, router])

  if (!rehydrated || !normalizedToken) {
    return null
  }

  return (
    <div
      className="dashboard text-xs relative flex h-screen bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-primary/5 via-background to-background print:h-auto print:bg-white text-foreground print:text-black print:overflow-visible"
      style={{ fontFamily: "Poppins, Sans-serif", letterSpacing: 1, lineHeight: 1 }}
    >
      <CommandPalette />
      <OnboardingTour />
      <DashboardSidebar />

      <motion.main
        className="dashboard-content-density flex-1 flex flex-col overflow-hidden pt-16 lg:pt-0 print:overflow-visible print:bg-white print:text-black"
        initial="hidden"
        animate="visible"
        variants={containerVariants}
      >
        {children}
      </motion.main>
    </div>
  )
}
