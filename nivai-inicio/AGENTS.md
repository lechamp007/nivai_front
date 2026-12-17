# Proyecto: página NIVAI (one-page, solo visualización)
 
## Qué es
Una página estática de una sola URL con 4 secciones en el mismo documento:
`#inicio`, `#nosotros`, `#proyectos`, `#contacto`.
**Inicio** y **Contacto** tienen estilos propios. Otra persona construye **Nosotros**.
No tocar archivos de otras secciones.
 
## Referencia visual
La imagen `secciones/inicio/referencia-inicio.png` es la referencia de **Inicio**. Fondo casi negro, haces de luz azul
arriba, logo "N" arriba a la izquierda, menú centrado, "NIVAI" gigante en blanco
y abajo, en la referencia, dos nombres de proyectos separados por una línea vertical
(Doorbi y Aural). Esos proyectos TODAVÍA NO EXISTEN: no escribir sus nombres. En su
lugar va un bloque "Próximamente" en esa misma zona. Cuando existan, se reemplazará por
sus logos como imágenes, dentro de la misma lista, separados por la línea vertical.
 
## Colores (usar solo como variables en `:root`)
- `--color-text-menu: #FAFAFF;` texto del menú.
- Luces del fondo: degradado **radial** con dos paradas:
  - 0%: `#2145FF` con 56% de opacidad -> `--color-light-core: rgb(33 69 255 / 0.56);`
  - 100%: `#000F66` con 0% de opacidad -> `--color-light-edge: rgb(0 15 102 / 0);`
- Los haces de luz de la imagen son alargados, inclinados y difuminados: hacerlos con
  elipses de ese degradado (rotadas, con `filter: blur()` moderado), no con imágenes.
  Cuidar el rendimiento en celular: pocos elementos y blur no excesivo.
- `--color-bg: #01040D;` fondo de toda la página.
- Los colores de los puntos de Doorbi y Aural ya no aplican (esos proyectos no existen aún).
## Layout y tamaño (referencia: spacex.com)
- No hay un ancho de diseño fijo. La página se adapta al tamaño real de la pantalla.
- En portátil, cada sección llena toda la pantalla: `min-height: 100svh`
  (usar `svh`, no `vh`, para que la barra del navegador en celular no corte el contenido).
- Todo el contenido de Inicio (menú, NIVAI y Doorbi/Aural) debe verse completo
  en la primera pantalla, sin hacer scroll.
- Tamaños fluidos con `clamp()` y unidades relativas (`rem`, `vw`, `svh`). Evitar `px` fijos
  en títulos, espacios y márgenes grandes.
- En celular el título NIVAI se reduce pero sigue siendo el protagonista, y Doorbi/Aural
  se acomodan sin amontonarse ni salirse de la pantalla.
- Sin scroll horizontal en ningún tamaño.
## Tecnología
- Solo HTML + CSS + JavaScript vanilla. Sin frameworks ni librerías.
- Trabajar únicamente dentro de esta carpeta. Ignorar `package.json`, `vite.config.ts`,
  `yarn.lock` y `.gitignore` de la carpeta superior: no instalar dependencias, no ejecutar
  `yarn` ni `npm`, no usar Vite. La página se abre directamente con `index.html`.
- Sin dependencias externas salvo las dos fuentes de abajo.
## Tipografía (no cambiar)
- Título "NIVAI": fuente de Adobe Fonts `"bc-civitas-inktrap", sans-serif`, peso 600.
  Se carga con `<link rel="stylesheet" href="https://use.typekit.net/pmm8myu.css">`
  en el `<head>`. No reemplazarla por otra fuente.
- Menú y resto de textos en Space Grotesk (Google Fonts). Usar Regular (400)
  para el menú y los párrafos, Medium (500) para etiquetas destacadas y
  Semibold (600) para los títulos de sección y los nombres del equipo.
  Mantener ambas familias como variables CSS
  (`--font-title`, `--font-body`).
- El tamaño del título NO es fijo: usar `clamp()` para que sea gigante en escritorio
  y se reduzca bien en celular.
- Si una fuente no carga, el `sans-serif` de respaldo no debe romper el diseño.
## Estructura

```
index.html
compartido/
  estilos-base.css           (variables, reset, tipografía y scroll)
  estilos-encabezado.css     (logo, menú fijo e indicador activo)
  navegacion-secciones.js    (scroll y enlace activo)
secciones/
  inicio/
    estilos-inicio.css
    referencia-inicio.png
  contacto/
    estilos-contacto.css
assets/
  logo-nivai.png
```

Busca el bloque HTML de cada sección por su id en `index.html`. Los estilos de
cada sección van en `secciones/<id>/estilos-<id>.css` cuando hagan falta. El logo
del encabezado tiene fondo transparente y se usa con `width`, `height` y
`alt="NIVAI"` para evitar saltos al cargar.

## Trabajo en equipo (quién edita qué)
- Un solo `index.html`. Cada sección es un bloque `<section id="...">` con un comentario
  que dice quién es el dueño. No crear un HTML aparte por sección.
- JP (yo): los bloques `#inicio` y `#contacto`, sus estilos en `secciones/`,
  el `<header>` y los archivos de `compartido/`.
- Mi amigo: `<section id="nosotros">` y sus estilos.
- Nunca editar el bloque ni el CSS de otra persona.
- Cada CSS de sección solo estiliza dentro de su sección (`#inicio`, `.inicio__...`).
  Las variables globales viven solo en `compartido/estilos-base.css`.
- Ramas: `inicio` para JP y `nosotros` para mi amigo. No trabajar directo en `main`.
- El primer commit crea el `index.html` con las 4 secciones vacías y sus archivos CSS vacíos,
  para que los dos partan de la misma base.
## Menú (comportamiento obligatorio)
- Fijo arriba (`position: fixed`), siempre visible al hacer scroll.
- Al tocar un enlace, la página se desplaza con animación suave hasta la sección
  (`scroll-behavior: smooth`). El menú flota encima de la sección con fondo transparente;
  el contenido de cada sección lleva su propio `padding-top` para que el menú no lo tape.
- Efecto de secciones "pegadas" (tipo SpaceX): en `html`, `scroll-snap-type: y mandatory`;
  en cada `section`, `scroll-snap-align: start` y `scroll-snap-stop: always`.
  - Cada sección debe caber completa en una pantalla. Si en alguna pantalla pequeña
    (celular en horizontal, portátil muy bajo) el contenido de una sección no cabe,
    usar `proximity` en vez de `mandatory` ahí, para que el usuario nunca quede atrapado
    sin poder ver el final de la sección.
  - Con `prefers-reduced-motion: reduce`, quitar `scroll-behavior: smooth`
    y usar `proximity`.
  - Probar con rueda del mouse, trackpad, teclado (flechas, espacio, Re Pág/Av Pág) y
    táctil. Todos deben moverse de sección en sección sin saltos raros.
- Mientras el usuario hace scroll, el enlace de la sección visible se resalta
  (clase `.is-active`, estilo píldora con borde y brillo azul, como "Inicio" en la imagen).
  Usar `IntersectionObserver`, NO eventos `scroll` pesados.
- Respetar `prefers-reduced-motion`: sin animación si el usuario la desactiva.
- Cada sección ocupa al menos el alto de la pantalla (`min-height: 100svh`).
- En celular el menú debe seguir siendo usable (puede reducirse o pasar a menú hamburguesa).
## Reglas de código
- Variables CSS para colores, espacios y tamaños (`:root`). Nada de colores sueltos.
- Nombres de clases claros y consistentes (BEM sencillo: `.hero__title`).
- Tamaños fluidos con `clamp()`; diseño mobile-first con media queries.
- Fondo y haces de luz con degradados CSS, sin imágenes pesadas.
- HTML semántico: `header`, `nav`, `main`, `section`, `footer`. Un solo `h1`.
- Accesibilidad: `alt` en imágenes, foco visible, contraste suficiente,
  `aria-current="true"` en el enlace activo.
- Sin código duplicado, sin `!important`, sin estilos en línea, sin comentarios inútiles.
- No agregar nada que no se pida.
## Cómo trabajar
1. Un paso a la vez; esperar mi revisión antes del siguiente.
2. Al terminar cada paso, revisar en celular (390x844), tablet (768x1024) y portátil
   (1366x768, 1440x900 y 1920x1080) y comparar con la referencia.
3. Explicar en 3 líneas qué cambió y en qué archivos.
4. Si algo no está claro, preguntar antes de inventar.
 