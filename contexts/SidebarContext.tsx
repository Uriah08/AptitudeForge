'use client'

import { createContext, useContext, useState } from 'react'

export type SidebarState = 'full' | 'slim' | 'hidden'

type SidebarContextType = {
  sidebarState: SidebarState
  setSidebarState: React.Dispatch<React.SetStateAction<SidebarState>>
}

const SidebarContext = createContext<SidebarContextType | null>(null)

export function SidebarProvider({
  children,
}: {
  children: React.ReactNode
}) {
  const [sidebarState, setSidebarState] = useState<SidebarState>('full')

  return (
    <SidebarContext.Provider
      value={{ sidebarState, setSidebarState }}
    >
      {children}
    </SidebarContext.Provider>
  )
}

export function useSidebar() {
  const ctx = useContext(SidebarContext)

  if (!ctx) {
    throw new Error('useSidebar must be used inside SidebarProvider')
  }

  return ctx
}