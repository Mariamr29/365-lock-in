# Reto Quant · Viernes 11 de diciembre de 2026

## 1. Título y tema
Título: V1.2 · El modelo del precio: lognormal, −σ²/2 y Monte Carlo
Tema: Valoración de instrumentos financieros · El precio como proceso aleatorio (2 de 4)
Tiempo: teoría 15-20 min · básico 10 min · avanzado 10-15 min

## 2. Teoría
> **En una frase:** el modelo estándar del precio, el browniano geométrico, dice que los rendimientos son normales y por tanto los precios son lognormales. La volatilidad "se come" algo de rentabilidad (el −σ²/2), y con una sola fórmula podemos fabricar miles de escenarios (Monte Carlo).

> **Viene de ayer (1/4):** el precio como paseo aleatorio, Markov, el Wiener W y la regla de √T. **Mañana (3/4):** la definición formal del browniano, con su notación.

### 1. El modelo estándar: movimiento browniano geométrico
**dS/S = μ·dt + σ·dW**

Léelo así: *en un instante muy corto (dt), el rendimiento de la acción (dS/S) es una parte fija (μ·dt) más una parte aleatoria (σ·dW)*.
- **μ·dt:** lo que crece de forma previsible en ese instante.
- **σ·dW:** un pequeño choque aleatorio. dW es el movimiento del Wiener en ese instante: normal, media 0, varianza dt.

| Símbolo | Cómo leerlo |
|---|---|
| S | Precio de la acción; S₀ hoy, S_T al vencimiento |
| dS | Cuánto cambia el precio en un instante |
| dS/S | Rendimiento en ese instante (en %) |
| dt | Un instante muy corto de tiempo |
| dW | El "choque" aleatorio de ese instante |

El modelo trabaja con **rendimientos**, no con euros. Por eso una acción de 10 € y otra de 1.000 € con la misma σ tienen el mismo riesgo en porcentaje, y el precio nunca puede ser negativo.

### 2. Lognormalidad: el logaritmo es normal
Del modelo se deduce (el domingo verás la demostración con el lema de Itô) que:

**ln S_T es normal**, con media ln S₀ + (μ − σ²/2)·T y desviación típica σ·√T.

Por tanto el precio S_T es **lognormal**: no puede bajar de 0, pero sí subir mucho, así que tiene una cola larga a la derecha.

![Histograma de 100.000 precios finales simulados: la media (108,33 €) queda a la derecha de la mediana (106,18 €) por la cola larga.](quant/img/v1-lognormal.svg)

### 3. La corrección −σ²/2: la volatilidad se come rentabilidad
Piensa en una acción que un año sube un 50 % y al siguiente baja un 50 %. No vuelve a 100: se queda en 100 × 1,5 × 0,5 = **75**. Subir y bajar lo mismo en % te deja por debajo.

Por eso la rentabilidad "típica" (la del escenario del medio) es μ − σ²/2, menor que μ:
- **mediana** de S_T = S₀·e^((μ − σ²/2)·T): la mitad de los escenarios acaba por encima y la mitad por debajo.
- **media** de S_T = S₀·e^(μ·T): siempre mayor que la mediana, porque los pocos escenarios muy altos tiran de la media hacia arriba.

| Con S₀ = 100 €, μ = 8 %, σ = 20 %, T = 1 | Cálculo | Resultado |
|---|---|---|
| Corrección | 0,20² / 2 | 0,02 |
| Mediana | 100 × e^(0,08 − 0,02) | 106,18 € |
| Media | 100 × e^0,08 | 108,33 € |

### 4. Monte Carlo: fabricar escenarios
Con la fórmula anterior podemos fabricar un precio final posible:
1. Sorteas un número normal estándar Z (el ordenador lo hace). Z ~ N(0, 1): media 0 y desviación típica 1.
2. Calculas **S_T = S₀·e^((μ − σ²/2)·T + σ·√T·Z)**.
3. Repites 10.000 o 100.000 veces.

Así tienes miles de escenarios con los que calcular probabilidades, medias o, más adelante, el precio de un derivado y el VaR de una cartera. El histograma de arriba está hecho exactamente así. El reto puente del domingo 20 lo hace con el precio del CO2.

### Ejemplo resuelto paso a paso
Acción a 100 €, μ = 8 %, σ = 20 %, horizonte 1 año. ¿Entre qué precios cae el 68 % central de los escenarios?
1. Corrección de Itô: σ²/2 = 0,04 / 2 = 0,02.
2. Deriva del logaritmo: 0,08 − 0,02 = 0,06.
3. Desviación típica del logaritmo: 0,20 × √1 = 0,20.
4. El 68 % cae a ±1 desviación típica del logaritmo: entre 100·e^(0,06 − 0,20) = 86,9 € y 100·e^(0,06 + 0,20) = 129,7 €.
5. Fíjate en que el intervalo no es simétrico alrededor de 100: sube más de lo que baja.

### Probabilidad de acabar por encima de un precio
Como ln S_T es normal, cualquier probabilidad se calcula tipificando: P(S_T > K) = Φ(d), con d = [ln(S₀/K) + (μ − σ²/2)·T] / (σ·√T). Φ es la normal estándar acumulada (la función DISTR.NORM.ESTAND.N de Excel).

### En el mercado de verdad
- **Colas gruesas.** Las caídas fuertes son mucho más frecuentes de lo que dice la normal. El 19 de octubre de 1987 el S&P 500 cayó un 20 % en un día: con este modelo, eso no debería pasar nunca.
- **La volatilidad no es constante.** Llega en rachas (2008, marzo de 2020). Los gestores de riesgo la estiman con modelos como EWMA o GARCH, y los traders la leen de los precios de las opciones (volatilidad implícita).
- **Saltos.** Resultados empresariales, decisiones de bancos centrales o, en el CO2, cambios regulatorios de Bruselas mueven el precio de golpe.
- **Aun así, es el idioma común.** Las opciones se cotizan en "volatilidad de Black-Scholes", que sale de este modelo. Los modelos más ricos (volatilidad local, Heston, saltos de Merton) son correcciones sobre esta base.

### Errores típicos
- Confundir la media del precio con la mediana: olvidar el −σ²/2.
- Usar T en lugar de √T dentro de la fórmula de Monte Carlo.

### Para ver
- [Patrick Boyle: What is the Monte Carlo method? (en inglés, 10 min)](https://www.youtube.com/watch?v=luSEdT2HBI4)
- [Veritasium: The Trillion Dollar Equation (en inglés; Thorp en el minuto 17:38 y Black-Scholes-Merton en el 20:32)](https://www.youtube.com/watch?v=A5w-dEgIU1M)

### Fórmulas del día
- Modelo: dS/S = μ·dt + σ·dW
- ln S_T normal: media ln S₀ + (μ − σ²/2)·T, desviación típica σ·√T
- Mediana de S_T = S₀·e^((μ − σ²/2)·T); media de S_T = S₀·e^(μ·T)
- Escenario de Monte Carlo: S_T = S₀·e^((μ − σ²/2)·T + σ·√T·Z)
- P(S_T > K) = Φ( [ln(S₀/K) + (μ − σ²/2)·T] / (σ·√T) )

## 3. Preguntas

### Pregunta 1 · Básica
Una acción vale 100 €. Un año sube un 50 % y al año siguiente baja un 50 %. ¿Cuánto vale al final?

Respuesta: 75
Unidad: €
Tolerancia: 2 %
Pista: aplica las dos variaciones una detrás de otra, multiplicando.
Solución:
1. Tras subir un 50 %: 100 × 1,5 = 150 €.
2. Tras bajar un 50 %: 150 × 0,5 = 75 €.
3. La volatilidad "se come" rentabilidad compuesta: es la intuición del −σ²/2.

### Pregunta 2 · Básica
Una acción vale hoy 100 €, con μ = 8 % y σ = 20 %. ¿Cuál es la mediana del precio dentro de 1 año?

Respuesta: 106,18
Unidad: €
Tolerancia: 2 %
Pista: la mediana usa la deriva corregida, μ − σ²/2.
Solución:
1. σ²/2 = 0,2² / 2 = 0,02.
2. Deriva corregida: 0,08 − 0,02 = 0,06.
3. Mediana = 100 × e^0,06 = 106,18 €.

### Pregunta 3 · Básica
Con la misma acción, ¿cuál es la media (el valor esperado) del precio dentro de 1 año?

Respuesta: 108,33
Unidad: €
Tolerancia: 2 %
Pista: la media no lleva la corrección: S₀·e^(μT).
Solución:
1. Media = 100 × e^0,08 = 108,33 €.
2. Es mayor que la mediana (106,18 €) porque la lognormal tiene una cola larga hacia arriba.

### Pregunta 4 · Avanzada
¿Qué probabilidad hay de que, dentro de 1 año, la acción valga más de 100 €? (μ = 8 %, σ = 20 %). Da la respuesta en %.

Respuesta: 61,8
Unidad: %
Tolerancia: 2 %
Pista: calcula cuántas desviaciones típicas está la mediana por encima de 100 en escala logarítmica, y busca ese número en la normal estándar.
Solución:
1. ln S_T es normal con media ln 100 + 0,06 y desviación típica 0,20.
2. Que S_T > 100 equivale a que ln S_T > ln 100.
3. Distancia en desviaciones típicas: 0,06 / 0,20 = 0,3.
4. Φ(0,3) = 0,618, es decir, un 61,8 %.
5. Ojo: es una probabilidad "real". Cuando valoremos opciones no usaremos μ, sino el tipo de interés (la medida neutral al riesgo). Lo verás el miércoles 16.

### Pregunta 5 · Avanzada
Haces una simulación de Monte Carlo a 1 año de la misma acción y el ordenador sortea Z = −1,2. ¿Qué precio final sale en ese escenario?

Respuesta: 83,53
Unidad: €
Tolerancia: 2 %
Pista: S_T = S₀·e^((μ − σ²/2)·T + σ·√T·Z). Primero calcula el exponente.
Solución:
1. Parte fija: (0,08 − 0,02) × 1 = 0,06.
2. Parte aleatoria: 0,20 × 1 × (−1,2) = −0,24.
3. Exponente: 0,06 − 0,24 = −0,18.
4. S_T = 100 × e^(−0,18) = 83,53 €.

## 4. Flashcards
### ¿Cómo se lee dS/S = μ·dt + σ·dW?
En un instante corto, el rendimiento es una parte fija (μ·dt) más un choque aleatorio (σ·dW).

### ¿Por qué el browniano geométrico no da precios negativos?
Porque modeliza rendimientos: el precio es S₀ por una exponencial, y una exponencial siempre es positiva. El precio es lognormal.

### En el browniano geométrico, ¿quién es mayor, la media o la mediana del precio final? ¿Por qué?
La media. La lognormal tiene una cola larga hacia arriba; la diferencia viene de la corrección −σ²/2.

### ¿Mediana y media de S_T?
Mediana: S₀·e^((μ − σ²/2)·T). Media: S₀·e^(μ·T).

### Fórmula de un escenario de Monte Carlo para S_T.
S_T = S₀·e^((μ − σ²/2)·T + σ·√T·Z), con Z normal estándar.

### Tres cosas del mercado real que el browniano geométrico no recoge.
Colas gruesas, volatilidad que cambia (llega en rachas) y saltos en el precio.

## 5. Concepto clave
El modelo base del precio es el browniano geométrico: rendimientos normales con deriva μ y volatilidad σ, y por tanto precios lognormales. La mediana queda por debajo de la media por la corrección −σ²/2, y Monte Carlo genera escenarios sorteando Z. En la realidad hay colas gruesas, saltos y volatilidad cambiante, y por eso existen modelos más ricos.

## 6. Fuentes
- [Black y Scholes (1973), The Pricing of Options and Corporate Liabilities (ficha en RePEc)](https://econpapers.repec.org/RePEc:ucp:jpolec:v:81:y:1973:i:3:p:637-54)
- [MIT OpenCourseWare 18.S096: Lecture 5, Stochastic Processes I](https://ocw.mit.edu/courses/mathematics/18-s096-topics-in-mathematics-with-applications-in-finance-fall-2013/video-lectures/lecture-5-stochastic-processes-i)

*Nota: la acción y sus parámetros son inventados y redondos. La teoría resume la sesión 1 del curso con palabras propias.*
