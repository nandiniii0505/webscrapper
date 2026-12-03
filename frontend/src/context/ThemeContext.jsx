import { useEffect, useMemo } from 'react'
import { ThemeContext } from './useTheme'

export function ThemeProvider({ children }) {
  useEffect(() => {
    const root = document.documentElement
    root.classList.remove('light', 'dark')
    root.classList.add('pink')
  }, [])

  const value = useMemo(
    () => ({
      theme: 'pink',
    }),
    [],
  )

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
}
