# Reto Quant · Miércoles 9 de diciembre de 2026

## 1. Título y tema
Título: El precio como proceso aleatorio
Tema: Valoración de instrumentos financieros · El precio como proceso aleatorio
Tiempo: básico 10-15 min · avanzado hasta 20 min

## 2. Teoría
**Por qué hace falta un modelo.** Nadie sabe cuánto valdrá una acción dentro de un año. Pero para valorar un derivado necesitamos decir algo sobre *cómo* se reparten los precios posibles. Por eso se trata el precio como un **proceso estocástico**: una variable que cambia de forma aleatoria con el tiempo. En valoración se usan casi siempre procesos en **tiempo continuo** (el precio puede moverse en cualquier instante) y de **variable continua** (puede tomar cualquier valor, no solo unos pocos).

**Propiedad de Markov.** Para predecir el futuro solo importa el precio de hoy, no el camino que siguió para llegar aquí. Encaja con la eficiencia débil del mercado: si el pasado ayudara a predecir, alguien lo aprovecharía y la ventaja desaparecería.

**Proceso de Wiener (browniano), W.** Es el "ruido" básico. Empieza en 0, sus cambios son independientes entre sí y normales, con media 0 y varianza igual al tiempo transcurrido. Lo importante: **la incertidumbre crece con la raíz del tiempo**. En 4 años la desviación típica no es 4 veces la de un año, sino √4 = 2 veces.

**El modelo estándar del precio: movimiento browniano geométrico.**
dS/S = μ dt + σ dW
- μ (deriva): lo que crece el precio de media cada año.
- σ (volatilidad): lo grande que es el ruido.
El modelo habla de *rendimientos* (dS/S), no de euros, y así el precio nunca puede ser negativo.

**Lognormalidad.** Aplicando el lema de Itô al logaritmo, sale que ln S_T es normal:
- media: ln S_0 + (μ − σ²/2)·T
- desviación típica: σ·√T

Así que el precio S_T es **lognormal**: asimétrico, con una cola larga hacia arriba. Ese −σ²/2 es la "corrección de Itô": hace que la **mediana** (S_0·e^((μ−σ²/2)T)) sea menor que la **media** (S_0·e^(μT)). Unos pocos escenarios muy buenos tiran de la media hacia arriba.

**Monte Carlo.** Para simular un precio final se sortea un número normal estándar Z y se calcula:
S_T = S_0 · e^((μ − σ²/2)·T + σ·√T·Z)
Repitiendo esto miles de veces tienes miles de escenarios. Más adelante los usaremos para valorar derivados: se calcula el pago en cada escenario y se hace la media.

**En el mercado de verdad.** Este modelo es el punto de partida, no la realidad. Los rendimientos reales tienen **colas gruesas** (las caídas fuertes son mucho más frecuentes de lo que dice la normal), la **volatilidad no es constante** (llega en rachas, como en 2008 o en marzo de 2020) y hay **saltos** (resultados empresariales, noticias). Por eso los bancos no usan una sola σ: leen la volatilidad de los precios de las opciones (la superficie de volatilidad) y usan modelos donde σ cambia, como la volatilidad local o Heston, que verás más adelante. Aun así, el browniano geométrico sigue siendo la base de casi todo y el lenguaje con el que se cotizan las opciones.

**Fórmulas del día**
- Desviación típica del rendimiento logarítmico en T años = σ·√T
- Mediana de S_T = S_0·e^((μ − σ²/2)·T)
- Media de S_T = S_0·e^(μ·T)
- Probabilidad de S_T > K = Φ( [ln(S_0/K) + (μ − σ²/2)·T] / (σ·√T) ), con Φ la normal estándar acumulada
- Escenario de Monte Carlo: S_T = S_0·e^((μ − σ²/2)·T + σ·√T·Z)

## 3. Preguntas

### Pregunta 1 · Básica
Una acción vale hoy 100 €, con deriva μ = 8 % anual y volatilidad σ = 20 % anual. ¿Cuál es la desviación típica de su rendimiento logarítmico a 3 meses? Da la respuesta en %.

Respuesta: 10
Unidad: %
Tolerancia: 2 %
Pista: 3 meses son T = 0,25 años, y la incertidumbre crece con la raíz del tiempo.
Solución:
1. La desviación típica del rendimiento logarítmico es σ·√T.
2. T = 3/12 = 0,25 años, así que √T = 0,5.
3. 20 % × 0,5 = 10 %.
4. Fíjate: en un cuarto del tiempo, la incertidumbre es la mitad, no la cuarta parte.

### Pregunta 2 · Básica
Con la misma acción (S_0 = 100 €, μ = 8 %, σ = 20 %), ¿cuál es la mediana del precio dentro de 1 año?

Respuesta: 106,18
Unidad: €
Tolerancia: 2 %
Pista: la mediana usa la deriva corregida, μ − σ²/2.
Solución:
1. σ²/2 = 0,2² / 2 = 0,02.
2. Deriva corregida: 0,08 − 0,02 = 0,06.
3. Mediana = 100 × e^0,06 = 106,18 €.
4. La media sería 100 × e^0,08 = 108,33 €. La media es mayor que la mediana porque la lognormal tiene una cola larga hacia arriba.

### Pregunta 3 · Básica
Una acción ha subido 10 días seguidos. Según la propiedad de Markov, ¿qué información necesitas para describir cómo puede moverse mañana?

- [ ] Las 10 subidas, porque indican una tendencia.
- [x] Solo el precio de hoy (y los parámetros del modelo, μ y σ).
- [ ] El precio medio de los últimos 10 días.

Pista: piensa en la definición que has visto en la teoría.
Solución:
1. En un proceso de Markov el camino pasado no añade información: todo lo relevante ya está en el precio actual. Es la idea de la eficiencia débil del mercado.

### Pregunta 4 · Avanzada
¿Qué probabilidad hay de que, dentro de 1 año, la acción valga más de 100 €? Usa el modelo con la probabilidad real (μ = 8 %, σ = 20 %). Da la respuesta en %.

Respuesta: 61,8
Unidad: %
Tolerancia: 2 %
Pista: calcula cuántas desviaciones típicas está la mediana por encima de 100 en escala logarítmica, y busca ese número en la normal estándar.
Solución:
1. ln S_T es normal con media ln 100 + 0,06 y desviación típica 0,20.
2. Que S_T > 100 equivale a que ln S_T > ln 100.
3. Distancia en desviaciones típicas: 0,06 / 0,20 = 0,3.
4. Φ(0,3) = 0,618, es decir, un 61,8 %.
5. Ojo: esta es una probabilidad "real". Cuando valoremos opciones no usaremos μ, sino el tipo de interés (la medida neutral al riesgo). Lo verás el viernes.

### Pregunta 5 · Avanzada
Haces una simulación de Monte Carlo a 1 año de la misma acción y el ordenador sortea Z = −1,2. ¿Qué precio final sale en ese escenario?

Respuesta: 83,53
Unidad: €
Tolerancia: 2 %
Pista: S_T = S_0·e^((μ − σ²/2)·T + σ·√T·Z). Primero calcula el exponente.
Solución:
1. Parte fija: (0,08 − 0,02) × 1 = 0,06.
2. Parte aleatoria: 0,20 × 1 × (−1,2) = −0,24.
3. Exponente: 0,06 − 0,24 = −0,18.
4. S_T = 100 × e^(−0,18) = 83,53 €.
5. Un Monte Carlo real repite esto con 10.000 o 100.000 valores de Z distintos y luego estudia la distribución de resultados.

## 4. Flashcards
### ¿Qué dice la propiedad de Markov aplicada a un precio?
Que para describir el futuro solo importa el precio de hoy, no el camino que siguió. Encaja con la eficiencia débil del mercado.

### Un proceso de Wiener en el tiempo t: ¿qué media y qué varianza tiene?
Media 0 y varianza t. Su desviación típica es √t.

### σ = 30 % anual. ¿Desviación típica del rendimiento logarítmico a 4 años?
30 % × √4 = 60 %.

### En el browniano geométrico, ¿quién es mayor, la media o la mediana del precio final? ¿Por qué?
La media. La lognormal tiene una cola larga hacia arriba; la diferencia viene de la corrección de Itô, −σ²/2.

### Fórmula de un escenario de Monte Carlo para S_T.
S_T = S_0·e^((μ − σ²/2)·T + σ·√T·Z), con Z normal estándar.

### Tres cosas del mercado real que el browniano geométrico no recoge.
Colas gruesas, volatilidad que cambia (llega en rachas) y saltos en el precio.

## 5. Concepto clave
El modelo base del precio es el browniano geométrico: rendimientos normales con deriva μ y volatilidad σ, y por tanto precios lognormales. La incertidumbre crece con √T, la mediana queda por debajo de la media por la corrección −σ²/2, y Monte Carlo permite generar escenarios sorteando Z. En la realidad hay colas gruesas, saltos y volatilidad cambiante, y por eso existen modelos más ricos.

## 6. Fuentes
- [MIT OpenCourseWare 18.S096: Lecture 5, Stochastic Processes I](https://ocw.mit.edu/courses/mathematics/18-s096-topics-in-mathematics-with-applications-in-finance-fall-2013/video-lectures/lecture-5-stochastic-processes-i)
- [MIT OpenCourseWare 18.S096: Lecture 17, Stochastic Processes II (browniano e Itô)](https://ocw.mit.edu/courses/18-s096-topics-in-mathematics-with-applications-in-finance-fall-2013/resources/lecture-17-stochastic-processes-ii/)
- [Black y Scholes (1973), The Pricing of Options and Corporate Liabilities (ficha en RePEc)](https://econpapers.repec.org/RePEc:ucp:jpolec:v:81:y:1973:i:3:p:637-54)

*Nota: la acción y sus parámetros son inventados y redondos. La teoría resume la sesión 1 del curso con palabras propias.*
