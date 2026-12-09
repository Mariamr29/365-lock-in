# Reto Quant · Viernes 11 de diciembre de 2026

## 1. Título y tema
Título: Forwards, calls y puts: lineal frente a no lineal
Tema: Valoración de instrumentos financieros · Forwards, calls y puts
Tiempo: teoría 25-30 min (intuición 15 + nivel máster 15) · básico 10-15 min · avanzado hasta 20 min

## 2. Teoría
> **Cómo está organizado:** la Parte 1 (apartados 1 a 7) da la intuición con gráficos. La Parte 2 (apartados 8 a 13) es el nivel de tus apuntes del máster: notación, demostraciones por arbitraje, cotas de precio, griegas como derivadas y la mariposa que conecta con la densidad neutral al riesgo. Sale de la clase 1 de Valoración.

> **En una frase:** un forward te ata a comprar a un precio fijo (pago en línea recta); una opción te da el derecho, no la obligación (pago con un "codo"). Ese codo es lo que cuesta la prima y lo que hace interesantes, y difíciles, a las opciones.

### PARTE 1 · LA INTUICIÓN

### 1. Qué es un derivado y dónde se negocia
Un derivado es un contrato cuyo valor depende del precio de otro activo, el **subyacente**: una acción, un índice como el S&P 500, un tipo de interés, el gas o el CO2.
- **Mercados organizados:** contratos estándar, con una **cámara de compensación** en medio que garantiza que las dos partes cumplan (CBOE, Eurex, ICE Endex para el CO2).
- **OTC (*over the counter*):** contratos a medida entre dos partes, normalmente un banco y su cliente. Más flexibles, pero con riesgo de que la otra parte no pague (riesgo de contrapartida, que verás en Riesgo de crédito con el CVA).

### 2. Derivados lineales: forwards y futuros
Un **forward** es un acuerdo hoy para comprar (o vender) el activo en una fecha T a un precio K fijado hoy. Pago al vencimiento del comprador: **S_T − K**.
- Si al vencimiento el activo vale 10 € más que K, ganas 10 €; si vale 10 € menos, pierdes 10 €. Es simétrico y lineal.
- Hoy no cuesta nada entrar: el K se elige para que el contrato valga cero (verás cómo mañana).

Un **futuro** es lo mismo pero estandarizado y en mercado organizado, con **liquidación diaria**: cada día se pagan las pérdidas y ganancias a través de los márgenes, así que el riesgo de impago casi desaparece.

### 3. Derivados no lineales: calls y puts
- **Call:** derecho a **comprar** a K. Pago: **max(S_T − K, 0)**.
- **Put:** derecho a **vender** a K. Pago: **max(K − S_T, 0)**.

![Pago al vencimiento de un forward, una call y una put, todos con K = 100 €. El forward es una recta; la call y la put tienen un codo en el strike.](quant/img/v2-pagos.svg)

Como nunca pagan negativo, quien las compra tiene que pagar algo a cambio: la **prima**. Las opciones **europeas** solo se ejercen al vencimiento; las **americanas**, en cualquier momento (las verás en el bloque D).

**Beneficio = pago − prima.** En rigor la prima se paga hoy y el pago llega en T, así que habría que llevarla a la misma fecha con el tipo de interés; para cuentas rápidas lo ignoramos.

### 4. Moneyness: dónde está el precio respecto al strike
| | Call (strike 100) | Put (strike 100) |
|---|---|---|
| Acción a 110 | Dentro de dinero (ITM) | Fuera de dinero (OTM) |
| Acción a 100 | En el dinero (ATM) | En el dinero (ATM) |
| Acción a 90 | Fuera de dinero (OTM) | Dentro de dinero (ITM) |

ITM significa que ejercerla hoy daría un pago positivo. Se puede medir con el precio de contado (ATM *spot*) o con el precio forward (ATM *forward*); los traders de opciones suelen usar el forward.

### 5. De qué depende la prima (las griegas, de un vistazo)
| Factor | Sensibilidad | Efecto en una call |
|---|---|---|
| Precio del subyacente | Delta | Sube si sube el precio |
| Tiempo a vencimiento | Theta | Normalmente pierde valor cada día que pasa |
| Volatilidad | Vega | Sube si sube la volatilidad |
| Tipo de interés | Rho | Sube si suben los tipos |
| Dividendos | | Baja si suben los dividendos |

Las verás a fondo el martes 15, con Black-Scholes.

### 6. Paridad put-call
Al vencimiento, una call comprada más una put vendida (mismo strike y plazo) pagan siempre **S_T − K**: exactamente un forward.

![Call comprada más put vendida: la suma de los dos pagos es la recta de un forward.](quant/img/v2-paridad.svg)

Si pagan lo mismo al final, tienen que valer lo mismo hoy. Sin dividendos:

**C − P = S₀ − K·e^(−rT)**

Sirve para sacar el precio de una put a partir de una call y para detectar errores de precio (arbitrajes).

### 7. Estrategias: apostar a la volatilidad
Con opciones no solo apuestas a si el precio sube o baja, sino a **cuánto se mueve**.
- **Spreads:** opciones del mismo tipo. *Bull call spread*: compras una call y vendes otra de strike más alto; abaratas la prima a cambio de limitar la ganancia.
- **Combinaciones:** calls y puts juntas. El **straddle largo** compra una call y una put con el mismo strike.

![Beneficio de un straddle largo con strike 100 € y primas de 15 €: pierde como máximo 15 € y gana si el precio sale de la zona entre 85 € y 115 €.](quant/img/v2-straddle.svg)

### PARTE 2 · NIVEL MÁSTER: LO QUE DICEN TUS APUNTES

### 8. Notación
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

### 9. Pagos y la paridad put-call, demostrada
**Identidad de pagos.** Para cualquier S_T: max(S_T − K, 0) − max(K − S_T, 0) = max(S_T − K, 0) + min(S_T − K, 0) = **S_T − K**.
Es decir: *pago call europea = pago put europea + pago forward*.

**De los pagos a los precios (por arbitraje).** Compara dos carteras:
- Cartera A: una call comprada y K·e^(−rT) en un depósito. En T vale max(S_T − K, 0) + K = **max(S_T, K)**.
- Cartera B: una put comprada y una acción. En T vale max(K − S_T, 0) + S_T = **max(S_T, K)**.

Valen lo mismo en todos los escenarios, así que tienen que valer lo mismo hoy (si no, compras la barata, vendes la cara y ganas sin riesgo):

**C₀ + K·e^(−rT) = P₀ + S₀**, o C₀ − P₀ = S₀ − K·P(0, T). Con dividendos a tasa q: C₀ − P₀ = S₀·e^(−qT) − K·e^(−rT).

**Paridad para digitales.** Una call digital paga 1 si S_T > K; una put digital, 1 si S_T ≤ K. Juntas pagan 1 siempre: **CD + PD = cupón** = P(0, T) hoy.

### 10. Cotas de precio por no arbitraje
Sin dividendos, para una call y una put europeas:
- **max(S₀ − K·e^(−rT), 0) ≤ C₀ ≤ S₀.** Arriba: la call nunca paga más que la acción. Abajo: la cartera A vale al menos lo que una acción (max(S_T, K) ≥ S_T), así que C₀ + K·e^(−rT) ≥ S₀; y C₀ ≥ 0 porque el pago nunca es negativo.
- **max(K·e^(−rT) − S₀, 0) ≤ P₀ ≤ K·e^(−rT).** La put como mucho paga K.

Si un precio de mercado rompe una cota, hay arbitraje. Es la primera comprobación que hace cualquier sistema de precios.

### 11. Factores de riesgo: las griegas como derivadas parciales
Si V es el precio de la opción:

| Griega | Definición | Qué mide |
|---|---|---|
| Delta, Δ | ∂V/∂S | Cuánto cambia V si el subyacente sube 1 € |
| Gamma, Γ | ∂²V/∂S² | Cuánto cambia la delta; la curvatura del "codo" |
| Theta, Θ | ∂V/∂t | Cuánto cambia V al pasar el tiempo (con el resto igual) |
| Vega, ν | ∂V/∂σ | Sensibilidad a la volatilidad |
| Rho, ρ | ∂V/∂r | Sensibilidad al tipo de interés |

Un **forward** tiene Δ = 1 (o e^(−qT) con dividendos) y Γ = 0: por eso es lineal. Una **opción** tiene Γ > 0 si está comprada: esa curvatura es lo que diferencia "lineal" de "no lineal" en lenguaje de riesgos, y lo que hará que en Riesgo de mercado necesites la aproximación delta-gamma.

### 12. Réplica estática frente a réplica dinámica
El valor de un derivado es el **coste de replicar su pago**.
- **Réplica estática:** se monta una cartera al principio y no se toca hasta el vencimiento. Ejemplo: el forward (tema de mañana), o la paridad put-call. Solo es posible para unos pocos productos y bajo ciertos supuestos (por ejemplo, tipos deterministas).
- **Réplica dinámica:** hay que reequilibrar la cartera de forma continua. Es el caso general de las opciones, y la base de Black-Scholes (tema V5, martes 15).

### 13. Estrategias, con su definición formal
- **Spreads:** posiciones en dos o más opciones **del mismo tipo** (por ejemplo, solo calls). *Bull call spread*: +C(K₁) − C(K₂) con K₁ < K₂; pago acotado entre 0 y K₂ − K₁.
- **Combinaciones:** calls y puts **del mismo subyacente**. *Straddle*: +C(K) + P(K). *Strangle*: +P(K₁) + C(K₂) con K₁ < K₂, más barato pero necesita un movimiento mayor.
- **Mariposa (butterfly):** compras una call de strike K − ΔK, otra de K + ΔK y vendes dos de strike K. Su pago es un "triángulo" con pico en K. En tus apuntes es importante por dos razones:
  1. Su precio debe ser **≥ 0** (paga siempre algo ≥ 0), lo que obliga a que el precio de la call sea **convexo en el strike**: ∂²C/∂K² ≥ 0. Si no, hay arbitraje.
  2. Dividida por ΔK² y con ΔK → 0, la mariposa da la **densidad neutral al riesgo** del subyacente (Breeden y Litzenberger, 1978): φ_Q(K) = e^(rT)·∂²C/∂K². Lo verás en el tema V7.

> **Qué entra en el examen de Valoración de este bloque:** la identidad de pagos y la paridad (también la digital), moneyness spot y forward, los factores de riesgo con sus griegas, la diferencia entre réplica estática y dinámica, y spreads frente a combinaciones.

### PARTE 3 · PRÁCTICA

### Ejemplo resuelto paso a paso
Straddle con strike 100: call por 9 € y put por 6 €. ¿Qué pasa si al vencimiento la acción vale 75 €?
1. Call: max(75 − 100, 0) = 0.
2. Put: max(100 − 75, 0) = 25 €.
3. Pagos totales: 25 €. Primas: 15 €.
4. Beneficio: 25 − 15 = 10 €. La acción ha caído un 25 % y el straddle gana: no importa la dirección, importa el tamaño del movimiento.

### En el mercado de verdad
- Las opciones sobre índices (S&P 500, Eurostoxx 50) son europeas; las de acciones individuales en EE. UU. suelen ser americanas.
- Los precios de las opciones casi nunca se dan en euros sino en **volatilidad implícita**: la σ que, metida en Black-Scholes, da el precio de mercado.
- Los *market makers* usan la paridad put-call constantemente: si call − put se separa de S − K·e^(−rT) más que los costes de operar, la cierran en segundos.
- En energía y clima, las eléctricas, la industria y las aerolíneas compran **calls sobre el EUA** para poner un techo al coste de cumplir, o montan **collares** (call comprada y put vendida) para que la cobertura salga casi gratis. Lo verás con números en el reto puente del domingo.

### Errores típicos
- Confundir pago con beneficio: olvidar restar la prima.
- Pensar que vender opciones es "dinero fácil". Cobras una prima pequeña y segura, pero puedes perder mucho en escenarios extremos.
- Decir que una put con el precio por debajo del strike está "fuera de dinero". Está dentro: ejercerla hoy paga.

### Para ver
- [Khan Academy: Put-call parity (en inglés, 4 min)](https://www.youtube.com/watch?v=m4mrd7sHCPM)
- [Khan Academy: Call option as leverage (en inglés)](https://www.youtube.com/watch?v=N8h45mDI80s)
- [Patrick Boyle: Volatility trading with call and put options (en inglés, 17 min; straddles y strangles)](https://www.youtube.com/watch?v=fdothdFa5TU)

### Fórmulas del día
- Pago forward = S_T − K
- Pago call = max(S_T − K, 0); pago put = max(K − S_T, 0)
- Beneficio = pago − prima
- Paridad put-call: C − P = S₀ − K·e^(−rT)
- Puntos de equilibrio de un straddle: K − primas y K + primas

## 3. Preguntas

### Pregunta 1 · Básica
Compras una call europea sobre una acción con strike 100 € y vencimiento a 1 año. Pagas una prima de 9 €. Al vencimiento la acción vale 112 €. ¿Cuál es tu beneficio neto?

Respuesta: 3
Unidad: €
Tolerancia: 2 %
Pista: primero el pago de la call, luego resta la prima.
Solución:
1. Pago: max(112 − 100, 0) = 12 €.
2. Beneficio: 12 − 9 = 3 €.
3. Fíjate en que la acción tiene que subir más de 9 € (hasta 109) solo para recuperar la prima.

### Pregunta 2 · Básica
Ahora además compras una put con el mismo strike (100 €) y vencimiento, por 6 €. Tienes un straddle largo. Si al vencimiento la acción vale 112 €, ¿cuál es el beneficio neto del straddle?

Respuesta: -3
Unidad: €
Tolerancia: 2 %
Pista: la put vence fuera de dinero. Suma los pagos y resta las dos primas.
Solución:
1. Pago de la call: 12 €. Pago de la put: max(100 − 112, 0) = 0 €.
2. Primas pagadas: 9 + 6 = 15 €.
3. Beneficio: 12 − 15 = −3 €.
4. La acción se ha movido un 12 %, pero no lo bastante para pagar las dos primas.

### Pregunta 3 · Básica
Una acción vale 90 €. ¿Cómo está una put con strike 100 €?

- [ ] Fuera de dinero (OTM), porque el precio está por debajo del strike.
- [x] Dentro de dinero (ITM), porque ejercerla hoy pagaría 10 €.
- [ ] En el dinero (ATM).

Pista: piensa en la definición que has visto en la teoría.
Solución:
1. La put da derecho a vender a 100 algo que vale 90, así que hoy pagaría 10 €. Para una call con ese strike sería al revés: estaría fuera de dinero.

### Pregunta 4 · Avanzada
Con el mismo straddle (primas totales 15 €, strike 100 €), ¿por debajo de qué precio de la acción al vencimiento empiezas a ganar dinero?

Respuesta: 85
Unidad: €
Tolerancia: 2 %
Pista: por debajo de 100 solo paga la put. ¿Cuánto tiene que pagar para cubrir 15 €?
Solución:
1. Por debajo de 100 la call vale 0 y la put paga 100 − S_T.
2. Ganas cuando 100 − S_T > 15, es decir, cuando S_T < 85.
3. El otro punto de equilibrio está en 100 + 15 = 115.
4. El straddle es una apuesta a que el precio se moverá más de un 15 % en cualquier dirección: una apuesta a la volatilidad, no a la dirección.

### Pregunta 5 · Avanzada
La acción vale hoy 100 €, no paga dividendos y el tipo de interés libre de riesgo es del 3 % anual (compuesto continuo). La put (strike 100 €, 1 año) cuesta 6 €. Según la paridad put-call, ¿cuánto debería costar la call?

Respuesta: 8,96
Unidad: €
Tolerancia: 2 %
Pista: C = P + S_0 − K·e^(−rT).
Solución:
1. Valor actual del strike: 100 × e^(−0,03) = 97,04 €.
2. S_0 − K·e^(−rT) = 100 − 97,04 = 2,96 €.
3. C = 6 + 2,96 = 8,96 €.
4. En la pregunta 1 pagaste 9 €, solo 4 céntimos más. Esa diferencia es menor que los costes de operar, así que no hay arbitraje real.

### Pregunta 6 · Avanzada
Nivel máster. Una acción sin dividendos vale 50 €, r = 5 % (continuo) y T = 1 año. ¿Cuál es el precio mínimo que puede tener una call europea con strike 45 € sin que haya arbitraje?

Respuesta: 7,19
Unidad: €
Tolerancia: 2 %
Pista: la cota inferior es max(S₀ − K·e^(−rT), 0).
Solución:
1. K·e^(−rT) = 45 × e^(−0,05) = 42,81 €.
2. S₀ − K·e^(−rT) = 50 − 42,81 = 7,19 €.
3. Si la call cotizara por debajo, comprarías la call, venderías la acción e invertirías el resto: ganarías sin riesgo.

### Pregunta 7 · Avanzada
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
### ¿Qué diferencia un forward de un futuro?
Los dos fijan hoy el precio de una compra futura. El forward es OTC y a medida; el futuro está estandarizado, cotiza en un mercado organizado y liquida pérdidas y ganancias cada día.

### Pago al vencimiento de una call y de una put con strike K.
Call: max(S_T − K, 0). Put: max(K − S_T, 0).

### Acción a 50 €. Call con strike 45 €: ¿ITM, ATM u OTM?
ITM (dentro de dinero): ejercerla hoy pagaría 5 €.

### Escribe la paridad put-call (sin dividendos).
C − P = S_0 − K·e^(−rT). Call comprada + put vendida = forward.

### ¿A qué apuesta quien compra un straddle?
A que el precio se moverá mucho, en cualquier dirección. Es una apuesta a la volatilidad.

### Straddle con strike 50 € y primas totales de 4 €. ¿Puntos de equilibrio?
46 € y 54 €.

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

## 5. Concepto clave
Un forward tiene un pago lineal (S_T − K); una opción tiene un codo en el strike y por eso cuesta una prima. La paridad put-call une calls, puts y forwards: C − P = S_0 − K·e^(−rT). Combinando opciones se puede apostar a la volatilidad además de a la dirección, como hace el straddle.

## 6. Fuentes
- [CNMV: Qué debe saber de opciones y futuros (guía en español)](https://cnmv.es/DOCPORTAL/Publicaciones/Guias/GUIA_OPCYFUT.PDF)
- [CME Group: Put-Call Parity](https://cmegroup.com/education/courses/introduction-to-options/put-call-parity.html)
- [Options Industry Council: guía rápida de estrategias con opciones (PDF)](https://prd-web.optionseducation.org/getmedia/68305977-b772-41c8-bf1d-3d405725b3cf/options-strategies-quick-guide-2025.pdf)

*Nota: la acción, las primas y el tipo de interés son inventados y redondos. La teoría resume la sesión 1 del curso con palabras propias.*
