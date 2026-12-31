import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Player } from '@remotion/player'
import { ChevronLeft, ChevronRight, MessageCircle, Play, X } from 'lucide-react'
import type { Product } from '../types'
import { CATEGORY_ACCENT, CATEGORY_LABELS } from '../types'
import { ProductSpecMotion } from '../remotion/ProductSpecMotion'
import { formatPEN, cn } from '../lib/utils'
import { buildConsultMessage, buildRestockMessage, whatsappUrl } from '../lib/whatsapp'
import { etiquetaUltimas, stockStatus } from '../lib/stock'
import { ProductImage } from './ProductImage'
import { ZoomImage } from './ZoomImage'
import { EnvioFaq } from './EnvioFaq'
import { guiaRopaPara } from '../data/guiaTallas'
import { PRODUCTS } from '../data/catalogData'
import { COMBINA } from '../data/combinaciones'

interface Props {
  product: Product
  onClose: () => void
  /** Abre otra pieza desde "Completa el look". */
  onOpenRelated: (p: Product) => void
}

const SIZE_GUIDE = [
  { cm: '24 cm', eu: '38' },
  { cm: '25 cm', eu: '39 – 40' },
  { cm: '26 cm', eu: '41 – 42' },
  { cm: '27 cm', eu: '43' },
]

/** Modal inmersivo: el reproductor de Remotion solo existe mientras el modal está abierto. */
export function ProductModal({ product, onClose, onOpenRelated }: Props) {
  const [talla, setTalla] = useState<string | null>(null)
  const [color, setColor] = useState<string | null>(null)
  const [variante, setVariante] = useState<string | null>(null)
  const [guia, setGuia] = useState(false)
  const guiaRopa = guiaRopaPara(product)
  /** 'video' = animación de Remotion; número = índice en fotos. */
  const [vista, setVista] = useState<'video' | number>('video')
  // Si el color elegido tiene foto propia, esa foto pasa a ser la principal.
  const fotoDeColor = product.colores?.find((c) => c.nombre === color)?.foto
  const fotos = [fotoDeColor ?? product.imagen, ...(product.galeria ?? [])]

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      window.removeEventListener('keydown', onKey)
      document.body.style.overflow = prev
    }
  }, [onClose])

  const necesitaTalla = !!product.tallas
  const necesitaColor = !!product.colores
  const necesitaVariante = !!product.variantes
  const completo =
    (!necesitaTalla || !!talla) && (!necesitaColor || !!color) && (!necesitaVariante || !!variante)

  const stock = stockStatus(product)
  const agotado = stock.tipo === 'agotado'
  const consultUrl = whatsappUrl(buildConsultMessage(product, { talla, color, variante }))
  const restockUrl = whatsappUrl(buildRestockMessage(product, { talla, color, variante }))

  const look = (COMBINA[product.id] ?? [])
    .map((id) => PRODUCTS.find((p) => p.id === id))
    .filter((p): p is Product => Boolean(p))

  const hint = agotado
    ? 'Esta pieza está agotada por ahora. Escríbenos y te avisamos cuando vuelva.'
    : !completo
      ? `Puedes elegir ${[necesitaTalla && 'talla', necesitaColor && 'color', necesitaVariante && 'versión'].filter(Boolean).join(', ')} antes de escribirnos.`
      : null

  return (
    <motion.div
      className="fixed inset-0 z-[60] flex items-end justify-center md:items-center md:p-6"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
    >
      <button type="button" aria-label="Cerrar" onClick={onClose} className="absolute inset-0 bg-black/75 backdrop-blur-sm" />
      <motion.div
        role="dialog"
        aria-modal="true"
        aria-label={product.nombre}
        initial={{ y: 60, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: 60, opacity: 0 }}
        transition={{ type: 'spring', stiffness: 260, damping: 30 }}
        className="glass relative grid max-h-[92dvh] w-full grid-cols-1 overflow-y-auto rounded-t-3xl md:max-w-5xl md:grid-cols-2 md:rounded-3xl"
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Cerrar detalle"
          className="absolute right-4 top-4 z-10 grid h-9 w-9 place-items-center rounded-full bg-obsidian/70 transition hover:bg-white/10"
        >
          <X className="h-4 w-4" />
        </button>

        {/* Media: morfología desde la tarjeta + especificaciones animadas */}
        <div className="flex min-w-0 flex-col">
          <div className="relative aspect-square bg-obsidian md:aspect-auto md:min-h-[480px]">
            <ProductImage
              src={product.imagen}
              alt=""
              layoutId={`product-media-${product.id}`}
              className="absolute inset-0 opacity-0"
            />
            {vista === 'video' ? (
              <div className="absolute inset-0">
                <Player
                  component={ProductSpecMotion}
                  inputProps={{ image: product.imagen, callouts: product.callouts }}
                  durationInFrames={150}
                  fps={30}
                  compositionWidth={800}
                  compositionHeight={800}
                  style={{ width: '100%', height: '100%' }}
                  autoPlay
                  loop
                  clickToPlay={false}
                  controls={false}
                />
              </div>
            ) : (
              <>
                <AnimatePresence initial={false}>
                  <motion.div
                    key={fotos[vista]}
                    className="absolute inset-0"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.25 }}
                  >
                    <ZoomImage src={fotos[vista]} alt={`${product.nombre}, foto ${vista + 1}`} />
                  </motion.div>
                </AnimatePresence>
                {fotos.length > 1 && (
                  <>
                    <button
                      type="button"
                      aria-label="Foto anterior"
                      onClick={() => setVista((vista - 1 + fotos.length) % fotos.length)}
                      className="absolute left-2 top-1/2 z-10 grid h-10 w-10 -translate-y-1/2 place-items-center rounded-full border border-white/15 bg-obsidian/70 backdrop-blur transition hover:bg-white/15"
                    >
                      <ChevronLeft className="h-5 w-5" />
                    </button>
                    <button
                      type="button"
                      aria-label="Foto siguiente"
                      onClick={() => setVista((vista + 1) % fotos.length)}
                      className="absolute right-2 top-1/2 z-10 grid h-10 w-10 -translate-y-1/2 place-items-center rounded-full border border-white/15 bg-obsidian/70 backdrop-blur transition hover:bg-white/15"
                    >
                      <ChevronRight className="h-5 w-5" />
                    </button>
                    <span className="pointer-events-none absolute bottom-3 right-3 z-10 rounded-full bg-obsidian/70 px-2.5 py-1 font-mono text-[10px] tracking-widest text-white/80">
                      {vista + 1} / {fotos.length}
                    </span>
                  </>
                )}
              </>
            )}
          </div>

          <div role="group" aria-label="Vistas del producto" className="no-scrollbar flex gap-2 overflow-x-auto border-t border-white/10 p-3">
            <button
              type="button"
              aria-pressed={vista === 'video'}
              aria-label="Ver animación"
              onClick={() => setVista('video')}
              className={cn(
                'grid h-16 w-16 shrink-0 place-items-center rounded-lg border bg-obsidian transition',
                vista === 'video' ? 'border-white' : 'border-white/15 hover:border-white/40',
              )}
            >
              <Play className="h-4 w-4 text-cyan" />
            </button>
            {fotos.map((src, i) => (
              <button
                key={`${i}-${src}`}
                type="button"
                aria-pressed={vista === i}
                aria-label={`Ver foto ${i + 1}`}
                onClick={() => setVista(i)}
                className={cn(
                  'h-16 w-16 shrink-0 overflow-hidden rounded-lg border bg-obsidian transition',
                  vista === i ? 'border-white' : 'border-white/15 hover:border-white/40',
                )}
              >
                <img src={src} alt="" className="h-full w-full object-cover" />
              </button>
            ))}
          </div>
        </div>

        {/* Información y selectores */}
        <div className="flex min-w-0 flex-col gap-5 p-6 md:p-8">
          <div>
            <p className={cn("font-mono text-[11px] uppercase tracking-widest", CATEGORY_ACCENT[product.categoria].text)}>{CATEGORY_LABELS[product.categoria]}</p>
            <motion.h2 layoutId={`product-title-${product.id}`} className="mt-2 font-display text-2xl font-extrabold leading-tight md:text-3xl">
              {product.nombre}
            </motion.h2>
            <div className="mt-3 flex items-baseline gap-3">
              {product.precioAnterior && (
                <s className="font-mono text-sm text-white/40">{formatPEN(product.precioAnterior)}</s>
              )}
              <span className="font-mono text-xl text-amber">{formatPEN(product.precio)}</span>
              {product.reviews > 0 && (
                <span className="font-mono text-xs text-white/45">★ {product.rating.toFixed(1)} · {product.reviews} reseñas</span>
              )}
            </div>
            {stock.tipo === 'ultimas' && (
              <p className="mt-3 inline-flex items-center gap-2 font-mono text-xs text-amber">
                <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-amber" />
                {etiquetaUltimas(stock.unidades)} disponibles
              </p>
            )}
            <p className="mt-4 text-sm leading-relaxed text-white/70">{product.descripcion}</p>
          </div>

          {necesitaTalla && (
            <fieldset>
              <div className="mb-2 flex items-center justify-between">
                <legend className="font-mono text-[11px] uppercase tracking-widest text-white/50">Talla</legend>
                {(product.categoria === 'zapatillas' || guiaRopa) && (
                  <button type="button" onClick={() => setGuia((g) => !g)} className="font-mono text-[11px] text-cyan underline-offset-4 hover:underline">
                    Guía de tallas
                  </button>
                )}
              </div>
              <div className="grid grid-cols-4 gap-2 sm:grid-cols-6">
                {product.tallas!.map((t) => (
                  <button
                    key={t}
                    type="button"
                    aria-pressed={talla === t}
                    onClick={() => setTalla(t)}
                    className={cn(
                      'rounded-lg border py-2 font-mono text-sm transition',
                      talla === t ? 'border-white bg-white text-obsidian' : 'border-white/15 text-white/70 hover:border-white/40',
                    )}
                  >
                    {t}
                  </button>
                ))}
              </div>
              {guia && product.categoria === 'zapatillas' && (
                <div className="mt-3 rounded-xl border border-white/10 p-3 font-mono text-[11px] text-white/60">
                  <p className="mb-2 text-white/40">Referencial · largo del pie → talla EU</p>
                  {SIZE_GUIDE.map((g) => (
                    <p key={g.cm}>{g.cm} → EU {g.eu}</p>
                  ))}
                </div>
              )}
              {guia && guiaRopa && (
                <div className="mt-3 overflow-hidden rounded-xl border border-white/10 font-mono text-[11px] text-white/60">
                  <table className="w-full text-left">
                    <caption className="sr-only">Guía de tallas en centímetros</caption>
                    <thead className="bg-white/[0.03] text-white/40">
                      <tr>
                        <th scope="col" className="px-3 py-2 font-normal">Talla</th>
                        {guiaRopa.columnas.map((c) => (
                          <th key={c} scope="col" className="px-3 py-2 font-normal">{c} (cm)</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {guiaRopa.filas.map((f) => (
                        <tr key={f.talla} className="border-t border-white/10">
                          <th scope="row" className="px-3 py-2 font-normal text-white/80">{f.talla}</th>
                          {f.medidas.map((m, i) => (
                            <td key={i} className="px-3 py-2">{m}</td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  <p className="border-t border-white/10 px-3 py-2 text-[10px] text-white/40">{guiaRopa.nota}</p>
                </div>
              )}
            </fieldset>
          )}

          {necesitaColor && (
            <fieldset>
              <legend className="mb-2 font-mono text-[11px] uppercase tracking-widest text-white/50">Color: {color ?? '—'}</legend>
              <div className="flex flex-wrap gap-3">
                {product.colores!.map((c) => (
                  <button
                    key={c.nombre}
                    type="button"
                    aria-label={c.nombre}
                    aria-pressed={color === c.nombre}
                    onClick={() => {
                      setColor(c.nombre)
                      if (c.foto) setVista(0)
                    }}
                    className={cn(
                      'h-8 w-8 rounded-full border transition',
                      color === c.nombre ? 'ring-2 ring-white ring-offset-2 ring-offset-obsidian' : 'border-white/20',
                    )}
                    style={{ background: c.hex }}
                  />
                ))}
              </div>
            </fieldset>
          )}

          {necesitaVariante && (
            <fieldset>
              <legend className="mb-2 font-mono text-[11px] uppercase tracking-widest text-white/50">Versión</legend>
              <div className="flex flex-wrap gap-2">
                {product.variantes!.map((v) => (
                  <button
                    key={v}
                    type="button"
                    aria-pressed={variante === v}
                    onClick={() => setVariante(v)}
                    className={cn(
                      'rounded-full border px-4 py-2 text-sm transition',
                      variante === v ? 'border-white bg-white text-obsidian' : 'border-white/15 text-white/70 hover:border-white/40',
                    )}
                  >
                    {v}
                  </button>
                ))}
              </div>
            </fieldset>
          )}

          <div className="mt-auto space-y-3 pt-2">
            {hint && <p className="font-mono text-[11px] text-white/45">{hint}</p>}
            {agotado ? (
              <a
                href={restockUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex w-full items-center justify-center gap-2 rounded-xl border border-white/20 py-3.5 font-display text-sm font-extrabold uppercase tracking-widest text-white transition hover:bg-white/5"
              >
                <MessageCircle className="h-4 w-4 text-[#25D366]" />
                Avísame cuando vuelva
              </a>
            ) : (
              <a
                href={consultUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-amber py-3.5 font-display text-sm font-extrabold uppercase tracking-widest text-obsidian transition hover:brightness-110"
              >
                <MessageCircle className="h-4 w-4" />
                Consultar por WhatsApp
              </a>
            )}
          </div>

          <EnvioFaq />

          {look.length > 0 && (
            <section aria-labelledby="look-titulo" className="border-t border-white/10 pt-5">
              <h3 id="look-titulo" className="font-mono text-[11px] uppercase tracking-widest text-white/50">
                Completa el look
              </h3>
              <ul className="mt-3 grid grid-cols-2 gap-3">
                {look.map((p) => (
                  <li key={p.id}>
                    <button
                      type="button"
                      onClick={() => onOpenRelated(p)}
                      aria-label={`Ver ${p.nombre}`}
                      className="group flex w-full items-center gap-3 rounded-xl border border-white/10 p-2 text-left transition hover:border-white/30"
                    >
                      <ProductImage src={p.imagen} alt="" className="h-16 w-14 shrink-0 rounded-lg" />
                      <span className="min-w-0">
                        <span className={cn("block font-mono text-[10px] uppercase tracking-widest", CATEGORY_ACCENT[p.categoria].text)}>
                          {CATEGORY_LABELS[p.categoria]}
                        </span>
                        <span className="mt-0.5 block truncate font-display text-sm font-bold">{p.nombre}</span>
                        <span className="block font-mono text-xs text-amber">{formatPEN(p.precio)}</span>
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>
      </motion.div>
    </motion.div>
  )
}
