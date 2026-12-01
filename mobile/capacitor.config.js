// Configuración de Capacitor para la app de Android de la prueba técnica.
//
// Opción A: la app no empaqueta el frontend, abre la PWA desde el servidor
// (server.url). Así la sesión, la cookie y el origen son los mismos que en el
// navegador. La URL no se escribe acá: sale de la variable de entorno
// CADETES_SERVER_URL al correr `npx cap sync android` (en GitHub Actions es
// una variable del repo).

const url = (process.env.CADETES_SERVER_URL || '').trim().replace(/\/+$/, '');

if (!url.startsWith('https://')) {
  throw new Error(
    'Falta CADETES_SERVER_URL (o no empieza con https://). ' +
      'Ejemplo: CADETES_SERVER_URL=https://tu-app.up.railway.app npx cap sync android. ' +
      'En GitHub: Settings → Secrets and variables → Actions → pestaña Variables ' +
      '(tiene que ser una variable, no un secreto: el workflow no lee secretos).',
  );
}

/** @type {import('@capacitor/cli').CapacitorConfig} */
const config = {
  appId: 'ar.lss.cadetes.spike',
  appName: 'Cadetes (prueba)',
  // Capacitor exige una carpeta web local. Con server.url solo se usa la
  // página de error.
  webDir: 'www',
  server: {
    url,
    // Página local que se muestra si no se puede abrir el servidor. No se
    // llama index.html porque Capacitor la sirve en el mismo host que la PWA
    // y taparía el /index.html del servidor.
    errorPath: 'sin-conexion.html',
  },
  android: {
    // Lo pide @capgo/background-geolocation: con el puente nuevo de Capacitor
    // (WebMessageListener) las posiciones dejan de llegar a la página a los
    // 5 minutos en segundo plano. El puente viejo usa evaluateJavascript.
    useLegacyBridge: true,
  },
};

module.exports = config;
