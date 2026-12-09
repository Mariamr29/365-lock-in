# Reto · Jueves 10 de diciembre de 2026

## 1. Título y tema
Título: Peligro, exposición y vulnerabilidad
Tema: Jueves · Riesgo físico · Bloque 1
Tiempo: básico 10-15 min · avanzado hasta 20 min

## 2. Teoría
**Riesgo físico y riesgo de transición.** El clima afecta a la economía por dos vías. El riesgo físico son los daños que causa el propio clima. El riesgo de transición son los costes del cambio hacia una economía baja en carbono (regulación, precio del CO2, tecnología). El Banco Central Europeo usa esta distinción y exige a los bancos que supervisa que identifiquen, gestionen y publiquen los dos. Los jueves trabajamos el riesgo físico.

**Agudo y crónico.** El riesgo físico agudo son los fenómenos extremos puntuales: una inundación, una ola de calor, un incendio, una DANA. El crónico son los cambios lentos: más temperatura media, menos lluvia, subida del nivel del mar. Lo veremos a fondo el jueves 31.

**Las tres piezas del riesgo (IPCC).** El IPCC, el panel científico de la ONU sobre el clima, define el riesgo como la combinación de tres piezas:
- **Peligro** (*hazard*): el fenómeno físico que puede causar daños. Por ejemplo, una crecida del río con 1 m de agua.
- **Exposición** (*exposure*): las personas, bienes, infraestructuras o ecosistemas que están donde puede llegar ese fenómeno. Se mide en valor: un almacén de 2 M€ en la llanura del río.
- **Vulnerabilidad** (*vulnerability*): lo propenso que es lo expuesto a sufrir daño. En finanzas se expresa como porcentaje del valor que se pierde: con 1 m de agua, ese almacén pierde el 30 %.

Si falta una de las tres, no hay riesgo. Un río que se desborda donde no hay nada no causa pérdidas, y un almacén fuera de la zona inundable no está expuesto.

**Fórmula del día**
- Pérdida si ocurre el peligro = exposición (€) × vulnerabilidad (%)

La probabilidad de que ocurra la añadiremos el jueves 17, para calcular la pérdida esperada.

**Cómo se regula en España: las inundaciones.** La Directiva europea de inundaciones (2007/60/CE), traspuesta en España por el Real Decreto 903/2010, obliga a cartografiar el peligro y el riesgo. El resultado es el Sistema Nacional de Cartografía de Zonas Inundables (SNCZI) del MITECO, un visor público con las zonas que se inundan según su periodo de retorno:
- **T = 10 años:** probabilidad alta
- **T = 50 años:** inundación frecuente
- **T = 100 años:** probabilidad media u ocasional
- **T = 500 años:** probabilidad baja o excepcional

Que una zona sea "de 100 años" no significa que se inunde una vez cada siglo. Significa que cada año tiene un 1 % de probabilidad de inundarse (1/100). Con estos mapas, las confederaciones hidrográficas elaboran los Planes de Gestión del Riesgo de Inundación, que limitan qué se puede construir en cada zona.

**Quién paga los daños: el Consorcio.** En España, las inundaciones extraordinarias, los terremotos, los maremotos, las erupciones volcánicas y las tempestades ciclónicas atípicas no las paga tu aseguradora, sino el Consorcio de Compensación de Seguros (CCS), una entidad pública. Para que pague hay que tener una póliza en vigor en el ramo afectado (hogar, comercio, industria, coche...), porque cada póliza incluye un pequeño recargo que financia al Consorcio. No cubre cualquier lluvia o viento, solo los supuestos de su régimen legal.

**Estado de la cuestión y problemas**
- **Datos.** El peligro está bien cartografiado, pero la vulnerabilidad de cada edificio casi nunca se conoce. Se usan curvas de daño genéricas por tipo de edificio, con mucha incertidumbre.
- **Brecha de protección.** Lo que no está asegurado lo pagan los hogares, las empresas o el Estado. En Europa, una parte grande de las pérdidas por catástrofes naturales no está asegurada.
- **Clima cambiante.** Los periodos de retorno se calculan con datos históricos. Si el clima cambia, una inundación "de 100 años" puede pasar a ser más frecuente, y los mapas quedan desfasados.

**Efectos en el mercado.** El riesgo físico se traslada a precios: primas de seguro más altas en zonas expuestas, menos valor de los inmuebles inundables y menos valor del colateral de las hipotecas. Por eso los bancos y los supervisores lo miden.

## 3. Preguntas

### Pregunta 1 · Básica
Un almacén vale 2 M€ y está en una zona inundable. Si llega una inundación de 1 m, pierde el 30 % de su valor. ¿Cuánto pierde si se produce la inundación?

Respuesta: 600000
Unidad: €
Tolerancia: 2 %
Pista: pérdida = exposición × vulnerabilidad.
Solución:
1. Peligro: la inundación de 1 m. El enunciado ya dice que ocurre.
2. Exposición: 2.000.000 €.
3. Vulnerabilidad: 30 % = 0,30.
4. Pérdida = 2.000.000 × 0,30 = 600.000 €.

### Pregunta 2 · Básica
En el visor del SNCZI, el almacén aparece dentro de la zona inundable de T = 100 años. ¿Qué significa?

- [ ] Que se inundará exactamente una vez cada 100 años.
- [x] Que cada año tiene un 1 % de probabilidad de inundarse.
- [ ] Que no se ha inundado en los últimos 100 años.

Pista: el periodo de retorno es el inverso de una probabilidad anual.
Solución:
1. Periodo de retorno T = 100 años equivale a una probabilidad anual de 1/T = 1/100 = 1 %.
2. Cada año es independiente: puede inundarse dos años seguidos o pasar 150 años sin hacerlo.
3. Lo de "una vez cada 100 años" es solo la media a muy largo plazo. El martes 22 calcularemos qué probabilidad hay de que se inunde al menos una vez en 30 años.

### Pregunta 3 · Avanzada
La empresa tiene un segundo almacén, B, que vale 5 M€. Está construido sobre una plataforma elevada, y con esa misma inundación solo pierde el 8 % de su valor. Si la inundación afecta a los dos almacenes a la vez, ¿cuál es la pérdida total?

Respuesta: 1000000
Unidad: €
Tolerancia: 2 %
Pista: calcula cada almacén por separado y súmalos.
Solución:
1. Almacén A: 2.000.000 × 0,30 = 600.000 €.
2. Almacén B: 5.000.000 × 0,08 = 400.000 €.
3. Total: 600.000 + 400.000 = 1.000.000 €.
4. B vale más del doble que A pero pierde menos. La exposición dice cuánto hay en juego; la vulnerabilidad, cuánto se pierde de verdad.

### Pregunta 4 · Avanzada
La empresa estudia adaptar el almacén A: elevar la maquinaria e impermeabilizar la planta baja. Con eso, la misma inundación solo le haría perder el 10 % de su valor. ¿Cuánto se reduce la pérdida del almacén A si se produce la inundación?

Respuesta: 400000
Unidad: €
Tolerancia: 2 %
Pista: calcula la pérdida antes y después de la adaptación y réstalas.
Solución:
1. Antes: 2.000.000 × 0,30 = 600.000 €.
2. Después: 2.000.000 × 0,10 = 200.000 €.
3. Reducción: 600.000 − 200.000 = 400.000 €.
4. La adaptación actúa sobre la vulnerabilidad: no cambia el peligro (el río se desborda igual) ni la exposición (el almacén sigue ahí).
5. ¿Compensa la obra? Depende de lo que cueste y de la probabilidad de que haya inundación. Con la probabilidad, el jueves 17, podremos responderlo.

## 4. Pregunta de comprobación
La empresa decide trasladar el almacén A a un polígono fuera de la zona inundable. ¿Qué pieza del riesgo de inundación reduce?

- [ ] El peligro: habrá menos inundaciones.
- [x] La exposición: ya no hay nada de valor donde llega el agua.
- [ ] La vulnerabilidad: el edificio aguanta mejor el agua.

Explicación: las inundaciones siguen ocurriendo igual (el peligro no cambia) y el edificio es el mismo (la vulnerabilidad tampoco). Lo que cambia es que ya no está en el camino del agua.

## 5. Concepto clave
El riesgo físico combina peligro, exposición y vulnerabilidad, y se puede reducir actuando sobre cualquiera de las tres. En España, el peligro de inundación está cartografiado por periodos de retorno en el SNCZI, y los daños extraordinarios los cubre el Consorcio de Compensación de Seguros si hay póliza.

## 6. Fuentes
- [IPCC AR6, Grupo de Trabajo II, Anexo II: Glosario (definiciones de peligro, exposición, vulnerabilidad y riesgo)](https://www.ipcc.ch/report/ar6/wg2/chapter/annex-ii/)
- [MITECO: Zonas inundables asociadas a periodos de retorno (SNCZI)](https://www.miteco.gob.es/es/cartografia-y-sig/ide/descargas/agua/zi-lamina.html)
- [Gobierno de España, Consumo: ¿Qué cubre el Consorcio de Compensación de Seguros en inundaciones, terremotos u otros riesgos extraordinarios?](https://www.dsca.gob.es/ca/consumo/preguntas-frecuentes/que-cubre-consorcio-compensacion-seguros-inundaciones-terremotos-u)
- [BCE, Supervisión Bancaria: riesgos climáticos y medioambientales](https://www.bankingsupervision.europa.eu/about/climate/html/index.en.html)

*Nota: los datos de los almacenes son inventados y redondos. Las definiciones y la regulación de la teoría salen de las fuentes oficiales enlazadas.*
