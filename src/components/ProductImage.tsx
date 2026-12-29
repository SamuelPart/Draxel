import { useState } from 'react'
import { motion } from 'framer-motion'

interface Props {
  src: string
  alt: string
  layoutId?: string
  className?: string
}

/** Imagen de producto con morfología compartida y bloque neutro si la foto no carga. */
export function ProductImage({ src, alt, layoutId, className = '' }: Props) {
  const [failed, setFailed] = useState(false)
  return (
    <motion.div layoutId={layoutId} className={`relative overflow-hidden bg-[#0c0c11] ${className}`}>
      {failed ? (
        <div className="grid h-full w-full place-items-center font-display text-5xl font-extrabold text-white/10">D</div>
      ) : (
        <img
          src={src}
          alt={alt}
          loading="lazy"
          onError={() => setFailed(true)}
          className="h-full w-full object-cover"
        />
      )}
    </motion.div>
  )
}
