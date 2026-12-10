# Reto Quant · Jueves 17 de diciembre de 2026

## 1. Título y tema
Título: V3.2 · Nivel máster: teorema fundamental, binomial y la call con P1 y P2
Tema: Valoración de instrumentos financieros · Réplica y neutralidad al riesgo (2 de 2)
Tiempo: teoría 20 min · básico 10 min · avanzado 15 min

## 2. Teoría
> **En una frase:** lo de ayer, escrito como en tus apuntes: qué son exactamente un numerario, una medida equivalente y una cartera autofinanciada; el teorema fundamental de valoración y por qué funciona; el árbol binomial de varios pasos; y cómo se descompone el precio de una call en dos probabilidades, P1 y P2, que llevan directas a Black-Scholes.

> **Viene de ayer (1/2):** réplica del forward, arbitraje y el árbol de un paso. Sale de la clase 1 de Valoración y de tus apuntes de Martingalas (apartado 5, martingalas y mercados financieros). Las martingalas ya las conoces del domingo 13.

### 1. Glosario
| Concepto | Definición |
|---|---|
| Numerario N | Activo (o cartera) con precio en t = 0 y valor **positivo en todo t y en todo escenario**, en cuyas unidades se expresan los demás precios |
| Cuenta corriente β | El numerario más usado: β₀ = 1, β_t = e^(rt) |
| P | Probabilidad real (la del mundo, la que usa Riesgos) |
| Q (o P∗) | Medida neutral al riesgo asociada al numerario β |
| Medidas equivalentes | P y Q son equivalentes si dan probabilidad cero a los mismos sucesos: P(A) = 0 ⇔ Q(A) = 0. Q no inventa escenarios imposibles ni elimina posibles |
| Martingala | Proceso adaptado {X_t} con E[∣X_t∣] < ∞ y E[X_t ∣ F_s] = X_s para s ≤ t |
| Precio descontado | S̃_t = S_t / β_t: el precio medido en unidades del numerario |
| Cartera autofinanciada | Cartera cuyos cambios de valor vienen solo de los precios: se recompone sin meter ni sacar dinero |
| Mercado viable | Mercado sin oportunidades de arbitraje |
| Mercado completo | Todo pago se puede replicar con una cartera autofinanciada |

### 2. Arbitraje: definición formal
Hay **oportunidad de arbitraje** si existe una estrategia autofinanciada con valor V₀ = 0 tal que V_T ≥ 0 en todos los estados y P(V_T > 0) > 0.

### 3. El teorema fundamental de valoración
**Versión de tus apuntes de Martingalas (Lamberton y Lapeyre):** un mercado es **viable si y solo si existe una medida P∗ equivalente a P bajo la que los precios descontados de los activos son P∗-martingalas.**

**Versión de tus apuntes de Valoración:** no hay arbitraje ⇔ existe un numerario N con una medida Q asociada tal que, para todo activo S:

**S₀ / N₀ = E_Q[S_T / N_T]**

**Con la cuenta corriente** (N₀ = 1, N_T = e^(rT)): **S₀ = e^(−rT)·E_Q[S_T]**, es decir, E_Q[S_T] = S₀·e^(rT). Es exactamente el precio forward de la réplica de ayer: llegamos al mismo F por dos caminos (réplica y teorema), **sin estimar μ**. Como dicen tus apuntes: *valoración neutral al riesgo y estrategia réplica son dos caras de la misma moneda*.

**Por qué funciona (idea de la demostración en tiempo discreto):** si la estrategia es autofinanciada, el valor descontado de la cartera es V₀ más una "transformada de martingala" (la suma de las posiciones por los cambios de precio descontado). Si los precios descontados son martingalas bajo P∗, la transformada también lo es, así que E∗[Ṽ_T] = V₀. Con V₀ = 0 y Ṽ_T ≥ 0, eso obliga a Ṽ_T = 0 casi seguro: no hay arbitraje. Esta transformada es la versión discreta de la integral estocástica (bloque C).

### 4. Valorar cualquier derivado
Si un pago H en T se puede replicar con una cartera autofinanciada, su precio en t es el valor de esa cartera, y como el valor descontado es martingala:

**V_t = e^(−r(T − t))·E_Q[H ∣ F_t]**, y en particular **V₀ = e^(−rT)·E_Q[H]**.

### 5. El modelo binomial de Cox-Ross-Rubinstein
En cada periodo el precio se multiplica por (1 + b) si sube o por (1 + a) si baja, con **a < r < b** (si no, habría arbitraje: el activo dominaría al depósito o al revés). El tipo por periodo es r.

**Probabilidad neutral al riesgo.** Imponiendo que el precio descontado sea martingala, E∗[S_{n+1}] = (1 + r)·S_n:
- probabilidad de subir: **p∗ = (r − a)/(b − a)**
- probabilidad de bajar: 1 − p∗ = (b − r)/(b − a)

(En tus apuntes la p se define como la probabilidad de 1 + a, la bajada, y por eso allí sale p = (b − r)/(b − a). Es lo mismo.)

**Precio de una call en N periodos** (j = número de subidas):

**C₀ = (1 + r)^(−N) · Σ_{j=0..N} [N! / (j!(N − j)!)] · p∗^j · (1 − p∗)^(N−j) · max(S₀(1 + b)^j(1 + a)^(N−j) − K, 0)**

Cuando el número de periodos tiende a infinito, el árbol se convierte en el browniano geométrico y esta suma en la fórmula de Black-Scholes.

**Ejercicio de tus apuntes (escenario neutral al riesgo).** S₀ = 100, sube un 30 % o baja un 10 %, r = 0, call de strike 110: 100 = 130p + 90(1 − p) ⇒ p = 1/4, y c = (1/4)·20 = 5. Si la opción cotizara a otro precio, habría arbitraje. Es el árbol del gráfico de ayer.

### 6. La call en el mundo neutral al riesgo: P1 y P2
Escribiendo el pago como (S_T − K)·1(S_T > K):

**C₀ = e^(−rT)·E_Q[(S_T − K)⁺] = S₀·P1 − e^(−rT)·K·P2**

- **P2 = E_Q[1(S_T > K)] = Q(S_T > K)**: probabilidad, en la medida neutral al riesgo, de que la call acabe dentro de dinero.
- **P1 = E_Q[(S_T / (S₀·e^(rT)))·1(S_T > K)]**: también una probabilidad de ejercicio, pero en la medida que usa **la propia acción como numerario**.

Esta descomposición vale **para cualquier modelo**; cada modelo da distintos P1 y P2. En Black-Scholes, P1 = Φ(d) y P2 = Φ(d − σ√T), con d = [ln(S₀e^(rT)/K)]/(σ√T) + σ√T/2. Es el tema V4.

> **Qué entra en el examen:** definición de numerario y de arbitraje, el teorema fundamental en sus dos versiones, por qué el precio forward no depende de μ, la probabilidad neutral al riesgo del binomial y la descomposición C = S₀P1 − e^(−rT)KP2.

### Errores típicos
- Decir que bajo Q los precios (sin descontar) son martingalas: lo son los precios **descontados**.
- Olvidar la condición a < r < b del binomial: sin ella hay arbitraje y p∗ saldría fuera de [0, 1].
- Pensar que P1 y P2 son la misma probabilidad: miden lo mismo (acabar dentro de dinero) con numerarios distintos.

### Para ver
- [MIT 18.S096, Lecture 20: Option Price and Probability Duality (en inglés, clase completa)](https://www.youtube.com/watch?v=eG_aRPy1KVE)

### Fórmulas del día
- Teorema fundamental: S₀ / N₀ = E_Q[S_T / N_T]; con la cuenta corriente, S₀ = e^(−rT)·E_Q[S_T]
- Valor de un derivado replicable: V_t = e^(−r(T − t))·E_Q[H ∣ F_t]
- Binomial CRR: p∗ = (r − a)/(b − a), con a < r < b
- Forward con dividendos: F = S₀·e^((r − q)T)
- Call: C₀ = S₀·P1 − e^(−rT)·K·P2

## 3. Preguntas

### Pregunta 1 · Básica
En un binomial de un periodo, la acción sube un 15 % o baja un 5 %, y el tipo por periodo es del 2 %. ¿Cuál es la probabilidad neutral al riesgo de subir? Da la respuesta en %.

Respuesta: 35
Unidad: %
Tolerancia: 2 %
Pista: p∗ = (r − a)/(b − a), con b = 0,15 y a = −0,05.
Solución:
1. r − a = 0,02 − (−0,05) = 0,07.
2. b − a = 0,15 − (−0,05) = 0,20.
3. p∗ = 0,07 / 0,20 = 0,35, es decir, un 35 %.

### Pregunta 2 · Básica
¿Qué significa que Q sea una medida equivalente a P?

- [ ] Que Q y P dan la misma probabilidad a todos los sucesos.
- [x] Que Q y P dan probabilidad cero a los mismos sucesos.
- [ ] Que Q da más probabilidad a los escenarios malos.

Pista: repasa el glosario.
Solución:
1. P(A) = 0 ⇔ Q(A) = 0. Las probabilidades pueden ser distintas, pero lo imposible en una medida es imposible en la otra.

### Pregunta 3 · Básica
Un índice vale 100, r = 3 % y la rentabilidad por dividendo es q = 2 % (las dos en continuo). ¿Cuál es el precio forward a 1 año?

Respuesta: 101,01
Tolerancia: 2 %
Pista: F = S₀·e^((r − q)T).
Solución:
1. r − q = 0,03 − 0,02 = 0,01.
2. F = 100 × e^0,01 = 101,01.
3. Los dividendos los cobra quien tiene el índice, no quien tiene el forward: por eso se restan.

### Pregunta 4 · Avanzada
Nivel máster. Árbol de dos periodos: la acción vale 100 €, en cada periodo sube un 10 % o baja un 10 %, y r = 0. ¿Cuánto vale hoy una call europea con strike 100 € que vence al final del segundo periodo?

Respuesta: 5,25
Unidad: €
Tolerancia: 2 %
Pista: p∗ = (r − a)/(b − a). Calcula los tres precios finales posibles y cuántos caminos llevan a cada uno.
Solución:
1. p∗ = (0 − (−0,10)) / (0,10 − (−0,10)) = 0,5.
2. Precios finales: 121 € (dos subidas, probabilidad 0,25), 99 € (una y una, 0,5) y 81 € (dos bajadas, 0,25).
3. Pagos de la call: 21 €, 0 € y 0 €.
4. C₀ = 0,25 × 21 = 5,25 € (con r = 0 no hay que descontar).

### Pregunta 5 · Avanzada
Nivel máster. Según el teorema fundamental de valoración (versión de Lamberton y Lapeyre), un mercado no tiene arbitraje si y solo si...

- [ ] ...los precios de los activos son martingalas bajo la probabilidad real P.
- [x] ...existe una probabilidad P∗ equivalente a P bajo la que los precios descontados son martingalas.
- [ ] ...todos los activos tienen la misma rentabilidad esperada bajo P.

Pista: fíjate en dos palabras: "equivalente" y "descontados".
Solución:
1. La medida no es la real: es otra, P∗, que debe ser equivalente a P (mismos sucesos imposibles).
2. Lo que es martingala son los precios **descontados** (divididos por el numerario), no los precios a secas.
3. Bajo la probabilidad real, las acciones tienen deriva μ y no son martingalas.

### Pregunta 6 · Avanzada
Nivel máster. En C₀ = S₀·P1 − e^(−rT)·K·P2, ¿qué es P2?

- [ ] La probabilidad real de que la call acabe dentro de dinero.
- [x] La probabilidad, con la medida neutral al riesgo de la cuenta corriente, de que S_T > K.
- [ ] La delta de la call.

Pista: P2 = E_Q[1(S_T > K)].
Solución:
1. P2 = Q(S_T > K): probabilidad de ejercicio con la cuenta corriente como numerario.
2. P1 es también una probabilidad de ejercicio, pero con la acción como numerario.
3. Ninguna es la probabilidad real P. (En Black-Scholes, P1 = Φ(d) coincide con la delta, pero eso es el tema V4.)

## 4. Flashcards
### ¿Qué es un numerario?
Un activo o cartera con precio en t = 0 y valor positivo en todo momento y escenario, en cuyas unidades se expresan los demás precios. Ejemplo: la cuenta corriente β_t = e^(rt).

### Teorema fundamental, versión con numerario.
No hay arbitraje ⇔ existe (N, Q) tal que S₀/N₀ = E_Q[S_T/N_T] para todo activo.

### ¿Qué son dos medidas equivalentes?
Las que dan probabilidad cero a los mismos sucesos: P(A) = 0 ⇔ Q(A) = 0.

### Probabilidad neutral al riesgo de subir en el binomial CRR.
p∗ = (r − a)/(b − a), con a < r < b.

### C₀ = S₀·P1 − e^(−rT)·K·P2: ¿qué son P1 y P2?
P2 = Q(S_T > K), probabilidad de ejercicio con la cuenta corriente como numerario. P1: probabilidad de ejercicio con la acción como numerario. Vale para cualquier modelo.

## 5. Concepto clave
No hay arbitraje si y solo si existe una medida equivalente bajo la que los precios descontados son martingalas. Por eso precio = e^(−rT)·E_Q[pago]. En el binomial, p∗ = (r − a)/(b − a). El precio de una call se descompone en S₀·P1 − e^(−rT)·K·P2, dos probabilidades de ejercicio con numerarios distintos, y eso vale en cualquier modelo.

## 6. Fuentes
- [MIT OpenCourseWare 18.S096: Lecture 20, Option Price and Probability Duality](https://ocw.mit.edu/courses/18-s096-topics-in-mathematics-with-applications-in-finance-fall-2013/resources/lecture-20-option-price-and-probability-duality/)
- [MIT OpenCourseWare 18.S096: Lecture 19, Black-Scholes Formula & Risk-neutral Valuation](https://ocw.mit.edu/courses/18-s096-topics-in-mathematics-with-applications-in-finance-fall-2013/resources/lecture-19-black-scholes-formula-risk-neutral-valuation/)

*Nota: los precios y tipos son inventados y redondos. La teoría resume la sesión 1 del curso y tus apuntes de Martingalas con palabras propias.*
