# Reto · Martes 15 de diciembre de 2026

## 1. Título y tema
Título: ¿Cuánto espero perder?
Tema: Martes · Probabilidad y estadística · Bloque 1
Tiempo: básico 10-15 min · avanzado hasta 20 min

## 2. Teoría
**Para qué sirve hoy.** Casi todo el riesgo climático se reduce a una pregunta: si algo malo puede pasar con cierta probabilidad, ¿cuánto espero perder? La respuesta es el valor esperado. Lo usaremos el jueves 17 para la pérdida esperada de una inundación y, más adelante, para precios de seguros, VaR y escenarios.

**Probabilidad: lo mínimo**
- La probabilidad de un suceso A, P(A), es un número entre 0 (imposible) y 1 (seguro).
- **Complementario:** P(no A) = 1 − P(A). Si hay un 10 % de probabilidad de helada, hay un 90 % de que no hiele.
- **Independencia:** A y B son independientes si saber que ha pasado uno no cambia la probabilidad del otro. Entonces P(A y B) = P(A) × P(B).
- **"Al menos uno":** casi siempre es más fácil calcular lo contrario. P(al menos uno) = 1 − P(ninguno).
- **Unión:** P(A o B) = P(A) + P(B) − P(A y B). Si sumas sin restar, cuentas dos veces los casos en que pasan los dos.

**Variable aleatoria y valor esperado.** Una variable aleatoria X es un número cuyo valor depende del azar, como la pérdida de cosecha de este año. Su valor esperado (esperanza o media) es la media de todos sus valores posibles, cada uno ponderado por su probabilidad:
- E[X] = Σ xᵢ · P(X = xᵢ)

No es el valor más probable ni el que va a salir: es la media que obtendrías si repitieras la situación muchísimas veces (ley de los grandes números).

**Linealidad.** E[X + Y] = E[X] + E[Y] siempre, sean X e Y independientes o no. Y E[a·X] = a·E[X]. Esta propiedad permite sumar pérdidas esperadas de riesgos distintos sin preocuparse de si están relacionados.

**Fórmulas del día**
- E[X] = Σ xᵢ · pᵢ
- P(al menos uno) = 1 − P(ninguno)
- Si son independientes: P(A y B) = P(A) · P(B)

**Del valor esperado al seguro.** La prima pura de un seguro es la pérdida esperada que cubre. La aseguradora cobra más (un recargo) para cubrir sus gastos, su beneficio y el riesgo de que un año sea muy malo. Aun así compensa asegurarse, porque a la mayoría de la gente le importa no solo la media, sino también no arruinarse un año concreto: es la aversión al riesgo, que formalizaremos con la varianza.

**Cómo funciona en España: el sistema de seguros agrarios**
- Cada año se aprueba un Plan de Seguros Agrarios Combinados. El de 2026 es el 47.º, con 315 M€ para subvencionar pólizas.
- **ENESA** (Entidad Estatal de Seguros Agrarios, del Ministerio de Agricultura) coordina el sistema y da las subvenciones. La subvención se descuenta de la prima al contratar: la mínima es del 45-50 % del coste para jóvenes, profesionales y explotaciones prioritarias, y con la ayuda de las comunidades autónomas puede llegar al 70 %, el máximo que permite la UE.
- **Agroseguro** gestiona los seguros en nombre de las aseguradoras privadas, que se reparten el riesgo en un pool de coaseguro.
- El capital asegurado superó en 2025 un récord de 19.000 M€. En 2023 las indemnizaciones pasaron de 1.240 M€, un 56 % más que el anterior año récord, por la sequía y otros fenómenos.

**Estado de la cuestión y problemas**
- **Probabilidades que cambian.** Los modelos de seguros usan frecuencias históricas. Con el cambio climático, la probabilidad de helada tardía, sequía o granizo no es fija, y las primas calculadas con el pasado pueden quedarse cortas.
- **Independencia que falla.** Una helada no afecta a una sola finca, sino a toda una comarca a la vez. Para una aseguradora, los riesgos de sus clientes están muy correlacionados, y por eso necesita reaseguro y el apoyo del Estado.
- **La falacia del jugador.** Creer que porque ha helado este año el siguiente es menos (o más) probable. Si los años son independientes, la probabilidad es la misma.

**Efectos en el mercado.** Cuando suben las pérdidas esperadas, suben las primas. Si el seguro se vuelve demasiado caro, menos agricultores se aseguran y crece la parte del riesgo que acaba pagando el Estado con ayudas extraordinarias. Por eso se subvencionan las primas.

## 3. Preguntas

### Pregunta 1 · Básica
Una agricultora tiene almendros en Albacete. Cada primavera hay un 10 % de probabilidad de que una helada tardía queme la flor, y entonces pierde 40.000 € de cosecha. ¿Cuál es su pérdida esperada anual por helada?

Respuesta: 4000
Unidad: €
Tolerancia: 2 %
Pista: multiplica cada resultado por su probabilidad y suma.
Solución:
1. Dos resultados: helada (p = 0,10, pérdida 40.000 €) o no helada (p = 0,90, pérdida 0 €).
2. E[pérdida] = 0,10 × 40.000 + 0,90 × 0 = 4.000 €.

### Pregunta 2 · Básica
¿Qué significa que su pérdida esperada sea de 4.000 € al año?

- [ ] Que cada año pierde 4.000 €.
- [ ] Que lo más probable es perder 4.000 €.
- [x] Que, si se repitiera muchos años, la media de lo que pierde sería 4.000 € al año.

Pista: ¿cuáles son los dos únicos resultados posibles en un año?
Solución:
1. En un año concreto solo puede perder 0 € (90 %) o 40.000 € (10 %). Nunca pierde exactamente 4.000 €.
2. Lo más probable es perder 0 €.
3. El valor esperado es la media a largo plazo: en 100 años, unas 10 heladas × 40.000 € = 400.000 €, unos 4.000 € al año.

### Pregunta 3 · Avanzada
Además de la helada, cada año hay un 20 % de probabilidad de sequía. Helada y sequía son independientes. ¿Qué probabilidad hay de que en un año tenga al menos uno de los dos problemas?

Respuesta: 28
Unidad: %
Tolerancia: 2 %
Pista: calcula lo contrario: que no pase ninguno de los dos.
Solución:
1. P(no helada) = 0,90 y P(no sequía) = 0,80.
2. Como son independientes: P(ninguno) = 0,90 × 0,80 = 0,72.
3. P(al menos uno) = 1 − 0,72 = 0,28 = 28 %.
4. Error típico: sumar 10 % + 20 % = 30 %. Así cuentas dos veces los años con helada y sequía (0,10 × 0,20 = 2 %). Con la fórmula de la unión: 30 % − 2 % = 28 %.

### Pregunta 4 · Avanzada
Una aseguradora le ofrece cubrir la helada (los 40.000 €) por una prima de 6.000 € al año. ENESA subvenciona el 45 % de la prima. ¿Cuánto paga la agricultora?

Respuesta: 3300
Unidad: €
Tolerancia: 2 %
Pista: la subvención se descuenta de la prima.
Solución:
1. Subvención: 0,45 × 6.000 = 2.700 €.
2. Paga: 6.000 − 2.700 = 3.300 €.
3. La prima pura es la pérdida esperada, 4.000 €. La aseguradora cobra 6.000 €, un 50 % más, por gastos, beneficio y riesgo.
4. Gracias a la subvención, la agricultora paga 3.300 €, menos que su pérdida esperada. Asegurarse le sale a cuenta incluso en media, y además se quita el riesgo de perder 40.000 € de golpe.

## 4. Pregunta de comprobación
La probabilidad de helada es del 10 % cada año, y los años son independientes entre sí. Este año ha helado. ¿Qué probabilidad hay de que hiele el año que viene?

- [ ] Menos del 10 %, porque ya ha helado este año.
- [x] El 10 %.
- [ ] Más del 10 %, porque está en racha mala.

Explicación: si los años son independientes, lo que pasó este año no cambia la probabilidad del siguiente. Pensar que "ya toca" o que "ya ha pasado" es la falacia del jugador.

## 5. Concepto clave
El valor esperado es la media ponderada por probabilidades, y es la base de la pérdida esperada y de la prima de un seguro. Para "al menos uno" se usa el complementario, y la independencia permite multiplicar probabilidades. En España, los seguros agrarios están subvencionados por ENESA, lo que cambia la cuenta para el agricultor.

## 6. Fuentes
- [MAPA: el Gobierno aprueba el convenio para el Plan de Seguros Agrarios 2026, con 315 M€](https://www.mapa.gob.es/es/prensa/ultimas-noticias/detalle_noticias/el-gobierno-aprueba-el-convenio-para-la-ejecuci-n-del-plan-de-seguros-agrarios-2026--con-un-presupuesto-de-315-millones-de-euros/8953a5ba-0592-4430-b0bb-3d52e576975f)
- [MAPA: ¿Qué es ENESA?](https://www.mapa.gob.es/es/enesa/enesa/que_es_enesa)
- [Agroseguro: el sistema español de seguros agrarios combinados](https://agroseguro.es/en/conocenos/the-spanish-agricultural-insurance-system/)
- [OpenStax, Introductory Statistics 2e, capítulo 3: probabilidad (libro de texto gratuito)](https://openstax.org/books/introductory-statistics-2e/pages/3-introduction)

*Nota: los datos de la finca, la prima y las probabilidades son inventados y redondos. Los datos del sistema de seguros agrarios son los del Ministerio de Agricultura.*
