# Reto Quant · Sábado 12 de diciembre de 2026

## 1. Título y tema
Título: Replicar, no adivinar: arbitraje y valoración neutral al riesgo
Tema: Valoración de instrumentos financieros · Réplica y neutralidad al riesgo
Tiempo: teoría 30 min (intuición 15 + nivel máster 15) · básico 10-15 min · avanzado hasta 20 min

## 2. Teoría
> **Cómo está organizado:** la Parte 1 (apartados 1 a 6) da la intuición. La Parte 2 (apartados 7 a 12) es el nivel de tus apuntes: definiciones formales de numerario, medida equivalente, martingala, cartera autofinanciada y mercado viable; el teorema fundamental; el modelo binomial de Cox-Ross-Rubinstein y la descomposición del precio de una call en P1 y P2. Sale de la clase 1 de Valoración y del tema de Martingalas (apartado 5, martingalas y mercados financieros).

> **En una frase:** un derivado vale lo que cuesta fabricarlo con activos que ya existen. Si no, alguien gana dinero sin riesgo. De esa idea sale el método con el que se valoran todos los derivados: el valor esperado con la "medida neutral al riesgo", descontado.

### PARTE 1 · LA INTUICIÓN

### 1. Replicar, no adivinar
Imagina que te preguntan cuánto vale hoy un contrato que te obliga a comprar una acción dentro de un año. La tentación es intentar adivinar el precio dentro de un año. La respuesta correcta es otra: **¿cuánto me cuesta fabricar yo mismo ese contrato?** Si dos cosas pagan lo mismo en todos los escenarios futuros, tienen que costar lo mismo hoy. Esa es la **ley del precio único**, y es el corazón de la asignatura.

### 2. Arbitraje
Un **arbitraje** es una estrategia que:
1. hoy no cuesta nada,
2. no pierde dinero en ningún escenario futuro,
3. y gana en al menos uno.

Es "dinero gratis", y en un mercado que funciona bien no dura: en cuanto aparece, alguien lo aprovecha y los precios se ajustan. Por eso exigimos que los precios de los modelos **no permitan arbitraje**.

### 3. Réplica estática del forward
Un forward con precio F paga al comprador S_T − F en la fecha T. Podemos fabricar ese pago (acción sin dividendos, tipo r continuo):

![Flujos de la réplica: pedir prestado 100 €, comprar la acción y vender el forward. Hoy no cuesta nada; al vencimiento el resultado es seguro, F − 103,05 €.](quant/img/v3-replica-forward.svg)

Como el resultado final es seguro y hoy no pusiste dinero, tiene que ser cero. Por tanto:

**F = S₀·e^(rT)**

Si el mercado cotiza un F mayor, vendes el forward y fabricas uno barato (*cash and carry*). Si cotiza uno menor, haces lo contrario. Es una réplica **estática**: se monta hoy y no se toca hasta el final. Con las opciones no basta con eso: hay que ir ajustando la cartera continuamente (réplica **dinámica**), y eso es Black-Scholes, el lunes.

### 4. Numerario y teorema fundamental de valoración
Un **numerario** es el "metro" con el que medimos precios: un activo que siempre vale algo positivo. El más usado es la **cuenta bancaria**, que crece a e^(rt).

El **teorema fundamental de valoración** dice: *no hay arbitraje si y solo si existe una medida de probabilidad Q con la que todos los precios, medidos en unidades del numerario, son martingalas*. Una martingala es un "juego justo": su valor esperado mañana es su valor de hoy (lo estudiarás a fondo en el bloque de cálculo estocástico).

Traducido a algo que se puede usar:

**Precio hoy = e^(−rT) · E_Q[pago en T]**

Es la **valoración neutral al riesgo**: calculas el valor esperado del pago con las probabilidades Q y lo descuentas al tipo libre de riesgo.

### 5. Lo sorprendente: la deriva real desaparece
Con la medida Q, todos los activos crecen de media al tipo libre de riesgo: E_Q[S_T] = S₀·e^(rT), el mismo precio forward de la réplica. **No hace falta saber cuánto esperan ganar los inversores (μ)**. Las probabilidades Q no son una predicción del futuro: son las que hacen coherentes los precios de hoy. Un banco puede valorar una opción sin tener ninguna opinión sobre si el mercado va a subir.

### 6. Un ejemplo en un paso: el árbol binomial
![Árbol de un paso: la acción pasa de 100 € a 130 € o a 90 €. Con r = 0, la probabilidad neutral al riesgo de subir es 1/4 y la call de strike 110 vale 5 €.](quant/img/v3-arbol.svg)

¿Por qué q = 1/4 si "parece" que debería ser 1/2? Porque q no es la probabilidad real: es la única que hace que el precio de hoy (100) sea el valor esperado del de mañana. Y se puede comprobar con una réplica: compra 1/2 acción (50 €) y pide prestados 45 €. Si sube, tienes 65 − 45 = 20; si baja, 45 − 45 = 0. Es exactamente el pago de la call, y cuesta 50 − 45 = **5 €**. Las dos vías dan lo mismo: valorar con Q **es** replicar.

### PARTE 2 · NIVEL MÁSTER: LO QUE DICEN TUS APUNTES

### 7. Glosario
| Concepto | Definición |
|---|---|
| Numerario N | Activo (o cartera) con precio en t = 0 y valor **positivo en todo t y en todo escenario**, en cuyas unidades se expresan los demás precios |
| Cuenta corriente β | El numerario más usado: β₀ = 1, β_t = e^(rt) |
| P | Probabilidad real (la del mundo, la que usa Riesgos) |
| Q (o P*) | Medida neutral al riesgo asociada al numerario β |
| Medidas equivalentes | P y Q son equivalentes si dan probabilidad cero a los mismos sucesos: P(A) = 0 ⇔ Q(A) = 0. Q no inventa escenarios imposibles ni elimina posibles |
| Martingala | Proceso adaptado {X_t} con E[∣X_t∣] < ∞ y E[X_t ∣ F_s] = X_s para s ≤ t |
| Precio descontado | S̃_t = S_t / β_t: el precio medido en unidades del numerario |
| Cartera autofinanciada | Cartera cuyos cambios de valor vienen solo de los precios: se recompone sin meter ni sacar dinero |
| Mercado viable | Mercado sin oportunidades de arbitraje |
| Mercado completo | Todo pago se puede replicar con una cartera autofinanciada |

### 8. Arbitraje: definición formal
Hay **oportunidad de arbitraje** si existe una estrategia autofinanciada con valor V₀ = 0 tal que V_T ≥ 0 en todos los estados y P(V_T > 0) > 0.

### 9. El teorema fundamental de valoración
**Versión de tus apuntes de Martingalas (Lamberton y Lapeyre):** un mercado es **viable si y solo si existe una medida P* equivalente a P bajo la que los precios descontados de los activos son P*-martingalas.**

**Versión de tus apuntes de Valoración:** no hay arbitraje ⇔ existe un numerario N con una medida Q asociada tal que, para todo activo S:

**S₀ / N₀ = E_Q[S_T / N_T]**

**Con la cuenta corriente** (N₀ = 1, N_T = e^(rT)): **S₀ = e^(−rT)·E_Q[S_T]**, es decir, E_Q[S_T] = S₀·e^(rT). Es exactamente el precio forward de la réplica del apartado 3: llegamos al mismo F por dos caminos (réplica y teorema), **sin estimar μ**. Como dicen tus apuntes: *valoración neutral al riesgo y estrategia réplica son dos caras de la misma moneda*.

**Por qué funciona (idea de la demostración en tiempo discreto):** si la estrategia es autofinanciada, el valor descontado de la cartera es V₀ más una "transformada de martingala" (la suma de las posiciones por los cambios de precio descontado). Si los precios descontados son martingalas bajo P*, la transformada también lo es, así que E\*[Ṽ_T] = V₀. Con V₀ = 0 y Ṽ_T ≥ 0, eso obliga a Ṽ_T = 0 casi seguro: no hay arbitraje. Esta transformada es la versión discreta de la integral estocástica (bloque C).

### 10. Valorar cualquier derivado
Si un pago H en T se puede replicar con una cartera autofinanciada, su precio en t es el valor de esa cartera, y como el valor descontado es martingala:

**V_t = e^(−r(T − t))·E_Q[H ∣ F_t]**, y en particular **V₀ = e^(−rT)·E_Q[H]**.

### 11. El modelo binomial de Cox-Ross-Rubinstein
En cada periodo el precio se multiplica por (1 + b) si sube o por (1 + a) si baja, con **a < r < b** (si no, habría arbitraje: el activo dominaría al depósito o al revés). El tipo por periodo es r.

**Probabilidad neutral al riesgo.** Imponiendo que el precio descontado sea martingala, E\*[S_{n+1}] = (1 + r)·S_n:
- probabilidad de subir: **p* = (r − a)/(b − a)**
- probabilidad de bajar: 1 − p* = (b − r)/(b − a)

(En tus apuntes la p se define como la probabilidad de 1 + a, la bajada, y por eso allí sale p = (b − r)/(b − a). Es lo mismo.)

**Precio de una call en N periodos** (j = número de subidas):

**C₀ = (1 + r)^(−N) · Σ_{j=0..N} [N! / (j!(N − j)!)] · p*^j · (1 − p*)^(N−j) · max(S₀(1 + b)^j(1 + a)^(N−j) − K, 0)**

Cuando el número de periodos tiende a infinito, el árbol se convierte en el browniano geométrico y esta suma en la fórmula de Black-Scholes.

**Ejercicio de tus apuntes (escenario neutral al riesgo).** S₀ = 100, sube un 30 % o baja un 10 %, r = 0, call de strike 110: 100 = 130p + 90(1 − p) ⇒ p = 1/4, y c = (1/4)·20 = 5. Si la opción cotizara a otro precio, habría arbitraje. Es el árbol del gráfico de la Parte 1.

### 12. La call en el mundo neutral al riesgo: P1 y P2
Escribiendo el pago como (S_T − K)·1(S_T > K):

**C₀ = e^(−rT)·E_Q[(S_T − K)⁺] = S₀·P1 − e^(−rT)·K·P2**

- **P2 = E_Q[1(S_T > K)] = Q(S_T > K)**: probabilidad, en la medida neutral al riesgo, de que la call acabe dentro de dinero.
- **P1 = E_Q[(S_T / (S₀·e^(rT)))·1(S_T > K)]**: también una probabilidad de ejercicio, pero en la medida que usa **la propia acción como numerario**.

Esta descomposición vale **para cualquier modelo**; cada modelo da distintos P1 y P2. En Black-Scholes, P1 = Φ(d) y P2 = Φ(d − σ√T), con d = [ln(S₀e^(rT)/K)]/(σ√T) + σ√T/2. Es el tema del lunes.

> **Qué entra en el examen:** definición de numerario y de arbitraje, el teorema fundamental en sus dos versiones, por qué el precio forward no depende de μ, la probabilidad neutral al riesgo del binomial y la descomposición C = S₀P1 − e^(−rT)KP2.

### PARTE 3 · PRÁCTICA

### Ejemplo resuelto paso a paso
Una acción vale 40 €, r = 5 % anual y el plazo es de 3 meses. ¿Precio forward justo? ¿Y si el mercado cotiza 43 €?
1. F = 40 × e^(0,05 × 0,25) = 40 × 1,01258 = 40,50 €.
2. El mercado cotiza 43 €: el forward está caro. Lo vendes.
3. Hoy pides 40 € prestados y compras la acción.
4. En 3 meses entregas la acción, cobras 43 € y devuelves 40,50 €.
5. Beneficio seguro: 2,50 € por acción. (Es el mismo ejemplo del vídeo de Patrick Boyle, que lo hace en dólares.)

### En el mercado de verdad
- **Dividendos y repo.** El forward de un índice descuenta los dividendos esperados y el coste de prestar las acciones: F = S₀·e^((r − q)T). Los bancos tienen mesas enteras dedicadas a estimar dividendos y tipos de repo.
- **Cost of carry en materias primas.** En el petróleo o el gas, guardar el producto cuesta (almacenamiento) y a veces tenerlo da un beneficio (*convenience yield*). En el **CO2**, guardar un derecho no cuesta nada, así que el futuro de diciembre del EUA cotiza más o menos al contado más los intereses. Cuando se separa, los traders lo arbitran.
- **Los arbitrajes reales no son gratis.** Hay costes de operar, márgenes, límites de financiación y de balance. Por eso los precios pueden separarse un poco de la teoría (la "base"), y a veces mucho en crisis, como en marzo de 2020.
- **Q frente a P en un trabajo real.** Valoración y trading usan Q (precios coherentes). Riesgos usa la medida real P (qué puede pasar de verdad para calcular el VaR). Confundirlas es un error clásico en entrevistas.

### Errores típicos
- Pensar que q es la probabilidad real de que suba.
- Olvidar descontar el valor esperado al tipo libre de riesgo.
- Llamar arbitraje a una estrategia que "gana de media": si puede perder en algún escenario, es una apuesta.

### Para ver
- [Patrick Boyle: Pricing Financial Futures, parte 1 (en inglés, 13 min; arbitraje y F = S₀·e^(rT))](https://www.youtube.com/watch?v=zSiAiF6lvGk)
- [Patrick Boyle: Pricing options using the binomial tree, risk-neutral valuation (en inglés, 10 min)](https://www.youtube.com/watch?v=-m5jabeJJBs)
- [MIT 18.S096, Lecture 20: Option Price and Probability Duality (en inglés, clase completa)](https://www.youtube.com/watch?v=eG_aRPy1KVE)

### Fórmulas del día
- Precio forward: F = S₀·e^(rT); con dividendos a tasa q: F = S₀·e^((r − q)T)
- Valoración neutral al riesgo: V₀ = e^(−rT)·E_Q[pago]
- Probabilidad neutral al riesgo en un paso (r = 0): q = (S₀ − S_baja) / (S_sube − S_baja)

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

### Pregunta 6 · Avanzada
Nivel máster. Árbol de dos periodos: la acción vale 100 €, en cada periodo sube un 10 % o baja un 10 %, y r = 0. ¿Cuánto vale hoy una call europea con strike 100 € que vence al final del segundo periodo?

Respuesta: 5,25
Unidad: €
Tolerancia: 2 %
Pista: p* = (r − a)/(b − a). Calcula los tres precios finales posibles y cuántos caminos llevan a cada uno.
Solución:
1. p* = (0 − (−0,10)) / (0,10 − (−0,10)) = 0,5.
2. Precios finales: 121 € (dos subidas, probabilidad 0,25), 99 € (una y una, 0,5) y 81 € (dos bajadas, 0,25).
3. Pagos de la call: 21 €, 0 € y 0 €.
4. C₀ = 0,25 × 21 = 5,25 € (con r = 0 no hay que descontar).

### Pregunta 7 · Avanzada
Nivel máster. Según el teorema fundamental de valoración (versión de Lamberton y Lapeyre), un mercado no tiene arbitraje si y solo si...

- [ ] ...los precios de los activos son martingalas bajo la probabilidad real P.
- [x] ...existe una probabilidad P* equivalente a P bajo la que los precios descontados son martingalas.
- [ ] ...todos los activos tienen la misma rentabilidad esperada bajo P.

Pista: fíjate en dos palabras: "equivalente" y "descontados".
Solución:
1. La medida no es la real: es otra, P*, que debe ser equivalente a P (mismos sucesos imposibles).
2. Lo que es martingala son los precios **descontados** (divididos por el numerario), no los precios a secas.
3. Bajo la probabilidad real, las acciones tienen deriva μ y no son martingalas.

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

### ¿Qué es un numerario?
Un activo o cartera con precio en t = 0 y valor positivo en todo momento y escenario, en cuyas unidades se expresan los demás precios. Ejemplo: la cuenta corriente β_t = e^(rt).

### Teorema fundamental, versión con numerario.
No hay arbitraje ⇔ existe (N, Q) tal que S₀/N₀ = E_Q[S_T/N_T] para todo activo.

### ¿Qué son dos medidas equivalentes?
Las que dan probabilidad cero a los mismos sucesos: P(A) = 0 ⇔ Q(A) = 0.

### Probabilidad neutral al riesgo de subir en el binomial CRR.
p* = (r − a)/(b − a), con a < r < b.

### C₀ = S₀·P1 − e^(−rT)·K·P2: ¿qué son P1 y P2?
P2 = Q(S_T > K), probabilidad de ejercicio con la cuenta corriente como numerario. P1: probabilidad de ejercicio con la acción como numerario. Vale para cualquier modelo.

## 5. Concepto clave
Un derivado vale lo que cuesta replicarlo. Si no, hay arbitraje. Eso lleva a la valoración neutral al riesgo: precio = valor esperado del pago con la medida Q, descontado al tipo libre de riesgo. La deriva real μ no hace falta, y las probabilidades Q no son predicciones.

## 6. Fuentes
- [MIT OpenCourseWare 18.S096: Lecture 19, Black-Scholes Formula & Risk-neutral Valuation](https://ocw.mit.edu/courses/18-s096-topics-in-mathematics-with-applications-in-finance-fall-2013/resources/lecture-19-black-scholes-formula-risk-neutral-valuation/)
- [MIT OpenCourseWare 18.S096: Lecture 20, Option Price and Probability Duality](https://ocw.mit.edu/courses/18-s096-topics-in-mathematics-with-applications-in-finance-fall-2013/resources/lecture-20-option-price-and-probability-duality/)
- [CNMV: Qué debe saber de opciones y futuros (guía en español)](https://cnmv.es/DOCPORTAL/Publicaciones/Guias/GUIA_OPCYFUT.PDF)

*Nota: los precios y tipos son inventados y redondos. La teoría resume la sesión 1 del curso con palabras propias.*
