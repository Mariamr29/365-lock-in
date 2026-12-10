# Reto Quant · Domingo 13 de diciembre de 2026

## 1. Título y tema
Título: V1.4 · Nivel máster: martingalas y lema de Itô
Tema: Valoración de instrumentos financieros · El precio como proceso aleatorio (4 de 4)
Tiempo: teoría 20 min · básico 10 min · avanzado 15 min

## 2. Teoría
> **En una frase:** una martingala es un "juego justo" (lo mejor que puedes predecir del futuro es el valor de hoy), y el lema de Itô es la regla de la cadena del cálculo estocástico, con un término extra que sale de (dB_t)² = dt. Con él demostramos por fin la fórmula del precio que usaste el viernes.

> **Viene de:** ayer (3/4), definición del browniano y (dB_t)² = dt. **Cierra el tema V1.** Sale de tus apuntes de Cálculo Estocástico (tema 5, lema de Itô) y de Martingalas (apartado 9).

### 1. Esperanza condicionada y martingala
**E[X_t ∣ F_s]** se lee "lo que espero de X_t sabiendo todo lo que ha pasado hasta s". Dos reglas que usarás siempre:
- Lo que ya conoces en s sale fuera de la esperanza como si fuera un número: E[B_s·Y ∣ F_s] = B_s·E[Y ∣ F_s].
- Lo que es independiente del pasado no se ve afectado por él: E[B_t − B_s ∣ F_s] = E[B_t − B_s] = 0.

Un proceso adaptado {X_t} con E[∣X_t∣] < ∞ es una **martingala** si **E[X_t ∣ F_s] = X_s para s ≤ t**. Es un juego justo: de media, ni ganas ni pierdes desde donde estás.

### 2. Tres martingalas del browniano
**a) B_t.** E[B_t ∣ F_s] = E[B_s + (B_t − B_s) ∣ F_s] = B_s + 0 = B_s.

**b) B_t² − t.**
1. B_t² = (B_s + (B_t − B_s))² = B_s² + 2B_s(B_t − B_s) + (B_t − B_s)².
2. Tomando E[· ∣ F_s]: B_s² + 2B_s·0 + (t − s).
3. Así que E[B_t² − t ∣ F_s] = B_s² + (t − s) − t = **B_s² − s**. ✓

Fíjate: B_t² sola **no** es martingala, porque crece de media (t − s). Hay que restarle t.

**c) La martingala exponencial: exp(σB_t − σ²t/2).**
1. Si X ~ N(0, v), entonces E[e^(σX)] = e^(σ²v/2) (función generatriz de momentos de la normal).
2. E[e^(σB_t) ∣ F_s] = e^(σB_s)·E[e^(σ(B_t − B_s))] = e^(σB_s)·e^(σ²(t − s)/2).
3. Multiplicando por e^(−σ²t/2): E[e^(σB_t − σ²t/2) ∣ F_s] = **e^(σB_s − σ²s/2)**. ✓

Es la misma corrección −σ²/2 del viernes, ahora con su origen exacto. Volverá en Girsanov y en la medida neutral al riesgo.

**Caracterización de Lévy:** un proceso continuo con B₀ = 0 es un browniano **si y solo si** B_t y B_t² − t son martingalas.

### 3. El precio como ecuación diferencial estocástica (EDE)
**dS_t = μ·S_t·dt + σ·S_t·dB_t**

Es el modelo del viernes multiplicado por S_t. En notación integral, que es lo que de verdad significa: S_t = S₀ + ∫₀ᵗ μS_u du + ∫₀ᵗ σS_u dB_u. Es un **proceso de Itô**: dX_t = μ_t dt + σ_t dB_t, con μ_t = μS_t y σ_t = σS_t.

### 4. El lema de Itô
Si dX_t = μ_t dt + σ_t dB_t y f(t, x) es dos veces derivable en x y una en t:

**df(t, X_t) = [∂f/∂t + μ_t·∂f/∂x + ½·σ_t²·∂²f/∂x²]·dt + σ_t·∂f/∂x·dB_t**

**De dónde sale (idea):** desarrolla f por Taylor hasta segundo orden: df = f_t·dt + f_x·dX + ½·f_xx·(dX)². Con la tabla de ayer, (dX)² = σ_t²·(dB)² = σ_t²·dt. Ese término, que en el cálculo normal sería despreciable, es el ½·f''·σ_t²·dt extra.

**Ejemplo rápido: d(B_t²).** f(x) = x², μ_t = 0, σ_t = 1: d(B_t²) = 2B_t·dB_t + ½·2·dt = **dt + 2B_t·dB_t**. Integrando: B_t² = t + 2∫₀ᵗ B_s dB_s, y por eso B_t² − t es martingala.

### 5. Derivación a mano de d(ln S_t)
1. f(x) = ln x: f'(x) = 1/x, f''(x) = −1/x², ∂f/∂t = 0.
2. Aquí μ_t = μS_t y σ_t = σS_t.
3. Término en dt: (1/S_t)·μS_t + ½·(−1/S_t²)·σ²S_t² = μ − σ²/2.
4. Término en dB_t: (1/S_t)·σS_t = σ.
5. **d(ln S_t) = (μ − σ²/2)·dt + σ·dB_t**

**Integrando de 0 a T:** ln S_T − ln S₀ = (μ − σ²/2)·T + σ·B_T, así que

**S_T = S₀·exp[(μ − σ²/2)·T + σ·B_T]**

### 6. Consecuencias, con su porqué
- Como B_T ~ N(0, T): ln S_T ~ N(ln S₀ + (μ − σ²/2)T, σ²T) en notación de varianza, o φ(ln S₀ + (μ − σ²/2)T, σ√T) en la de desviación típica de Valoración.
- **Media:** E[S_T] = S₀·e^((μ − σ²/2)T)·E[e^(σB_T)] = S₀·e^((μ − σ²/2)T)·e^(σ²T/2) = **S₀·e^(μT)**. Es la martingala exponencial en acción.
- **Mediana:** S₀·e^((μ − σ²/2)T).
- **Varianza:** Var[S_T] = S₀²·e^(2μT)·(e^(σ²T) − 1).
- **Monte Carlo:** como B_T tiene la misma distribución que √T·Z, la fórmula de simulación del viernes es exactamente esta solución.

### 7. Procesos relacionados
| Proceso | Fórmula | Media | Covarianza |
|---|---|---|---|
| Browniano con deriva | X_t = μt + σB_t | μt | σ²·min(s, t) |
| Puente browniano | W_t = B_t − t·B₁, t ∈ [0, 1] | 0 | min(s, t) − st |
| Browniano geométrico | S_t = S₀·exp(μ't + σB_t) | S₀·e^((μ' + σ²/2)t) | |

El browniano **con deriva** modeliza el logaritmo del precio; el **geométrico**, el precio. El puente aparece al simular barreras.

> **Qué entra de cada asignatura.** En Valoración se usan las propiedades del Wiener, el modelo dS/S = μdt + σdW y la lognormalidad vía Itô. Las martingalas, Lévy y la integral son de Procesos Estocásticos, y los repasarás con más ejercicios en el bloque C de cálculo estocástico.

### Errores típicos
- Aplicar la regla de la cadena normal y olvidar el ½·f''·σ²·dt.
- Decir que B_t² es martingala (le falta restar t).
- Confundir la media de S_T (con μ) con la mediana (con μ − σ²/2).

### Para ver
- [MIT 18.S096, Lecture 17: Stochastic Processes II, browniano e Itô (en inglés, página de la clase con vídeo)](https://ocw.mit.edu/courses/18-s096-topics-in-mathematics-with-applications-in-finance-fall-2013/resources/lecture-17-stochastic-processes-ii/)

### Fórmulas del día
- Martingala: E[X_t ∣ F_s] = X_s
- Martingalas del browniano: B_t; B_t² − t; exp(σB_t − σ²t/2)
- Lema de Itô: df = [f_t + μ_t·f_x + ½·σ_t²·f_xx]·dt + σ_t·f_x·dB
- d(ln S_t) = (μ − σ²/2)·dt + σ·dB_t; S_T = S₀·exp[(μ − σ²/2)T + σB_T]
- Var[S_T] = S₀²·e^(2μT)·(e^(σ²T) − 1)

## 3. Preguntas

### Pregunta 1 · Básica
B es un browniano y sabes que B₃ = 0,5. ¿Cuánto vale E[B₇ ∣ F₃]?

Respuesta: 0,5
Tolerancia: 2 %
Pista: B_t es una martingala.
Solución:
1. E[B₇ ∣ F₃] = B₃ + E[B₇ − B₃] = 0,5 + 0.
2. Lo mejor que puedes predecir es el valor de hoy: 0,5.

### Pregunta 2 · Básica
dS_t = 0,08·S_t·dt + 0,20·S_t·dB_t. ¿Cuál es la deriva de d(ln S_t), en %?

Respuesta: 6
Unidad: %
Tolerancia: 2 %
Pista: d(ln S_t) = (μ − σ²/2)·dt + σ·dB_t.
Solución:
1. σ²/2 = 0,04/2 = 0,02.
2. μ − σ²/2 = 0,08 − 0,02 = 0,06, es decir, un 6 %.

### Pregunta 3 · Básica
¿Cuál de estos procesos es una martingala?

- [ ] B_t²
- [x] B_t² − t
- [ ] B_t + t

Pista: calcula E[· ∣ F_s] y mira si te devuelve el valor en s.
Solución:
1. E[B_t² ∣ F_s] = B_s² + (t − s): crece, no es martingala.
2. Restando t: E[B_t² − t ∣ F_s] = B_s² − s. Sí es martingala.
3. B_t + t crece de media t − s.

### Pregunta 4 · Avanzada
Nivel máster. Sabes que B₂ = 1. ¿Cuánto vale E[B₅² − 5 ∣ F₂]?

Respuesta: -1
Tolerancia: 2 %
Pista: B_t² − t es martingala.
Solución:
1. E[B₅² − 5 ∣ F₂] = B₂² − 2.
2. = 1 − 2 = −1.

### Pregunta 5 · Avanzada
Nivel máster. Aplica el lema de Itô a f(x) = x² con X_t = B_t. ¿Qué obtienes para d(B_t²)?

- [ ] d(B_t²) = 2B_t·dB_t
- [x] d(B_t²) = dt + 2B_t·dB_t
- [ ] d(B_t²) = 2B_t·dt + dB_t

Pista: f'(x) = 2x, f''(x) = 2, y recuerda que (dB_t)² = dt.
Solución:
1. Con μ_t = 0 y σ_t = 1, Itô dice: d f(B_t) = f'(B_t)·dB_t + ½·f''(B_t)·dt.
2. f'(B_t) = 2B_t y ½·f''(B_t) = 1.
3. d(B_t²) = dt + 2B_t·dB_t. La primera opción es la regla de la cadena normal, que olvida el término de (dB_t)² = dt.

### Pregunta 6 · Avanzada
Nivel máster. S₀ = 100 €, μ = 8 %, σ = 20 %. ¿Cuál es la desviación típica de S₁ (el precio dentro de 1 año), en euros?

Respuesta: 21,88
Unidad: €
Tolerancia: 2 %
Pista: Var[S_T] = S₀²·e^(2μT)·(e^(σ²T) − 1), y luego la raíz.
Solución:
1. S₀² = 10.000; e^(2 × 0,08) = e^0,16 = 1,1735.
2. e^(0,04) − 1 = 0,0408.
3. Var = 10.000 × 1,1735 × 0,0408 = 478,9.
4. Desviación típica = √478,9 = 21,88 €.

## 4. Flashcards
### ¿Qué es una martingala?
Un proceso adaptado e integrable con E[X_t ∣ F_s] = X_s para s ≤ t: un juego justo.

### Tres martingalas del browniano.
B_t; B_t² − t; exp(σB_t − σ²t/2).

### Demuestra que B_t² − t es martingala.
B_t² = B_s² + 2B_s(B_t − B_s) + (B_t − B_s)²; condicionando a F_s queda B_s² + (t − s); restando t: B_s² − s.

### Lema de Itô para dX = μ_t dt + σ_t dB.
df = [f_t + μ_t·f_x + ½·σ_t²·f_xx]·dt + σ_t·f_x·dB.

### ¿De dónde sale el término extra del lema de Itô?
Del término de segundo orden de Taylor, ½·f''·(dX)², porque (dX)² = σ_t²·dt no es despreciable.

### d(ln S_t) si dS = μS dt + σS dB.
(μ − σ²/2)·dt + σ·dB, luego S_T = S₀·exp[(μ − σ²/2)T + σB_T].

### Caracterización de Lévy.
Un proceso continuo con B₀ = 0 es browniano si y solo si B_t y B_t² − t son martingalas.

## 5. Concepto clave
Una martingala es un juego justo; el browniano, B_t² − t y la exponencial exp(σB_t − σ²t/2) lo son. El lema de Itô es la regla de la cadena con un término extra ½·f''·σ²·dt que sale de (dB_t)² = dt. Aplicado a ln S demuestra que S_T = S₀·exp[(μ − σ²/2)T + σB_T]: el precio es lognormal, con media S₀·e^(μT).

## 6. Fuentes
- [MIT OpenCourseWare 18.S096: Lecture 17, Stochastic Processes II (browniano e Itô)](https://ocw.mit.edu/courses/18-s096-topics-in-mathematics-with-applications-in-finance-fall-2013/resources/lecture-17-stochastic-processes-ii/)
- [Black y Scholes (1973), The Pricing of Options and Corporate Liabilities (ficha en RePEc)](https://econpapers.repec.org/RePEc:ucp:jpolec:v:81:y:1973:i:3:p:637-54)

*Nota: la teoría resume tus apuntes de Cálculo Estocástico (temas 1 y 5) y Martingalas (apartado 9) con palabras propias.*
