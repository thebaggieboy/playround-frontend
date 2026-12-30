"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { ArrowRight, Play } from "lucide-react"
import Link from "next/link"
import { motion, AnimatePresence, useScroll, useTransform } from "framer-motion"

export function Hero() {
  const [titleIndex, setTitleIndex] = useState(0)
  const { scrollY } = useScroll()
  
  // Apple-style parallax fade on scroll
  const y1 = useTransform(scrollY, [0, 500], [0, 100])
  const opacity = useTransform(scrollY, [0, 400], [1, 0])
  const scale = useTransform(scrollY, [0, 400], [1, 0.95])

  useEffect(() => {
    const interval = setInterval(() => {
      setTitleIndex((prev) => (prev + 1) % 3)
    }, 3000)
    return () => clearInterval(interval)
  }, [])

  return (
    <section className="relative min-h-[90vh] flex flex-col items-center justify-center py-20 px-4 sm:px-6 lg:px-8 overflow-hidden bg-transparent perspective-1000 text-xs">
      <style dangerouslySetInnerHTML={{ __html: `
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&display=swap');
      ` }} />
      {/* Subtle ambient accents */}
      <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-white/10 to-transparent" />
      
      {/* Sleek, deep background flares */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[60vw] h-[60vw] max-w-[800px] max-h-[800px] rounded-full bg-blue-500/10 blur-[120px] pointer-events-none mix-blend-screen" />
      <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-[80vw] h-[400px] rounded-[100%] bg-indigo-500/10 blur-[100px] pointer-events-none mt-20" />

      <motion.div 
        style={{ y: y1, opacity, scale }}
        className="max-w-4xl mx-auto relative z-10 w-full flex flex-col items-center text-center mt-10 md:mt-16"
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
          className="inline-block mb-8"
        >
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-none text-[11px] font-semibold uppercase tracking-[0.14em] bg-white/[0.06] text-slate-200 border border-white/15 backdrop-blur-xl">
            <span className="w-1.5 h-1.5 rounded-none bg-blue-400 animate-pulse shadow-[0_0_8px_rgba(96,165,250,0.9)]" />
            Introducing intelligent financial workflows
          </div>
        </motion.div>

        <div className="flex flex-col gap-3 relative z-20 w-full items-center mb-6">
          <motion.h1
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
            className="text-4xl sm:text-6xl md:text-7xl lg:text-[5.25rem] font-semibold text-white leading-[1.0] tracking-[-0.04em] text-balance"
            style={{ 
              fontFamily: "-apple-system, BlinkMacSystemFont, 'SF Pro Display', Inter, sans-serif" 
            }}
          >
            Financial analysis,{" "}
            <br className="hidden sm:block" />
            <span className="text-transparent bg-clip-text bg-gradient-to-b from-white via-white to-slate-300 drop-shadow-sm">
              beautifully simple.
            </span>
          </motion.h1>

          <div className="h-[36px] sm:h-[44px] md:h-[52px] w-full relative overflow-hidden mt-2">
            <AnimatePresence mode="wait">
              <motion.div
                key={titleIndex}
                initial={{ opacity: 0, y: 40 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -40 }}
                transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
                className="absolute inset-0 text-xl sm:text-2xl md:text-3xl text-blue-300 font-semibold leading-none tracking-tight flex items-center justify-center"
                style={{ fontFamily: "-apple-system, BlinkMacSystemFont, 'SF Pro Display', Inter, sans-serif" }}
              >
                {["Predictive Forecasting.", "Dynamic Modeling.", "Data-Driven Insights."][titleIndex]}
              </motion.div>
            </AnimatePresence>
          </div>
        </div>

        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.2, ease: "easeOut" }}
          className="text-sm sm:text-base md:text-lg text-slate-300 max-w-xl leading-snug text-balance font-normal tracking-[-0.01em] mb-10"
          style={{ fontFamily: "-apple-system, BlinkMacSystemFont, 'SF Pro Text', Inter, sans-serif" }}
        >
          Playground merges enterprise-grade engine power with a stunning, consumer-grade experience. Zero setup, zero friction.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.3, ease: "easeOut" }}
          className="flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-4 w-full max-w-md mx-auto"
        >
          <Link href="/signup" className="w-full sm:w-auto">
            <Button
              size="lg"
              className="rounded-none px-8 h-12 text-sm font-semibold tracking-wide bg-white text-black hover:bg-slate-200 shadow-[0_0_40px_rgba(255,255,255,0.12)] transition-all duration-200 w-full"
            >
              Get Started Free
            </Button>
          </Link>
          <Link href="/demo" className="w-full sm:w-auto">
            <Button
              size="lg"
              variant="outline"
              className="rounded-none px-8 h-12 text-sm font-semibold tracking-wide border-white/25 bg-white/[0.04] backdrop-blur-xl text-white hover:bg-white/[0.12] hover:text-white transition-all duration-200 w-full"
            >
              Contact Sales
            </Button>
          </Link>
        </motion.div>

        {/* Minimalist high-contrast stats */}
        <motion.div
          initial={{ opacity: 0, filter: "blur(10px)" }}
          animate={{ opacity: 1, filter: "blur(0px)" }}
          transition={{ duration: 1, delay: 0.6 }}
          className="flex items-center justify-center gap-6 sm:gap-12 pt-12 mt-6 sm:mt-10 border-t border-white/10"
        >
          <div className="flex flex-col items-center">
            <p className="text-2xl sm:text-3xl font-bold text-white leading-none tracking-tight">2,900+</p>
            <p className="text-[10px] sm:text-[11px] text-slate-300 mt-1.5 font-semibold tracking-[0.14em] uppercase">Teams</p>
          </div>
          <div className="w-px h-8 bg-white/20" />
          <div className="flex flex-col items-center">
            <p className="text-2xl sm:text-3xl font-bold text-white leading-none tracking-tight">99.9%</p>
            <p className="text-[10px] sm:text-[11px] text-slate-300 mt-1.5 font-semibold tracking-[0.14em] uppercase">Reliability</p>
          </div>
          <div className="w-px h-8 bg-white/20" />
          <div className="flex flex-col items-center">
            <p className="text-2xl sm:text-3xl font-bold text-white leading-none tracking-tight">&lt;1ms</p>
            <p className="text-[10px] sm:text-[11px] text-slate-300 mt-1.5 font-semibold tracking-[0.14em] uppercase">Latency</p>
          </div>
        </motion.div>
      </motion.div>
    </section>
  )
}
