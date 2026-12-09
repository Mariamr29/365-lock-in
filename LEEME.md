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
| `recursos/` | Un archivo por tema con tus apuntes y enlaces. |
| `config.js` | Dirección y clave pública de tu proyecto de Supabase. |
| `supabase.sql` | Crea la tabla del progreso en Supabase (se usa una sola vez). |
| `sw.js` y `manifest.json` | Hacen que se pueda instalar y que funcione sin conexión. |
| `retos/` | Un archivo por reto, más `indice.json` con la lista. |

## Añadir un reto

1. Copia `retos/PLANTILLA.md` y llámalo `AAAA-MM-DD-dia-tema.md`, por ejemplo `2026-12-10-jueves-precio-del-carbono.md`. Sin tildes, sin eñes y sin espacios en el nombre del archivo (dentro del texto sí puedes usarlos).
2. Rellena los 6 apartados sin cambiar las líneas que empiezan por `## número.` ni por `### Pregunta`. Pon de 3 a 5 preguntas; en el título de cada una escribe `Básica` o `Avanzada`. La app muestra primero todas las básicas.
3. Abre `retos/indice.json` y añade el nombre del archivo a la lista, entre comillas y separado por una coma.
4. Revísalo en el **modo prueba**: añade `?prueba` al final de la dirección de la app. Ahí puedes abrir cualquier reto; nada cuenta ni se guarda. Si el archivo tiene algún error de formato, la app te dirá cuál.

La app también sigue leyendo los retos del formato antiguo (8 apartados con una pregunta básica y una avanzada).

## Las secciones

- **Hoy**: el reto del día.
- **Progreso**: la franja de 365 días (desde el 9 de diciembre de 2026), puntos, racha, multiplicador, comodín y el % de acierto por tema. El tema sale de la línea `Tema:` del reto, sin el día ni el bloque.
- **Archivo**: los retos pasados. Los que tienen alguna pregunta fallada llevan la etiqueta «Para repasar». Al tocar uno se abre para repetirlo, sin sumar puntos.
- **Recursos**: una pestaña por tema, con tus apuntes y enlaces ordenados por tipo (teoría, artículos, libros, fuentes oficiales, podcasts y vídeos).
- **Perfil**: tu cuenta, los logros y las reglas de puntuación.

## Añadir recursos

Cada tema es un archivo de la carpeta `recursos/` (por ejemplo `recursos/mercado-de-carbono.md`). Dentro hay seis apartados: `## Teoría`, `## Artículos y papers`, `## Manuales y libros`, `## Fuentes oficiales y datos`, `## Podcasts` y `## Vídeos`.

- **Tus apuntes:** escríbelos justo debajo de `## Teoría`, antes del primer recurso. Se leen sin conexión.
- **Un recurso:** copia este bloque en el apartado que toque y cambia el texto:

```
### Título del recurso
Enlace: https://...
Nivel: básico
Descripción: Una línea que explique de qué trata.
```

El nivel es `básico` o `avanzado`. Los apartados sin nada salen en gris. Tienes un ejemplo de cada tipo en `recursos/PLANTILLA.md`. Para cambiar el nombre o el orden de las pestañas, edita `recursos/indice.json`.

## Ver la app en el ordenador

En la Terminal, dentro de esta carpeta: `python3 -m http.server 8000` y abre `http://localhost:8000`. Para el modo prueba: `http://localhost:8000/?prueba`.

## Reglas de puntos

- Nivel básico hecho (has respondido todas las preguntas básicas, acertando o rindiéndote): 10. Todas las básicas acertadas: +10.
- Escribir tu razonamiento (mínimo 20 caracteres): +5.
- Nivel avanzado hecho (todas las avanzadas respondidas): +10. Todas las avanzadas acertadas: +10.
- Responder la pregunta de comprobación: +5.
- El día cuenta para la racha cuando terminas el nivel básico.
- Multiplicador por racha: x1,25 desde 7 días, x1,5 desde 14 y x2 desde 30.
- Un comodín al mes cubre 1 o 2 días seguidos sin hacer el reto (se usa solo). Si fallas sin comodín, la racha vuelve a 0, pero los puntos se quedan.
- Los días sin reto publicado no rompen la racha. Solo cuenta el reto del día, hecho ese mismo día.

## Si cambias el código o el diseño

Sube el número de `VERSION` en `sw.js` (por ejemplo de `v2` a `v3`) para que los móviles descarguen la versión nueva. Para añadir retos no hace falta.
