# Reto Quant · Viernes 11 de diciembre de 2026

## 1. Título y tema
Título: Forwards, calls y puts: lineal frente a no lineal
Tema: Valoración de instrumentos financieros · Forwards, calls y puts
Tiempo: básico 10-15 min · avanzado hasta 20 min

## 2. Teoría
**Qué es un derivado.** Un contrato cuyo valor depende del precio de otro activo, el **subyacente** (una acción, un índice, el CO2...). Se negocian en **mercados organizados** (contratos estándar, con una cámara de compensación en medio, como el CBOE o Eurex) o **OTC**, a medida entre dos partes, normalmente un banco y su cliente.

**Derivados lineales: forwards y futuros.** Un forward es un acuerdo hoy para comprar (o vender) el activo en una fecha futura T a un precio fijado hoy, K. Su pago al vencimiento es **S_T − K**: una línea recta. Si el precio sube 1 €, ganas 1 €; si baja 1 €, pierdes 1 €. El futuro es lo mismo, pero estandarizado y en mercado organizado, con liquidación diaria de pérdidas y ganancias (márgenes).

**Derivados no lineales: opciones.** Una opción da un **derecho**, no una obligación.
- **Call**: derecho a comprar a K. Pago: max(S_T − K, 0).
- **Put**: derecho a vender a K. Pago: max(K − S_T, 0).

El pago tiene un "codo" en K: por un lado la línea es plana, por el otro sube. Ese codo es la no linealidad, y por él el derecho cuesta dinero: la **prima**. Las opciones **europeas** solo se ejercen al vencimiento; las **americanas**, en cualquier momento.

**Beneficio = pago − prima.** El pago se mira al vencimiento; para el beneficio hay que restar lo que pagaste por la opción. (En rigor, la prima se paga hoy y el pago llega en T; para cuentas rápidas lo ignoramos.)

**Moneyness.** Dónde está el precio respecto al strike. Una opción está **dentro de dinero (ITM)** si ejercerla hoy daría un pago positivo, **fuera de dinero (OTM)** si daría cero, y **en el dinero (ATM)** si precio y strike coinciden. Se puede medir con el precio spot o con el forward (ATM spot o ATM forward).

**De qué depende la prima.** Del precio del subyacente (sensibilidad **delta**), del strike, del plazo (**theta**), de la volatilidad (**vega**), del tipo de interés (**rho**) y de los dividendos.

**Paridad put-call.** Al vencimiento, call − put = S_T − K siempre: una call comprada y una put vendida con el mismo strike y plazo dan exactamente un forward. Trayendo esto a hoy:
**C − P = S_0 − K·e^(−rT)** (sin dividendos)
Sirve para sacar el precio de una put a partir de una call, y para detectar arbitrajes.

**Estrategias.** Con opciones se apuesta no solo a la dirección, también a la **volatilidad**. Los **spreads** combinan opciones del mismo tipo (por ejemplo, un *bull call spread*: comprar una call y vender otra de strike más alto). Las **combinaciones** mezclan calls y puts. El **straddle** largo (comprar call y put con el mismo strike) gana si el precio se mueve mucho hacia cualquier lado y pierde si se queda quieto.

**En el mercado de verdad.** Las opciones listadas sobre índices como el S&P 500 o el Eurostoxx 50 son europeas; las de acciones individuales en EE. UU. suelen ser americanas. Los precios de las opciones casi nunca se cotizan en euros, sino en **volatilidad implícita** (lo verás más adelante). Los traders usan la paridad put-call a diario: si call − put se aleja de S − K·e^(−rT) más allá de los costes de operar, alguien la arbitra en segundos. Y en el CO2, muchas empresas compran calls sobre el EUA para poner un techo a lo que pagarán por cumplir.

**Fórmulas del día**
- Pago forward = S_T − K
- Pago call = max(S_T − K, 0); pago put = max(K − S_T, 0)
- Beneficio = pago − prima
- Paridad put-call: C − P = S_0 − K·e^(−rT)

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

## 5. Concepto clave
Un forward tiene un pago lineal (S_T − K); una opción tiene un codo en el strike y por eso cuesta una prima. La paridad put-call une calls, puts y forwards: C − P = S_0 − K·e^(−rT). Combinando opciones se puede apostar a la volatilidad además de a la dirección, como hace el straddle.

## 6. Fuentes
- [CNMV: Qué debe saber de opciones y futuros (guía en español)](https://cnmv.es/DOCPORTAL/Publicaciones/Guias/GUIA_OPCYFUT.PDF)
- [CME Group: Put-Call Parity](https://cmegroup.com/education/courses/introduction-to-options/put-call-parity.html)
- [Options Industry Council: guía rápida de estrategias con opciones (PDF)](https://prd-web.optionseducation.org/getmedia/68305977-b772-41c8-bf1d-3d405725b3cf/options-strategies-quick-guide-2025.pdf)

*Nota: la acción, las primas y el tipo de interés son inventados y redondos. La teoría resume la sesión 1 del curso con palabras propias.*
