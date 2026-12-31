# VÉRTICE X — cómo jugarlo con el celular

Descomprime vertice-x.zip. Necesitas Node.js (nodejs.org) en la computadora.
Abre una terminal dentro de la carpeta vertice-x y escribe `npm install` (solo la primera vez).

## Página publicada en Render (la que se usa)
https://vertice-x.onrender.com. Render lee `render.yaml` y vuelve a publicar con cada cambio subido a GitHub.
- Cuentas, rangos y amigos solo se conservan si en el panel de Render están `UPSTASH_REDIS_REST_URL` y `UPSTASH_REDIS_REST_TOKEN`. Esas claves no van en el código.
- El plan gratis se duerme sin uso: el primero que entra espera un poco.

Las opciones siguientes son otras formas de jugar.

Reportes de fallos: pon en Render la variable `CLAVE_REPORTES` (8 caracteres o más, no la escribas en GitHub ni en chats) y ábrelos en `/reportes`. Se guardan los últimos 200; sin Upstash se pierden al reiniciar.

## Opción A: Tailscale (para jugar desde tu computadora con amigos)
Solo tú necesitas cuenta. Tus amigos no instalan nada: solo escanean el QR.
1. Instala Tailscale (tailscale.com/download) e inicia sesión.
2. Escribe `npm run tailscale`
3. Si la terminal muestra un enlace para activar Funnel, ábrelo, apruébalo y vuelve a ejecutar el paso 2.
4. Abre en la computadora la dirección "Computadora:" que aparece (incluye una clave; no la compartas).
5. Escanea el QR de la sala con cada celular.

Para cerrar: Ctrl+C. Funnel publica el juego en internet solo mientras está abierto.
Si todos ya usan tu red de Tailscale: `npm run tailscale-privado`.

## Opción B: misma red Wi-Fi, sin Tailscale
`npm start` y abre la dirección que aparece. El celular avisa del certificado: acepta continuar.

## Opción C: página pública en Netlify (cualquiera con el link)
Con cuentas, desde la carpeta vertice-x:
1. `npm install`
2. `npx netlify login`
3. `npx netlify deploy --prod` (si pregunta, elige tu sitio o crea uno).
4. Comparte la dirección que termina en netlify.app. Revisa que el sitio no tenga contraseña.

Solo invitados: arrastra vertice-x-web.zip en app.netlify.com/drop.

Plan gratuito (según la documentación de Netlify): 300 créditos al mes. Cada publicación gasta 15,
cada GB de tráfico 20 y cada 10 000 visitas a archivos 2. Si se acaban, la página se pausa hasta el mes siguiente.

La conexión entre celular y computadora usa el servicio gratuito de PeerJS; si falla o la red lo bloquea, no conectan.

## Servidor de respaldo (opcional, solo en Netlify)
Sirve cuando una red no deja conectar el celular con la computadora. La conexión ya trae el respaldo público de PeerJS, sin garantía.
Para usar uno propio con Cloudflare (1 000 GB gratis al mes, después 0.05 USD por GB):
1. En dash.cloudflare.com, en Realtime, crea una "TURN key". Te da un ID y un token.
2. En Netlify, en las variables de entorno del sitio, agrega `TURN_KEY_ID` y `TURN_KEY_API_TOKEN` con esos valores.
3. Vuelve a publicar. No escribas esas claves en el código.

## Práctica, ayudas y récords
- Práctica: en el menú principal. Ayudas: cada jugador las elige en su celular, pestaña Auto.
- Récords y fantasma se guardan en el navegador de la computadora. El fantasma sale a partir de la segunda vuelta.
- Retos: se ven en el perfil del celular.

## Torneo, reto y niveles
- Minitorneo: después de la sala, en "Tipo de carrera". 3 o 4 carreras de 2 vueltas; mapas al azar, por temática o variados. Puntos 10-8-6-5-4-3-2-1; podio al final. Clima y hora al azar.
- Reto del día: en el menú principal. Cuentan las vueltas desde la segunda y sin sanciones. En la página publicada la tabla es para todos; desde tu computadora, local. El servidor rechaza tiempos que no dio tiempo de correr, pero no está a prueba de trampas.
- Niveles: 300 de experiencia por nivel. Desbloquean visores, cascos, trajes y celebraciones (visores, cascos y trajes se eligen en la pestaña Piloto del celular; la celebración, en Auto).

## Salida, rebufo y final
- Rebufo: hasta 45 m detrás de otro auto en recta; se carga en 1 segundo, baja mucho la resistencia del aire y vibra el celular.
- DRS: en las rectas, un toque al botón DRS del celular (con teclado, Q o dos toques al acelerador). Dura 2.5 s y tarda 7.5 s en volver. Se corta al frenar o al salir de la recta (valores en `sim/fisica.js`, `DRS`).
- Cuando el primero cruza la meta hay 35 segundos para llegar; quien no llega queda donde estaba.
- La repetición de la llegada se salta con toque, Enter o el botón de aceptar del celular. No sale en el reto del día.

## Pilotos, autos y línea
- En el celular: complexión, estatura, festejo y cuatro accesorios nuevos (Piloto); alerón, nariz, tomas de aire, calcomanía y la línea del piso (Auto). Todo es visual y gratis.
- Los resultados muestran un podio en 3D.
- Línea del piso: verde acelera, amarillo cuidado, rojo frena; la barra blanca marca dónde empezar a frenar.

## Carrera, rivales y rendimiento
- El panel muestra posición, vuelta, tiempo y diferencia. Señal y avisos salen solo cuando hace falta; récord y mejor vuelta, unos segundos al cruzar la meta.
- Los rivales preparan el rebase por el lado libre y cada dificultad cambia trazada, frenada y velocidad.
- Las piezas fijas de cada auto se dibujan juntas.

## Velocidad e impulso
- Ocho marchas con velocidades parecidas a las de un monoplaza de carreras; el panel y el sonido usan la misma caja.
- Impulso por posición: el primero no recibe nada y el último hasta un 6 % de velocidad punta. Empieza a los 10 s y no se usa en el reto del día ni en competitivo. La constante es `VENTAJA` en `sim/fisica.js`.
- Los choques no dañan el auto y las llantas no se gastan.
- El Circuito de Práctica solo se usa en el tutorial.
- 22 pistas: práctica y 21 de carrera. Las últimas: Fiordos de Noruega (con lluvia o tormenta nieva), Luces de Singapur y Arenas de Egipto (con lluvia o tormenta, arena).
- 19 autos con carrocería de calle (`cliente/autos-reales.js`): solo visual; no ofrecen las piezas de garaje que no encajan.

## Decoración de las pistas

- Césped a franjas, número en cada cajón de salida y nombre del circuito pintado en la recta.
- Zonas azul y blanco por fuera de las curvas medias (Costa de Provenza ya tenía las suyas).
- Letrero sobre el arco de meta con VÉRTICE X, el circuito y bandera a cuadros.
- Carteles de 150, 100 y 50 m en las frenadas fuertes, ahora a la distancia que dicen.
- Horizonte propio de cada país, en una sola pieza (`cliente/decoracion.js`).
- Hora del día: se elige al preparar la carrera (Amanecer, Mediodía, Atardecer, Noche).
- Fuegos artificiales al cruzar la meta el ganador, en el centro del cielo y con un máximo de 100 trocitos.
- Objetos por vista: 179 → 181 con 1 jugador y 192 → 194 con 4 (1 %).

## Autos, skins y personalización

- 26 autos, con 14 nuevos de formas propias. Solo cambian el aspecto: todos manejan igual.
- Skins (en "Diseño"), rines, alerones, cascos, estela, sonido del motor, claxon (suena al cruzar la meta) y placa.
- Botón "Personalizar" en el menú principal de la computadora, para los 4 jugadores. Vale el último cambio, del celular o de la computadora.
- Todo está desbloqueado. Para volver a los candados: `TODO_DESBLOQUEADO=false` en `cliente/tienda.js`.

## Nitidez

En Ajustes, "Nitidez": **Automática** usa la resolución real de la pantalla (con tope para 2K y 4K) y, si faltan FPS, primero acorta la distancia de dibujo y quita sombras. **Alta** nunca baja la resolución. **Rendimiento** funciona como antes.

## Garaje

El botón "Garaje" tiene color por zonas (predefinido o libre), número del 00 al 99, cofres, faros, alerones, humo y fuego de escape. Cada jugador se guarda en el navegador en JSON (versión 2) y se puede exportar o importar como archivo. Las piezas solo cambian el aspecto.

## Cuentas y puntos
- Con A y B las cuentas quedan en `datos/cuentas.json` en tu computadora. Al actualizar el juego, conserva esa carpeta.
- En Render quedan en Upstash. Con C quedan en Netlify. No se comparten entre A y C.
- El PIN no se puede recuperar.
- Los puntos de invitado viven en ese celular y esa dirección web.

## Fluidez y calibración
- Muros, pianos y grava: cada cámara dibuja solo el tramo que ve.
- Autos rivales lejanos: versión simple, con los mismos colores.
- Antes de la salida (con celulares): pantalla para calibrar el volante mientras se prepara el mapa.
- En línea (privada, casual y competitivo) se calibra antes de cada carrera; si alguien no responde, a los 60 s se corre igual.

## Celular como control de todo
- El QR aparece en la primera pantalla. El primer celular conectado maneja los menús; si se va, pasa al siguiente.
- Flechas, Confirmar, Regresar o deslizar el dedo. Pausa del anfitrión: dentro de Ajustes en el control.
- El sonido y la pantalla completa necesitan un clic o una tecla en la computadora.
- El selector de circuitos muestra un mundo que gira hasta cada pista.

## Jugar en línea (desde casas distintas)

Necesita un servidor encendido. El archivo .html y el artifact **no** sirven para esto.
Hay sala privada, carrera casual y carrera competitiva.

Probarlo en tu casa: `npm install` y `npm run en-linea`; abre `http://localhost:3000`
en dos ventanas. Sirve para revisar salas con teclado: el volante del celular necesita
`https`, así que pruébalo ya en el servidor de internet.

### Subirlo a internet con Render, paso a paso
1. Descomprime `vertice-x.zip`.
2. En github.com crea una cuenta, pulsa **New repository**, ponle `vertice-x` y créalo.
3. En el repositorio, pulsa **uploading an existing file** y arrastra **todo lo que hay dentro**
   de la carpeta `vertice-x` (no la carpeta). Pulsa **Commit changes**.
4. En render.com entra con tu cuenta de GitHub. Pulsa **New → Blueprint**, elige `vertice-x`
   y confirma. El archivo `render.yaml` ya trae la configuración.
5. Cuando diga que está activo, abre la dirección `https://…onrender.com`. Ese es tu juego.

El plan gratuito se apaga tras 15 minutos sin tráfico y tarda cerca de un minuto en despertar:
ábrelo un poco antes de jugar. Las cuentas y puntos guardados en el servidor se borran cada vez
que se apaga o se actualiza. Revisa las condiciones actuales en render.com/docs/free.

### Cómo se juega
1. Menú **En línea** → escribe tu alias → **Crear sala privada**.
2. Manda el enlace a tus amigos (hasta 8 personas): al abrirlo entran a tu sala.
3. El anfitrión elige pista, vueltas, dificultad y rivales. Los lugares libres los llena la computadora.
4. Cada quien conecta su celular como siempre y pulsa **LISTO**.
5. El anfitrión empieza. Si alguien pierde la conexión, tiene 30 segundos para volver.

Las carreras en línea todavía no dan puntos de compra ni premios.

### Carrera casual y competitiva
Las dos juntan jugadores sin códigos. A los 30 segundos la computadora llena los lugares libres.

- **Casual:** 1 carrera de 3 vueltas en una pista al azar. Sirve como invitado y no cambia el rango.
- **Competitiva:** pide cuenta (alias y PIN en el celular). Una vuelta de clasificación en la primera
  pista y 3 carreras de 2 vueltas; desde la segunda, el líder del torneo sale primero.
- Rangos: Bronce, Plata, Oro, Platino y Leyenda. Temporadas de 2 meses.
- Abandonar cuenta como último lugar. Si se corta la conexión hay 90 segundos para volver.
- La competitiva **solo se activa con Upstash** (abajo). Para probarla en tu computadora:
  `RANGOS_ARCHIVO=1 npm run en-linea`.

### Amigos, premios y reglas de sala
- **Nombres:** los competidores que pone el juego llevan alias inventados, nuevos en cada carrera (en torneo y campeonato se conservan).
- **Premios:** Rey del rebufo, Mejor salida, Más choques y Remontada. No dan puntos.
- **Reglas** (sala privada y modo local): parrilla invertida, lluvia, noche y sin DRS. Se pueden combinar.
- **Amigos** (En línea > Amigos, solo con alias y PIN): agregar por alias o código, invitar, unirse, bloquear, jugar en grupo y marcador entre ustedes. El alias se escribe con el teclado; lo demás también se maneja con la cruceta.
- Amigos necesita la base de Upstash (abajo). Para probar en tu computadora: `RANGOS_ARCHIVO=1 npm run en-linea`.

## Que las cuentas no se borren (Upstash)
1. Entra a upstash.com, crea una cuenta y una base de datos **Redis** en el plan gratis, en la región más cercana a tu servidor de Render.
2. En la base, busca la sección REST y copia `UPSTASH_REDIS_REST_URL` y `UPSTASH_REDIS_REST_TOKEN` (el token normal, no el de solo lectura).
3. En Render: tu servicio → Environment → agrega esas dos variables con sus valores → Save.
4. En Logs debe aparecer «Cuentas guardadas en Upstash».

No subas esas claves a GitHub. Sin ellas todo funciona igual, guardando en archivo.

## Bots por nivel
- Cada jugador tiene un nivel oculto de 0 a 100 (no se muestra). Sale de su mejor vuelta y su lugar comparados con los rivales de esa carrera, menos choques y vueltas a la pista. Cambia como mucho 8 puntos por carrera. Las abandonadas, la práctica y el reto del día no cuentan.
- Solo y en local: se guarda en esa computadora (`niveles`). Con "Rivales que se adaptan" en No, solo manda la dificultad. En campeonato se fija en la primera carrera.
- En línea: lo calcula el servidor; con sesión y base de datos se guarda (clave `nv`), si no dura lo que dure su lugar en la sala.
- Competitivo: Bronce 0, Plata 25, Oro 50, Platino 75, Leyenda 100 (rango promedio de la sala).
- Misma física para todos: solo cambia cómo manejan (`perfilBot` en `sim/ia.js`).

## Regla del proyecto
Todo cambio (visual, nombres, controles, menús, mecánicas, sonidos y reglas) se aplica en TODOS los modos y conexiones, salvo que se diga lo contrario.
Modos: carrera rápida, local, campeonato, minitorneo, reto del día, tutorial, sala privada, casual y competitivo.
Diferencias a propósito: reto del día (sin impulso, soleado, 4 vueltas, sin repetición), minitorneo (2 vueltas), competitivo (2 vueltas, clasificación y sin impulso), tutorial (sin rivales), campeonato (sin reglas de sala). La flecha con nombre es solo en línea.

## Autos Oleaje, Yunque Monte y Prisma R
Son los modelos 45 a 47 y viven en cliente/autos-nuevos.js. Usan las ruedas y la pintura del garaje; no tienen opciones de cofre ni faros.

## Autos retirados y rediseño
Se retiraron 9 modelos repetidos (14, 17, 22, 29, 30, 34, 35, 38 y 44). Quedan 39, más Centella, Bala y Tizón (48 a 50, en cliente/autos-nuevos.js): 42. En MODELOS su lugar queda vacío para no recorrer los números; al agregar autos nuevos, agrégalos al final.
Para recorrer categorías usa map/filter (saltan los huecos); con findIndex hay que revisar `m&&`.
En carrera cada auto debe quedar en 4000 triángulos o menos (ver REDONDAS en cliente/autos.js).

## Personalización
- Cada auto solo ofrece y dibuja las piezas que le quedan (`leQueda` en cliente/modelos.js). Lo guardado no se borra.
- Números y letreros se pegan a la lámina (`pegaLetreros`); la nariz copia el frente del auto.

## Librerías incluidas
three.js 0.128.0, qrcodejs 1.0.0 y PeerJS 1.5.5 (licencia MIT) van en `cliente/three.js`, `qrcode.js` y `peerjs.js`, copiadas de sus paquetes de npm.
