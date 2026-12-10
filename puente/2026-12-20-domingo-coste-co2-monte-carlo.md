# Reto puente · Domingo 20 de diciembre de 2026

## 1. Título y tema
Título: ¿Cuánto me puede costar el CO2 el año que viene?
Tema: Domingo · Reto puente · Mercado de carbono · Valoración de instrumentos financieros
Tiempo: unos 20 min

## 2. Teoría
**El problema.** ¿Te acuerdas de la cementera del miércoles? Dentro de un año tendrá que comprar 30.000 derechos de emisión (EUA) y no sabe a qué precio estarán. Hoy un EUA vale 80 €, pero el precio del CO2 es muy volátil: una volatilidad del 40 % anual es normal en este mercado. Si el precio se dispara, el coste de cumplir se dispara con él.

**La herramienta de Quant.** Estos días has visto dos cosas que encajan aquí:
- El **browniano geométrico** y **Monte Carlo** (V1.2, viernes 11): sorteamos 100.000 precios posibles del EUA dentro de un año con la fórmula S_T = S_0·e^((μ − σ²/2)·T + σ·√T·Z).
- La **call** (V2.1, lunes 14): una call sobre el EUA con strike 90 € da derecho a comprar a 90 €. Si la cementera compra 30.000 calls, el precio que paga nunca pasa de 90 €, más la prima. Es un seguro: un techo de precio.

![30 caminos posibles del precio del EUA durante un año, con una volatilidad del 40 %. La línea azul marca el strike de la call, 90 €.](puente/img/p1-caminos-eua.svg)

**Qué hace el código.** Simula los 100.000 escenarios, calcula en cada uno lo que le cuesta cumplir a la cementera sin cobertura y con calls, y los compara con tres cifras: el coste medio, el **percentil 95** (el coste que solo se supera en el 5 % de los peores escenarios, una idea muy parecida al VaR) y el coste máximo. Al final dibuja los dos histogramas.

Así quedan los resultados cuando ejecutas el código. La parte verde de la derecha son los años caros sin cobertura; con calls, todo lo que pasaría de 3 millones se queda clavado en ese techo:

![Histograma del coste de cumplir con y sin cobertura: sin cobertura la cola llega a más de 8 millones; con calls, el coste nunca pasa de 3 millones.](puente/img/p1-coste-con-sin-cobertura.svg)

**En el mercado de verdad.** Las opciones sobre el EUA existen y cotizan en ICE Endex, sobre el futuro de diciembre. Las usan eléctricas, industrias y aerolíneas. Muchas empresas en lugar de calls usan futuros (fijan el precio, sin prima, pero pierden si el precio baja) o un **collar**: compran una call y venden una put para que la prima salga casi gratis, a cambio de renunciar a beneficiarse si el precio cae mucho. La prima de 10 € que usamos hoy no es inventada del todo: es más o menos lo que daría Black-Scholes con estos datos, y eso lo calcularás tú en el puente del domingo que viene.

**Para ver antes de empezar (opcional)**
- [Patrick Boyle: What is the Monte Carlo method? (en inglés, 10 min)](https://www.youtube.com/watch?v=luSEdT2HBI4)

**Cómo ejecutarlo (sin instalar nada)**
1. Entra en [Google Colab](https://colab.research.google.com) con tu cuenta de Google.
2. Pulsa "Nuevo cuaderno".
3. Copia todo el código de abajo y pégalo en la celda gris.
4. Pulsa el botón ▶ de la izquierda (o Mayúsculas + Intro). Tarda un par de segundos.
5. Debajo verás los resultados y un gráfico. Con ellos respondes a las preguntas.

**El código**

```python
# ============================================================
# Reto puente 1 · ¿Cuánto me puede costar el CO2 el año que viene?
# Copia TODO este bloque en una celda de Google Colab y pulsa ▶
# ============================================================

import numpy as np   # numpy: la librería de Python para hacer cuentas con muchos números a la vez

# ---------- 1. Los datos del problema (puedes cambiarlos luego) ----------
S0       = 80.0      # precio del EUA hoy, en € por tonelada
mu       = 0.03      # deriva: lo que esperamos que suba de media al año (3 %)
sigma    = 0.40      # volatilidad anual del EUA (40 %): el CO2 se mueve mucho
T        = 1.0       # horizonte: 1 año
toneladas = 30_000   # derechos que la cementera tendrá que comprar dentro de 1 año
K        = 90.0      # strike de las calls de cobertura: precio máximo que quiere pagar
prima    = 10.0      # lo que cuesta cada call hoy, en € (de momento nos lo dan)
N        = 100_000   # número de escenarios de Monte Carlo

# ---------- 2. Sorteamos los escenarios ----------
rng = np.random.default_rng(seed=2026)   # "semilla": hace que a todas nos salgan los mismos números
Z   = rng.standard_normal(N)             # 100.000 números normales estándar (el azar)
ST  = S0 * np.exp((mu - 0.5 * sigma**2) * T + sigma * np.sqrt(T) * Z)   # la fórmula del tema 1

print("Precio medio simulado del EUA dentro de 1 año:", round(ST.mean(), 2), "€")
print("Probabilidad de que supere los 90 €:", round(100 * (ST > K).mean(), 1), "%")

# ---------- 3. Coste de cumplir SIN cobertura ----------
coste_sin = toneladas * ST                       # compra todo al precio que haya dentro de 1 año

# ---------- 4. Coste de cumplir CON cobertura (calls compradas) ----------
pago_calls = np.maximum(ST - K, 0)               # lo que paga cada call al vencimiento
coste_con  = toneladas * (ST - pago_calls + prima)   # compra al precio de mercado, cobra las calls y pagó la prima
# Truco: ST - max(ST - K, 0) es lo mismo que min(ST, K). La call pone un techo al precio.

# ---------- 5. Comparamos ----------
for nombre, coste in [("Sin cobertura", coste_sin), ("Con calls", coste_con)]:
    print(f"\n{nombre}:")
    print("  coste medio:            ", round(coste.mean() / 1e6, 3), "millones de €")
    print("  peor 5 % (percentil 95):", round(np.percentile(coste, 95) / 1e6, 3), "millones de €")
    print("  coste máximo simulado:  ", round(coste.max() / 1e6, 3), "millones de €")

# ---------- 6. Un dibujo ----------
import matplotlib.pyplot as plt
plt.hist(coste_sin / 1e6, bins=100, alpha=0.5, label="Sin cobertura")
plt.hist(coste_con / 1e6, bins=100, alpha=0.5, label="Con calls (K = 90 €)")
plt.xlabel("Coste de cumplir (millones de €)")
plt.ylabel("Número de escenarios")
plt.legend()
plt.show()
```

*Usa: Quant temas 1 y 2 · Clima, derecho de emisión (9 dic).*

## 3. Preguntas
### Pregunta 1 · Básica
Ejecuta el código. ¿Cuál es el precio medio simulado del EUA dentro de 1 año?

Respuesta: 82,39
Unidad: €
Tolerancia: 2 %
Pista: es la primera línea que imprime el código.
Solución:
1. El código imprime unos 82,39 €.
2. Se puede comprobar a mano: la media del browniano geométrico es S_0·e^(μT) = 80 × e^0,03 = 82,44 €.
3. La pequeña diferencia es el error de Monte Carlo: con más escenarios se acercaría más.

### Pregunta 2 · Básica
¿Qué probabilidad hay, según la simulación, de que el EUA supere los 90 € dentro de 1 año? Da la respuesta en %.

Respuesta: 33,8
Unidad: %
Tolerancia: 2 %
Pista: es la segunda línea que imprime el código.
Solución:
1. El código cuenta en cuántos escenarios S_T > 90 y lo divide entre 100.000: un 33,8 %.
2. A mano, como en el tema 1: Φ([ln(80/90) + (0,03 − 0,08)] / 0,40) = Φ(−0,42) ≈ 33,7 %.
3. En uno de cada tres escenarios las calls acabarán pagando algo.

### Pregunta 3 · Básica
Sin cobertura, ¿cuál es el coste de cumplir en el percentil 95, es decir, el coste que solo se supera en el 5 % de los peores escenarios? Da la respuesta en millones de €.

Respuesta: 4,41
Unidad: millones de €
Tolerancia: 2 %
Pista: busca la línea "peor 5 % (percentil 95)" del bloque "Sin cobertura".
Solución:
1. El código da unos 4,41 millones de €.
2. Comparado con el coste medio (2,47 millones), en un año malo la cementera paga casi el doble.
3. Y en el peor escenario simulado, más de 11 millones: la cola derecha de la lognormal es larga.

### Pregunta 4 · Básica
Con las calls, ¿cuál es el coste máximo posible de cumplir? Calcúlalo a mano y comprueba que coincide con el código. Da la respuesta en millones de €.

Respuesta: 3
Unidad: millones de €
Tolerancia: 2 %
Pista: con la call, el precio efectivo por tonelada nunca pasa del strike más la prima.
Solución:
1. Precio máximo por tonelada: 90 € (strike) + 10 € (prima) = 100 €.
2. Coste máximo: 30.000 × 100 € = 3.000.000 €.
3. El código da exactamente 3,0 millones como máximo y como percentil 95: en todos los escenarios en que el EUA pasa de 90 €, el coste se queda clavado en el techo.
4. Fíjate en el coste medio: 2,47 millones sin cobertura y 2,47 con ella. Cuando la prima es "justa", la cobertura no cambia el coste medio: lo que hace es quitar los escenarios malos.

## 4. Pregunta de comprobación
Según la simulación, comprar las calls apenas cambia el coste medio de la cementera. Entonces, ¿para qué sirve la cobertura?

- [ ] Para ganar dinero con el CO2.
- [x] Para limitar el coste en los escenarios malos, a cambio de pagar una prima.
- [ ] Para nada: si el coste medio es el mismo, da igual cubrirse.

Explicación: una cobertura es un seguro. No busca ganar de media, sino que el peor caso sea asumible. Para la cementera, saber que nunca pagará más de 3 millones vale mucho para planificar su presupuesto.

## 5. Concepto clave
Monte Carlo convierte un modelo de precios en miles de escenarios con los que medir riesgos: el coste medio, el percentil 95 y el máximo. Una call comprada pone un techo al precio que paga quien tiene que comprar: con prima justa no cambia la media, pero recorta la cola de los escenarios malos.

**Para jugar (opcional, sin puntos)**

- Cambia `sigma = 0.40` por `0.60` y vuelve a ejecutar. ¿Qué le pasa al percentil 95 sin cobertura?
- Cambia `K = 90.0` por `K = 100.0` y `prima = 10.0` por `prima = 7.0`. El seguro es más barato, pero el techo está más alto.
- Mira el problema desde el otro lado: el banco que **vende** las calls (posición corta) cobra 300.000 € de primas hoy y tiene que pagar lo que paguen las calls. En los escenarios malos de la cementera, el banco pierde. Por eso el banco no se queda quieto: se cubre, y cómo lo hace lo verás con las griegas.

## 6. Fuentes
- [ICE: EUA Futures Options, la opción sobre el futuro del EUA](https://www.ice.com/products/71090500/EUA-Futures-Options-Futures-Style-Margin)
- [Google Colab: qué es y preguntas frecuentes](https://research.google.com/colaboratory/faq.html)
- [Comisión Europea: What is the EU ETS?](https://climate.ec.europa.eu/eu-action/carbon-markets/about-eu-ets_en)

*Nota: el precio de 80 €, la volatilidad del 40 % y la prima de 10 € son valores redondos de ejemplo, no datos de mercado de hoy. Los resultados de Monte Carlo pueden variar en el último decimal según la versión de Python.*
