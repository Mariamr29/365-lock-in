## 1. Título y tema
Título: MW frente a MWh: potencia y energía
Tema: Energía

## 2. Contexto
En las noticias se mezclan a menudo dos unidades que parecen iguales y no lo son:

- **MW (megavatio)** mide **potencia**: a qué *ritmo* se produce o se consume electricidad en un instante.
- **MWh (megavatio hora)** mide **energía**: *cuánta* electricidad se ha producido o consumido a lo largo de un tiempo.

Es como la diferencia entre la velocidad de un coche (km/h) y la distancia que recorre (km).

Un parque solar fotovoltaico del sur de España tiene **50 MW** de potencia instalada. Pero el sol no brilla igual todo el día ni todo el año: de noche no produce nada y con nubes produce menos. Para resumirlo se usa el **factor de capacidad**: la producción real de un año dividida entre lo que produciría funcionando a plena potencia las 24 horas de los 365 días. En este parque, el factor de capacidad es del **20 %**.

## 3. Pregunta básica
¿Cuánta energía produce el parque en un año de 365 días? Da el resultado en MWh.

Respuesta: 87600
Unidad: MWh
Tolerancia: 2 %

## 4. Pregunta avanzada
Supón que cada MWh del parque sustituye a un MWh que habría producido una central de ciclo combinado de gas, que emite unas **0,37 toneladas de CO₂ por MWh**. ¿Cuántas toneladas de CO₂ evita el parque en un año?

Respuesta: 32412
Unidad: t CO₂
Tolerancia: 2 %

## 5. Pista
Energía = potencia × tiempo. Un año tiene 365 × 24 = 8.760 horas. Si el parque funcionara siempre a tope, produciría 50 MW × 8.760 h. ¿Qué parte de eso produce de verdad?

## 6. Solución explicada
**Pregunta básica**

1. Producción máxima teórica: 50 MW × 8.760 h = 438.000 MWh.
2. Producción real con un factor de capacidad del 20 %: 438.000 MWh × 0,20 = **87.600 MWh** al año.

Fíjate en las unidades: MW × h = MWh. Multiplicar una potencia por un tiempo da una energía.

**Pregunta avanzada**

87.600 MWh × 0,37 t CO₂/MWh = **32.412 t CO₂** evitadas al año (unas 32.000 toneladas).

**Errores típicos**

- Decir que el parque «produce 50 MW al año». Los MW no se acumulan: son un ritmo, no una cantidad.
- Olvidar el factor de capacidad y responder 438.000 MWh. Un parque solar no produce de noche.
- Multiplicar por 365 en lugar de por 8.760: hay que pasar los días a horas.

Ojo: el factor de 0,37 t CO₂/MWh es una simplificación. En la realidad, lo que desplaza una planta solar depende de qué central se habría encendido en cada hora (las llamadas *emisiones marginales*), y no siempre es gas.

## 7. Pregunta de comprobación
Una batería se anuncia como «100 MW / 400 MWh». ¿Qué significa?

- [ ] Produce 400 MWh cada hora.
- [x] Puede entregar hasta 100 MW, y a esa potencia se vacía en unas 4 horas.
- [ ] Almacena 100 MWh y puede entregar hasta 400 MW.
- [ ] Genera 100 MW cada 4 horas.

Explicación: los MW indican la potencia máxima (el ritmo) y los MWh la energía que cabe (la cantidad). 400 MWh ÷ 100 MW = 4 horas a plena potencia.

## 8. Concepto y dónde ampliar
**Concepto clave:** la potencia (MW) es un ritmo; la energía (MWh) es una cantidad. Energía = potencia × tiempo. El factor de capacidad une ambas: energía anual = potencia instalada × 8.760 h × factor de capacidad.

Recuerda también: 1 MWh = 1.000 kWh y 1 GWh = 1.000 MWh. Tu factura de la luz cobra por separado la energía consumida (en kWh) y la potencia contratada (en kW).

**Dónde ampliar**

- [Red Eléctrica: datos del sistema eléctrico (REData)](https://www.ree.es/es/datos): producción y potencia instalada en España por tecnología.
- [EIA: Electricity explained (en inglés)](https://www.eia.gov/energyexplained/electricity/): introducción clara a potencia, energía y generación.
- [Our World in Data: Energy (en inglés)](https://ourworldindata.org/energy): gráficos de producción y emisiones por país.
