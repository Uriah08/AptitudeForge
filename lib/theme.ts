export function getStoredTheme(): 'dark' | 'light' | null {
  if (typeof window === 'undefined') return null
  return localStorage.getItem('theme') as 'dark' | 'light' | null
}

export function applyTheme(dark: boolean) {
  document.documentElement.classList.toggle('dark', dark)
  localStorage.setItem('theme', dark ? 'dark' : 'light')
}