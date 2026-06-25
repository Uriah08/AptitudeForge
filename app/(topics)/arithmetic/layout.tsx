import { ThemeProvider } from '@/components/ThemeProvider'
import Sidebar from './_components/Sidebar'

export default function ArithmeticLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-[#f9f9fb] dark:bg-[#0e0e11] flex transition-colors duration-300">
      <Sidebar />
      <main className="flex-1 min-h-screen ml-60">
        {children}
      </main>
    </div>
  )
}