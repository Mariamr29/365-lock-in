# Formato estándar de los retos Quant (desde el 9 de diciembre de 2026)

María pidió que el bloque Quant sea más ilustrativo y completo. Todos los temas, exámenes y puentes siguen este estándar.

**Teoría (apartado 2), unas 1.200-1.500 palabras, unos 15 minutos de lectura:**
1. Recuadro "> **En una frase:** ..." al principio.
2. Entre 4 y 7 subapartados "### N. Título" que construyen la idea paso a paso, de la intuición a la fórmula.
3. Entre 2 y 4 gráficos propios (SVG hechos con matplotlib, en quant/img/ o puente/img/, nombre vN-descripcion.svg) con un pie que explique qué mirar.
4. Tablas cuando ayuden a comparar.
5. "### Ejemplo resuelto paso a paso" con números distintos de los de las preguntas.
6. "### En el mercado de verdad": cómo se hace en bancos, eléctricas y mercados de energía y CO2, y qué preguntan en entrevistas.
7. "### Errores típicos".
8. "### Para ver": 2 o 3 vídeos concretos de YouTube con autor, idioma y duración (y minuto si es una clase larga). Comprobar el ID antes de usarlo.
9. "### Fórmulas del día".

**Resto igual:** 3 preguntas básicas y 2 avanzadas, 6 flashcards, concepto clave y fuentes. Examen: chuleta con gráficos de la semana en la teoría. Puente: gráficos de los resultados del código en la teoría.

**Gráficos:** colores azul acero #3F6482 (Quant), verde #2F6B4F (Clima), gris #5B6670; textos en español con coma decimal. El script que los genera está en quant/img/graficos.py.

## Nivel máster obligatorio (desde la noche del 9 de diciembre de 2026)

María pidió que la teoría llegue al nivel de sus apuntes del máster ("esto no es un juego"). Cada tema tiene tres partes:

1. **Parte 1 · Intuición**: lo de arriba (gráficos, ejemplos, vídeos).
2. **Parte 2 · Nivel máster**: tabla con el significado de cada símbolo (σ, μ, dW, Δ…), definiciones formales, propiedades con su demostración o idea de la demostración, y fórmulas como aparecen en su material (Valoración, Procesos/Cálculo estocástico, Martingalas). Indicar de qué asignatura viene cada cosa.
3. **Parte 3 · Práctica**: ejemplo resuelto, mercado real, errores típicos, "Para ver" y chuleta de fórmulas.

Siempre 7 preguntas (3 básicas y 4 avanzadas, al menos 2 de la Parte 2) y 10-12 flashcards con definiciones formales.
Tiempo: "teoría 30-40 min".
Escritura: en tablas no usar "|" dentro de las celdas (usar "∣"). Para las medidas neutrales al riesgo escribir p∗, P∗ y E∗ con el carácter ∗, nunca con "*" ni "\*".

## Temas partidos en trozos cortos (desde el 10 de diciembre de 2026)

María vio que un tema entero en un día (unas 3.300 palabras) era demasiado: se quedaba en la intuición con muchas dudas. Sustituye a lo de arriba en extensión, no en nivel:

- Cada tema se parte en días seguidos: **X.1 intuición** (gráficos, ejemplos, "Dudas frecuentes", errores típicos) y **X.2 nivel máster** (glosario de símbolos, definiciones formales, demostraciones paso a paso). Si un tema es muy largo, en más trozos (V1 fue en 4).
- Cada día: teoría de 15-20 minutos (800-1.100 palabras), 1 o 2 gráficos, 1 o 2 vídeos, 5 o 6 preguntas (3 básicas y 2 o 3 avanzadas) y 6 o 7 flashcards.
- Arriba de la teoría, dos recuadros: "En una frase" y dónde estás ("El tema V2 va en dos días. Hoy (1/2)…" o "Viene de ayer…").
- Título: "V2.1 · …". Tema: "Valoración de instrumentos financieros · subtema (1 de 2)". Tiempo: "teoría 15-20 min · básico 10 min · avanzado 10-15 min".
- Los apartados de la teoría se numeran desde 1 en cada día.
