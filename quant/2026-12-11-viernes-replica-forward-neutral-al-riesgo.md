# Reto Quant · Viernes 11 de diciembre de 2026

## 1. Título y tema
Título: Replicar, no adivinar: arbitraje y valoración neutral al riesgo
Tema: Valoración de instrumentos financieros · Réplica y neutralidad al riesgo
Tiempo: básico 10-15 min · avanzado hasta 20 min

## 2. Teoría
**La idea más importante de la asignatura.** El precio justo de un derivado no se saca de adivinar hacia dónde irá el mercado. Se saca de lo que cuesta **replicarlo**: construir con activos que ya existen una cartera que pague exactamente lo mismo. Si dos cosas pagan lo mismo en todos los escenarios, tienen que costar lo mismo hoy.

**Arbitraje.** Una estrategia que hoy no cuesta nada, que en ningún escenario futuro pierde y que en al menos uno gana. Es "dinero gratis". En un mercado que funciona bien no dura: en cuanto aparece, alguien la aprovecha y los precios se ajustan.

**Réplica estática del forward.** Quieres comprometerte a comprar una acción dentro de T años a un precio K. Puedes fabricar ese mismo pago así (acción sin dividendos):
1. Hoy pides prestado S_0 € y compras una acción. Coste neto hoy: cero.
2. En T entregas la acción (vale S_T) y devuelves el préstamo con intereses: S_0·e^(rT).

Esa cartera paga S_T − S_0·e^(rT): lo mismo que un forward con K = S_0·e^(rT). Por tanto, el precio forward justo es **F = S_0·e^(rT)**. Si alguien cotiza otro precio, hay arbitraje. Es una réplica **estática**: se monta hoy y no se toca. Con las opciones no basta: hay que ir ajustando la cartera (réplica **dinámica**), y eso lo verás con Black-Scholes.

**Numerario.** El "metro" con el que medimos los precios: un activo que siempre vale algo positivo, como la cuenta bancaria, que crece a e^(rt).

**Teorema fundamental de valoración.** No hay arbitraje si y solo si existe una medida de probabilidad Q tal que todos los precios, medidos en unidades del numerario, son martingalas (su valor esperado futuro es su valor de hoy). Con la cuenta bancaria como numerario:
**Precio hoy = e^(−rT) · E_Q[pago en T]**
Es la **valoración neutral al riesgo**: calculas el valor esperado del pago con las probabilidades Q y lo descuentas al tipo libre de riesgo.

**Lo sorprendente.** La deriva real μ desaparece. Con la medida Q, E_Q[S_T] = S_0·e^(rT): el mismo precio forward de antes. No hace falta saber cuánto esperan ganar los inversores. Las probabilidades Q **no son una predicción**: son las que hacen coherentes los precios.

**Un ejemplo en un paso.** Una acción vale 100 y mañana puede valer 130 o 90, con r = 0. La probabilidad neutral al riesgo q de subir cumple 100 = 130·q + 90·(1 − q), así que q = 1/4. Una call con strike 110 paga 20 si sube y 0 si baja: vale 20 × 1/4 = 5.

**En el mercado de verdad.** El forward de un índice descuenta los dividendos y el coste de prestar acciones (repo): F = S_0·e^((r − q)T). En materias primas y en el CO2 se habla de "coste de mantener" (*cost of carry*): el futuro de diciembre del EUA cotiza por encima del contado más o menos por el tipo de interés, porque guardar un derecho no cuesta nada. Los arbitrajes reales casi nunca son gratis: hay costes de operar, márgenes y límites de financiación, y por eso los precios pueden separarse un poco de la teoría (la "base").

**Fórmulas del día**
- Precio forward: F = S_0·e^(rT) (con dividendos a tasa q: S_0·e^((r − q)T))
- Valoración neutral al riesgo: V_0 = e^(−rT)·E_Q[pago]
- Probabilidad neutral al riesgo en un paso (r = 0): q = (S_0 − S_baja) / (S_sube − S_baja)

## 3. Preguntas

### Pregunta 1 · Básica
Una acción sin dividendos vale 100 € y el tipo libre de riesgo es del 3 % anual (compuesto continuo). ¿Cuál es el precio forward justo a 1 año?

Respuesta: 103,05
Unidad: €
Tolerancia: 2 %
Pista: piensa en lo que te cuesta pedir prestado para comprar la acción hoy y devolverlo dentro de un año.
Solución:
1. Réplica: pides 100 € prestados y compras la acción.
2. Dentro de un año devuelves 100 × e^0,03 = 103,05 €.
3. Ese es el precio forward justo: F = 103,05 €.

### Pregunta 2 · Básica
Un banco te ofrece comprarte esa acción dentro de 1 año a 106 € (es decir, puedes vender un forward a 106 €). ¿Qué beneficio sin riesgo sacas por acción si haces el arbitraje?

Respuesta: 2,95
Unidad: €
Tolerancia: 2 %
Pista: vende caro el forward y fabrica tú el forward barato con la réplica.
Solución:
1. Hoy: pides 100 € prestados, compras la acción y vendes el forward a 106 €. Coste neto: cero.
2. Dentro de un año: entregas la acción y cobras 106 €.
3. Devuelves el préstamo: 103,05 €.
4. Beneficio seguro: 106 − 103,05 = 2,95 €, pase lo que pase con la acción.

### Pregunta 3 · Básica
¿Cuál de estas estrategias es un arbitraje?

- [ ] Comprar una acción que crees que va a subir un 20 %.
- [ ] Una estrategia que cuesta 0 hoy y gana 10 € o pierde 5 € con la misma probabilidad.
- [x] Una estrategia que cuesta 0 hoy, nunca pierde y en algún escenario gana.

Pista: la clave es que no haya ningún escenario con pérdidas.
Solución:
1. Un arbitraje cuesta cero, no pierde nunca y gana en al menos un escenario.
2. Ganar de media no basta: la segunda estrategia puede perder 5 €, así que es una apuesta, no un arbitraje.

### Pregunta 4 · Avanzada
Una acción vale 50 € y dentro de un periodo puede valer 60 € o 45 €. El tipo de interés es 0. ¿Cuál es la probabilidad neutral al riesgo de que suba? Da la respuesta en %.

Respuesta: 33,3
Unidad: %
Tolerancia: 2 %
Pista: con r = 0, el precio de hoy tiene que ser el valor esperado de mañana con la probabilidad q.
Solución:
1. Condición: 50 = 60·q + 45·(1 − q).
2. 50 = 45 + 15·q, así que q = 5/15 = 1/3.
3. q = 33,3 %. Fíjate en que no hemos usado ninguna opinión sobre si la acción va a subir.

### Pregunta 5 · Avanzada
Con la misma acción (50 €, que pasa a 60 € o a 45 €, r = 0), ¿cuánto vale hoy una call europea con strike 55 € que vence en ese periodo?

Respuesta: 1,67
Unidad: €
Tolerancia: 2 %
Pista: calcula lo que paga la call en cada escenario y haz el valor esperado con q.
Solución:
1. Si sube a 60: la call paga 60 − 55 = 5 €. Si baja a 45: paga 0.
2. Valor esperado con q = 1/3: 5 × 1/3 + 0 × 2/3 = 1,67 €.
3. Como r = 0, no hay que descontar: la call vale 1,67 €.
4. Comprobación por réplica: compra 1/3 de acción (16,67 €) y pide prestados 15 €. Si sube, tienes 20 − 15 = 5; si baja, 15 − 15 = 0. Pagos idénticos a los de la call, y cuesta 16,67 − 15 = 1,67 €.

## 4. Flashcards
### ¿Qué es un arbitraje?
Una estrategia que hoy cuesta cero, que no pierde en ningún escenario y que gana en al menos uno.

### ¿Cómo se replica un forward sobre una acción sin dividendos?
Pidiendo prestado S_0 para comprar la acción hoy. En T entregas la acción y devuelves S_0·e^(rT). Por eso F = S_0·e^(rT).

### ¿Qué dice el teorema fundamental de valoración?
Que no hay arbitraje si y solo si existe una medida Q con la que los precios medidos en el numerario son martingalas. Con la cuenta bancaria: precio = e^(−rT)·E_Q[pago].

### ¿Por qué no aparece μ en la valoración neutral al riesgo?
Porque el precio sale de replicar, no de prever. Bajo Q todos los activos crecen de media al tipo libre de riesgo.

### ¿Son las probabilidades neutrales al riesgo una predicción del mercado?
No. Son las probabilidades que hacen coherentes los precios. No dicen qué es más probable que pase.

### Réplica estática frente a dinámica.
Estática: se monta hoy y no se toca (un forward). Dinámica: hay que reajustarla todo el tiempo (una opción con Black-Scholes).

## 5. Concepto clave
Un derivado vale lo que cuesta replicarlo. Si no, hay arbitraje. Eso lleva a la valoración neutral al riesgo: precio = valor esperado del pago con la medida Q, descontado al tipo libre de riesgo. La deriva real μ no hace falta, y las probabilidades Q no son predicciones.

## 6. Fuentes
- [MIT OpenCourseWare 18.S096: Lecture 19, Black-Scholes Formula & Risk-neutral Valuation](https://ocw.mit.edu/courses/18-s096-topics-in-mathematics-with-applications-in-finance-fall-2013/resources/lecture-19-black-scholes-formula-risk-neutral-valuation/)
- [MIT OpenCourseWare 18.S096: Lecture 20, Option Price and Probability Duality](https://ocw.mit.edu/courses/18-s096-topics-in-mathematics-with-applications-in-finance-fall-2013/resources/lecture-20-option-price-and-probability-duality/)
- [CNMV: Qué debe saber de opciones y futuros (guía en español)](https://cnmv.es/DOCPORTAL/Publicaciones/Guias/GUIA_OPCYFUT.PDF)

*Nota: los precios y tipos son inventados y redondos. La teoría resume la sesión 1 del curso con palabras propias.*
