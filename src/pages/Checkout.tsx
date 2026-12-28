import { useMemo, useRef, useState } from 'react'
import type { FC, FormEvent, ReactNode } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import {
  Check,
  ChevronLeft,
  MapPin,
  Lock,
  X,
  User,
  Mail,
  Phone,
  FileText,
  KeyRound,
  ShieldCheck,
} from 'lucide-react'
import { useCartStore, cartSubtotal, cartCount } from '../store/cart'
import { useOrderStore } from '../store/orders'
import { useAuthStore, authHeaders } from '../store/auth'
import { getProductFromCache } from '../hooks/useProducts'
import type { PaymentMethod } from '../types'
import { PAYMENT_METHODS } from '../types'
import { formatPrice } from '../components/ProductCard'
import DepotOrderButton from '../components/ui/depot-order-button'
import { SHIPPING_FEE } from '../components/CartDrawer'
import { FREE_SHIPPING_THRESHOLD, WHATSAPP_NUMBER, BCP_ACCOUNT, BCP_ACCOUNT_NAME, ADMIN_API_BASE } from '../lib/config'
import { PageMeta } from '../components/PageMeta'

/** Icono Oficial de WhatsApp en SVG */
export const WhatsAppIcon: FC<{ className?: string }> = ({ className = 'h-5 w-5' }) => (
  <svg
    viewBox="0 0 24 24"
    fill="currentColor"
    className={className}
  >
    <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91C2.13 13.66 2.59 15.36 3.45 16.86L2.05 22L7.3 20.63C8.75 21.41 10.38 21.83 12.04 21.83C17.5 21.83 21.95 17.38 21.95 11.92C21.95 9.27 20.92 6.78 19.05 4.91C17.18 3.03 14.69 2 12.04 2M12.05 3.67C14.25 3.67 16.31 4.53 17.87 6.09C19.42 7.65 20.28 9.72 20.28 11.92C20.28 16.46 16.58 20.15 12.04 20.15C10.56 20.15 9.11 19.76 7.85 19L7.55 18.83L4.43 19.65L5.26 16.61L5.06 16.29C4.24 14.99 3.8 13.47 3.8 11.91C3.81 7.37 7.5 3.67 12.05 3.67M9.06 6.94C8.9 6.94 8.71 7 8.54 7.21C8.38 7.42 7.85 7.92 7.85 8.95C7.85 9.98 8.6 10.97 8.71 11.12C8.82 11.27 10.27 13.51 12.48 14.47C13.01 14.7 13.42 14.84 13.74 14.94C14.27 15.11 14.75 15.08 15.13 15.03C15.56 14.96 16.45 14.49 16.64 13.97C16.82 13.44 16.82 13 16.77 12.91C16.71 12.82 16.56 12.76 16.32 12.65C16.08 12.54 14.92 11.97 14.71 11.89C14.49 11.81 14.33 11.77 14.17 12.02C14 12.27 13.54 12.82 13.39 12.97C13.25 13.13 13.1 13.15 12.86 13.03C12.62 12.92 11.85 12.67 10.93 11.85C10.22 11.21 9.74 10.42 9.6 10.18C9.46 9.94 9.58 9.8 9.7 9.69C9.81 9.58 9.95 9.4 10.07 9.25C10.19 9.1 10.23 8.99 10.31 8.83C10.39 8.67 10.35 8.53 10.29 8.42C10.23 8.31 9.77 7.18 9.58 6.72C9.4 6.27 9.21 6.33 9.07 6.32L8.64 6.32" />
  </svg>
)

/** Logo Oficial de Yape (Púrpura y Turquesa) */
export const YapeLogo: FC<{ className?: string }> = ({ className = 'h-7 w-7' }) => (
  <svg viewBox="0 0 40 40" fill="none" className={className}>
    <rect width="40" height="40" rx="10" fill="#742284" />
    <path
      d="M19.8 28.5V23.2L12.5 12.5H16.8L21.8 20.3L26.8 12.5H31L23.7 23.2V28.5H19.8Z"
      fill="#00D2B5"
    />
  </svg>
)

/** Logo Oficial de Plin (Azul/Celeste y Naranja) */
export const PlinLogo: FC<{ className?: string }> = ({ className = 'h-7 w-7' }) => (
  <svg viewBox="0 0 40 40" fill="none" className={className}>
    <rect width="40" height="40" rx="10" fill="#00A9E0" />
    <circle cx="16" cy="20" r="7" fill="#FFFFFF" />
    <circle cx="24" cy="20" r="7" fill="#FF5E00" />
  </svg>
)

/** Logo Oficial de BCP Transferencia (Azul y Naranja BCP) */
export const BcpLogo: FC<{ className?: string }> = ({ className = 'h-7 w-7' }) => (
  <svg viewBox="0 0 40 40" fill="none" className={className}>
    <rect width="40" height="40" rx="10" fill="#002A8F" />
    <path
      d="M10 13H18.5C21 13 22.8 14.5 22.8 16.5C22.8 17.8 22 18.9 20.8 19.5C22.4 20.1 23.5 21.4 23.5 23C23.5 25.3 21.4 27 18.5 27H10V13ZM14.5 16.5V18.5H18C18.8 18.5 19.4 17.9 19.4 17.5C19.4 17.1 18.8 16.5 18 16.5H14.5ZM14.5 21.5V23.5H18.5C19.3 23.5 20 22.9 20 22.5C20 22.1 19.3 21.5 18.5 21.5H14.5Z"
      fill="#FFFFFF"
    />
    <path
      d="M26 13L31 20L26 27H30L35 20L30 13H26Z"
      fill="#FF7800"
    />
  </svg>
)

const PAYMENT_ICONS: Record<PaymentMethod, FC<{ className?: string }>> = {
  yape: () => (
    <img src="/images/yape.jpg" alt="Yape" className="h-8 w-8 rounded-lg object-contain ring-1 ring-ink/20" />
  ),
  plin: () => (
    <img src="/images/plin.jpg" alt="Plin" className="h-8 w-8 rounded-lg object-contain ring-1 ring-ink/20" />
  ),
  transferencia: () => (
    <img src="/images/bcp.jpg" alt="BCP" className="h-8 w-8 rounded-lg object-contain ring-1 ring-ink/20" />
  ),
}

interface FormData {
  nombre: string
  dni: string
  email: string
  telefono: string
  direccion: string
  distrito: string
  ciudad: string
  metodo: PaymentMethod
  yapePlin: string
  transferencia: string
}

const EMPTY_FORM: FormData = {
  nombre: '',
  dni: '',
  email: '',
  telefono: '',
  direccion: '',
  distrito: '',
  ciudad: 'Lima',
  metodo: 'yape',
  yapePlin: '',
  transferencia: '',
}

type FieldKey = keyof FormData

/** Validación estricta por campo (DNI de 8 dígitos exactos). */
const validate = (d: FormData): Partial<Record<FieldKey, string>> => {
  const errors: Partial<Record<FieldKey, string>> = {}
  if (d.nombre.trim().length < 3) errors.nombre = 'Ingresa tu nombre completo'
  const dniDigits = d.dni.replace(/\D/g, '')
  if (dniDigits.length !== 8) errors.dni = 'Ingresa un DNI válido de 8 dígitos'
  if (!/^\S+@\S+\.\S+$/.test(d.email.trim())) errors.email = 'Correo inválido'
  if (d.telefono.replace(/\D/g, '').length < 9) errors.telefono = 'Teléfono inválido'
  if (d.direccion.trim().length < 8) errors.direccion = 'Ingresa calle y número'
  if (d.distrito.trim().length < 2) errors.distrito = 'Ingresa tu distrito'
  if (d.ciudad.trim().length < 2) errors.ciudad = 'Ingresa tu ciudad'

  if ((d.metodo === 'yape' || d.metodo === 'plin') && d.yapePlin.replace(/\D/g, '').length < 9)
    errors.yapePlin = 'Ingresa tu celular de ' + PAYMENT_METHODS[d.metodo]
  if (d.metodo === 'transferencia' && d.transferencia.trim().length < 4)
    errors.transferencia = 'Ingresa el número de operación o voucher'

  return errors
}

/** Grupo de inputs: etiqueta + input + error. */
const Field: FC<{
  label: string
  error?: string
  className?: string
  children: ReactNode
}> = ({ label, error, className = '', children }) => (
  <div className={className}>
    <label className="block text-[11px] font-bold uppercase tracking-widest text-stone-500">
      {label}
    </label>
    {children}
    <AnimatePresence>
      {error && (
        <motion.p
          initial={{ opacity: 0, y: -4 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0 }}
          className="mt-1.5 text-xs text-red-400"
        >
          {error}
        </motion.p>
      )}
    </AnimatePresence>
  </div>
)

const inputCls = (invalid: boolean) =>
  `mt-1.5 w-full rounded-lg bg-card px-3.5 py-3 text-sm text-ink outline-none ring-1 transition placeholder:text-stone-300 ${
    invalid ? 'ring-red-500/70' : 'ring-line focus:ring-accent'
  }`

export const Checkout: FC = () => {
  const items = useCartStore((s) => s.items)
  const clear = useCartStore((s) => s.clear)
  const addOrder = useOrderStore((s) => s.addOrder)
  const navigate = useNavigate()

  const [form, setForm] = useState<FormData>(EMPTY_FORM)
  const [touched, setTouched] = useState<Partial<Record<FieldKey, boolean>>>({})
  const [processing, setProcessing] = useState(false)
  const [mobileSummaryOpen, setMobileSummaryOpen] = useState(false)

  /* ——— Cuenta opcional al momento de pedir ——— */
  const authUser = useAuthStore((s) => s.user)
  const authToken = useAuthStore((s) => s.token)
  const register = useAuthStore((s) => s.register)
  const [associate, setAssociate] = useState(false)
  const [password, setPassword] = useState('')
  const [accountNote, setAccountNote] = useState<string | null>(null)

  const subtotal = useMemo(() => cartSubtotal(items), [items])
  const shipping = subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : SHIPPING_FEE
  const total = subtotal + shipping
  const count = cartCount(items)

  const errors = validate(form)
  const isInvalid = (k: FieldKey) => (touched[k] ? Boolean(errors[k]) : false)

  const set = (k: FieldKey) => (e: { target: { value: string } }) =>
    setForm((f) => ({ ...f, [k]: e.target.value }))
  const blur = (k: FieldKey) => () => setTouched((t) => ({ ...t, [k]: true }))

  /* Dispara el envío una sola vez: el botón animado Depot y el CTA fijo de
     móvil comparten este camino, y evita pedidos duplicados. */
  const submitStarted = useRef(false)
  const submitOrder = () => {
    if (submitStarted.current) return
    submitStarted.current = true
    const formEl = document.getElementById('checkout-form')
    if (formEl) (formEl as HTMLFormElement).requestSubmit()
  }

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault()
    if (processing) return // ya hay un pedido en marcha: evita dobles órdenes
    setTouched({
      nombre: true,
      dni: true,
      email: true,
      telefono: true,
      direccion: true,
      distrito: true,
      ciudad: true,
      yapePlin: true,
      transferencia: true,
    })
    const validationErrors = validate(form)
    if (Object.keys(validationErrors).length > 0 || count === 0) {
      submitStarted.current = false
      // Focalizar el primer input con error
      const firstErrorField = Object.keys(validationErrors)[0]
      if (firstErrorField) {
        const el = document.querySelector<HTMLElement>(`[name="${firstErrorField}"]`)
        if (el) el.focus()
      }
      return
    }
    /* ——— Cuenta opcional: registro rápido con los datos del formulario ———
       Si el cliente marcó "asociar este pedido", se crea la cuenta AHORA y el
       pedido se publica con su token; el pedido ya no queda huérfano. */
    let orderToken = authToken
    if (associate && !authUser) {
      if (password.trim().length < 6) {
        submitStarted.current = false
        setAccountNote('Para asociar el pedido, la contraseña debe tener al menos 6 caracteres (o desmarca la casilla).')
        return
      }
      // Requerir aceptación de términos al registrarse en el checkout
      const aceptaLegal = (document.getElementById('checkout-legal-check') as HTMLInputElement)?.checked
      if (!aceptaLegal) {
        submitStarted.current = false
        setAccountNote('Debes aceptar los Términos, la Política de Privacidad y la Política de Cookies para asociar tu pedido.')
        return
      }
      setProcessing(true)
      const registered = await register(form.nombre.trim(), form.email.trim(), password)
      if (registered) {
        orderToken = useAuthStore.getState().token ?? null
        setAccountNote(null)
      } else {
        // Correo ya registrado o sin red: no se bloquea el pedido, se envía
        // sin asociar y el cliente podrá vincularlo luego desde /cuenta.
        setAccountNote(useAuthStore.getState().error ?? 'No se pudo crear la cuenta ahora; el pedido se enviará sin cuenta.')
      }
    }

    setProcessing(true)

    const folio = `DRX-${new Date().getFullYear()}${String(Math.floor(100000 + Math.random() * 900000))}`

    const orderItems = items.map((i) => {
      const p = getProductFromCache(i.productId)
      if (!p) return null
      return {
        productId: p.id,
        nombre: p.nombre,
        talla: i.talla,
        variante: i.variante,
        cantidad: i.cantidad,
        precio: p.precio,
        imagen: p.imagenes[0],
      }
    }).filter((x): x is NonNullable<typeof x> => Boolean(x))

    addOrder({
      folio,
      items: orderItems,
      subtotal,
      shipping,
      total,
      customer: {
        nombre: form.nombre,
        dni: form.dni,
        email: form.email,
        telefono: form.telefono,
        direccion: form.direccion,
        distrito: form.distrito,
        ciudad: form.ciudad,
        metodo: PAYMENT_METHODS[form.metodo],
        ...(form.metodo === 'yape' || form.metodo === 'plin'
          ? { yapePlin: form.yapePlin }
          : form.metodo === 'transferencia'
            ? { transferencia: form.transferencia }
            : {}),
      },
      paymentMethod: PAYMENT_METHODS[form.metodo],
      ...(form.metodo === 'transferencia' ? { paymentReference: form.transferencia } : {}),
    })

    // Registrar en el backend remoto del administrador (sistema aparte) en
    // SEGUNDO PLANO: nunca bloquea el envío por WhatsApp, aunque el backend
    // esté frío/tardando en responder.
    fetch(`${ADMIN_API_BASE}/api/orders`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...authHeaders(orderToken) },
      body: JSON.stringify({
        id: `DRX-${Date.now()}`,
        folio,
        status: 'pendiente',
        createdAt: new Date().toISOString(),
        total,
        subtotal,
        shipping,
        paymentMethod: PAYMENT_METHODS[form.metodo],
        paymentReference: form.metodo === 'transferencia' ? form.transferencia : undefined,
        customer: {
          nombre: form.nombre,
          dni: form.dni,
          email: form.email,
          telefono: form.telefono,
          direccion: form.direccion,
          distrito: form.distrito,
          ciudad: form.ciudad,
          metodo: PAYMENT_METHODS[form.metodo],
          ...(form.metodo === 'yape' || form.metodo === 'plin'
            ? { yapePlin: form.yapePlin }
            : form.metodo === 'transferencia'
              ? { transferencia: form.transferencia }
              : {}),
        },
        items: orderItems,
      }),
    })
      .then((res) => {
        if (!res.ok) console.warn('Admin API respondió con error:', res.status)
      })
      .catch((err) => {
        // Si el backend no está disponible, el pedido queda guardado localmente;
        // el envío por WhatsApp ya se hizo y no depende de él.
        console.warn('No se pudo conectar con el admin API:', err)
      })

    let message = `🛒 *NUEVO PEDIDO - DRAXEL*\n\n`
    message += `📋 *Folio:* ${folio}\n`
    message += `👤 *Cliente:* ${form.nombre}\n`
    message += `🆔 *DNI:* ${form.dni}\n`
    message += `📧 *Correo:* ${form.email}\n`
    message += `📱 *Teléfono:* ${form.telefono}\n\n`
    message += `📍 *Dirección de envío:* ${form.direccion}, ${form.distrito}, ${form.ciudad}\n\n`
    message += `📦 *Detalle del pedido:*\n`

    items.forEach((i, idx) => {
      const p = getProductFromCache(i.productId)
      if (!p) return
      const variant = i.variante ? ` [${i.variante}]` : ''
      const talla = i.talla ? ` [Talla: ${i.talla}]` : ''
      message += `\n${idx + 1}. *${p.nombre}*${variant}${talla}\n`
      message += `   Cant: ${i.cantidad} — Subtotal: ${formatPrice(p.precio * i.cantidad)}\n`
    })

    message += `\n───────────────────\n`
    if (shipping === 0) {
      message += `🚚 *Envío:* GRATIS\n`
    } else {
      message += `🚚 *Envío:* ${formatPrice(shipping)}\n`
    }
    message += `💰 *TOTAL A PAGAR:* *${formatPrice(total)}*\n`
    message += `───────────────────\n\n`

    message += `💳 *Método de pago:* ${PAYMENT_METHODS[form.metodo]}\n`
    if (form.metodo === 'yape' || form.metodo === 'plin') {
      message += `📱 *Celular (${PAYMENT_METHODS[form.metodo]}):* ${form.yapePlin}\n`
    } else if (form.metodo === 'transferencia') {
      message += `🏦 *Cuenta destino:* BCP ${BCP_ACCOUNT} (${BCP_ACCOUNT_NAME})\n`
      if (form.transferencia.trim()) {
        message += `🧾 *Nro de Operación/Voucher:* ${form.transferencia}\n`
      }
    }

    message += `\nAdjunto comprobante / captura de pago para verificar y coordinar el despacho.`

    const whatsappUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`

    /* WhatsApp PRIMERO, dentro del gesto del usuario (la prensa del botón es
       una acción del usuario): así el navegador nunca bloquea la ventana.
       Antes se esperaba al fetch del backend (hasta 60 s si Render está
       dormido) y el navegador la bloqueaba como popup. */
    const waWin = window.open(whatsappUrl, '_blank')
    if (!waWin) {
      // Respaldo si el navegador bloqueó window.open: ancla programática.
      const a = document.createElement('a')
      a.href = whatsappUrl
      a.target = '_blank'
      a.rel = 'noopener'
      document.body.appendChild(a)
      a.click()
      a.remove()
    }

    /* El botón Depot termina de animar el camión (~4 s): se espera a que la
       escena complete antes de irse, para no cortar el "done". El cliente
       aterriza en su página de seguimiento en vivo (/pedido/<folio>). */
    setTimeout(() => {
      clear()
      setProcessing(false)
      navigate(`/pedido/${folio}`)
    }, 4200)
  }

  // ——— Carrito vacío ———
  if (count === 0) {
    return (
      <div className="mx-auto flex max-w-7xl flex-col items-center px-5 pb-24 pt-32 text-center">
        <PageMeta
          title="Checkout Directo — DRAXEL"
          description="Finaliza tu compra en DRAXEL: completa tus datos, elige tu método de pago (Yape, Plin o transferencia) y envía tu pedido por WhatsApp."
          path="/checkout"
          noindex
        />
        <motion.div
          initial={{ opacity: 0, scale: 0.85 }}
          animate={{ opacity: 1, scale: 1 }}
          className="mb-6 flex h-20 w-20 items-center justify-center rounded-2xl bg-card ring-1 ring-line"
        >
          <X className="h-8 w-8 text-stone-500" />
        </motion.div>
        <h1 className="font-display text-3xl font-bold text-ink">Tu carrito está vacío</h1>
        <p className="mt-2 text-sm text-stone-500">Agrega alguna pieza antes de realizar tu pedido.</p>
        <Link
          to="/tienda"
          className="mt-8 flex items-center gap-2 rounded-xl bg-accent px-6 py-3 text-sm font-bold text-white transition hover:opacity-90"
        >
          <ChevronLeft className="h-4 w-4 rotate-180" /> Volver a la tienda
        </Link>
      </div>
    )
  }

  // ——— Formulario de checkout ———
  return (
    <div className="mx-auto max-w-6xl px-5 pb-36 pt-28 lg:pb-24">
      <PageMeta
        title="Checkout Directo — DRAXEL"
        description="Finaliza tu compra en DRAXEL: completa tus datos, elige tu método de pago (Yape, Plin o transferencia) y envía tu pedido por WhatsApp."
        path="/checkout"
        noindex
      />
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
      >
        <p className="text-xs font-bold uppercase tracking-widest text-accent">Checkout Directo</p>
        <h1 className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-2 font-display text-2xl font-bold text-ink sm:text-4xl">
          Finalizar por WhatsApp
          <span className="flex items-center gap-1.5 rounded-full bg-card px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-stone-600 ring-1 ring-line">
            <WhatsAppIcon className="h-4 w-4 text-[#25D366]" /> Pedido Verificado
          </span>
        </h1>

        {/* Pasos */}
        <div className="mt-8 flex items-center gap-2 overflow-x-auto pb-2 sm:gap-4">
          {['Datos', 'Pago', 'Revisar'].map((step, i) => (
            <div key={step} className="flex flex-shrink-0 items-center gap-2 text-[10px] font-bold uppercase tracking-widest sm:text-xs">
              <span className={`flex h-6 w-6 items-center justify-center rounded-full ${i === 0 ? 'bg-accent text-white' : 'bg-stone-200 text-stone-500'}`}>
                {i + 1}
              </span>
              <span className={i === 0 ? 'text-ink' : 'text-stone-400'}>{step}</span>
              {i < 2 && <div className="h-px w-6 bg-stone-200" />}
            </div>
          ))}
        </div>
      </motion.div>

      <form onSubmit={onSubmit} noValidate id="checkout-form" className="mt-8 grid gap-8 lg:grid-cols-[1fr_380px]">
        {/* ——— FORMULARIO ——— */}
        <div className="space-y-8">
          {/* Datos de envío e identidad */}
          <section className="rounded-2xl bg-panel p-6 ring-1 ring-line">
            <h2 className="flex items-center gap-2 font-display text-lg font-bold text-ink">
              <MapPin className="text-accent" style={{ width: 18, height: 18 }} />
              Datos de identidad y envío
            </h2>
            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <Field label="Nombre y Apellidos completos" error={isInvalid('nombre') ? errors.nombre : undefined} className="sm:col-span-2">
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 text-stone-500">
                    <User className="h-4 w-4" />
                  </span>
                  <input
                    value={form.nombre}
                    onChange={set('nombre')}
                    onBlur={blur('nombre')}
                    name="nombre"
                    placeholder="Alex Rivera Gómez"
                    className={`${inputCls(isInvalid('nombre'))} pl-10`}
                  />
                </div>
              </Field>

              <Field label="DNI (8 dígitos)" error={isInvalid('dni') ? errors.dni : undefined}>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 text-stone-500">
                    <FileText className="h-4 w-4" />
                  </span>
                  <input
                    maxLength={8}
                    type="text"
                    inputMode="numeric"
                    value={form.dni}
                    onChange={set('dni')}
                    onBlur={blur('dni')}
                    name="dni"
                    placeholder="74581234"
                    className={`${inputCls(isInvalid('dni'))} pl-10`}
                  />
                </div>
              </Field>

              <Field label="Teléfono / Celular" error={isInvalid('telefono') ? errors.telefono : undefined}>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 text-stone-500">
                    <Phone className="h-4 w-4" />
                  </span>
                  <input
                    type="tel"
                    value={form.telefono}
                    onChange={set('telefono')}
                    onBlur={blur('telefono')}
                    name="telefono"
                    placeholder="999 888 777"
                    className={`${inputCls(isInvalid('telefono'))} pl-10`}
                  />
                </div>
              </Field>

              <Field label="Correo electrónico" error={isInvalid('email') ? errors.email : undefined} className="sm:col-span-2">
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 text-stone-500">
                    <Mail className="h-4 w-4" />
                  </span>
                  <input
                    type="email"
                    value={form.email}
                    onChange={set('email')}
                    onBlur={blur('email')}
                    name="email"
                    placeholder="alex@draxel.pe"
                    className={`${inputCls(isInvalid('email'))} pl-10`}
                  />
                </div>
              </Field>

              <Field label="Dirección (Calle, número y dpto)" error={isInvalid('direccion') ? errors.direccion : undefined} className="sm:col-span-2">
                <input
                  value={form.direccion}
                  onChange={set('direccion')}
                  onBlur={blur('direccion')}
                  name="direccion"
                  placeholder="Av. La Mar 1024, Dpto 501"
                  className={inputCls(isInvalid('direccion'))}
                />
              </Field>

              <Field label="Distrito" error={isInvalid('distrito') ? errors.distrito : undefined}>
                <input
                  value={form.distrito}
                  onChange={set('distrito')}
                  onBlur={blur('distrito')}
                  name="distrito"
                  placeholder="Miraflores"
                  className={inputCls(isInvalid('distrito'))}
                />
              </Field>

              <Field label="Ciudad" error={isInvalid('ciudad') ? errors.ciudad : undefined}>
                <input
                  value={form.ciudad}
                  onChange={set('ciudad')}
                  onBlur={blur('ciudad')}
                  name="ciudad"
                  className={inputCls(isInvalid('ciudad'))}
                />
              </Field>
            </div>
          </section>

          {/* Cuenta: asociar el pedido a una cuenta (opcional) */}
          <section className="rounded-2xl bg-panel p-6 ring-1 ring-line">
            <h2 className="flex items-center gap-2 font-display text-lg font-bold text-ink">
              <KeyRound className="text-accent" style={{ width: 18, height: 18 }} />
              Mi cuenta <span className="text-xs font-normal text-stone-500">(opcional)</span>
            </h2>
            {authUser ? (
              <div className="mt-4 flex flex-wrap items-center gap-3 rounded-xl bg-accent/10 p-4 ring-1 ring-accent/40">
                <Check className="h-4 w-4 shrink-0 text-accent" />
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-bold text-ink">
                    Este pedido se asociará a <span className="text-accent">{authUser.email}</span>
                  </p>
                  <p className="text-xs text-stone-600">
                    Verás su estado en vivo en el seguimiento y en «Mis pedidos».
                  </p>
                </div>
                <Link
                  to="/mis-pedidos"
                  className="text-[11px] font-bold uppercase tracking-widest text-accent transition hover:text-ink"
                >
                  Mis pedidos
                </Link>
              </div>
            ) : (
              <div className="mt-4">
                <label className="flex cursor-pointer items-start gap-3">
                  <input
                    type="checkbox"
                    checked={associate}
                    onChange={(e) => {
                      setAssociate(e.target.checked)
                      setAccountNote(null)
                    }}
                    className="mt-0.5 h-4 w-4 accent-accent"
                  />
                  <span className="text-sm text-stone-700">
                    <span className="font-bold text-ink">Asociar este pedido a mi cuenta</span>
                    <span className="block text-xs text-stone-500">
                      Créala en segundos con el nombre y correo que ya llenaste: podrás ver el
                      estado de tu pedido en tiempo real sin escribirnos por WhatsApp.
                    </span>
                  </span>
                </label>
                <AnimatePresence>
                  {associate && (
                    <motion.div
                      key="password"
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      transition={{ duration: 0.25 }}
                      className="overflow-hidden"
                    >
                      <div className="mt-4 max-w-sm grid gap-3">
                        <Field label="Contraseña (mínimo 6 caracteres)">
                          <input
                            type="password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            autoComplete="new-password"
                            placeholder="••••••"
                            className={inputCls(false)}
                          />
                        </Field>
                        <label className="flex items-start gap-2.5 cursor-pointer select-none">
                          <input
                            type="checkbox"
                            id="checkout-legal-check"
                            className="mt-0.5 h-4 w-4 flex-shrink-0 accent-accent"
                          />
                          <span className="text-xs text-stone-600 leading-relaxed">
                            Acepto los{' '}
                            <Link to="/terminos" target="_blank" className="text-accent underline underline-offset-2">
                              Términos y Condiciones
                            </Link>{' '}
                            , la{' '}
                            <Link to="/privacidad" target="_blank" className="text-accent underline underline-offset-2">
                              Política de Privacidad
                            </Link>{' '}
                            y la{' '}
                            <Link to="/cookies" target="_blank" className="text-accent underline underline-offset-2">
                              Política de Cookies
                            </Link>
                            .
                          </span>
                        </label>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
                {accountNote && (
                  <p className="mt-3 rounded-xl bg-red-950/40 px-4 py-3 text-xs leading-relaxed text-red-300 ring-1 ring-red-900/60">
                    {accountNote}
                  </p>
                )}
              </div>
            )}
          </section>

          {/* Pago */}
          <section className="rounded-2xl bg-panel p-6 ring-1 ring-line">
            <h2 className="flex items-center gap-2 font-display text-lg font-bold text-ink">
              <Lock className="text-accent" style={{ width: 18, height: 18 }} />
              Método de pago (Soles / PEN)
            </h2>
            <p className="mt-1 text-xs text-stone-600">
              Selecciona tu medio de pago para coordinar la verificación inmediata en nuestro WhatsApp oficial.
            </p>

            {/* Selector de método con logos reales */}
            <div className="mt-5 grid grid-cols-3 gap-3">
              {(Object.entries(PAYMENT_METHODS) as [PaymentMethod, string][]).map(([key, label]) => {
                const IconComponent = PAYMENT_ICONS[key]
                const active = form.metodo === key
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setForm((f) => ({ ...f, metodo: key }))}
                    aria-pressed={active}
                    className={`relative flex flex-col items-center gap-2.5 rounded-xl p-3.5 transition ${
                      active
                        ? 'bg-accent/10 ring-2 ring-accent shadow-lg shadow-accent/10'
                        : 'bg-card ring-1 ring-line hover:ring-accent/50'
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="metodo-check"
                        className="absolute right-2 top-2 flex h-5 w-5 items-center justify-center rounded-full bg-accent"
                      >
                        <Check className="h-3 w-3 text-ink" />
                      </motion.span>
                    )}
                    <IconComponent className="h-8 w-8 transition transform group-hover:scale-105" />
                    <span className={`text-xs font-bold text-center ${active ? 'text-ink' : 'text-stone-600'}`}>
                      {label}
                    </span>
                  </button>
                )
              })}
            </div>

            {/* Campos por método */}
            <AnimatePresence mode="wait">
              {(form.metodo === 'yape' || form.metodo === 'plin') && (
                <motion.div
                  key={form.metodo}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.25 }}
                  className="mt-5 space-y-4"
                >
                  <Field label={`Número de celular afiliado a ${PAYMENT_METHODS[form.metodo]}`} error={isInvalid('yapePlin') ? errors.yapePlin : undefined}>
                    <input
                      type="tel"
                      value={form.yapePlin}
                      onChange={set('yapePlin')}
                      onBlur={blur('yapePlin')}
                      name="yapePlin"
                      placeholder="999 888 777"
                      className={inputCls(isInvalid('yapePlin'))}
                    />
                  </Field>
                  <div className="rounded-xl bg-card p-4 text-sm leading-relaxed text-stone-600 ring-1 ring-line">
                    Al hacer clic en <span className="text-ink font-bold">Enviar pedido por WhatsApp</span>, se abrirá el chat con el resumen, tu DNI y tu número. Podrás adjuntar tu captura de <span className="text-accent font-bold uppercase">{form.metodo}</span> para validación instantánea.
                  </div>
                </motion.div>
              )}

              {form.metodo === 'transferencia' && (
                <motion.div
                  key="transferencia"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.25 }}
                  className="mt-5 space-y-4"
                >
                  <div className="rounded-xl bg-card p-4 text-sm leading-relaxed text-stone-700 ring-1 ring-line space-y-2">
                    <p className="font-bold text-ink">Datos oficiales BCP:</p>
                    <p>Banco: <span className="text-accent">BCP Soles</span></p>
                    <p>Cuenta: <span className="font-mono text-accent font-bold">{BCP_ACCOUNT}</span></p>
                    <p>Titular: <span className="text-ink">{BCP_ACCOUNT_NAME}</span></p>
                    <p className="text-xs text-stone-600 pt-1">
                      Monto exacto a transferir: <span className="text-accent font-bold">{formatPrice(total)}</span>
                    </p>
                  </div>
                  <Field label="Número de operación / voucher (Opcional)" error={isInvalid('transferencia') ? errors.transferencia : undefined}>
                    <input
                      value={form.transferencia}
                      onChange={set('transferencia')}
                      onBlur={blur('transferencia')}
                      name="transferencia"
                      placeholder="Ej. 482910 o Transferencia BCP"
                      className={inputCls(isInvalid('transferencia'))}
                    />
                  </Field>
                </motion.div>
              )}
            </AnimatePresence>
          </section>
        </div>

        {/* ——— RESUMEN DEL PEDIDO ——— */}
        <aside className="lg:sticky lg:top-24 lg:self-start">
          <div className="rounded-2xl bg-panel p-6 ring-1 ring-line">
            <h2 className="font-display text-lg font-bold text-ink">
              Resumen <span className="text-sm font-normal text-stone-500">· {count} {count === 1 ? 'producto' : 'productos'}</span>
            </h2>

            <ul className="mt-5 space-y-3">
              <AnimatePresence initial={false}>
                {items.map((i) => {
                  const p = getProductFromCache(i.productId)
                  if (!p) return null
                  return (
                    <motion.li
                      key={`${i.productId}__${i.talla ?? ''}__${i.variante ?? ''}`}
                      layout
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0, height: 0 }}
                      className="flex items-center gap-3"
                    >
                      <img
                        src={p.imagenes[0]}
                        alt={p.nombre}
                        className="h-14 w-14 shrink-0 rounded-lg object-cover ring-1 ring-line"
                      />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-medium text-ink">{p.nombre}</p>
                        <p className="truncate text-xs text-stone-500">
                          {[i.variante, i.talla].filter(Boolean).join(' · ')} · CANT {i.cantidad}
                        </p>
                      </div>
                      <span className="text-sm font-bold text-ink">
                        {formatPrice((getProductFromCache(i.productId)?.precio ?? 0) * i.cantidad)}
                      </span>
                    </motion.li>
                  )
                })}
              </AnimatePresence>
            </ul>

            <div className="mt-6 space-y-2.5 border-t border-line pt-5 text-sm">
              <div className="flex justify-between text-stone-600">
                <span>Subtotal</span>
                <span className="text-ink">{formatPrice(subtotal)}</span>
              </div>
              <div className="flex justify-between text-stone-600">
                <span>Envío</span>
                {shipping === 0 ? (
                  <span className="font-bold text-accent">Gratis</span>
                ) : (
                  <span className="text-ink">{formatPrice(shipping)}</span>
                )}
              </div>
              {subtotal < FREE_SHIPPING_THRESHOLD && (
                <p className="text-xs text-stone-500">
                  Te faltan {formatPrice(FREE_SHIPPING_THRESHOLD - subtotal)} para envío gratis
                </p>
              )}
              <div className="flex items-baseline justify-between border-t border-line pt-4">
                <span className="font-display text-base font-bold text-ink">Total</span>
                <motion.span
                  key={total}
                  initial={{ opacity: 0, scale: 1.15 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="font-display text-2xl font-bold text-accent"
                >
                  {formatPrice(total)}
                </motion.span>
              </div>
            </div>

            <DepotOrderButton
              label={`Enviar pedido (${formatPrice(total)})`}
              doneLabel={
                Object.keys(errors).length === 0
                  ? 'Pedido enviado'
                  : 'Revisa los campos'
              }
              doneMessage={
                Object.keys(errors).length === 0
                  ? 'Pedido registrado. Abriendo WhatsApp con tu resumen y coordinando el despacho.'
                  : 'Faltan datos por completar. Revisa los campos marcados y vuelve a presionar.'
              }
              onOrder={() => {
                /* Marca todos los campos para mostrar errores y dispara el envío
                   una sola vez (el botón fijo de móvil comparte esta vía). */
                setTouched({
                  nombre: true,
                  dni: true,
                  email: true,
                  telefono: true,
                  direccion: true,
                  distrito: true,
                  ciudad: true,
                  metodo: true,
                  yapePlin: true,
                  transferencia: true,
                })
                submitOrder()
              }}
            />

            <p className="mt-4 text-center text-[11px] leading-relaxed text-stone-400">
              Al hacer clic serás dirigido directamente a nuestro WhatsApp oficial con tu DNI y resumen de compra.
            </p>

            {/* Trust Badges */}
            <div className="mt-8 grid grid-cols-2 gap-4 border-t border-line pt-6">
              <div className="flex flex-col items-center gap-2 text-center">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-green-500/10 ring-1 ring-green-500/20">
                  <ShieldCheck className="h-5 w-5 text-green-500" />
                </div>
                <div>
                  <p className="text-[10px] font-black uppercase text-ink">Pago Seguro</p>
                  <p className="text-[9px] text-stone-500">SSL 256-bit AES</p>
                </div>
              </div>
              <div className="flex flex-col items-center gap-2 text-center">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-accent/10 ring-1 ring-accent/20">
                  <Check className="h-5 w-5 text-accent" />
                </div>
                <div>
                  <p className="text-[10px] font-black uppercase text-ink">Verificado</p>
                  <p className="text-[9px] text-stone-500">Draxel Official</p>
                </div>
              </div>
            </div>
          </div>
        </aside>
      </form>

      {/* Resumen colapsable (solo móvil) */}
      <div className="lg:hidden mt-8">
        <button
          onClick={() => setMobileSummaryOpen((o) => !o)}
          className="flex items-center justify-between w-full px-5 py-4 rounded-2xl bg-panel ring-1 ring-line"
        >
          <div className="flex items-center gap-2">
            <div className="flex h-6 w-6 items-center justify-center rounded-full bg-accent text-white text-xs font-black">
              📦
            </div>
            <span className="font-display font-bold text-ink">Resumen del pedido</span>
          </div>
          <ChevronLeft className={`h-4 w-4 shrink-0 transition-transform ${mobileSummaryOpen ? 'rotate-180' : ''}`} />
        </button>
        <AnimatePresence>
          {mobileSummaryOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="mt-4 overflow-hidden rounded-2xl bg-card p-5 ring-1 ring-line"
            >
              <ul className="space-y-3 mb-5">
                {items.map((i) => {
                  const p = getProductFromCache(i.productId)
                  if (!p) return null
                  return (
                    <motion.li
                      key={`${i.productId}__${i.talla ?? ''}__${i.variante ?? ''}`}
                      layout
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0, height: 0 }}
                      className="flex items-center gap-3"
                    >
                      <img
                        src={p.imagenes[0]}
                        alt={p.nombre}
                        className="h-12 w-12 shrink-0 rounded-lg object-cover ring-1 ring-line"
                      />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-medium text-ink">{p.nombre}</p>
                        <p className="truncate text-xs text-stone-500">
                          {[i.variante, i.talla].filter(Boolean).join(' · ')} · CANT {i.cantidad}
                        </p>
                      </div>
                      <span className="text-sm font-bold text-ink">
                        {formatPrice((getProductFromCache(i.productId)?.precio ?? 0) * i.cantidad)}
                      </span>
                    </motion.li>
                  )
                })}
              </ul>
              <div className="space-y-2">
                <div className="flex justify-between text-stone-600 text-sm">
                  <span>Subtotal</span>
                  <span className="text-ink">{formatPrice(subtotal)}</span>
                </div>
                <div className="flex justify-between text-stone-600 text-sm">
                  <span>Envío</span>
                  {shipping === 0 ? (
                    <span className="font-bold text-accent">Gratis</span>
                  ) : (
                    <span className="text-ink">{formatPrice(shipping)}</span>
                  )}
                </div>
                {subtotal < FREE_SHIPPING_THRESHOLD && (
                  <p className="text-xs text-stone-500">
                    Te faltan {formatPrice(FREE_SHIPPING_THRESHOLD - subtotal)} para envío gratis
                  </p>
                )}
                <div className="flex items-baseline justify-between border-t border-line pt-4 mt-2">
                  <span className="font-display font-bold text-ink">Total</span>
                  <span className="font-display text-xl font-bold text-accent">{formatPrice(total)}</span>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* CTA fijo inferior (solo móvil) */}
      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-ink/10 glass lg:hidden">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 py-3">
          <div className="min-w-0">
            <p className="text-[10px] font-bold uppercase tracking-widest text-stone-500">
              Total · {count} {count === 1 ? 'item' : 'items'}
            </p>
            <p className="font-display text-xl font-bold text-accent">{formatPrice(total)}</p>
          </div>
          <button
            type="submit"
            form="checkout-form"
            disabled={processing}
            className="flex items-center gap-2 rounded-xl bg-accent px-6 py-3 text-xs font-black uppercase tracking-widest text-white transition active:scale-95 disabled:opacity-50"
          >
            <WhatsAppIcon className="h-4 w-4 text-ink" />
            Enviar Pedido
          </button>
        </div>
      </div>
    </div>
  )
}
