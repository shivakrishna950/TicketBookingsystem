import type { Icon } from '@phosphor-icons/react'
import { MaskHappyIcon, MicrophoneStageIcon, MusicNotesIcon, SoccerBallIcon } from '@phosphor-icons/react'
import type { Category } from '../types'

/** Visual identity per category: a small coloured badge and an icon. Backgrounds stay flat. */
export const categoryStyles: Record<Category, { badge: string; icon: Icon; tint: string }> = {
  CONCERT: { badge: 'bg-violet-500/10 text-violet-700 ring-violet-500/25 dark:text-violet-300', icon: MusicNotesIcon, tint: 'text-violet-500' },
  CONFERENCE: { badge: 'bg-sky-500/10 text-sky-700 ring-sky-500/25 dark:text-sky-300', icon: MicrophoneStageIcon, tint: 'text-sky-500' },
  SPORTS: { badge: 'bg-brand-500/10 text-brand-700 ring-brand-500/25 dark:text-brand-300', icon: SoccerBallIcon, tint: 'text-brand-500' },
  THEATRE: { badge: 'bg-amber-500/10 text-amber-700 ring-amber-500/25 dark:text-amber-300', icon: MaskHappyIcon, tint: 'text-amber-500' },
}
