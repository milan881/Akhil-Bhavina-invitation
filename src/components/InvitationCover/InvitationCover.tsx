import { motion } from 'framer-motion'

import { usePrefersReducedMotion } from '@/hooks'
import { motion as motionTokens } from '@/styles'
import { cn } from '@/lib/utils'
import inviteImage from '@/pages/Invite.jpeg'

interface InvitationCoverProps {
  visible: boolean
  isExiting: boolean
  onOpen: () => void
}

export function InvitationCover({
  visible,
  isExiting,
  onOpen,
}: InvitationCoverProps) {
  const prefersReducedMotion = usePrefersReducedMotion()

  if (!visible && !isExiting) return null

  return (
    <motion.section
      aria-label="Wedding invitation cover"
      className={cn(
        'fixed inset-0 z-40 flex items-center justify-center bg-background px-gutter',
        !visible && !isExiting && 'pointer-events-none',
      )}
      initial={{ opacity: 0 }}
      animate={{
        opacity: isExiting ? 0 : visible ? 1 : 0,
        scale: isExiting ? 1.04 : 1,
      }}
      transition={{
        duration: prefersReducedMotion ? 0.01 : motionTokens.duration.reveal,
        ease: motionTokens.ease.elegant,
      }}
    >
      <motion.div
        className="relative flex h-[100dvh] w-full items-center justify-center"
        initial={{ opacity: 0, y: 20 }}
        animate={{
          opacity: isExiting ? 0 : 1,
          y: isExiting ? -24 : 0,
        }}
        transition={{
          duration: prefersReducedMotion ? 0.01 : motionTokens.duration.slower,
          ease: motionTokens.ease.entrance,
        }}
      >
        <button
          type="button"
          className="block h-full w-full cursor-pointer overflow-hidden border-0 bg-transparent p-0 focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-[#65251e]"
          onClick={onOpen}
          aria-label="Open invitation"
        >
          <img
            className="block h-full w-full object-cover"
            src={inviteImage}
            alt="Akhil and Bhavina wedding invitation"
          />
        </button>
      </motion.div>
    </motion.section>
  )
}
