# 365 lock-in

Reto diario de climate quant (energía, carbono, estadística y finanzas sostenibles). Es una app web que se instala en el móvil y funciona sin conexión.

## Qué hay en cada archivo

| Archivo | Para qué sirve |
|---|---|
| `index.html` | La página. |
| `estilos.css` | El diseño. |
| `app.js` | La lógica: retos, puntos, racha y comodín. |
| `nube.js` | Las cuentas y la copia en la nube (Supabase). |
| `secciones.js` | La barra de abajo y las secciones Progreso, Archivo, Recursos y Perfil. |
| `recursos/` | Un archivo por tema con tus apuntes y enlaces: `recursos/clima/` y `recursos/quant/`. |
| `config.js` | Dirección y clave pública de tu proyecto de Supabase. |
| `supabase.sql` | Crea la tabla del progreso en Supabase (se usa una sola vez). |
| `sw.js` y `manifest.json` | Hacen que se pueda instalar y que funcione sin conexión. |
| `retos/` | Los retos de **Clima**: un archivo por día, más `indice.json` con la lista. |
| `quant/` | Los retos de **Quant** (un tema al día y el examen de los sábados), con su `indice.json`. |
| `puente/` | Los **retos puente** de los domingos, que mezclan Quant y Clima, con su `indice.json`. |

## Añadir un reto

Hay tres carpetas, una por tipo de reto. En todas se hace igual:

| Reto | Carpeta | Plantilla |
|---|---|---|
| Clima | `retos/` | `retos/PLANTILLA.md` |
| Quant, tema del día | `quant/` | `quant/PLANTILLA.md` |
| Quant, examen del sábado | `quant/` | `quant/PLANTILLA-EXAMEN.md` |
| Reto puente (domingo) | `puente/` | `puente/PLANTILLA.md` |

1. Copia la plantilla en su carpeta y llámala `AAAA-MM-DD-dia-tema.md`, por ejemplo `2026-12-10-jueves-precio-del-carbono.md`. Sin tildes, sin eñes y sin espacios en el nombre del archivo (dentro del texto sí puedes usarlos).
2. Rellena los 6 apartados sin cambiar las líneas que empiezan por `## número.` ni por `### Pregunta`. Pon de 3 a 5 preguntas; en el título de cada una escribe `Básica` o `Avanzada`. La app muestra primero todas las básicas.
   - En **Quant**, el apartado 4 son **flashcards** en vez de la pregunta de comprobación: cada tarjeta es una línea `### pregunta` y debajo la respuesta.
   - El **reto puente** lleva solo preguntas básicas (hasta 30 puntos). En su línea `Tema:` pon un tema de Clima y otro de Quant, por ejemplo `Domingo · Reto puente · Mercado de carbono · Riesgo de mercado`.
   - En la línea `Tema:`, incluye el tema con el mismo nombre que en Recursos (por ejemplo `Valoración de instrumentos financieros · Forwards, calls y puts`). Así el reto enseña al final el enlace **Ampliar en Recursos** y el % por tema se agrupa por asignatura.
3. Abre el `indice.json` de esa carpeta y añade el nombre del archivo a la lista, entre comillas y separado por una coma.
4. Revísalo en el **modo prueba**: añade `?prueba` al final de la dirección de la app. Ahí puedes abrir cualquier reto; nada cuenta ni se guarda. Si el archivo tiene algún error de formato, la app te dirá cuál.

La app también sigue leyendo los retos del formato antiguo (8 apartados con una pregunta básica y una avanzada).

## Las secciones

Hay dos itinerarios, cada uno con su color: **Quant** en azul acero y **Clima** en verde pino. La app cambia de color según el bloque que tienes delante.

- **Hoy**: una tarjeta por reto del día (Quant, Clima y, los domingos, el reto puente). Se abren al tocarlas.
- **Progreso**: con el selector «Quant | Clima» arriba. La franja de 365 días (desde el 9 de diciembre de 2026) es común: mitad de arriba Quant, mitad de abajo Clima. Debajo, puntos, racha, multiplicador, comodín y el % de acierto por tema del itinerario elegido. El tema sale de la línea `Tema:` del reto, sin el día ni el bloque.
- **Archivo**: con el mismo selector. Los retos pasados; los que tienen alguna pregunta fallada (o una flashcard que no sabías) llevan la etiqueta «Para repasar». Al tocar uno se abre para repetirlo, sin sumar puntos. Los retos puente salen en los dos.
- **Recursos**: selector «Quant | Clima» (recuerda el último que usaste), un buscador que busca en los dos y la línea «Tema: …» para elegir el tema. Debajo, tus apuntes y enlaces ordenados por tipo.
- **Perfil**: tu cuenta, los logros y las reglas de puntuación.

## Qué puedes escribir en la teoría

- **Gráficos:** una línea sola con `![pie de foto](quant/img/nombre.svg)`. Se ve a todo el ancho con el pie debajo; al tocarlo se abre a pantalla completa y se amplía con dos dedos. Guarda la imagen en `quant/img/` o `puente/img/`: la app la guarda en el móvil para verla sin conexión.
- **Vídeos:** un enlace de YouTube en una lista o un párrafo, `- [Autor: título (idioma, duración)](https://www.youtube.com/watch?v=ID)`. Se ve como una tarjeta con la miniatura y se reproduce dentro al tocarla.
- **Tablas:** líneas que empiezan y acaban por `|`, con la segunda línea `|---|---|`.
- **Recuadros:** una línea que empieza por `> `, por ejemplo `> **En una frase:** …`.
- **Subtítulos:** `### Título`. Con más de 4, arriba sale un índice plegable.
- **Código:** entre ```` ```python ```` y ```` ``` ````, con botón «Copiar código».

## Repaso espaciado

Lo que fallas vuelve a salir hasta que lo sepas. Entra en el repaso:

- cada flashcard que marcas como «No la sabía»;
- cada pregunta que no aciertas a la primera, o en la que te rindes (en Quant, Clima, exámenes y puentes);
- la pregunta de comprobación, si la fallas.

Sale en Hoy, en la tarjeta **Repaso de hoy**: al día siguiente de fallarlo y, si lo aciertas, a los 3, 7 y 21 días. Si lo aciertas en la etapa de 21 días, queda **aprendido**; si lo fallas, vuelve a empezar. Como máximo salen 10 al día, primero los que llevan más tiempo esperando. Cada elemento repasado suma +2 puntos (hasta 10 al día), pero el repaso no mantiene la racha. En Archivo, **Para repasar** muestra cuándo vuelve cada uno y cuántos has aprendido. Solo se repasan los retos con el formato de varias preguntas.

## Añadir recursos

Cada tema es un archivo de `recursos/clima/` o `recursos/quant/` (por ejemplo `recursos/quant/riesgo-de-mercado.md`). Dentro hay seis apartados: `## Teoría`, `## Artículos y papers`, `## Manuales y libros`, `## Fuentes oficiales y datos`, `## Podcasts` y `## Vídeos`.

- **Tus apuntes:** escríbelos justo debajo de `## Teoría`, antes del primer recurso. Se leen sin conexión.
- **Un recurso:** copia este bloque en el apartado que toque y cambia el texto:

```
### Título del recurso
Enlace: https://...
Nivel: básico
Descripción: Una línea que explique de qué trata.
```

El nivel es `básico` o `avanzado`. Los apartados sin nada salen en gris. Tienes un ejemplo de cada tipo en `recursos/PLANTILLA.md`. Para cambiar el nombre o el orden de los temas, edita `recursos/indice.json`.

## Ver la app en el ordenador

En la Terminal, dentro de esta carpeta: `python3 -m http.server 8000` y abre `http://localhost:8000`. Para el modo prueba: `http://localhost:8000/?prueba`.

## Reglas de puntos

- Nivel básico hecho (has respondido todas las preguntas básicas, acertando o rindiéndote): 10. Todas las básicas acertadas: +10.
- Escribir tu razonamiento (mínimo 20 caracteres): +5.
- Nivel avanzado hecho (todas las avanzadas respondidas): +10. Todas las avanzadas acertadas: +10.
- Responder la pregunta de comprobación, o terminar las flashcards en Quant: +5.
- Cada reto da hasta 50 puntos; el reto puente, hasta 30. Todo suma en un solo total.
- La racha es común: el día cuenta cuando terminas el nivel básico de al menos un reto, de Quant o de Clima.
- Multiplicador por racha: x1,25 desde 7 días, x1,5 desde 14 y x2 desde 30.
- Un comodín al mes cubre 1 o 2 días seguidos sin hacer el reto (se usa solo). Si fallas sin comodín, la racha vuelve a 0, pero los puntos se quedan.
- Los días sin ningún reto publicado no rompen la racha. Solo cuentan los retos del día, hechos ese mismo día.

## Si cambias el código o el diseño

Sube el número de `VERSION` en `sw.js` (por ejemplo de `v2` a `v3`) para que los móviles descarguen la versión nueva. Para añadir retos no hace falta.
