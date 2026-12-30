"use client"

import { motion } from "framer-motion"
import { useInView } from "framer-motion"
import { useRef } from "react"
import { Shield, Award, Lock, CheckCircle2 } from "lucide-react"

const logoNames = [
  "Goldman Sachs",
  "Morgan Stanley",
  "Deloitte",
  "KPMG",
  "McKinsey",
  "JP Morgan",
  "BlackRock",
  "Fidelity",
]

const trustBadges = [
  {
    icon: Shield,
    label: "SOC 2 Type II",
    description: "Enterprise security certified",
  },
  {
    icon: Lock,
    label: "256-bit Encryption",
    description: "Bank-grade data protection",
  },
  {
    icon: Award,
    label: "GDPR Compliant",
    description: "Full EU data regulation",
  },
  {
    icon: CheckCircle2,
    label: "99.9% Uptime SLA",
    description: "Guaranteed availability",
  },
]

export function TrustedBy() {
  const ref = useRef(null)
  const isInView = useInView(ref, { once: true, margin: "-100px" })

  return (
    <section
      ref={ref}
      className="py-16 md:py-24 px-4 sm:px-6 lg:px-8 bg-white relative overflow-hidden"
    >
      <div className="absolute top-0 left-0 right-0 h-px bg-slate-200" />

      <div className="max-w-7xl mx-auto relative z-10">
        {/* Logo marquee */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 15 }}
          transition={{ duration: 0.6 }}
          className="text-center mb-12"
        >
          <p className="text-[11px] font-semibold text-slate-700 uppercase tracking-[0.14em] mb-6">
            Trusted by finance teams at leading institutions
          </p>
          <div className="relative overflow-hidden">
            <div className="absolute left-0 top-0 bottom-0 w-20 bg-gradient-to-r from-white to-transparent z-10" />
            <div className="absolute right-0 top-0 bottom-0 w-20 bg-gradient-to-l from-white to-transparent z-10" />
            <div className="flex animate-[scroll_25s_linear_infinite]">
              {[...logoNames, ...logoNames].map((name, i) => (
                <div
                  key={i}
                  className="flex-shrink-0 mx-6 flex items-center gap-2.5 px-5 py-2.5 rounded-none border border-slate-300 bg-slate-50"
                >
                  <div className="w-7 h-7 rounded-none bg-slate-900 flex items-center justify-center">
                    <span className="text-[11px] font-bold text-white">
                      {name[0]}
                    </span>
                  </div>
                  <span className="text-xs font-semibold text-slate-900 whitespace-nowrap tracking-wide">
                    {name}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </motion.div>

        {/* Trust badges */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 15 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="grid grid-cols-2 lg:grid-cols-4 gap-4"
        >
          {trustBadges.map((badge, index) => {
            const Icon = badge.icon
            return (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 10 }}
                animate={
                  isInView
                    ? { opacity: 1, y: 0 }
                    : { opacity: 0, y: 10 }
                }
                transition={{ duration: 0.4, delay: 0.3 + index * 0.08 }}
                className="flex items-center gap-3 p-4 rounded-none border border-slate-300 bg-white hover:border-slate-900 transition-colors duration-200"
              >
                <div className="w-9 h-9 rounded-none bg-blue-50 border border-blue-200 flex items-center justify-center flex-shrink-0">
                  <Icon className="w-4 h-4 text-blue-700" />
                </div>
                <div>
                  <p className="text-xs font-bold text-slate-900 leading-tight uppercase tracking-wide">
                    {badge.label}
                  </p>
                  <p className="text-[11px] text-slate-600 leading-snug mt-0.5">
                    {badge.description}
                  </p>
                </div>
              </motion.div>
            )
          })}
        </motion.div>
      </div>
    </section>
  )
}
