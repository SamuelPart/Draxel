import { PageMeta } from '../components/PageMeta'

export const Terminos = () => (
  <div className="container" style={{ padding: '40px 20px', maxWidth: '800px', margin: '0 auto' }}>
    <PageMeta
      title="Términos y Condiciones — DRAXEL"
      description="Términos y condiciones de compra en DRAXEL: pedidos, envíos, pagos y garantías."
      path="/terminos"
    />
    <h1>Términos y Condiciones</h1>
    <p>Última actualización: 23 de diciembre de 2026</p>
    <p>Bienvenido a DRAXEL. Al utilizar nuestro sitio web y realizar compras, aceptas los siguientes términos...</p>
    {/* Contenido legal completo */}
  </div>
);

export default Terminos;
