import { motion } from 'framer-motion'

import { couple } from '@/data'
import { usePrefersReducedMotion } from '@/hooks'
import logoImage from '@/pages/Logo.jpeg'
import { motion as motionTokens } from '@/styles'
import { cn } from '@/lib/utils'

interface OpeningScreenProps {
  visible: boolean
  onLogoClick: () => void
}

export function OpeningScreen({ visible, onLogoClick }: OpeningScreenProps) {
  const prefersReducedMotion = usePrefersReducedMotion()

  return (
    <motion.div
      role="status"
      aria-live="polite"
      aria-busy={visible}
      aria-label="Loading invitation"
      aria-hidden={!visible}
      className={cn(
        'fixed inset-0 z-50 flex items-center justify-center bg-background',
        !visible && 'pointer-events-none',
      )}
      initial={{ opacity: 1 }}
      animate={{ opacity: visible ? 1 : 0 }}
      transition={{
        duration: prefersReducedMotion ? 0.01 : motionTokens.duration.slower,
        ease: motionTokens.ease.elegant,
      }}
    >
      <motion.div
        className="flex flex-col items-center gap-6"
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{
          duration: prefersReducedMotion ? 0.01 : motionTokens.duration.slow,
          ease: motionTokens.ease.entrance,
        }}
      >
        <button
          type="button"
          aria-label="Start the wedding music"
          onClick={onLogoClick}
          className="relative size-28 cursor-pointer appearance-none overflow-hidden rounded-full border border-gold/50 bg-transparent p-0 shadow-lg focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-[#65251e] md:size-32"
        >
          <img
            src={logoImage}
            alt=""
            className="size-full rounded-full object-contain"
            fetchPriority="high"
          />
        </button>
        <p className="type-overline">{couple.invitationLabel}</p>
      </motion.div>
    </motion.div>
  )
}
