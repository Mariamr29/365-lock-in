# Reto Quant · Sábado 12 de diciembre de 2026

## 1. Título y tema
Título: V1.3 · Nivel máster: el movimiento browniano, definición formal y notación
Tema: Valoración de instrumentos financieros · El precio como proceso aleatorio (3 de 4)
Tiempo: teoría 20 min · básico 10 min · avanzado 15 min

## 2. Teoría
> **En una frase:** hoy pasamos de la intuición a cómo lo escriben tus apuntes del máster: qué significa cada símbolo, la definición formal del movimiento browniano y sus propiedades con demostración. La más importante para lo que viene es (dB_t)² = dt.

> **Viene de:** jueves (1/4) intuición y regla de √T; viernes (2/4) browniano geométrico, lognormal y Monte Carlo. **Mañana (4/4):** martingalas y lema de Itô. Sale de tus apuntes de Cálculo Estocástico (tema 1, movimiento browniano) y de la clase 1 de Valoración.

### 1. Glosario: qué significa cada símbolo
| Símbolo | Qué es | Cómo leerlo |
|---|---|---|
| (Ω, F, P) | Espacio de probabilidad | Ω: todos los escenarios posibles; F: los sucesos a los que podemos dar probabilidad; P: la probabilidad real |
| ω | Un escenario concreto | Un "futuro posible" entero: una de las 25 trayectorias del gráfico del jueves |
| {F_t, t ≥ 0} | Filtración | La información disponible en el instante t. Crece con el tiempo: lo que sabes hoy lo sigues sabiendo mañana |
| B_t o W_t | Movimiento browniano o proceso de Wiener | Tus apuntes de Procesos usan B; los de Valoración usan W. Es lo mismo |
| t, s, T | Instantes de tiempo, en años | Normalmente 0 ≤ s ≤ t ≤ T; T es el vencimiento |
| B_t − B_s | Incremento del browniano | Lo que se mueve el ruido entre s y t |
| dt | Intervalo de tiempo infinitesimal | "Un instante muy corto" |
| dB_t (o dW_t) | Incremento infinitesimal del browniano | Un choque normal de media 0 y varianza dt; su tamaño típico es √dt |
| Z | Variable normal estándar | Z ~ N(0, 1): media 0, desviación típica 1 |
| Φ(x), φ(x) | Distribución y densidad de la normal estándar | Φ(x) = P(Z ≤ x); φ(x) = e^(−x²/2)/√(2π) |
| N(a, b), φ(a, b) | Normal de media a | **Ojo:** en tus apuntes de Procesos, N(0, t − s) indica la **varianza**; en los de Valoración, φ(a, b) indica la **desviación típica**. Mira siempre cuál es |
| E[X], Var[X], Cov(X, Y) | Esperanza, varianza y covarianza | E[X ∣ F_s]: esperanza condicionada a la información en s (mañana) |
| min(s, t) | El menor de los dos | Aparece en la covarianza del browniano |

### 2. Definición formal del movimiento browniano
Un proceso estocástico {B_t, t ≥ 0} definido sobre (Ω, F, P) es un **movimiento browniano** (o proceso de Wiener estándar unidimensional) si cumple:
1. **B₀ = 0.**
2. **Incrementos independientes:** para 0 ≤ t₁ < t₂ < … < t_n, las variables B_{t₂} − B_{t₁}, …, B_{t_n} − B_{t_{n−1}} son independientes.
3. **Incrementos normales estacionarios:** para 0 ≤ s < t, B_t − B_s ~ N(0, t − s), con **varianza** t − s. Solo depende de cuánto tiempo pasa, no de cuándo.
4. **Trayectorias continuas:** para cada escenario ω, la función t → B_t(ω) es continua.

Es lo mismo que las "reglas en palabras" del jueves, escrito con precisión. Historia en una línea: Brown observó el polen en el agua (1827); **Bachelier** lo usó para precios en 1900, antes que Einstein (1905); Wiener le dio la forma matemática en los años veinte.

### 3. Propiedades, con su demostración
**a) Es un proceso gaussiano.** Cualquier vector (B_{t₁}, …, B_{t_k}) es normal multivariante, porque cada B_{t_j} es una suma de incrementos independientes y normales.

**b) Media y covarianza.** E[B_t] = 0. Para s ≤ t:
1. Escribe B_t = B_s + (B_t − B_s).
2. E[B_s·B_t] = E[B_s²] + E[B_s·(B_t − B_s)].
3. Por independencia, E[B_s·(B_t − B_s)] = E[B_s]·E[B_t − B_s] = 0 × 0 = 0.
4. E[B_s²] = Var[B_s] = s.
5. Así que **Cov(B_s, B_t) = min(s, t)**.

*Ejemplo:* Cov(B₂, B₅) = 2. Los dos comparten el camino hasta t = 2; lo que pasa después es independiente.

**c) Autosimilitud.** Para λ > 0, {(1/√λ)·B_{λt}} es otra vez un browniano. Si haces zoom en el tiempo por λ y en el espacio por √λ, el dibujo es estadísticamente igual: por eso las trayectorias se ven igual de rugosas a cualquier escala. Es la regla de √T vista como geometría.

**d) Continuo pero en ningún punto derivable.** No existe dB_t/dt, y su variación total es infinita. Por eso ∫ f(s) dB_s no es una integral ordinaria y hace falta la **integral de Itô** (bloque C).

**e) Variación cuadrática: (dB_t)² = dt.** Es la propiedad clave. Parte [0, t] en n tramos de longitud Δt = t/n. Cada incremento ΔB_i ~ N(0, Δt), así que:
1. E[(ΔB_i)²] = Δt, luego E[Σ (ΔB_i)²] = n·Δt = t.
2. Var[(ΔB_i)²] = 2·Δt² (si X ~ N(0, v), Var[X²] = 2v²), luego Var[Σ (ΔB_i)²] = n·2Δt² = 2t²/n → 0.
3. Una suma cuya media es t y cuya varianza tiende a 0 converge a t: **Σ (ΔB_i)² → t**.

En forma diferencial: (dB_t)² = dt. En el cálculo normal, un cambio pequeño al cuadrado es despreciable; aquí no, porque dB_t es del tamaño de √dt y su cuadrado es del tamaño de dt. Mañana verás que este término extra es el lema de Itô.

![Al partir [0, 1] en cada vez más tramos, la variación total del browniano se dispara, pero la suma de cuadrados se estabiliza en t = 1.](quant/img/v1-variacion-cuadratica.svg)

Tabla de multiplicar del cálculo estocástico, que usarás siempre:

| × | dt | dB_t |
|---|---|---|
| **dt** | 0 | 0 |
| **dB_t** | 0 | dt |

**f) Propiedad de Markov.** La distribución futura depende solo del valor actual. La densidad de transición, la probabilidad de ir de x a y en un tiempo t, es p(t, x, y) = (1/√(2πt))·exp(−(x − y)²/(2t)).

### 4. Del paseo aleatorio al browniano (y por qué funciona Monte Carlo)
Toma variables X_i independientes que valen +Δx o −Δx con probabilidad 1/2. Su suma tiene media 0 y varianza n·Δx². Si el número de pasos crece y Δx² = Δt, por el teorema central del límite la suma se vuelve normal. El **teorema de Donsker** lo hace para todo el camino: W_n(t) = (1/√n)·Σ_{i ≤ [nt]} Z_i converge al browniano. Es lo que justifica simularlo sumando pequeños pasos normales de tamaño √Δt, como en el gráfico de las 25 trayectorias.

### Errores típicos
- Leer N(0, t − s) como desviación típica cuando tus apuntes de Procesos ponen la varianza.
- Pensar que Cov(B_s, B_t) depende de la distancia t − s: depende del tiempo compartido, min(s, t).
- Tratar (dB_t)² como despreciable, igual que (dt)².

### Para ver
- [MIT 18.S096, Lecture 5: Stochastic Processes I (en inglés, clase completa)](https://www.youtube.com/watch?v=TuTmC8aOQJE)

### Fórmulas del día
- B_t − B_s ~ N(0, t − s), independiente del pasado
- E[B_t] = 0, Var[B_t] = t, Cov(B_s, B_t) = min(s, t)
- Σ (ΔB_i)² → t, es decir, (dB_t)² = dt; dt·dB_t = 0; (dt)² = 0

## 3. Preguntas

### Pregunta 1 · Básica
B es un movimiento browniano estándar. ¿Cuál es la varianza de B₇ − B₃?

Respuesta: 4
Tolerancia: 2 %
Pista: B_t − B_s ~ N(0, t − s).
Solución:
1. Por la condición 3 de la definición, B₇ − B₃ ~ N(0, 7 − 3).
2. En la notación de tus apuntes de Procesos, el segundo número es la varianza: 4.

### Pregunta 2 · Básica
¿Cuál de estas condiciones NO forma parte de la definición de movimiento browniano?

- [ ] B₀ = 0.
- [ ] Incrementos independientes.
- [x] Trayectorias derivables.
- [ ] B_t − B_s ~ N(0, t − s).

Pista: repasa la propiedad d).
Solución:
1. Las trayectorias son continuas, pero en ningún punto derivables. Por eso hace falta la integral de Itô.

### Pregunta 3 · Básica
Según la tabla de multiplicar del cálculo estocástico, ¿cuánto vale (dB_t)²?

- [ ] 0
- [x] dt
- [ ] dB_t

Pista: es la variación cuadrática.
Solución:
1. La suma de los cuadrados de los incrementos converge a t, así que (dB_t)² = dt. En cambio dt·dB_t = 0 y (dt)² = 0.

### Pregunta 4 · Avanzada
Nivel máster. ¿Cuánto vale la covarianza entre B₃ y B₇?

Respuesta: 3
Tolerancia: 2 %
Pista: Cov(B_s, B_t) = min(s, t). Si quieres, demuéstralo escribiendo B₇ = B₃ + (B₇ − B₃).
Solución:
1. B₇ = B₃ + (B₇ − B₃), y el incremento es independiente de B₃.
2. Cov(B₃, B₇) = Var(B₃) + Cov(B₃, B₇ − B₃) = 3 + 0.
3. Resultado: 3 = min(3, 7).

### Pregunta 5 · Avanzada
Nivel máster. ¿Cuánto vale Var(B₂ + B₅)?

Respuesta: 11
Tolerancia: 2 %
Pista: Var(X + Y) = Var(X) + Var(Y) + 2·Cov(X, Y).
Solución:
1. Var(B₂) = 2 y Var(B₅) = 5.
2. Cov(B₂, B₅) = min(2, 5) = 2.
3. Var(B₂ + B₅) = 2 + 5 + 2 × 2 = 11.
4. Otra forma: B₂ + B₅ = 2B₂ + (B₅ − B₂), dos piezas independientes: 4 × 2 + 3 = 11.

### Pregunta 6 · Avanzada
Nivel máster. Partes el intervalo [0, 2] en n = 100 tramos iguales y calculas Q = Σ (ΔB_i)². Su media es 2. ¿Cuál es su varianza?

Respuesta: 0,08
Tolerancia: 2 %
Pista: Var[Σ (ΔB_i)²] = 2t²/n.
Solución:
1. Δt = 2/100 = 0,02 y cada (ΔB_i)² tiene varianza 2·Δt² = 0,0008.
2. Son 100 términos independientes: 100 × 0,0008 = 0,08 (o 2t²/n = 2 × 4 / 100).
3. Con más tramos la varianza tiende a 0 y Q se queda en t = 2: eso es (dB_t)² = dt.

## 4. Flashcards
### Definición formal de movimiento browniano: las cuatro condiciones.
B₀ = 0; incrementos independientes; B_t − B_s ~ N(0, t − s) (varianza t − s); trayectorias continuas.

### ¿Qué es una filtración {F_t}?
La información disponible en cada instante t. Crece con el tiempo.

### Demuestra que Cov(B_s, B_t) = min(s, t).
Para s ≤ t: E[B_s B_t] = E[B_s²] + E[B_s(B_t − B_s)] = s + 0, por independencia de incrementos.

### ¿Qué significa (dB_t)² = dt y por qué importa?
Que la suma de los cuadrados de los incrementos converge a t (variación cuadrática). Por eso el lema de Itô tiene un término extra.

### Tabla de multiplicar de Itô.
dt·dt = 0; dt·dB = 0; dB·dB = dt.

### N(0, t − s) en tus apuntes de Procesos y φ(a, b) en los de Valoración: ¿qué es el segundo número?
En Procesos, la varianza. En Valoración, la desviación típica.

### ¿Por qué hace falta la integral de Itô?
Porque las trayectorias del browniano no son derivables y tienen variación total infinita, así que ∫ f dB no es una integral ordinaria.

## 5. Concepto clave
El movimiento browniano se define con cuatro condiciones: empieza en 0, incrementos independientes, incrementos normales con varianza igual al tiempo y caminos continuos. De ahí salen Cov(B_s, B_t) = min(s, t), la autosimilitud y la variación cuadrática (dB_t)² = dt, que es lo que distingue el cálculo estocástico del normal.

## 6. Fuentes
- [MIT OpenCourseWare 18.S096: Lecture 5, Stochastic Processes I](https://ocw.mit.edu/courses/mathematics/18-s096-topics-in-mathematics-with-applications-in-finance-fall-2013/video-lectures/lecture-5-stochastic-processes-i)
- [MIT OpenCourseWare 18.S096: Lecture 17, Stochastic Processes II (browniano e Itô)](https://ocw.mit.edu/courses/18-s096-topics-in-mathematics-with-applications-in-finance-fall-2013/resources/lecture-17-stochastic-processes-ii/)

*Nota: la teoría resume tus apuntes de Cálculo Estocástico (tema 1) y la sesión 1 de Valoración con palabras propias.*
