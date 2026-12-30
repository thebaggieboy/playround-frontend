"use client"

import { Button } from "@/components/ui/button"
import { ArrowRight } from "lucide-react"
import Link from "next/link"
import { motion } from "framer-motion"

export function CTA() {
  return (
    <section className="py-14 sm:py-20 md:py-32 px-4 sm:px-6 lg:px-8 relative overflow-hidden bg-[#0f1b3d]">
      {/* Subtle ambient shapes */}
      <div className="absolute top-0 left-0 right-0 h-px bg-[#1d3a6e]" />
      <div className="absolute -top-20 left-1/3 w-80 h-80 rounded-full bg-[#1a3264]/30 blur-[120px] pointer-events-none" />
      <div className="absolute -bottom-16 right-1/4 w-64 h-64 rounded-full bg-[#162d5a]/40 blur-[100px] pointer-events-none" />

      <div className="max-w-4xl mx-auto text-center relative z-10">
        <motion.h2
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          viewport={{ once: true }}
          className="text-3xl sm:text-4xl md:text-5xl font-bold text-white leading-[1.05] tracking-tight mb-4 text-balance"
        >
          Ready to Transform Your{" "}
          <span className="text-blue-300">Financial Analysis?</span>
        </motion.h2>
        <motion.p
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.1 }}
          viewport={{ once: true }}
          className="text-sm sm:text-base md:text-lg text-slate-200 mb-8 max-w-xl mx-auto leading-snug"
        >
          Join finance professionals who are already using Playground to make
          better decisions faster.
        </motion.p>
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          viewport={{ once: true }}
          className="flex flex-col sm:flex-row gap-3 justify-center"
        >
          <Link href="/signup">
            <Button
              size="lg"
              className="bg-white hover:bg-slate-200 text-slate-950 rounded-none px-8 h-12 text-xs font-bold uppercase tracking-wider transition-all duration-200 w-full sm:w-auto"
            >
              Get Started Free
              <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
          </Link>
          <Button
            size="lg"
            variant="outline"
            className="rounded-none px-8 h-12 text-xs font-bold uppercase tracking-wider border-white/30 bg-transparent text-white hover:bg-white/10 hover:text-white transition-all duration-200 w-full sm:w-auto"
          >
            Schedule Demo
          </Button>
        </motion.div>
      </div>
    </section>
  )
}
