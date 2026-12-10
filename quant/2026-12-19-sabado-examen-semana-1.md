# Examen Quant · Sábado 19 de diciembre de 2026

## 1. Título y tema
Título: Examen 1 (V1-V3)
Tema: Valoración de instrumentos financieros · Examen semanal
Tiempo: 15-20 min

## 2. Teoría
Diez preguntas sobre los temas V1 a V3 (del 10 al 17 de diciembre). Primero cinco básicas y después cinco avanzadas. Hazlo como un examen: intenta cada pregunta sin mirar la pista ni los apuntes, y apunta cuántas aciertas a la primera. Ten a mano una calculadora; para la normal no hace falta.

### Chuleta de la semana
Antes de empezar, repasa estas tres ideas con sus gráficos. Si alguna no te suena, vuelve a la teoría del tema en Recursos.

**Tema 1 · El precio como proceso aleatorio.** Browniano geométrico: dS/S = μ·dt + σ·dW. El precio es lognormal, la incertidumbre crece con √T y la mediana queda por debajo de la media por el −σ²/2.

![Recordatorio: la incertidumbre crece con la raíz del tiempo.](quant/img/v1-raiz-del-tiempo.svg)

**Tema 2 · Forwards, calls y puts.** Forward: S_T − K (lineal). Call: max(S_T − K, 0). Put: max(K − S_T, 0). Beneficio = pago − prima. Paridad: C − P = S₀ − K·e^(−rT).

![Recordatorio: pagos de forward, call y put.](quant/img/v2-pagos.svg)

**Tema 3 · Réplica y neutralidad al riesgo.** F = S₀·e^(rT). Arbitraje: coste cero, nunca pierde, a veces gana. Precio = e^(−rT)·E_Q[pago], con q = (S₀ − S_baja)/(S_sube − S_baja) si r = 0.

![Recordatorio: el árbol binomial de un paso.](quant/img/v3-arbol.svg)

### Para repasar en vídeo (opcional)
- [Khan Academy: Put-call parity (en inglés, 4 min)](https://www.youtube.com/watch?v=m4mrd7sHCPM)
- [Patrick Boyle: Pricing options using the binomial tree (en inglés, 10 min)](https://www.youtube.com/watch?v=-m5jabeJJBs)

## 3. Preguntas

### Pregunta 1 · Básica
**Tema 1.** Un índice tiene una volatilidad del 25 % anual. ¿Cuál es la desviación típica de su rendimiento logarítmico a 9 meses? Da la respuesta en %.

Respuesta: 21,65
Unidad: %
Tolerancia: 2 %
Solución:
1. T = 9/12 = 0,75 años; √0,75 = 0,866.
2. 25 % × 0,866 = 21,65 %.

### Pregunta 2 · Básica
**Tema 1.** W es un proceso de Wiener que empieza en 0. ¿Cuál es la varianza de W a los 2 años?

- [x] 2
- [ ] √2
- [ ] 4

Solución:
1. La varianza de un proceso de Wiener es igual al tiempo transcurrido: 2.
2. La desviación típica sería √2.

### Pregunta 3 · Básica
**Tema 3.** Una acción sin dividendos vale 50 € y el tipo libre de riesgo es del 2 % anual (continuo). ¿Cuál es el precio forward justo a 2 años?

Respuesta: 52,04
Unidad: €
Tolerancia: 2 %
Solución:
1. F = S_0·e^(rT) = 50 × e^(0,02 × 2) = 50 × e^0,04.
2. F = 52,04 €.
3. Es lo que cuesta replicarlo: pedir 50 € prestados, comprar la acción y devolver el préstamo con intereses.

### Pregunta 4 · Básica
**Tema 2.** Compras una put con strike 40 € por una prima de 3 €. Al vencimiento la acción vale 33 €. ¿Cuál es tu beneficio neto?

Respuesta: 4
Unidad: €
Tolerancia: 2 %
Solución:
1. Pago de la put: max(40 − 33, 0) = 7 €.
2. Beneficio: 7 − 3 = 4 €.

### Pregunta 5 · Básica
**Tema 2.** Compras una call y vendes una put con el mismo subyacente, strike y vencimiento. ¿A qué equivale tu posición?

- [ ] A un straddle.
- [x] A un forward comprado con precio K.
- [ ] A no tener nada, porque se compensan.

Solución:
1. Al vencimiento: max(S_T − K, 0) − max(K − S_T, 0) = S_T − K.
2. Ese es el pago de un forward comprado. Es la paridad put-call.

### Pregunta 6 · Avanzada
**Tema 1.** Una acción vale 50 €, con μ = 6 % y σ = 30 % anuales. ¿Cuál es la mediana de su precio dentro de 2 años?

Respuesta: 51,52
Unidad: €
Tolerancia: 2 %
Solución:
1. σ²/2 = 0,09 / 2 = 0,045.
2. Deriva corregida: 0,06 − 0,045 = 0,015 al año; en 2 años, 0,03.
3. Mediana: 50 × e^0,03 = 51,52 €.
4. Con una volatilidad alta, la corrección de Itô se come casi toda la deriva.

### Pregunta 7 · Avanzada
**Tema 3.** Una acción vale 80 € y dentro de un periodo puede valer 100 € o 70 €. El tipo de interés es 0. ¿Cuánto vale hoy una put europea con strike 80 € que vence en ese periodo?

Respuesta: 6,67
Unidad: €
Tolerancia: 2 %
Solución:
1. Probabilidad neutral al riesgo de subir: 80 = 100·q + 70·(1 − q), así que q = 10/30 = 1/3.
2. La put paga 0 si sube y 80 − 70 = 10 € si baja.
3. Valor: 10 × (1 − 1/3) = 10 × 2/3 = 6,67 €.

### Pregunta 8 · Avanzada
**Tema 2.** Montas un *bull call spread*: compras una call con strike 100 € por 8 € y vendes una call con strike 110 € por 3 €. Al vencimiento la acción vale 120 €. ¿Cuál es tu beneficio neto?

Respuesta: 5
Unidad: €
Tolerancia: 2 %
Solución:
1. Call comprada: paga 120 − 100 = 20 €.
2. Call vendida: tienes que pagar 120 − 110 = 10 €.
3. Pago neto: 20 − 10 = 10 €. Es el máximo posible: por encima de 110 ya no ganas más.
4. Coste neto: 8 − 3 = 5 €.
5. Beneficio: 10 − 5 = 5 €.

### Pregunta 9 · Avanzada
**Tema 2.** Una acción sin dividendos vale 50 €. El tipo libre de riesgo es del 2 % anual (continuo). Una call con strike 50 € y vencimiento a 6 meses cuesta 4 €. Según la paridad put-call, ¿cuánto vale la put con el mismo strike y plazo?

Respuesta: 3,50
Unidad: €
Tolerancia: 2 %
Solución:
1. P = C − S_0 + K·e^(−rT).
2. K·e^(−rT) = 50 × e^(−0,01) = 49,50 €.
3. P = 4 − 50 + 49,50 = 3,50 €.

### Pregunta 10 · Avanzada
**Tema 2.** Vendes una put con strike 40 € y cobras una prima de 3 €. ¿Cuál es la mayor pérdida posible al vencimiento?

Respuesta: 37
Unidad: €
Tolerancia: 2 %
Solución:
1. El peor caso es que la acción valga 0 €: tienes que comprar a 40 € algo que no vale nada.
2. Pérdida: 40 − 3 = 37 €.
3. Vender opciones da ingresos pequeños y seguros a cambio de pérdidas grandes en los escenarios extremos.

## 4. Flashcards
### ¿Por qué la incertidumbre de un precio crece con √T y no con T?
Porque los cambios del proceso de Wiener son independientes: las varianzas se suman, así que la varianza crece con T y la desviación típica con √T.

### ¿Qué es la corrección de Itô en el browniano geométrico?
El término −σ²/2 en la deriva del logaritmo del precio. Hace que la mediana del precio final quede por debajo de la media.

### Pago de un forward comprado al vencimiento.
S_T − K. Es lineal: gana lo mismo que pierde por cada euro de movimiento.

### Call comprada + put vendida, mismo strike y plazo: ¿qué tienes?
Un forward comprado con precio K. Es la paridad put-call.

### ¿Qué riesgo asume quien vende una put?
Pérdidas grandes si el precio se hunde: como máximo, el strike menos la prima cobrada.

### ¿Qué ganas y qué pierdes con un bull call spread frente a una call sola?
Pagas menos prima porque vendes la call de strike alto, pero tu ganancia queda limitada a la diferencia entre strikes.

### Precio de una opción con la medida neutral al riesgo.
V_0 = e^(−rT)·E_Q[pago]: valor esperado con las probabilidades Q, descontado al tipo libre de riesgo.

## 5. Concepto clave
Esta semana: el precio se modela como un browniano geométrico (lognormal, incertidumbre que crece con √T) y los derivados se dividen en lineales (forwards y futuros) y no lineales (opciones). La paridad put-call conecta los dos mundos, y la réplica da el precio justo: valor esperado con la medida neutral al riesgo, descontado.

## 6. Fuentes
- [CNMV: Qué debe saber de opciones y futuros (guía en español)](https://cnmv.es/DOCPORTAL/Publicaciones/Guias/GUIA_OPCYFUT.PDF)
- [MIT OpenCourseWare 18.S096: Lecture 5, Stochastic Processes I](https://ocw.mit.edu/courses/mathematics/18-s096-topics-in-mathematics-with-applications-in-finance-fall-2013/video-lectures/lecture-5-stochastic-processes-i)
