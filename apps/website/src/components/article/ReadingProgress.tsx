'use client'

import { useEffect, useState } from 'react'
import { motion, useScroll, useSpring } from 'framer-motion'

export function ReadingProgress() {
  const { scrollYProgress } = useScroll()
  const scaleX = useSpring(scrollYProgress, { stiffness: 120, damping: 30, restDelta: 0.001 })
  const [pct, setPct] = useState(0)

  useEffect(() => {
    return scrollYProgress.on('change', (v) => setPct(Math.round(v * 100)))
  }, [scrollYProgress])

  return (
    <div className="fixed top-0 left-0 right-0 z-50 h-[2px] bg-[var(--bg-secondary)]">
      <motion.div
        className="h-full origin-left bg-[var(--text-accent)]"
        style={{ scaleX }}
      />
      <span className="sr-only">Reading progress {pct}%</span>
    </div>
  )
}
