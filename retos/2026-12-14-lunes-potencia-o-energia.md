# Reto · Lunes 14 de diciembre de 2026

## 1. Título y tema
Título: ¿Potencia o energía?
Tema: Lunes · Energía y gas · Bloque 1
Tiempo: básico 10-15 min · avanzado hasta 20 min

## 2. Teoría
**La confusión más común del sector.** En las noticias se mezclan MW y MWh todo el tiempo, y no miden lo mismo. Todo lo que veremos los lunes (precios de la electricidad, merit order, gas, spreads) se expresa en estas unidades, así que conviene dominarlas.

**Potencia (W, kW, MW, GW).** Es la velocidad a la que se produce o se consume energía. Una planta solar de 50 MW, a pleno rendimiento, produce energía a ese ritmo. Es como la velocidad de un coche (km/h).

**Energía (Wh, kWh, MWh, GWh, TWh).** Es la cantidad producida o consumida en un tiempo. Es como la distancia recorrida (km).
- Energía = potencia × tiempo
- 50 MW durante 6 horas = 300 MWh

**Escalas.** 1 kW = 1.000 W; 1 MW = 1.000 kW; 1 GW = 1.000 MW. Lo mismo con la energía: 1 MWh = 1.000 kWh; 1 TWh = 1.000.000 MWh. Un año tiene 8.760 horas (8.784 si es bisiesto).

**Dónde aparece cada unidad**
- **Factura de la luz:** tiene un término de potencia (lo que pagas por tener contratados, por ejemplo, 4,6 kW, en €/kW y día) y un término de energía (lo que consumes, en €/kWh). Son dos cosas distintas y se pagan por separado.
- **Mercado mayorista (OMIE):** el precio de la electricidad se fija cada hora, o cada cuarto de hora, en €/MWh.
- **Gas natural (TTF, MIBGAS):** también cotiza en €/MWh de energía térmica. Por eso se pueden comparar precios de gas y de electricidad (lo haremos con el clean spark spread).
- **Planes y estadísticas:** la potencia instalada (GW) dice cuánta capacidad hay; la generación (TWh) dice cuánta energía se produjo de verdad.

**Factor de carga (o de capacidad).** Una planta casi nunca produce a tope todo el año. El factor de carga es la energía que produce de verdad dividida entre la que produciría a plena potencia las 8.760 horas:
- Factor de carga = energía producida / (potencia × 8.760 h)

Una central de gas o nuclear puede funcionar casi siempre. Una solar no produce de noche y produce menos en invierno o con nubes, así que en España su factor de carga ronda el 20 %. Por eso 1 GW solar no produce lo mismo que 1 GW nuclear.

**Fórmulas del día**
- Energía (MWh) = potencia (MW) × horas
- Factor de carga = energía real / (potencia × 8.760)
- Horas equivalentes a plena carga = energía real / potencia

**El sistema eléctrico español en 2025 (Red Eléctrica)**
- Potencia instalada: 142,5 GW (150,8 GW si se cuenta el autoconsumo).
- Solar fotovoltaica: casi 50 GW instalados contando el autoconsumo, con 8,8 GW nuevos solo en 2025.
- Generación sin autoconsumo: eólica 21,6 %, nuclear 19 % y solar fotovoltaica 18,4 %. Las renovables produjeron el 55,5 % de la electricidad.

Fíjate en la diferencia: la solar es la tecnología con más potencia instalada, pero no la que más energía produce. Es justo el efecto del factor de carga.

**Estado de la cuestión y problemas**
- **Canibalización.** Como toda la solar produce a la vez, en las horas centrales de los días soleados sobra electricidad y el precio mayorista se hunde. En España ha habido horas con precio cero e incluso negativo desde 2024. Cada MW solar nuevo vale menos que el anterior (lo veremos en el bloque 4).
- **Vertidos (curtailment).** Cuando no hay suficiente demanda ni capacidad de red, parte de la energía renovable se desperdicia.
- **Almacenamiento y red.** Para aprovechar el sol del mediodía por la noche hacen falta baterías, bombeo hidráulico y más interconexiones. El apagón del 28 de abril de 2025 abrió además el debate sobre cómo operar con seguridad una red con tanta renovable.

**Efectos en el mercado.** Más potencia solar baja los precios de las horas de sol y sube el valor de la flexibilidad (baterías, gas, hidráulica) en las horas sin sol. Esto cambia la rentabilidad de cada tecnología y los precios de los contratos a largo plazo (PPAs).

## 3. Preguntas

### Pregunta 1 · Básica
Una planta solar en Extremadura tiene 50 MW de potencia. Un día de verano funciona a plena potencia durante 6 horas. ¿Cuántos MWh produce?

Respuesta: 300
Unidad: MWh
Tolerancia: 2 %
Pista: energía = potencia × tiempo.
Solución:
1. Potencia: 50 MW. Tiempo: 6 h.
2. Energía = 50 × 6 = 300 MWh.
3. Comprobación de unidades: MW × h = MWh. Si te sale en MW, algo ha fallado.

### Pregunta 2 · Básica
Un hogar tiene contratados 4,6 kW de potencia y en un mes consume 250 kWh. ¿Qué afirmación es correcta?

- [ ] Ha consumido 4,6 kWh, que es lo que tiene contratado.
- [x] 4,6 kW es lo máximo que puede usar a la vez; 250 kWh es la energía que ha gastado en el mes.
- [ ] Ha gastado 250 kW de potencia.

Pista: kW es potencia y kWh es energía. ¿Cuál de las dos se acumula con el tiempo?
Solución:
1. La potencia contratada (4,6 kW) es el límite de lo que puede tener encendido a la vez: si pasa de ahí, salta el interruptor.
2. El consumo (250 kWh) es la energía acumulada en todo el mes.
3. En la factura pagas las dos por separado: el término de potencia por los kW contratados y el término de energía por los kWh consumidos.

### Pregunta 3 · Avanzada
En un año la planta de 50 MW produce 87.600 MWh. ¿Cuál es su factor de carga?

Respuesta: 20
Unidad: %
Tolerancia: 2 %
Pista: compara lo que produce con lo que produciría a tope las 8.760 horas.
Solución:
1. Máximo posible: 50 MW × 8.760 h = 438.000 MWh.
2. Producción real: 87.600 MWh.
3. Factor de carga = 87.600 / 438.000 = 0,20 = 20 %.
4. Equivale a 1.752 horas a plena carga al año (87.600 / 50), unas 4,8 horas al día de media.

### Pregunta 4 · Avanzada
Si un hogar consume 3.500 kWh al año, ¿a cuántos hogares equivale la producción anual de la planta (87.600 MWh)?

Respuesta: 25029
Unidad: hogares
Tolerancia: 2 %
Pista: pasa primero los MWh a kWh.
Solución:
1. 87.600 MWh × 1.000 = 87.600.000 kWh.
2. 87.600.000 / 3.500 ≈ 25.029 hogares.
3. Ojo: es una equivalencia anual en media. Por la noche la planta no abastece a ninguno de esos hogares. Por eso los titulares del tipo "abastece a 25.000 hogares" son engañosos si no hay almacenamiento.

## 4. Pregunta de comprobación
Un titular dice: "la planta producirá 50 MW al año". ¿Qué falla?

- [ ] Nada, es correcto.
- [x] El MW es potencia: la cantidad producida en un año se mide en MWh.
- [ ] Debería decir GW.

Explicación: "50 MW al año" mezcla una velocidad con un periodo de tiempo. Sería como decir que un coche "recorre 100 km/h al año".

## 5. Concepto clave
La potencia (MW) es una velocidad y la energía (MWh) una cantidad: energía = potencia × tiempo. El factor de carga explica por qué la solar es la tecnología con más potencia instalada en España pero no la que más energía produce.

## 6. Fuentes
- [Red Eléctrica: nota de prensa del Informe del Sistema Eléctrico 2025](https://www.ree.es/sites/default/files/2026-03/1103_NP_ISE_2025.pdf)
- [Red Eléctrica: REData, datos de potencia instalada y generación por tecnología](https://www.ree.es/es/datos/aldia)
- [OMIE: resultados del mercado diario de electricidad (precios en €/MWh)](https://www.omie.es/es/market-results/daily/daily-market/daily-hourly-price)

*Nota: los datos de la planta y del hogar son inventados y redondos. Los datos del sistema eléctrico son los de Red Eléctrica para 2025.*
