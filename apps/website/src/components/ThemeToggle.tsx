'use client'

import { useTheme } from 'next-themes'
import { useEffect, useState } from 'react'
import { Sun, Moon, Monitor } from 'lucide-react'

export function ThemeToggle() {
  const { theme, setTheme } = useTheme()
  const [mounted, setMounted] = useState(false)

  // Avoid hydration mismatch
  useEffect(() => {
    setMounted(true)
  }, [])

  if (!mounted) return null

  return (
    <div className="fixed bottom-6 right-6 z-50 flex items-center gap-1 p-1 bg-white/80 dark:bg-[#0c0d0e]/80 backdrop-blur-md border border-gray-200/50 dark:border-[#1e2022] rounded-full shadow-lg transition-all duration-300">
      <button
        onClick={() => setTheme('light')}
        className={`p-2 rounded-full transition-all duration-200 ${
          theme === 'light'
            ? 'bg-[#8c6d3f] text-white shadow-sm'
            : 'text-gray-500 hover:text-gray-900 dark:text-[#a0a5ad] dark:hover:text-white'
        }`}
        title="Light Mode (Luxury Editorial)"
      >
        <Sun className="h-4 w-4" />
      </button>
      <button
        onClick={() => setTheme('dark')}
        className={`p-2 rounded-full transition-all duration-200 ${
          theme === 'dark'
            ? 'bg-[#1a202c] text-[#00ff66] shadow-sm border border-[#00ff66]/20'
            : 'text-gray-500 hover:text-gray-900 dark:text-[#a0a5ad] dark:hover:text-white'
        }`}
        title="Dark Mode (Bloomberg Terminal)"
      >
        <Moon className="h-4 w-4" />
      </button>
      <button
        onClick={() => setTheme('system')}
        className={`p-2 rounded-full transition-all duration-200 ${
          theme === 'system'
            ? 'bg-gray-150 dark:bg-[#2d3748] text-gray-900 dark:text-gray-100 shadow-sm'
            : 'text-gray-500 hover:text-gray-900 dark:text-[#a0a5ad] dark:hover:text-white'
        }`}
        title="System Preference"
      >
        <Monitor className="h-4 w-4" />
      </button>
    </div>
  )
}
