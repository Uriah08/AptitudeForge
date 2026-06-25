"use client"

import Sidebar from './_components/Sidebar'
import { SidebarProvider, useSidebar } from '@/contexts/SidebarContext'

function LayoutContent({
  children,
}: {
  children: React.ReactNode
}) {
  const { sidebarState } = useSidebar()

  const margin =
    sidebarState === 'full'
      ? 'md:ml-60'
      : sidebarState === 'slim'
      ? 'md:ml-14'
      : 'md:ml-0'

  return (
    <div className="min-h-screen bg-[#f9f9fb] dark:bg-[#0e0e11] flex">
      <Sidebar />

      <main
        className={`flex-1 min-h-screen pt-14 md:pt-0 transition-all duration-300 ${margin}`}
      >
        {children}
      </main>
    </div>
  )
}

export default function ArithmeticLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <SidebarProvider>
      <LayoutContent>{children}</LayoutContent>
    </SidebarProvider>
  )
}