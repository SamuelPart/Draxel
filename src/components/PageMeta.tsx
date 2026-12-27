import type { FC } from 'react'
import { Helmet } from 'react-helmet-async'

/**
 * Metadatos por ruta (SEO): title, description, canonical y Open Graph.
 * Requiere <HelmetProvider> en main.tsx (react-helmet-async).
 */

/** Dominio de producción para canonical / OG. */
const SITE = 'https://draxel-kappa.vercel.app'

type PageMetaProps = {
  /** Título completo de la pestaña. */
  title: string
  description?: string
  /** Imagen Open Graph (URL absoluta). */
  image?: string
  /** Ruta propia (sin dominio), para canonical. */
  path?: string
  /** Evita indexación (cuenta, checkout, pedidos…). */
  noindex?: boolean
  /** JSON-LD estructurado (p. ej. Product). Se inyecta como <script type="application/ld+json">. */
  jsonLd?: Record<string, unknown>
}

export const PageMeta: FC<PageMetaProps> = ({
  title,
  description,
  image,
  path = '',
  noindex,
  jsonLd,
}) => {
  const url = `${SITE}${path}`
  return (
    <Helmet>
      <title>{title}</title>
      {description && <meta name="description" content={description} />}
      {noindex && <meta name="robots" content="noindex, nofollow" />}
      <link rel="canonical" href={url} />
      <meta property="og:site_name" content="DRAXEL" />
      <meta property="og:title" content={title} />
      {description && <meta property="og:description" content={description} />}
      <meta property="og:url" content={url} />
      <meta property="og:type" content="website" />
      {image && <meta property="og:image" content={image} />}
      <meta name="twitter:card" content={image ? 'summary_large_image' : 'summary'} />
      {jsonLd && (
        <script type="application/ld+json" key={JSON.stringify(jsonLd)}>
          {JSON.stringify(jsonLd)}
        </script>
      )}
    </Helmet>
  )
}
