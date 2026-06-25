'use client'

import { Landmark, Sun, Moon } from 'lucide-react'
import { useTheme } from 'next-themes'
import { useEffect, useState } from 'react'
import { Button } from '@/components/ui/button'

export default function Navbar() {
  const { theme, setTheme } = useTheme()
  const [mounted, setMounted] = useState(false)

  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => setMounted(true), [])

  return (
    <nav className="max-w-2xl mx-auto px-6 py-5 flex items-center justify-between">
      <div className="flex items-center gap-2">
        <Landmark size={18} className="text-blue-500" />
        <span className="text-sm font-semibold text-gray-900 dark:text-white tracking-tight">
          BSP Reviewer
        </span>
      </div>

      <Button
        variant="outline"
        size="icon"
        onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
        aria-label="Toggle theme"
      >
        {mounted && theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
      </Button>
    </nav>
  )
}