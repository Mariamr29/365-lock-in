# Reto · Viernes 11 de diciembre de 2026

## 1. Título y tema
Título: Alcances 1, 2 y 3
Tema: Viernes · Finanzas sostenibles · Bloque 1
Tiempo: básico 10-15 min · avanzado hasta 20 min

## 2. Teoría
**Por qué importa.** Antes de valorar si una empresa o una cartera es "verde", hay que medir cuánto emite. Esa medida es la huella de carbono, y casi todo lo que veremos los viernes (intensidad de carbono, WACI, emisiones financiadas) parte de ella.

**El estándar: GHG Protocol.** La forma de contar emisiones que usa casi todo el mundo es el *Greenhouse Gas Protocol* (GHG Protocol), creado por el World Resources Institute y el WBCSD. Cuenta los siete gases de efecto invernadero del Protocolo de Kioto, convertidos a toneladas de CO2 equivalente (t CO2e), y los divide en tres alcances para no contar dos veces lo mismo dentro de una empresa.

**Alcance 1: emisiones directas.** Las que salen de fuentes que la empresa posee o controla: el gas de sus calderas y hornos, el gasóleo de sus camiones y furgonetas, sus procesos industriales (la química de un horno de cemento) y las fugas de gases refrigerantes.

**Alcance 2: electricidad y energía compradas.** Las emisiones de generar la electricidad, el vapor, el calor o el frío que la empresa compra. No las emite ella, sino la central, pero dependen directamente de su consumo. Se calculan de dos formas, y las dos se publican:
- **Según la ubicación** (*location-based*): consumo × factor de emisión medio de la red del país.
- **Según el mercado** (*market-based*): consumo × factor de lo que ha contratado. Si compra electricidad renovable con garantías de origen, ese consumo cuenta con factor 0. El resto se calcula con el mix residual, que es más sucio que la media porque las renovables ya se las han quedado otros.

**Alcance 3: el resto de la cadena de valor.** Todas las demás emisiones indirectas, en 15 categorías: 8 aguas arriba (lo que compra, el transporte que contrata, los viajes de trabajo, los residuos...) y 7 aguas abajo (el uso de lo que vende, su fin de vida, las inversiones...). En muchos sectores es la mayor parte de la huella, y también la más difícil de medir porque depende de datos de otros.

**Doble conteo.** Las emisiones de alcance 1 de un proveedor son alcance 3 de su cliente. Dentro de una empresa no se cuenta nada dos veces, pero si sumas la huella de muchas empresas sí. Esto importará mucho cuando calculemos la huella de una cartera.

**Fórmulas del día**
- Huella total = alcance 1 + alcance 2 + alcance 3
- Alcance 2 = consumo eléctrico (MWh) × factor de emisión (t CO2e/MWh)

**La regulación: qué hay que publicar**
- **Unión Europea (CSRD).** La directiva de información corporativa sobre sostenibilidad obliga a las grandes empresas a publicar sus emisiones de alcance 1, 2 y 3 según las normas europeas ESRS (la de clima es la ESRS E1). Con el paquete de simplificación Ómnibus I, que el Consejo aprobó definitivamente el 24 de febrero de 2026, la obligación queda solo para empresas de más de 1.000 empleados y más de 450 M€ de facturación.
- **España (Real Decreto 214/2025).** Desde 2025, las empresas grandes que ya tenían que publicar información no financiera (Ley 11/2018) deben calcular su huella de carbono cada año, publicarla gratis en su web dentro de su informe de sostenibilidad y tener un plan de reducción con un objetivo cuantificado a al menos cinco años. Para las administraciones públicas, el alcance 3 entra en el cálculo desde 2028. El MITECO tiene además desde 2014 un registro voluntario de huella de carbono.

**Estado de la cuestión y problemas**
- **El alcance 3 se estima, no se mide.** Muchas empresas lo calculan multiplicando lo que gastan en cada tipo de compra por un factor medio de emisiones por euro. Es mejor que nada, pero si cambias a un proveedor más limpio que cobra lo mismo, tu huella no cambia.
- **Garantías de origen.** El alcance 2 según el mercado puede bajar a casi cero comprando certificados renovables, aunque la electricidad física que llega sea la misma. Por eso se exige publicar también el de ubicación.
- **Menos empresas obligadas.** El Ómnibus reduce mucho el número de empresas que reportan en la UE, y con ello los datos que tienen los inversores.

**Efectos en el mercado.** Los datos de alcance 1, 2 y 3 alimentan los índices ESG, los fondos que excluyen o infraponderan a los grandes emisores y la información que deben dar los bancos sobre las emisiones que financian. Una empresa con un alcance 3 mal medido puede parecer mucho más limpia de lo que es.

## 3. Preguntas

### Pregunta 1 · Básica
Una cadena de panaderías emite en un año:
- 200 t CO2e por los hornos de gas
- 50 t por la electricidad que compra
- 600 t por producir la harina y demás materias primas que compra
- 150 t por el reparto, hecho por una empresa de transporte subcontratada

¿Cuántas toneladas suman los alcances 1 y 2?

Respuesta: 250
Unidad: t CO2e
Tolerancia: 2 %
Pista: ¿quién quema el combustible: la panadería con sus equipos, la central eléctrica u otra empresa de su cadena?
Solución:
1. Hornos de gas: los quema la propia panadería, alcance 1 (200 t).
2. Electricidad comprada: alcance 2 (50 t).
3. Alcances 1 + 2 = 200 + 50 = 250 t.

### Pregunta 2 · Básica
¿En qué alcance van las 150 t del reparto subcontratado?

- [ ] Alcance 1, porque el reparto es parte del negocio de la panadería.
- [ ] Alcance 2, porque es energía que la panadería paga.
- [x] Alcance 3, porque los camiones son de otra empresa.

Pista: lo que decide el alcance es quién posee o controla la fuente de emisión.
Solución:
1. Los camiones no son de la panadería: no los posee ni los controla.
2. Por tanto no es alcance 1. Tampoco es electricidad comprada, así que no es alcance 2.
3. Es alcance 3, en la categoría de transporte y distribución aguas arriba.
4. Si la panadería tuviera sus propias furgonetas, ese gasóleo sería alcance 1.

### Pregunta 3 · Avanzada
Con los datos de la pregunta 1, ¿qué porcentaje de la huella total de la panadería es de alcance 3?

Respuesta: 75
Unidad: %
Tolerancia: 2 %
Pista: suma primero las dos fuentes de alcance 3 y luego la huella total.
Solución:
1. Alcance 3: harina y materias primas (600 t) + reparto (150 t) = 750 t.
2. Huella total: 250 + 750 = 1.000 t.
3. Porcentaje: 750 / 1.000 = 75 %.
4. Si solo miraras los alcances 1 y 2, la panadería parecería emitir cuatro veces menos de lo que emite su actividad.

### Pregunta 4 · Avanzada
La panadería consume 250 MWh de electricidad al año. El factor medio de la red es 0,20 t CO2e/MWh, y con él salen las 50 t de alcance 2 según la ubicación. Ahora contrata la mitad de su consumo con garantías de origen renovables (factor 0). La otra mitad se calcula con el mix residual, de 0,30 t CO2e/MWh. ¿Cuál es su alcance 2 según el mercado?

Respuesta: 37,5
Unidad: t CO2e
Tolerancia: 2 %
Pista: divide el consumo en dos partes y aplica a cada una su factor.
Solución:
1. Parte renovable: 125 MWh × 0 = 0 t.
2. Resto: 125 MWh × 0,30 = 37,5 t.
3. Alcance 2 según el mercado: 0 + 37,5 = 37,5 t.
4. Según la ubicación sigue siendo 250 × 0,20 = 50 t, porque la red es la misma.
5. Fíjate en que el mix residual (0,30) es más alto que la media (0,20). Si todos contaran la media sin restar lo renovable que han comprado otros, las renovables se contarían dos veces.

## 4. Pregunta de comprobación
La panadería cambia todo su contrato de luz a uno 100 % renovable con garantías de origen. ¿Qué cambia?

- [ ] Baja su alcance 1.
- [x] Baja su alcance 2 según el mercado, pero no el de ubicación.
- [ ] Baja su alcance 3.

Explicación: la electricidad comprada es alcance 2. El cálculo según el mercado refleja lo que contrata, y el de ubicación sigue usando el factor de la red. Los hornos de gas (alcance 1) y los proveedores (alcance 3) no cambian.

## 5. Concepto clave
La huella de carbono se divide en alcance 1 (lo que emites tú), alcance 2 (la energía que compras, en dos versiones, ubicación y mercado) y alcance 3 (toda tu cadena de valor, a menudo la mayor parte). En la UE la publican las grandes empresas según la CSRD y las ESRS, y en España el Real Decreto 214/2025 obliga además a tener un plan de reducción.

## 6. Fuentes
- [GHG Protocol: Corporate Standard (descarga gratuita)](https://ghgprotocol.org/corporate-standard)
- [GHG Protocol: preguntas frecuentes sobre el alcance 3 y sus 15 categorías](https://ghgprotocol.org/scope-3-frequently-asked-questions)
- [MITECO: el Gobierno aprueba el Real Decreto que crea el registro de huella de carbono (marzo de 2025)](https://www.miteco.gob.es/es/prensa/ultimas-noticias/2025/marzo/el-gobierno-aprueba-el-real-decreto-que-crea-el-registro-de-huel.html)
- [BOE: Real Decreto 214/2025, de 18 de marzo](https://www.boe.es/eli/es/rd/2025/03/18/214)
- [Comisión Europea: Corporate sustainability reporting (CSRD y Ómnibus)](https://finance.ec.europa.eu/capital-markets-union-and-financial-markets/company-reporting-and-auditing/company-reporting/corporate-sustainability-reporting_en)

*Nota: los datos de la panadería y los factores de emisión son inventados y redondos. La regulación de la teoría sale de las fuentes oficiales enlazadas.*
