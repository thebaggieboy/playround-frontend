"use client"

import { TrendingUp, PieChart, BarChart3, Zap, ArrowRight, Sparkles } from "lucide-react"
import { useState } from "react"
import { motion } from "framer-motion"
import { useInView } from "framer-motion"
import { useRef } from "react"

export function UseCases() {
  const ref = useRef(null)
  const isInView = useInView(ref, { once: true, margin: "-100px" })
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null)

  const useCases = [
    {
      icon: TrendingUp,
      title: "Investment Analysis",
      description:
        "Evaluate investment opportunities with DCF and NPV models. Compare multiple scenarios with real-time data integration.",
      details: ["Automated DCF models", "Multi-scenario analysis", "Real-time data"],
      link: "/use-cases/investment-analysis",
    },
    {
      icon: PieChart,
      title: "Portfolio Management",
      description:
        "Track and analyze portfolio performance metrics across multiple asset classes with advanced visualizations.",
      details: ["Performance tracking", "Risk assessment", "Asset allocation"],
      link: "/use-cases/portfolio-management",
    },
    {
      icon: BarChart3,
      title: "Financial Forecasting",
      description:
        "Create accurate forecasts with built-in templates and historical data modeling for predictive analytics.",
      details: ["Template library", "Trend analysis", "Predictive models"],
      link: "/use-cases/financial-forecasting",
    },
    {
      icon: Zap,
      title: "Quick Analysis",
      description:
        "Get insights in minutes, not hours. Transform raw data into actionable intelligence instantly.",
      details: ["Instant calculations", "Auto-insights", "Export ready"],
      link: "/use-cases/quick-analysis",
    },
  ]

  return (
    <section
      ref={ref}
      className="py-20 md:py-32 px-4 sm:px-6 lg:px-8 bg-slate-50 relative overflow-hidden"
    >
      {/* Subtle decorative pigments */}
      <div className="absolute top-0 left-0 right-0 h-px bg-slate-200" />
      <div className="absolute top-20 right-0 w-72 h-72 rounded-full bg-slate-200/50 blur-3xl pointer-events-none" />
      <div className="absolute bottom-20 left-0 w-56 h-56 rounded-full bg-blue-100/50 blur-3xl pointer-events-none" />

      <div className="max-w-7xl mx-auto relative z-10">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
          transition={{ duration: 0.6 }}
          className="text-center mb-16"
        >
          <div className="inline-flex items-center gap-2 mb-4 px-3.5 py-1.5 rounded-none bg-blue-50 border border-blue-200">
            <Sparkles className="w-3.5 h-3.5 text-blue-700" />
            <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-blue-700">
              Multiple Solutions
            </span>
          </div>
          <h2 className="text-3xl md:text-5xl lg:text-[3.25rem] font-bold text-slate-900 leading-[1.06] tracking-tight mb-3 text-balance">
            Use Cases for <span className="text-blue-600 block sm:inline mt-1 sm:mt-0" style={{ fontFamily: "'Instrument Serif', serif", fontStyle: "italic", fontWeight: 400, fontSize: "1.15em" }}>Every Role</span>
          </h2>
          <p className="text-sm md:text-base text-slate-700 max-w-xl mx-auto leading-snug font-normal">
            Whether you're a CFO, analyst, or finance novice, our platform
            adapts to your needs and expertise level
          </p>
        </motion.div>

        {/* Use Cases Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {useCases.map((useCase, index) => {
            const Icon = useCase.icon
            return (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                animate={
                  isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }
                }
                transition={{ duration: 0.5, delay: index * 0.1 }}
                onMouseEnter={() => setHoveredIndex(index)}
                onMouseLeave={() => setHoveredIndex(null)}
                className="group cursor-pointer"
              >
                <div
                  className={`relative h-full rounded-none p-6 border transition-all duration-200 ${hoveredIndex === index
                    ? "border-slate-900 bg-white -translate-y-0.5"
                    : "border-slate-300 bg-white"
                    }`}
                >
                  {/* Top accent bar */}
                  <div
                    className={`absolute top-0 left-0 right-0 h-0.5 transition-all duration-200 ${hoveredIndex === index ? "bg-blue-600" : "bg-transparent"
                      }`}
                  />

                  {/* Icon */}
                  <div
                    className={`w-10 h-10 rounded-none flex items-center justify-center mb-4 transition-all duration-200 ${hoveredIndex === index
                      ? "bg-blue-600 text-white"
                      : "bg-slate-900 text-white"
                      }`}
                  >
                    <Icon className="w-5 h-5" />
                  </div>

                  {/* Title */}
                  <h3 className="text-base font-bold text-slate-900 leading-tight mb-2">
                    {useCase.title}
                  </h3>

                  {/* Description */}
                  <p className="text-[13px] text-slate-700 leading-snug mb-4 font-normal">
                    {useCase.description}
                  </p>

                  {/* Detail tags */}
                  <div className="flex flex-wrap gap-1.5 mb-4 pb-4 border-b border-slate-200">
                    {useCase.details.map((detail, idx) => (
                      <span
                        key={idx}
                        className="text-[10px] font-semibold uppercase tracking-wide px-2 py-0.5 rounded-none bg-slate-100 text-slate-800 border border-slate-300"
                      >
                        {detail}
                      </span>
                    ))}
                  </div>

                  {/* CTA */}
                  <a
                    href={useCase.link}
                    className={`inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-blue-700 transition-all duration-200 hover:text-slate-900 ${hoveredIndex === index ? "translate-x-1" : ""
                      }`}
                  >
                    Explore
                    <ArrowRight className="w-3.5 h-3.5" />
                  </a>
                </div>
              </motion.div>
            )
          })}
        </div>

        {/* Stats Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
          transition={{ duration: 0.6, delay: 0.5 }}
          className="mt-20 grid grid-cols-2 md:grid-cols-4 gap-6"
        >
          {[
            { stat: "500K+", label: "Financial Models Created" },
            { stat: "99.9%", label: "System Uptime" },
            { stat: "<30s", label: "Model Generation Time" },
            { stat: "50+", label: "Pre-built Templates" },
          ].map((item, idx) => (
            <motion.div
              key={idx}
              whileHover={{ scale: 1.05 }}
              className="rounded-none p-5 text-center bg-white border border-slate-300 hover:border-slate-900 transition-colors duration-200"
            >
              <div className="text-3xl md:text-4xl font-bold text-slate-900 leading-none tracking-tight mb-1.5">
                {item.stat}
              </div>
              <div className="text-[11px] font-semibold uppercase tracking-wide text-slate-600">{item.label}</div>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  )
}
