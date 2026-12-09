# Reto · Sábado 12 de diciembre de 2026

## 1. Título y tema
Título: La derivada como coste marginal
Tema: Sábado · Métodos cuantitativos · Bloque 1
Tiempo: básico 10-15 min · avanzado hasta 20 min

## 2. Teoría
**Para qué sirve hoy.** En economía casi todas las decisiones se toman "en el margen": ¿me compensa reducir una tonelada más, producir un MWh más, comprar un derecho más? La herramienta matemática para responder es la derivada. Hoy la aprendemos y el miércoles 23 la usaremos para construir la curva de coste de abatimiento de una empresa en el EU ETS.

**Qué es una derivada.** Si una función f(q) dice cuánto vale algo cuando la variable es q, su derivada f'(q) dice cuánto cambia ese valor cuando q aumenta un poco. Formalmente es el límite del cociente incremental:

- f'(q) = límite, cuando h tiende a 0, de [f(q + h) − f(q)] / h

Gráficamente, es la pendiente de la recta tangente a la curva en el punto q. Si la derivada es positiva, la función sube; si es negativa, baja; si es cero, la función está plana (puede ser un máximo o un mínimo, que es lo que buscaremos el sábado 19).

**Reglas que necesitas hoy**
- Derivada de una constante: 0
- Potencia: la derivada de a·qⁿ es n·a·qⁿ⁻¹. Por ejemplo, la de 0,001·q² es 0,002·q
- Suma: la derivada de f + g es f' + g'

**Coste total y coste marginal.** Si C(q) es el coste total de reducir q toneladas de CO2, el coste marginal es su derivada, C'(q): lo que cuesta, aproximadamente, reducir una tonelada más cuando ya has reducido q. Se mide en €/t, igual que el precio de un derecho de emisión, y por eso se pueden comparar directamente.

**Por qué el coste marginal suele subir.** Una empresa empieza por las reducciones baratas (aislar, cambiar luces, recuperar calor) y deja para el final las caras (cambiar un horno, capturar CO2). Por eso C(q) es convexa: crece cada vez más deprisa. Matemáticamente, la segunda derivada C''(q) es positiva: el coste marginal aumenta con q.

**Coste marginal frente a coste de un tramo.** La derivada da la pendiente en un punto. Si quieres el coste exacto de pasar de q₁ a q₂ toneladas, tienes que calcular C(q₂) − C(q₁). Para tramos pequeños, coste marginal × tamaño del tramo es una buena aproximación. Con una curva convexa, esa aproximación se queda algo corta, porque el coste marginal sigue subiendo dentro del tramo.

**Fórmulas del día**
- Coste marginal = C'(q)
- Coste exacto de un tramo = C(q₂) − C(q₁)
- Aproximación lineal: C(q + Δq) − C(q) ≈ C'(q) · Δq

**La regla que conecta con el mercado de carbono.** Una empresa que puede comprar derechos a un precio P reduce emisiones mientras reducir una tonelada más le cueste menos que el derecho, es decir, mientras C'(q) < P. Se para justo donde C'(q) = P. Este es el resultado central del miércoles 23 y del 30: en un mercado de carbono, todas las empresas acaban reduciendo hasta que su coste marginal iguala el mismo precio, y así se reduce al menor coste total posible.

**Errores típicos**
- Confundir coste total (€) con coste marginal (€/t). Mira siempre las unidades.
- Usar el coste marginal en un punto como si fuera el coste medio de todas las toneladas.
- Olvidar bajar el exponente al derivar: la derivada de q² es 2q, no q².

## 3. Preguntas

### Pregunta 1 · Básica
El coste total de reducir q toneladas es C(q) = 0,001·q² euros. ¿Cuál es el coste marginal cuando la empresa ya ha reducido 20.000 t?

Respuesta: 40
Unidad: €/t
Tolerancia: 2 %
Pista: la derivada de a·q² es 2·a·q.
Solución:
1. C(q) = 0,001·q².
2. Derivamos: C'(q) = 2 × 0,001·q = 0,002·q.
3. En q = 20.000: C'(20.000) = 0,002 × 20.000 = 40 €/t.
4. Interpretación: cuando ya ha reducido 20.000 t, la siguiente tonelada le cuesta unos 40 €.

### Pregunta 2 · Básica
Con la misma función, ¿cuál es el coste total de reducir esas 20.000 t?

Respuesta: 400000
Unidad: €
Tolerancia: 2 %
Pista: aquí no se deriva: sustituye q en C(q).
Solución:
1. C(20.000) = 0,001 × 20.000² = 0,001 × 400.000.000 = 400.000 €.
2. El coste medio es 400.000 / 20.000 = 20 €/t, la mitad del coste marginal (40 €/t).
3. Con una curva convexa el coste medio siempre está por debajo del marginal, porque las primeras toneladas fueron más baratas.

### Pregunta 3 · Avanzada
¿Cuánto cuesta en total pasar de reducir 20.000 t a reducir 21.000 t?

Respuesta: 41000
Unidad: €
Tolerancia: 2 %
Pista: calcula C(21.000) − C(20.000).
Solución:
1. C(21.000) = 0,001 × 21.000² = 0,001 × 441.000.000 = 441.000 €.
2. C(20.000) = 400.000 €.
3. Diferencia: 441.000 − 400.000 = 41.000 €.
4. La aproximación con la derivada daba 40 €/t × 1.000 t = 40.000 €. Se queda 1.000 € corta porque el coste marginal sube de 40 a 42 €/t a lo largo del tramo.

### Pregunta 4 · Avanzada
El derecho de emisión cuesta 70 €. Si la empresa reduce mientras le salga más barato que comprar derechos, ¿cuántas toneladas reducirá?

Respuesta: 35000
Unidad: t
Tolerancia: 2 %
Pista: se para donde el coste marginal iguala el precio del derecho.
Solución:
1. Condición: C'(q) = P, es decir, 0,002·q = 70.
2. q = 70 / 0,002 = 35.000 t.
3. Antes de 35.000 t, reducir una tonelada cuesta menos de 70 €: le compensa. Después, cuesta más: le sale mejor comprar el derecho.
4. Si el precio sube, la empresa reduce más. Esa es la forma en que el precio del CO2 mueve las decisiones de las empresas.

## 4. Pregunta de comprobación
Con C(q) = 0,001·q², el coste marginal 0,002·q crece cuando q crece. ¿Qué significa?

- [ ] Que reducir emisiones sale más barato cuanto más reduces.
- [x] Que cada tonelada adicional es más cara de reducir que la anterior.
- [ ] Que el coste total no depende de cuánto reduces.

Explicación: primero se hacen las mejoras baratas y luego las caras. Una función de coste convexa tiene un coste marginal creciente.

## 5. Concepto clave
La derivada mide cuánto cambia una función cuando su variable aumenta un poco. Aplicada al coste total, es el coste marginal, que se compara con un precio en las mismas unidades. Una empresa reduce emisiones hasta que su coste marginal iguala el precio del derecho de emisión.

## 6. Fuentes
- [OpenStax, Calculus Volume 1, capítulo 3: Derivatives (libro de texto gratuito)](https://openstax.org/books/calculus-volume-1/pages/3-introduction)
- [OpenStax, Calculus Volume 1, capítulo 3: conceptos clave](https://openstax.org/books/calculus-volume-1/pages/3-key-concepts)
- [Comisión Europea: What is the EU ETS? (el mercado donde se aplica esta regla)](https://climate.ec.europa.eu/eu-action/carbon-markets/about-eu-ets_en)

*Nota: la función de coste y el precio son inventados para el ejemplo.*
