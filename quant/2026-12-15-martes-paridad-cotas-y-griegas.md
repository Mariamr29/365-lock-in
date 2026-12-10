# Reto Quant · Martes 15 de diciembre de 2026

## 1. Título y tema
Título: V2.2 · Nivel máster: paridad put-call, cotas de no arbitraje y griegas
Tema: Valoración de instrumentos financieros · Forwards, calls y puts (2 de 2)
Tiempo: teoría 20 min · básico 10 min · avanzado 15 min

## 2. Teoría
> **En una frase:** lo de ayer, con la notación y las demostraciones de tus apuntes: la paridad put-call se demuestra comparando dos carteras, los precios de las opciones tienen cotas que no se pueden romper sin arbitraje, y las griegas son derivadas parciales del precio.

> **Viene de ayer (1/2):** pagos de forward, call y put, moneyness, paridad y straddle. Sale de la clase 1 de Valoración.

### 1. Notación
| Símbolo | Qué es |
|---|---|
| S_t | Precio del subyacente en t; S₀ hoy, S_T al vencimiento |
| K | Strike o precio de ejercicio |
| T | Vencimiento, en años |
| r | Tipo libre de riesgo, compuesto continuo |
| P(0, T) = e^(−rT) | Precio hoy de un bono cupón cero que paga 1 € en T (factor de descuento) |
| C₀ᵀ(K), P₀ᵀ(K) | Precio en t = 0 de una call y una put europeas de strike K y vencimiento T |
| (x)⁺ = max(x, 0) | Parte positiva |
| 1(S_T > K) | Función indicador: vale 1 si S_T > K y 0 si no |
| F₀,T | Precio forward en 0 para entrega en T |

### 2. Pagos y la paridad put-call, demostrada
**Identidad de pagos.** Para cualquier S_T: max(S_T − K, 0) − max(K − S_T, 0) = max(S_T − K, 0) + min(S_T − K, 0) = **S_T − K**.
Es decir: *pago call europea = pago put europea + pago forward*.

**De los pagos a los precios (por arbitraje).** Compara dos carteras:
- Cartera A: una call comprada y K·e^(−rT) en un depósito. En T vale max(S_T − K, 0) + K = **max(S_T, K)**.
- Cartera B: una put comprada y una acción. En T vale max(K − S_T, 0) + S_T = **max(S_T, K)**.

Valen lo mismo en todos los escenarios, así que tienen que valer lo mismo hoy (si no, compras la barata, vendes la cara y ganas sin riesgo):

**C₀ + K·e^(−rT) = P₀ + S₀**, o C₀ − P₀ = S₀ − K·P(0, T). Con dividendos a tasa q: C₀ − P₀ = S₀·e^(−qT) − K·e^(−rT).

**Paridad para digitales.** Una call digital paga 1 si S_T > K; una put digital, 1 si S_T ≤ K. Juntas pagan 1 siempre: **CD + PD = cupón** = P(0, T) hoy.

### 3. Cotas de precio por no arbitraje
Sin dividendos, para una call y una put europeas:
- **max(S₀ − K·e^(−rT), 0) ≤ C₀ ≤ S₀.** Arriba: la call nunca paga más que la acción. Abajo: la cartera A vale al menos lo que una acción (max(S_T, K) ≥ S_T), así que C₀ + K·e^(−rT) ≥ S₀; y C₀ ≥ 0 porque el pago nunca es negativo.
- **max(K·e^(−rT) − S₀, 0) ≤ P₀ ≤ K·e^(−rT).** La put como mucho paga K.

Si un precio de mercado rompe una cota, hay arbitraje. Es la primera comprobación que hace cualquier sistema de precios.

### 4. Factores de riesgo: las griegas como derivadas parciales
Si V es el precio de la opción:

| Griega | Definición | Qué mide |
|---|---|---|
| Delta, Δ | ∂V/∂S | Cuánto cambia V si el subyacente sube 1 € |
| Gamma, Γ | ∂²V/∂S² | Cuánto cambia la delta; la curvatura del "codo" |
| Theta, Θ | ∂V/∂t | Cuánto cambia V al pasar el tiempo (con el resto igual) |
| Vega, ν | ∂V/∂σ | Sensibilidad a la volatilidad |
| Rho, ρ | ∂V/∂r | Sensibilidad al tipo de interés |

Un **forward** tiene Δ = 1 (o e^(−qT) con dividendos) y Γ = 0: por eso es lineal. Una **opción** tiene Γ > 0 si está comprada: esa curvatura es lo que diferencia "lineal" de "no lineal" en lenguaje de riesgos, y lo que hará que en Riesgo de mercado necesites la aproximación delta-gamma.

### 5. Réplica estática frente a réplica dinámica
El valor de un derivado es el **coste de replicar su pago**.
- **Réplica estática:** se monta una cartera al principio y no se toca hasta el vencimiento. Ejemplo: el forward (miércoles 16), o la paridad put-call. Solo es posible para unos pocos productos y bajo ciertos supuestos (por ejemplo, tipos deterministas).
- **Réplica dinámica:** hay que reequilibrar la cartera de forma continua. Es el caso general de las opciones, y la base de Black-Scholes (tema V5).

### 6. Estrategias, con su definición formal
- **Spreads:** posiciones en dos o más opciones **del mismo tipo** (por ejemplo, solo calls). *Bull call spread*: +C(K₁) − C(K₂) con K₁ < K₂; pago acotado entre 0 y K₂ − K₁.
- **Combinaciones:** calls y puts **del mismo subyacente**. *Straddle*: +C(K) + P(K). *Strangle*: +P(K₁) + C(K₂) con K₁ < K₂, más barato pero necesita un movimiento mayor.
- **Mariposa (butterfly):** compras una call de strike K − ΔK, otra de K + ΔK y vendes dos de strike K. Su pago es un "triángulo" con pico en K. En tus apuntes es importante por dos razones:
  1. Su precio debe ser **≥ 0** (paga siempre algo ≥ 0), lo que obliga a que el precio de la call sea **convexo en el strike**: ∂²C/∂K² ≥ 0. Si no, hay arbitraje.
  2. Dividida por ΔK² y con ΔK → 0, la mariposa da la **densidad neutral al riesgo** del subyacente (Breeden y Litzenberger, 1978): φ_Q(K) = e^(rT)·∂²C/∂K². Lo verás en el tema V7.

> **Qué entra en el examen de Valoración de este bloque:** la identidad de pagos y la paridad (también la digital), moneyness spot y forward, los factores de riesgo con sus griegas, la diferencia entre réplica estática y dinámica, y spreads frente a combinaciones.

### Errores típicos
- Olvidar descontar el strike en la paridad: es K·e^(−rT), no K.
- Pensar que una opción puede valer menos que su cota inferior "porque está barata": si pasa, es un arbitraje.
- Llamar spread a un straddle: mezcla calls y puts, así que es una combinación.

### Para ver
- [Khan Academy: Put-call parity (en inglés, 4 min)](https://www.youtube.com/watch?v=m4mrd7sHCPM)
- [Khan Academy: Put-call parity arbitrage II (en inglés)](https://www.youtube.com/watch?v=MHWmBggmIU0)

### Fórmulas del día
- Identidad de pagos: (S_T − K)⁺ − (K − S_T)⁺ = S_T − K
- Paridad: C₀ − P₀ = S₀ − K·e^(−rT); con dividendos: C₀ − P₀ = S₀·e^(−qT) − K·e^(−rT)
- Digitales: CD + PD = e^(−rT)
- Cotas: max(S₀ − K·e^(−rT), 0) ≤ C₀ ≤ S₀; max(K·e^(−rT) − S₀, 0) ≤ P₀ ≤ K·e^(−rT)
- Griegas: Δ = ∂V/∂S, Γ = ∂²V/∂S², Θ = ∂V/∂t, ν = ∂V/∂σ, ρ = ∂V/∂r

## 3. Preguntas

### Pregunta 1 · Básica
Un straddle (call y put compradas con el mismo strike), ¿es un spread o una combinación?

- [ ] Un spread, porque las dos opciones tienen el mismo strike.
- [x] Una combinación, porque mezcla calls y puts.
- [ ] Ninguna de las dos cosas.

Pista: fíjate en el tipo de opciones, no en el strike.
Solución:
1. Spread: opciones del mismo tipo (solo calls o solo puts). Combinación: calls y puts del mismo subyacente. El straddle es una combinación.

### Pregunta 2 · Básica
¿Qué delta y qué gamma tiene un forward comprado sobre una acción sin dividendos?

- [ ] Δ = 0,5 y Γ > 0
- [x] Δ = 1 y Γ = 0
- [ ] Δ = 1 y Γ > 0

Pista: su pago es una línea recta, S_T − K.
Solución:
1. El valor del forward sube 1 € por cada euro que sube la acción: Δ = 1.
2. Es lineal, así que no tiene curvatura: Γ = 0. Una opción comprada sí tiene Γ > 0.

### Pregunta 3 · Básica
Una call digital y una put digital con el mismo strike vencen dentro de 2 años; r = 3 % (continuo). ¿Cuánto vale hoy la suma de las dos?

Respuesta: 0,9418
Unidad: €
Tolerancia: 2 %
Pista: juntas pagan 1 € pase lo que pase.
Solución:
1. CD + PD paga 1 € siempre: es un bono cupón cero.
2. Vale hoy e^(−0,03 × 2) = e^(−0,06) = 0,9418 €.

### Pregunta 4 · Avanzada
Nivel máster. Una acción sin dividendos vale 50 €, r = 5 % (continuo) y T = 1 año. ¿Cuál es el precio mínimo que puede tener una call europea con strike 45 € sin que haya arbitraje?

Respuesta: 7,19
Unidad: €
Tolerancia: 2 %
Pista: la cota inferior es max(S₀ − K·e^(−rT), 0).
Solución:
1. K·e^(−rT) = 45 × e^(−0,05) = 42,81 €.
2. S₀ − K·e^(−rT) = 50 − 42,81 = 7,19 €.
3. Si la call cotizara por debajo, comprarías la call, venderías la acción e invertirías el resto: ganarías sin riesgo.

### Pregunta 5 · Avanzada
Nivel máster. Una acción sin dividendos vale 100 €, r = 5 % (continuo) y T = 1 año. ¿Cuál es el precio mínimo de una put europea con strike 110 € sin que haya arbitraje?

Respuesta: 4,64
Unidad: €
Tolerancia: 2 %
Pista: la cota inferior de la put es max(K·e^(−rT) − S₀, 0).
Solución:
1. K·e^(−rT) = 110 × e^(−0,05) = 104,64 €.
2. 104,64 − 100 = 4,64 €.
3. Si la put cotizara por debajo, comprarías la put y la acción y pedirías prestado: en T tendrías al menos K para devolver el préstamo y te sobraría dinero.

### Pregunta 6 · Avanzada
Nivel máster. Montas una mariposa con calls: compras una de strike 95 €, otra de strike 105 € y vendes dos de strike 100 €. ¿Cuánto paga al vencimiento si la acción vale 100 €?

Respuesta: 5
Unidad: €
Tolerancia: 2 %
Pista: calcula el pago de cada una de las cuatro calls y súmalos con su signo.
Solución:
1. Call 95 comprada: 100 − 95 = 5 €.
2. Dos calls 100 vendidas: 2 × 0 = 0 €.
3. Call 105 comprada: 0 €.
4. Total: 5 €. Es el pico del "triángulo": la mariposa paga lo máximo justo en el strike central y nada fuera de [95, 105].

## 4. Flashcards
### Demuestra la paridad put-call con dos carteras.
A: call + K·e^(−rT) en depósito. B: put + acción. Las dos valen max(S_T, K) en T, luego C + K·e^(−rT) = P + S₀.

### Cotas de una call europea sin dividendos.
max(S₀ − K·e^(−rT), 0) ≤ C ≤ S₀.

### Paridad de las digitales.
Call digital + put digital = cupón: pagan 1 siempre, así que valen P(0, T) = e^(−rT).

### Spread frente a combinación.
Spread: opciones del mismo tipo (solo calls o solo puts). Combinación: calls y puts juntas (straddle, strangle).

### ¿Por qué el precio de la call debe ser convexo en el strike?
Porque una mariposa paga siempre ≥ 0, así que debe costar ≥ 0. En el límite eso es ∂²C/∂K² ≥ 0, que además es (descontada) la densidad neutral al riesgo.

### Delta y gamma de un forward frente a una opción comprada.
Forward: Δ = 1, Γ = 0 (lineal). Opción comprada: Γ > 0 (curvatura del codo).

### Define las cinco griegas como derivadas.
Δ = ∂V/∂S, Γ = ∂²V/∂S², Θ = ∂V/∂t, ν = ∂V/∂σ, ρ = ∂V/∂r.

## 5. Concepto clave
La paridad put-call sale de que call + depósito de K·e^(−rT) y put + acción pagan lo mismo, max(S_T, K). Las cotas de no arbitraje acotan el precio de cualquier opción, la convexidad en el strike sale de la mariposa, y las griegas miden la sensibilidad del precio a cada factor de riesgo.

## 6. Fuentes
- [CME Group: Put-Call Parity](https://cmegroup.com/education/courses/introduction-to-options/put-call-parity.html)
- [CNMV: Qué debe saber de opciones y futuros (guía en español)](https://cnmv.es/DOCPORTAL/Publicaciones/Guias/GUIA_OPCYFUT.PDF)

*Nota: los precios y tipos son inventados y redondos. La teoría resume la sesión 1 del curso con palabras propias.*
