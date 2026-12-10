# Reto Quant · Jueves 10 de diciembre de 2026

## 1. Título y tema
Título: V1.1 · El precio como paseo aleatorio (la intuición)
Tema: Valoración de instrumentos financieros · El precio como proceso aleatorio (1 de 4)
Tiempo: teoría 15-20 min · básico 10 min · avanzado 10 min

## 2. Teoría
> **En una frase:** no podemos adivinar el precio de mañana, pero sí describir el abanico de precios posibles: hacia dónde tiende de media y lo rápido que se abre. Hoy solo la intuición, sin fórmulas difíciles.

> **El tema V1 va en cuatro días.** Hoy (1/4): la intuición. Viernes 11 (2/4): el modelo del precio, la lognormal y Monte Carlo. Sábado 12 (3/4): nivel máster, la definición formal del browniano y su notación. Domingo 13 (4/4): nivel máster, martingalas y lema de Itô. Si algo no se entiende, toca "Pregunta a Claude" en el apartado.

### 1. El precio como un paseo aleatorio
Mira el gráfico: son 25 futuros posibles de una acción que hoy vale 100 €. Ninguno es "el bueno". Lo que sí podemos describir es el **abanico**: hacia dónde tiende de media y lo ancho que se abre con el tiempo.

![25 trayectorias simuladas de una acción con S₀ = 100 €, μ = 8 % y σ = 20 %. La banda sombreada se ensancha con la raíz del tiempo.](quant/img/v1-trayectorias.svg)

Por eso tratamos el precio como un **proceso estocástico**: una variable que cambia al azar con el tiempo. "Estocástico" solo quiere decir "aleatorio". En valoración casi siempre se usan procesos en **tiempo continuo** (el precio se puede mover en cualquier instante) y de **variable continua** (puede tomar cualquier valor, no solo unos pocos).

Para describir el abanico bastan dos números:
- **μ (deriva):** cuánto crece de media al año. Es el centro del abanico.
- **σ (volatilidad):** lo ancho que se abre. Es el parámetro estrella en derivados.

### 2. Propiedad de Markov: solo importa el presente
Para describir cómo puede moverse el precio a partir de hoy, solo necesitas el precio de hoy. El camino que siguió para llegar aquí no aporta nada más.

Piensa en un GPS: para calcular la ruta a casa solo necesita dónde estás ahora, no por qué calles viniste.

Es coherente con la **eficiencia débil del mercado**: si las subidas de ayer ayudaran a predecir las de mañana, alguien lo aprovecharía comprando, y esa ventaja desaparecería.

### 3. El proceso de Wiener: el ruido básico
El proceso de Wiener (también llamado **movimiento browniano**, son lo mismo), W, es el "ruido puro" con el que se construye todo. Sus reglas, en palabras:
- Empieza en 0.
- Lo que se mueve en un tramo de tiempo no dice nada de lo que se moverá en otro tramo que no se solape (**independencia**).
- Cada movimiento es **normal** (campana de Gauss), con media 0 y **varianza igual al tiempo transcurrido**: en 1 año, varianza 1; en 2 años, varianza 2.
- No da saltos, aunque su camino es muy irregular.

### 4. Por qué la incertidumbre crece con √t y no con t
Esta es la idea que más se usa de todo el tema.

1. Divide 2 años en dos años independientes. Cada uno añade una varianza de σ².
2. Las varianzas de cosas independientes **se suman**: en 2 años, la varianza es 2σ².
3. La desviación típica es la raíz de la varianza: √(2σ²) = σ·√2, no 2σ.

En general, a T años: **varianza = σ²·T** y **desviación típica = σ·√T**.

![La desviación típica crece con la raíz del tiempo: con σ = 20 %, es un 10 % a 3 meses, un 20 % a 1 año y un 40 % a 4 años, no un 80 %.](quant/img/v1-raiz-del-tiempo.svg)

| Horizonte | √T | Desviación típica con σ = 20 % |
|---|---|---|
| 1 mes | 0,289 | 5,8 % |
| 3 meses | 0,5 | 10 % |
| 1 año | 1 | 20 % |
| 4 años | 2 | 40 % |

Para **duplicar** la incertidumbre hace falta **cuadruplicar** el tiempo. Por eso los movimientos se compensan en parte: unos días sube y otros baja.

### 5. Dudas frecuentes
**¿Entonces el precio no depende de las noticias?** Sí depende, pero las noticias llegan por sorpresa. Lo que ya se sabe está en el precio de hoy; lo que mueve el precio es lo inesperado, y eso es lo que modelizamos como azar.

**¿Qué significa "varianza igual al tiempo"?** Que si esperas el doble, la dispersión al cuadrado es el doble. Es una forma compacta de decir que cada instante añade un poquito de ruido nuevo e independiente.

**¿Markov quiere decir que el precio no tiene tendencia?** No. Puede tener deriva μ (crecer de media). Lo que dice Markov es que el camino pasado no añade información a la que ya da el precio de hoy.

**¿Para qué sirve todo esto?** Para valorar derivados y medir riesgos necesitas saber cómo se reparten los precios futuros, no adivinar uno. El VaR de Riesgo de mercado, por ejemplo, es un percentil de ese abanico.

### Errores típicos
- Escalar la volatilidad con T en vez de con √T (decir que a 4 años es 4 × 20 % = 80 %).
- Pensar que Markov significa que "el precio no tiene tendencia".

### Para ver
- [Veritasium: The Trillion Dollar Equation (en inglés, 31 min; el paseo aleatorio empieza en el minuto 10:52, mira hasta el 17:38)](https://www.youtube.com/watch?v=A5w-dEgIU1M)

### Fórmulas del día
- Varianza del rendimiento a T años = σ²·T
- Desviación típica del rendimiento a T años = σ·√T
- Wiener: W₀ = 0, W_t con media 0 y varianza t

## 3. Preguntas

### Pregunta 1 · Básica
Una acción tiene una volatilidad σ = 20 % anual. ¿Cuál es la desviación típica de su rendimiento a 3 meses? Da la respuesta en %.

Respuesta: 10
Unidad: %
Tolerancia: 2 %
Pista: 3 meses son T = 0,25 años, y la incertidumbre crece con la raíz del tiempo.
Solución:
1. La desviación típica del rendimiento es σ·√T.
2. T = 3/12 = 0,25 años, así que √T = 0,5.
3. 20 % × 0,5 = 10 %.
4. Fíjate: en un cuarto del tiempo, la incertidumbre es la mitad, no la cuarta parte.

### Pregunta 2 · Básica
Un futuro de gas tiene una volatilidad del 30 % anual. ¿Cuál es la desviación típica de su rendimiento a 4 años? Da la respuesta en %.

Respuesta: 60
Unidad: %
Tolerancia: 2 %
Pista: √4 = 2.
Solución:
1. σ·√T = 30 % × √4.
2. √4 = 2, así que 30 % × 2 = 60 %.
3. No es 120 % (30 × 4): las varianzas se suman, no las desviaciones típicas.

### Pregunta 3 · Básica
Una acción ha subido 10 días seguidos. Según la propiedad de Markov, ¿qué información necesitas para describir cómo puede moverse mañana?

- [ ] Las 10 subidas, porque indican una tendencia.
- [x] Solo el precio de hoy (y los parámetros del modelo, μ y σ).
- [ ] El precio medio de los últimos 10 días.

Pista: piensa en el ejemplo del GPS.
Solución:
1. En un proceso de Markov el camino pasado no añade información: todo lo relevante ya está en el precio actual. Es la idea de la eficiencia débil del mercado.

### Pregunta 4 · Avanzada
W es un proceso de Wiener. ¿Cuál es la varianza del movimiento entre el año 1 y el año 3, es decir, de W₃ − W₁?

Respuesta: 2
Tolerancia: 2 %
Pista: la varianza de un movimiento es igual al tiempo que dura, no a la fecha en la que acaba.
Solución:
1. Entre el año 1 y el año 3 pasan 3 − 1 = 2 años.
2. La varianza del movimiento es igual al tiempo transcurrido: 2.
3. Su desviación típica sería √2 ≈ 1,41.

### Pregunta 5 · Avanzada
Con σ = 20 %, la desviación típica a 1 año es un 20 %. ¿A cuántos años es el doble, un 40 %?

Respuesta: 4
Unidad: años
Tolerancia: 2 %
Pista: busca el T que cumple 20 % × √T = 40 %.
Solución:
1. 20 % × √T = 40 %, así que √T = 2.
2. T = 2² = 4 años.
3. Para duplicar la incertidumbre hace falta cuadruplicar el tiempo.

## 4. Flashcards
### ¿Qué es un proceso estocástico?
Una variable que cambia al azar con el tiempo, como el precio de una acción.

### ¿Qué dice la propiedad de Markov aplicada a un precio?
Que para describir el futuro solo importa el precio de hoy, no el camino que siguió. Encaja con la eficiencia débil del mercado.

### Un proceso de Wiener en el tiempo t: ¿qué media y qué varianza tiene?
Media 0 y varianza t. Su desviación típica es √t.

### σ = 30 % anual. ¿Desviación típica del rendimiento a 4 años?
30 % × √4 = 60 %.

### ¿Por qué la incertidumbre crece con √T y no con T?
Porque los movimientos de cada periodo son independientes y sus varianzas se suman: varianza σ²·T, desviación típica σ·√T.

### ¿Qué miden μ y σ?
μ, la deriva: cuánto crece de media al año. σ, la volatilidad: lo ancho que se abre el abanico de precios.

## 5. Concepto clave
El precio se modeliza como un proceso aleatorio: no se adivina, se describe su abanico con una deriva μ y una volatilidad σ. Por la propiedad de Markov solo importa el precio de hoy. El ruido básico es el proceso de Wiener, con varianza igual al tiempo, y por eso la incertidumbre crece con √T.

## 6. Fuentes
- [MIT OpenCourseWare 18.S096: Lecture 5, Stochastic Processes I](https://ocw.mit.edu/courses/mathematics/18-s096-topics-in-mathematics-with-applications-in-finance-fall-2013/video-lectures/lecture-5-stochastic-processes-i)

*Nota: la acción y sus parámetros son inventados y redondos. La teoría resume la sesión 1 del curso con palabras propias.*
