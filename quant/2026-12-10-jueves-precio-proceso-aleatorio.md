# Reto Quant · Jueves 10 de diciembre de 2026

## 1. Título y tema
Título: El precio como proceso aleatorio
Tema: Valoración de instrumentos financieros · El precio como proceso aleatorio
Tiempo: teoría 30-40 min (intuición 15 + nivel máster 20) · básico 10-15 min · avanzado hasta 20 min

## 2. Teoría
> **En una frase:** para valorar un derivado no hace falta adivinar el precio futuro, pero sí describir bien *cómo se reparten* los precios posibles. Hoy construimos ese modelo, el browniano geométrico, que es la base de casi todo lo que viene después.

> **Cómo está organizado:** la Parte 1 (apartados 1 a 6) da la intuición con gráficos. La Parte 2 (apartados 7 a 13) es el nivel de tus apuntes del máster: definición formal, cada símbolo explicado y las demostraciones paso a paso. Lo de la Parte 2 sale de tus apuntes de Cálculo Estocástico (tema 1, movimiento browniano, y tema 5, lema de Itô) y de la clase 1 de Valoración.

### PARTE 1 · LA INTUICIÓN

### 1. El precio como un paseo aleatorio
Mira el gráfico: son 25 futuros posibles de una acción que hoy vale 100 €. Ninguno es "el bueno". Lo que sí podemos describir es el **abanico**: hacia dónde tiende de media y lo ancho que se abre con el tiempo.

![25 trayectorias simuladas de una acción con S₀ = 100 €, μ = 8 % y σ = 20 %. La banda sombreada se ensancha con la raíz del tiempo.](quant/img/v1-trayectorias.svg)

Por eso tratamos el precio como un **proceso estocástico**: una variable que cambia al azar con el tiempo. En valoración casi siempre se usan procesos en **tiempo continuo** (el precio se puede mover en cualquier instante) y de **variable continua** (puede tomar cualquier valor, no solo unos pocos).

### 2. Propiedad de Markov: solo importa el presente
Para describir cómo puede moverse el precio a partir de hoy, solo necesitas el precio de hoy. El camino que siguió para llegar aquí no aporta nada más. Es coherente con la **eficiencia débil del mercado**: si las subidas de ayer ayudaran a predecir las de mañana, alguien lo aprovecharía y esa ventaja desaparecería.

### 3. El proceso de Wiener: el ruido básico
El proceso de Wiener (o movimiento browniano), W, es el ladrillo con el que se construye todo. Sus reglas:
- Empieza en 0.
- Sus cambios en tramos de tiempo que no se solapan son **independientes**.
- Cada cambio es **normal**, con media 0 y **varianza igual al tiempo transcurrido**: W_t tiene varianza t.
- Sus caminos son continuos (no salta), aunque muy irregulares.

La consecuencia más útil: como las varianzas de trozos independientes se suman, la varianza crece con t y la **desviación típica crece con √t**.

![La desviación típica crece con la raíz del tiempo: con σ = 20 %, es un 10 % a 3 meses, un 20 % a 1 año y un 40 % a 4 años, no un 80 %.](quant/img/v1-raiz-del-tiempo.svg)

### 4. El modelo estándar: movimiento browniano geométrico
**dS/S = μ·dt + σ·dW**

Léelo así: *en un instante muy corto, el rendimiento de la acción es una parte fija (μ·dt) más una parte aleatoria (σ·dW)*.
- **μ (deriva):** lo que crece de media al año.
- **σ (volatilidad):** el tamaño del ruido. Es el parámetro estrella en derivados.

El modelo trabaja con **rendimientos**, no con euros. Por eso una acción de 10 € y otra de 1.000 € con la misma σ tienen el mismo riesgo en porcentaje, y el precio nunca puede ser negativo.

### 5. Lognormalidad y la corrección de Itô
Si aplicamos el **lema de Itô** al logaritmo del precio (la derivación completa está en el apartado 13), sale:

**ln S_T es normal**, con media ln S₀ + (μ − σ²/2)·T y desviación típica σ·√T.

Por tanto el precio S_T es **lognormal**: no puede bajar de 0, pero sí subir mucho, así que tiene una cola larga a la derecha.

![Histograma de 100.000 precios finales simulados: la media (108,33 €) queda a la derecha de la mediana (106,18 €) por la cola larga.](quant/img/v1-lognormal.svg)

¿De dónde sale el **−σ²/2**? Piensa en una acción que un año sube un 50 % y al siguiente baja un 50 %: no vuelve a 100, se queda en 100 × 1,5 × 0,5 = 75. La volatilidad "se come" rentabilidad compuesta. Eso es la corrección de Itô, y por ella:
- **mediana** de S_T = S₀·e^((μ − σ²/2)·T)
- **media** de S_T = S₀·e^(μ·T), siempre mayor.

### 6. Monte Carlo: fabricar escenarios
Con la fórmula anterior podemos fabricar un precio final posible:
1. Sorteas un número normal estándar Z (el ordenador lo hace).
2. Calculas S_T = S₀·e^((μ − σ²/2)·T + σ·√T·Z).
3. Repites 10.000 o 100.000 veces.

Así tienes miles de escenarios con los que calcular probabilidades, medias o, más adelante, el precio de un derivado y el VaR de una cartera. El histograma de arriba está hecho exactamente así.

### PARTE 2 · NIVEL MÁSTER: LO QUE DICEN TUS APUNTES

### 7. Glosario: qué significa cada símbolo
| Símbolo | Qué es | Cómo leerlo |
|---|---|---|
| (Ω, F, P) | Espacio de probabilidad | Ω: todos los escenarios posibles; F: los sucesos a los que podemos dar probabilidad; P: la probabilidad real |
| {F_t, t ≥ 0} | Filtración | La información disponible en el instante t. Crece con el tiempo: lo que sabes hoy lo sigues sabiendo mañana |
| B_t o W_t | Movimiento browniano o proceso de Wiener | Tus apuntes de Procesos usan B; los de Valoración usan W. Es lo mismo |
| t, s, T | Instantes de tiempo, en años | Normalmente 0 ≤ s ≤ t ≤ T; T es el vencimiento |
| ΔB = B_t − B_s | Incremento del browniano | Lo que se mueve el ruido entre s y t |
| dt | Intervalo de tiempo infinitesimal | "Un instante muy corto" |
| dB_t (o dW_t) | Incremento infinitesimal del browniano | Un "choque" aleatorio normal de media 0 y varianza dt; su tamaño típico es √dt |
| S_t | Precio del activo en t | S₀ es el de hoy, S_T el del vencimiento |
| μ | Deriva | Rentabilidad media instantánea anual, con la probabilidad real P |
| σ | Volatilidad | Desviación típica anual de los rendimientos logarítmicos. Siempre σ > 0 |
| Z | Variable normal estándar | Z ~ N(0, 1): media 0, desviación típica 1 |
| Φ(x), φ(x) | Distribución y densidad de la normal estándar | Φ(x) = P(Z ≤ x); φ(x) = e^(−x²/2)/√(2π) |
| N(a, b), φ(a, b) | Normal de media a | **Ojo:** en tus apuntes de Procesos, N(0, t − s) indica la **varianza**; en los de Valoración, φ(a, b) indica la **desviación típica**. Mira siempre cuál es |
| E[X], Var[X] | Esperanza y varianza | E[X ∣ F_s]: esperanza condicionada a la información en s |
| min(s, t) | El menor de los dos | Aparece en la covarianza del browniano |

### 8. Definición formal del movimiento browniano
Un proceso estocástico {B_t, t ≥ 0} definido sobre (Ω, F, P) es un **movimiento browniano** (o proceso de Wiener estándar unidimensional) si cumple:
1. **B₀ = 0.**
2. **Incrementos independientes:** para 0 ≤ t₁ < t₂ < … < t_n, las variables B_{t₂} − B_{t₁}, B_{t₃} − B_{t₂}, …, B_{t_n} − B_{t_{n−1}} son independientes.
3. **Incrementos normales estacionarios:** para 0 ≤ s < t, B_t − B_s ~ N(0, t − s), con **varianza** t − s. Solo depende de cuánto tiempo pasa, no de cuándo.
4. **Trayectorias continuas:** para cada escenario ω, la función t → B_t(ω) es continua.

Historia en una línea: Brown observó el polen en el agua (1827); **Bachelier** lo usó para precios en 1900, antes que Einstein (1905); Wiener le dio la forma matemática en los años veinte.

### 9. Propiedades, con su demostración
**a) Es un proceso gaussiano.** Cualquier vector (B_{t₁}, …, B_{t_k}) es normal multivariante, porque cada B_{t_j} es una suma de incrementos independientes y normales: B_{t_j} = Σ_{i ≤ j} (B_{t_i} − B_{t_{i−1}}).

**b) Media y autocovarianza.** E[B_t] = 0. Para s ≤ t:
1. Escribe B_t = B_s + (B_t − B_s).
2. E[B_s·B_t] = E[B_s²] + E[B_s·(B_t − B_s)].
3. Por independencia, E[B_s·(B_t − B_s)] = E[B_s]·E[B_t − B_s] = 0 × 0 = 0.
4. E[B_s²] = Var[B_s] = s.
5. Así que **Cov(B_s, B_t) = min(s, t)**.

*Ejemplo:* Cov(B₂, B₅) = 2. Los dos comparten el camino hasta t = 2; lo que pasa después es independiente.

**c) Autosimilitud.** Para λ > 0, el proceso {(1/√λ)·B_{λt}, t ≥ 0} es otra vez un browniano (misma media 0 y misma covarianza min(s, t)). Si haces zoom en el tiempo por λ y en el espacio por √λ, el dibujo es estadísticamente igual: por eso las trayectorias se ven igual de "rugosas" a cualquier escala.

**d) Continuo pero en ningún punto derivable, con variación total infinita.** No existe dB_t/dt. Por eso no se puede definir ∫ f(s) dB_s como una integral ordinaria de Riemann-Stieltjes y hace falta la **integral de Itô** (bloque C, tema C6).

**e) Variación cuadrática: (dB_t)² = dt.** Parte [0, t] en n tramos de longitud Δt = t/n. Cada incremento ΔB_i ~ N(0, Δt), así que:
1. E[(ΔB_i)²] = Δt, luego E[Σ (ΔB_i)²] = n·Δt = t.
2. Var[(ΔB_i)²] = 2·Δt² (porque si X ~ N(0, v), Var[X²] = 2v²), luego Var[Σ (ΔB_i)²] = n·2Δt² = 2t²/n → 0.
3. Una suma cuya media es t y cuya varianza tiende a 0 converge a t: **Σ (ΔB_i)² → t**.

Esto es lo que, en forma diferencial, se escribe (dB_t)² = dt. Es **la clave del lema de Itô**: el término al cuadrado no desaparece, como pasaría en el cálculo normal.

![Al partir [0, 1] en cada vez más tramos, la variación total del browniano se dispara, pero la suma de cuadrados se estabiliza en t = 1.](quant/img/v1-variacion-cuadratica.svg)

Tabla de multiplicar del cálculo estocástico, que usarás siempre:

| × | dt | dB_t |
|---|---|---|
| **dt** | 0 | 0 |
| **dB_t** | 0 | dt |

**f) Propiedad de Markov.** La distribución futura depende solo del valor actual. La densidad de transición, la probabilidad de ir de x a y en un tiempo t, es p(t, x, y) = (1/√(2πt))·exp(−(x − y)²/(2t)).

### 10. Martingalas asociadas al browniano
Con la filtración natural {F_t} (la información generada por el propio browniano), estos procesos son **martingalas**: E[X_t | F_s] = X_s para s ≤ t ("lo mejor que puedo predecir del futuro es el valor de hoy"):

**a) B_t.** E[B_t | F_s] = E[B_s + (B_t − B_s) | F_s] = B_s + E[B_t − B_s] = B_s, porque el incremento es independiente del pasado y tiene media 0.

**b) B_t² − t.**
1. B_t² = (B_s + (B_t − B_s))² = B_s² + 2B_s(B_t − B_s) + (B_t − B_s)².
2. Tomando E[· | F_s]: B_s² + 2B_s·0 + (t − s).
3. Así que E[B_t² − t | F_s] = B_s² + (t − s) − t = **B_s² − s**. ✓

**c) La martingala exponencial: exp(σB_t − σ²t/2).**
1. Si X ~ N(0, v), entonces E[e^(σX)] = e^(σ²v/2) (función generatriz de momentos de la normal).
2. E[e^(σB_t) | F_s] = e^(σB_s)·E[e^(σ(B_t − B_s))] = e^(σB_s)·e^(σ²(t − s)/2).
3. Multiplicando por e^(−σ²t/2): E[e^(σB_t − σ²t/2) | F_s] = **e^(σB_s − σ²s/2)**. ✓

Esta es la misma corrección −σ²/2 de la Parte 1, ahora con su origen exacto. Volverá en Girsanov y en la medida neutral al riesgo.

**Caracterización de Lévy:** un proceso continuo con B₀ = 0 es un browniano **si y solo si** B_t y B_t² − t son martingalas.

### 11. Del paseo aleatorio al browniano (y por qué funciona Monte Carlo)
Toma variables X_i independientes que valen +Δx o −Δx con probabilidad 1/2. Su suma S_n = X₁ + … + X_n tiene media 0 y varianza n·Δx². Si el número de pasos crece y Δx² = Δt, por el teorema central del límite la suma se vuelve normal. El **teorema de Donsker** lo hace para todo el camino: W_n(t) = (1/√n)·Σ_{i ≤ [nt]} Z_i converge al browniano. Es lo que justifica simularlo sumando pequeños pasos normales de tamaño √Δt, como en el primer gráfico.

### 12. Procesos relacionados (y cuál es el precio)
| Proceso | Fórmula | Media | Covarianza |
|---|---|---|---|
| Browniano con deriva | X_t = μt + σB_t | μt | σ²·min(s, t) |
| Puente browniano | W_t = B_t − t·B₁, t ∈ [0, 1] | 0 | min(s, t) − st |
| Browniano geométrico | S_t = S₀·exp(μ't + σB_t) | S₀·e^((μ' + σ²/2)t) | |

El browniano **con deriva** modeliza el logaritmo del precio. El **geométrico** modeliza el precio. (El puente, que empieza y acaba en 0, aparece al simular barreras.)

### 13. El modelo del precio como EDE y su solución con el lema de Itô
**La ecuación diferencial estocástica (EDE):**

**dS_t = μ·S_t·dt + σ·S_t·dB_t**, o dividiendo, dS_t/S_t = μ·dt + σ·dB_t

- μ·S_t·dt es la parte que crece de forma previsible.
- σ·S_t·dB_t es el choque aleatorio, proporcional al precio.

En notación integral, que es lo que de verdad significa: S_t = S₀ + ∫₀ᵗ μS_u du + ∫₀ᵗ σS_u dB_u. Es un **proceso de Itô**: dX_t = μ_t dt + σ_t dB_t, con μ_t = μS_t y σ_t = σS_t.

**El lema de Itô** (tu tema 5): si dX_t = μ_t dt + σ_t dB_t y f(t, x) es dos veces derivable en x y una en t,

**df(t, X_t) = [∂f/∂t + μ_t·∂f/∂x + ½·σ_t²·∂²f/∂x²]·dt + σ_t·∂f/∂x·dB_t**

Es la regla de la cadena más un término extra, ½·f''·σ_t²·dt, que sale de (dB_t)² = dt.

**Derivación a mano de d(ln S_t):**
1. f(x) = ln x: f'(x) = 1/x, f''(x) = −1/x², ∂f/∂t = 0.
2. Aquí μ_t = μS_t y σ_t = σS_t.
3. Término en dt: (1/S_t)·μS_t + ½·(−1/S_t²)·σ²S_t² = μ − σ²/2.
4. Término en dB_t: (1/S_t)·σS_t = σ.
5. **d(ln S_t) = (μ − σ²/2)·dt + σ·dB_t**

**Integrando de 0 a T:** ln S_T − ln S₀ = (μ − σ²/2)·T + σ·B_T, así que

**S_T = S₀·exp[(μ − σ²/2)·T + σ·B_T]**

**Consecuencias, con su porqué:**
- Como B_T ~ N(0, T): ln S_T ~ N(ln S₀ + (μ − σ²/2)T, σ²T) en notación de varianza, o φ(ln S₀ + (μ − σ²/2)T, σ√T) en la notación de desviación típica de tus apuntes de Valoración.
- **Media:** E[S_T] = S₀·e^((μ − σ²/2)T)·E[e^(σB_T)] = S₀·e^((μ − σ²/2)T)·e^(σ²T/2) = **S₀·e^(μT)**. Es la martingala exponencial del apartado 10 en acción.
- **Mediana:** la de ln S_T es su media, así que la de S_T es S₀·e^((μ − σ²/2)T).
- **Varianza:** Var[S_T] = S₀²·e^(2μT)·(e^(σ²T) − 1).
- **Monte Carlo:** como B_T tiene la misma distribución que √T·Z, la fórmula de simulación de la Parte 1 es exactamente esta solución.

> **Qué entra de cada asignatura.** En la clase 1 de Valoración se usan las cuatro propiedades del Wiener (normal, E[W_t] = 0, Var[W_t] = t, E[W_t·W_s] = min(s, t)), el modelo dS/S = μdt + σdW y la lognormalidad vía Itô. Los apartados 9 d), 10, 11 y la construcción de la integral son de Procesos Estocásticos, y los repasarás con más ejercicios en el bloque C (temas C5 a C8, del 15 al 20 de enero).

### PARTE 3 · PRÁCTICA

### Ejemplo resuelto paso a paso
Acción a 100 €, μ = 8 %, σ = 20 %, horizonte 1 año.
1. Corrección de Itô: σ²/2 = 0,04 / 2 = 0,02.
2. Deriva del logaritmo: 0,08 − 0,02 = 0,06.
3. Desviación típica del logaritmo: 0,20 × √1 = 0,20.
4. Un 68 % de los escenarios cae entre 100·e^(0,06 − 0,20) = 86,9 € y 100·e^(0,06 + 0,20) = 129,7 €. Fíjate en que el intervalo no es simétrico alrededor de 100: sube más de lo que baja.

### En el mercado de verdad
- **Colas gruesas.** Las caídas fuertes son mucho más frecuentes de lo que dice la normal. El 19 de octubre de 1987 el S&P 500 cayó un 20 % en un día: con una volatilidad normal, eso no debería pasar nunca en la historia del universo.
- **La volatilidad no es constante.** Llega en rachas (2008, marzo de 2020). Los gestores de riesgo la estiman con modelos como EWMA o GARCH, y los traders la leen de los precios de las opciones (volatilidad implícita).
- **Saltos.** Resultados empresariales, decisiones de bancos centrales o, en el CO2, cambios regulatorios de Bruselas mueven el precio de golpe.
- **Aun así, es el idioma común.** Las opciones se cotizan en "volatilidad de Black-Scholes", que sale de este modelo. Los modelos más ricos (volatilidad local, Heston, saltos de Merton) son correcciones sobre esta base, y los verás más adelante.

### Errores típicos
- Escalar la volatilidad con T en vez de con √T.
- Confundir la media del precio con la mediana: olvidar el −σ²/2.
- Pensar que Markov significa que "el precio no tiene tendencia". Puede tener deriva; lo que dice Markov es que el pasado no añade información al presente.

### Para ver
- [Veritasium: The Trillion Dollar Equation (en inglés, 31 min; el paseo aleatorio empieza en el minuto 10:52)](https://www.youtube.com/watch?v=A5w-dEgIU1M)
- [MIT 18.S096, Lecture 5: Stochastic Processes I (en inglés, clase completa)](https://www.youtube.com/watch?v=TuTmC8aOQJE)
- [Patrick Boyle: What is the Monte Carlo method? (en inglés, 10 min)](https://www.youtube.com/watch?v=luSEdT2HBI4)

### Fórmulas del día
- Desviación típica del rendimiento logarítmico en T años = σ·√T
- Mediana de S_T = S₀·e^((μ − σ²/2)·T); media de S_T = S₀·e^(μ·T)
- Probabilidad de S_T > K = Φ( [ln(S₀/K) + (μ − σ²/2)·T] / (σ·√T) ), con Φ la normal estándar acumulada
- Escenario de Monte Carlo: S_T = S₀·e^((μ − σ²/2)·T + σ·√T·Z)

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

### Pregunta 6 · Avanzada
Nivel máster. B es un movimiento browniano estándar. ¿Cuánto vale la covarianza entre B₃ y B₇?

Respuesta: 3
Tolerancia: 2 %
Pista: Cov(B_s, B_t) = min(s, t). Si quieres, demuéstralo escribiendo B₇ = B₃ + (B₇ − B₃).
Solución:
1. B₇ = B₃ + (B₇ − B₃), y el incremento (B₇ − B₃) es independiente de B₃.
2. Cov(B₃, B₇) = Var(B₃) + Cov(B₃, B₇ − B₃) = 3 + 0.
3. Resultado: 3 = min(3, 7).

### Pregunta 7 · Avanzada
Nivel máster. Aplica el lema de Itô a f(x) = x² con X_t = B_t. ¿Qué obtienes para d(B_t²)?

- [ ] d(B_t²) = 2B_t·dB_t
- [x] d(B_t²) = dt + 2B_t·dB_t
- [ ] d(B_t²) = 2B_t·dt + dB_t

Pista: f'(x) = 2x, f''(x) = 2, y recuerda que (dB_t)² = dt.
Solución:
1. Con μ_t = 0 y σ_t = 1, Itô dice: d f(B_t) = f'(B_t)·dB_t + ½·f''(B_t)·dt.
2. f'(B_t) = 2B_t y ½·f''(B_t) = ½ × 2 = 1.
3. d(B_t²) = dt + 2B_t·dB_t.
4. La primera opción es la regla de la cadena "normal", que olvida el término de (dB_t)² = dt. Integrando: B_t² = t + 2∫₀ᵗ B_s dB_s, y por eso B_t² − t es una martingala.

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

### Definición formal de movimiento browniano: las cuatro condiciones.
B₀ = 0; incrementos independientes; B_t − B_s ~ N(0, t − s) (varianza t − s); trayectorias continuas.

### Demuestra que Cov(B_s, B_t) = min(s, t).
Para s ≤ t: E[B_s B_t] = E[B_s²] + E[B_s(B_t − B_s)] = s + 0, por independencia de incrementos.

### ¿Qué significa (dB_t)² = dt y por qué importa?
Que la suma de los cuadrados de los incrementos converge a t (variación cuadrática). Por eso el lema de Itô tiene el término extra ½·f''·σ²·dt.

### Tres martingalas del browniano.
B_t; B_t² − t; exp(σB_t − σ²t/2).

### Lema de Itô para dX = μ_t dt + σ_t dB.
df = [f_t + μ_t·f_x + ½·σ_t²·f_xx]·dt + σ_t·f_x·dB.

### d(ln S_t) si dS = μS dt + σS dB.
(μ − σ²/2)·dt + σ·dB, luego S_T = S₀·exp[(μ − σ²/2)T + σB_T].

## 5. Concepto clave
El modelo base del precio es el browniano geométrico: rendimientos normales con deriva μ y volatilidad σ, y por tanto precios lognormales. La incertidumbre crece con √T, la mediana queda por debajo de la media por la corrección −σ²/2, y Monte Carlo permite generar escenarios sorteando Z. En la realidad hay colas gruesas, saltos y volatilidad cambiante, y por eso existen modelos más ricos.

## 6. Fuentes
- [MIT OpenCourseWare 18.S096: Lecture 5, Stochastic Processes I](https://ocw.mit.edu/courses/mathematics/18-s096-topics-in-mathematics-with-applications-in-finance-fall-2013/video-lectures/lecture-5-stochastic-processes-i)
- [MIT OpenCourseWare 18.S096: Lecture 17, Stochastic Processes II (browniano e Itô)](https://ocw.mit.edu/courses/18-s096-topics-in-mathematics-with-applications-in-finance-fall-2013/resources/lecture-17-stochastic-processes-ii/)
- [Black y Scholes (1973), The Pricing of Options and Corporate Liabilities (ficha en RePEc)](https://econpapers.repec.org/RePEc:ucp:jpolec:v:81:y:1973:i:3:p:637-54)

*Nota: la acción y sus parámetros son inventados y redondos. La teoría resume la sesión 1 del curso con palabras propias.*
