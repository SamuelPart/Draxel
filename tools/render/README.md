# Videos promocionales (Remotion)

Exporta el hero y una ficha por producto como videos verticales 1080×1920 (MP4, 30 fps) para Instagram y TikTok.

- Composiciones: `src/remotion/Root.tsx` (`promo-hero` y `ficha-<id>` por cada producto).
- Salida: `promos/` en la raíz del proyecto. Está en `.gitignore`; no se versiona.

## Uso

```bash
cd tools/render
npm install
npm run promos                       # todas las composiciones
npm run promos -- ficha-ember-court  # solo algunas
```

Si Remotion no puede descargar su navegador, define `REMOTION_BROWSER` con la ruta a un Chrome o Chromium instalado.

Las herramientas viven aquí, separadas del proyecto web, para no cambiar sus dependencias.
