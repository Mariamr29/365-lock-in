# 365 lock-in

Reto diario de climate quant (energía, carbono, estadística y finanzas sostenibles). Es una app web que se instala en el móvil y funciona sin conexión.

## Qué hay en cada archivo

| Archivo | Para qué sirve |
|---|---|
| `index.html` | La página. |
| `estilos.css` | El diseño. |
| `app.js` | La lógica: retos, puntos, racha y comodín. |
| `nube.js` | Las cuentas y la copia en la nube (Supabase). |
| `config.js` | Dirección y clave pública de tu proyecto de Supabase. |
| `supabase.sql` | Crea la tabla del progreso en Supabase (se usa una sola vez). |
| `sw.js` y `manifest.json` | Hacen que se pueda instalar y que funcione sin conexión. |
| `retos/` | Un archivo por reto, más `indice.json` con la lista. |

## Añadir un reto

1. Copia `retos/PLANTILLA.md` y llámalo `AAAA-MM-DD-dia-tema.md`, por ejemplo `2027-01-05-martes-factor-de-emision.md`. Sin tildes, sin eñes y sin espacios en el nombre del archivo (dentro del texto sí puedes usarlos).
2. Rellena los 8 apartados sin cambiar las líneas que empiezan por `## número.`.
3. Abre `retos/indice.json` y añade el nombre del archivo a la lista, entre comillas y separado por una coma:
   ```json
   "retos": [
     "2027-01-04-lunes-mw-vs-mwh.md",
     "2027-01-05-martes-factor-de-emision.md"
   ]
   ```
4. Revísalo en el **modo prueba**: añade `?prueba` al final de la dirección de la app (por ejemplo `https://tu-usuario.github.io/365-lock-in/?prueba`). Ahí puedes abrir cualquier reto; nada cuenta ni se guarda. Si el archivo tiene algún error de formato, la app te dirá cuál.

## Ver la app en el ordenador

En la Terminal, dentro de esta carpeta: `python3 -m http.server 8000` y abre `http://localhost:8000`. Para el modo prueba: `http://localhost:8000/?prueba`.

## Reglas de puntos

- Intentar la pregunta básica: 10. Acertarla: +10. Escribir tu razonamiento (mínimo 20 caracteres): +5. Intentar la pregunta avanzada: +10. Acertarla: +10. Leer la solución y responder la comprobación: +5.
- El día cuenta para la racha en cuanto intentas la pregunta básica.
- Multiplicador por racha: x1,25 desde 7 días, x1,5 desde 14 y x2 desde 30.
- Un comodín al mes cubre 1 o 2 días seguidos sin hacer el reto (se usa solo). Si fallas sin comodín, la racha vuelve a 0, pero los puntos se quedan.
- Los días sin reto publicado no rompen la racha.
- Solo cuenta el reto del día, hecho ese mismo día.

## Si cambias el código o el diseño

Sube el número de `VERSION` en `sw.js` (por ejemplo de `v2` a `v3`) para que los móviles descarguen la versión nueva. Para añadir retos no hace falta.
