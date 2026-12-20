import { motion, useReducedMotion, type Variants } from 'framer-motion'
import type { FC, ReactNode } from 'react'

const variants: Variants = {
  hidden: { opacity: 0, y: 28 },
  visible: { opacity: 1, y: 0 },
}

interface RevealProps {
  children: ReactNode
  delay?: number
  className?: string
}

/** Scroll-reveal: entra con leve desplazamiento + fade al entrar al viewport. */
export const Reveal: FC<RevealProps> = ({ children, delay = 0, className = '' }) => {
  const reduce = useReducedMotion()
  return (
    <motion.div
      className={className}
      initial={reduce ? false : 'hidden'}
      whileInView="visible"
      variants={variants}
      viewport={{ once: true, margin: '-80px' }}
      transition={{ duration: 0.7, delay, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  )
}
