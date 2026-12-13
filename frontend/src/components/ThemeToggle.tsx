import { MoonIcon, SunIcon } from '@phosphor-icons/react'
import { useTheme } from '../context/theme-context'

/** Sun/moon button that switches between light and dark mode; the icons rotate into each other. */
export default function ThemeToggle({ className = '' }: { className?: string }) {
  const { theme, toggleTheme } = useTheme()
  const next = theme === 'dark' ? 'light' : 'dark'
  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={`Switch to ${next} mode`}
      title={`Switch to ${next} mode`}
      className={`relative inline-flex h-10 w-10 items-center justify-center rounded-xl text-muted transition duration-300 hover:bg-subtle hover:text-fg active:scale-[0.98] ${className}`}
    >
      <SunIcon className={`h-5 w-5 transition duration-500 ${theme === 'dark' ? 'rotate-90 scale-0 opacity-0' : 'rotate-0 scale-100 opacity-100'}`} />
      <MoonIcon className={`absolute h-5 w-5 transition duration-500 ${theme === 'dark' ? 'rotate-0 scale-100 opacity-100' : '-rotate-90 scale-0 opacity-0'}`} />
    </button>
  )
}
