/*
 * MercaLab · Trayectoria — andamiaje para explicar, no solo calcular.
 *
 * Material de lectura de los Ciclos 1 a 6, pedido por el profesor el
 * 18-12-2026 (docs/encargo-intro-2027/Prompt_andamiaje_narrativo_v1.md):
 *
 *   - METODO: cómo se trabaja cada ciclo y para qué (lista de ciclos).
 *   - PAUTA_NARRACION: la pauta del paso 5, además de las tres preguntas
 *     guía del encargo.
 *   - CICLOS[k]: la competencia del ciclo, la lectura guiada de la situación
 *     propia, el contexto de las preguntas clave y un mini caso de la historia
 *     económica de Chile resuelto en los seis movimientos.
 *
 * Nada de esto cambia los siete pasos, los sellos ni las respuestas
 * esperadas. Reglas:
 *   - Antes del sello, lo que se dice del caso propio no adelanta la
 *     dirección de los efectos: la lectura solo hace preguntas.
 *   - El mini caso usa otro desplazamiento que el caso propio cuando se
 *     puede (Rutas 3, 4 y 5). En las Rutas 1 y 6 el concepto es una regla de
 *     decisión y el mini caso muestra el razonamiento sin los números.
 *   - Los mini casos no traen cifras, solo años, y van con estado
 *     «por_verificar» y la lista de afirmaciones que el profesor verifica.
 *
 * UMD: window.MercaLabAndamiaje en el navegador y module.exports en Node.
 */
(function (raiz, fabrica) {
  'use strict';
  if (typeof module === 'object' && module.exports) module.exports = fabrica();
  else raiz.MercaLabAndamiaje = fabrica();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  var FUENTE = 'Redactado por Claude a pedido del profesor (18-12-2026); por revisar';

  var METODO = {
    titulo: 'Cómo se trabaja cada ciclo (y para qué)',
    parrafos: [
      'En este curso no basta con llegar al número correcto. Lo que buscamos es que puedas explicar qué significa ese número, de dónde sale y qué pasaría si algo cambia. Las ecuaciones son una herramienta: sirven para ordenar lo que vemos y para sacar conclusiones que otra persona puede revisar.',
      'Por eso cada ciclo repite el mismo recorrido de seis movimientos. Al principio cuesta y parece lento. Con la repetición se vuelve una forma de pensar: mirar un mercado como un sistema, donde un cambio en una parte se transmite a las demás, y desconfiar de las explicaciones que se saltan pasos.',
    ],
    movimientos: [
      { nombre: 'Observar', texto: 'Separa los hechos (lo que se ve, lo que dicen los datos) de las opiniones y de lo que todavía no sabes.' },
      { nombre: 'Elegir un modelo', texto: 'Decide con qué marco vas a ordenar esos hechos (por ejemplo, oferta y demanda) y por qué ese y no otro.' },
      { nombre: 'Leer los hechos con el modelo', texto: 'Qué cambió (el shock o la decisión), qué parte del modelo afecta (la oferta, la demanda, un costo, la frontera), en qué dirección la mueve (se expande o se contrae) y qué supones constante (ceteris paribus).' },
      { nombre: 'Deducir los efectos', texto: 'Sigue la cadena eslabón por eslabón hasta las variables que responden: precio, cantidad, ingreso, excedentes. Cada eslabón tiene que tener su «porque».' },
      { nombre: 'Narrar', texto: 'Cuenta la historia completa, con tus números, de modo que alguien que no estuvo en clase la pueda seguir sin saltos.' },
      { nombre: 'Marcar los límites', texto: 'Di qué deja afuera el modelo y qué dato te haría cambiar la conclusión.' },
    ],
    en_la_app: 'En la Trayectoria, la predicción es tu primera lectura, sin cálculos (movimientos 1 a 4). La formalización y el contraste ponen a prueba los efectos que dedujiste. La primera narración es el movimiento 5, y la salida te pide el 6.',
    cierre: 'Cada ciclo parte con un mini caso de la historia económica de Chile resuelto con estos seis movimientos. Léelo antes de tu caso: es un ejemplo de cómo se hace. Después haces lo mismo con tu propio caso y tus propios números.',
  };

  var PAUTA_NARRACION = [
    '¿Qué observaste? Los hechos de la situación, con tus números.',
    '¿Con qué modelo lo ordenaste, y por qué ese?',
    '¿Qué cambió, qué parte del modelo afectó, en qué dirección y qué supusiste constante?',
    '¿Qué efectos se siguen, eslabón por eslabón, hasta las variables que responden?',
    '¿Qué deja afuera el modelo, o qué dato te haría cambiar la conclusión?',
  ];

  var AHORA_TU = 'Ahora tú. Tu caso tiene otros hechos y puede tener otro mecanismo. No copies la conclusión del mini caso: copia el método. Empieza por el paso 1.';

  var PARTES = [
    ['observa', 'Lo que se observa'],
    ['modelo', 'El modelo que elegimos, y por qué'],
    ['lectura', 'Leer los hechos con el modelo'],
    ['efectos', 'Los efectos, eslabón por eslabón'],
    ['narracion', 'La narración completa'],
    ['limites', 'Los límites del modelo'],
  ];
  var LECTURA = [['cambio', 'Qué cambió'], ['componente', 'Qué parte del modelo afecta'], ['direccion', 'En qué dirección'], ['supuestos', 'Qué suponemos constante']];

  var CICLOS = {
    1: {
      competencia: 'Al terminar este ciclo deberías poder explicar, con tus palabras y con números, qué es el costo de oportunidad: usar un recurso escaso en una cosa significa renunciar a otra, y una buena decisión compara lo que se gana con lo que se deja de ganar. No basta con calcular la pendiente de la frontera: tienes que poder decir qué representa y por qué tiene signo negativo.',
      lectura: {
        observa: 'Hay un solo horno y un número fijo de horas a la semana. En una hora salen empanadas o panes, no las dos cosas a la vez. Todo lo que hornean se vende. Llega un pedido de pan adicional, y cada producto deja un margen distinto.',
        modelo: 'La frontera de posibilidades de producción: todas las combinaciones de empanadas y panes que el horno permite hacer en una semana. Sirve aquí porque el problema es justamente ese: un recurso escaso, las horas de horno, con dos usos posibles.',
        preguntas: [
          '¿Cuál es el recurso escaso y por qué no se puede usar para las dos cosas a la vez?',
          'Si Camila acepta el pedido, ¿se mueve la frontera o se mueve la pyme a otro punto de la misma frontera?',
          '¿Qué estás suponiendo constante: las horas de horno, lo que sale por hora, que todo se vende?',
          '¿Qué variable responde a la decisión, y en qué unidades la medirías?',
          '¿Qué deja afuera este modelo de la decisión real de Camila?',
        ],
      },
      contextos: {
        Pmax: 'La frontera responde una pregunta concreta: con las horas que hay, ¿qué combinaciones de empanadas y panes son posibles? El punto en que no se hacen empanadas te dice el máximo de pan que permite el horno, y desde ahí puedes armar la recta completa.',
        CO_emp: 'El costo de oportunidad no se mide en pesos, sino en lo que se deja de producir. Piensa en el tiempo de horno: ¿cuánto tiempo ocupa una empanada y cuántos panes se habrían hecho en ese mismo tiempo?',
        dE: 'Aceptar el pedido no agrega horas al horno: las horas que ocupa el pan nuevo se le quitan a otra cosa. Escribe el cambio con su signo.',
        umbral_mp: 'Aquí la decisión pasa de las cantidades a la plata. Aceptar conviene si lo que se gana con los panes nuevos es al menos lo que se deja de ganar con lo que ya no se hace.',
      },
      mini_caso: {
        titulo: 'Cuando California tuvo hambre: el trigo chileno y la fiebre del oro',
        epoca: '1848 a 1855, aproximadamente',
        estado: 'por_verificar',
        desplazamiento: null,
        verificar: [
          'Se descubrió oro en California en 1848 y desde 1849 llegaron buscadores de todo el mundo.',
          'Chile exportó trigo y harina a California en los años siguientes, con Valparaíso como puerto principal.',
          'Los hacendados del valle central destinaron más tierra al trigo durante ese auge.',
          'El auge se redujo en la década de 1850, cuando California y Australia aumentaron su propia producción.',
        ],
        relato: [
          'En 1848 se descubrió oro en California y, en pocos meses, llegaron miles de personas desde todo el mundo a buscar fortuna. Había un problema: casi nadie había ido a sembrar trigo. Los buscadores de oro necesitaban comer, y la comida escaseaba.',
          'Chile estaba bien ubicado para responder: tenía trigo en el valle central, molinos y puertos como Valparaíso en plena ruta del Pacífico. Durante algunos años, el trigo y la harina chilenos se vendieron muy bien en San Francisco, y muchos hacendados destinaron más tierra al trigo.',
          'La pregunta económica interesante no es solo «cuánto se ganó», sino «a qué se renunció». La tierra, los trabajadores y los bueyes que se usaban para el trigo dejaban de usarse en otra cosa, por ejemplo en la ganadería. Y el auge duró poco: cuando California y Australia empezaron a producir su propio trigo, el negocio se achicó.',
        ],
        analisis: {
          observa: 'Una demanda nueva y lejana por trigo; tierra agrícola limitada en el valle central; hacendados que destinan más tierra al trigo; un auge que termina cuando aparecen otros productores.',
          modelo: 'La frontera de posibilidades de producción de la agricultura del valle central, con dos usos de la tierra: trigo y ganado. La elegimos porque el hecho central es que un recurso escaso se reasigna entre dos usos.',
          lectura: {
            cambio: 'Sube lo que se gana con el trigo, porque se vende mejor en California.',
            componente: 'No mueve la frontera, porque la tierra es la misma. Cambia el punto que se elige sobre ella.',
            direccion: 'Más trigo y menos ganado.',
            supuestos: 'La tierra total y la técnica no cambian (ceteris paribus), y la tierra sirve para los dos usos.',
          },
          efectos: 'Si se dedica más tierra al trigo, se produce más trigo y menos ganado. Conviene hacerlo mientras lo que se gana con el trigo extra supere lo que se deja de ganar con el ganado: ese «lo que se deja de ganar» es el costo de oportunidad. Cuando el precio del trigo vuelve a caer, la comparación se da vuelta y conviene devolver tierra al ganado.',
          narracion: 'La fiebre del oro hizo que el trigo chileno valiera más en San Francisco. Como la tierra del valle central era limitada, sembrar más trigo significaba criar menos ganado: el costo de oportunidad del trigo se medía en el ganado que se dejaba de producir. Mientras el precio del trigo fue alto, ese sacrificio valió la pena. Cuando California y Australia empezaron a producir su propio trigo y el precio bajó, el mismo cálculo indicaba volver atrás. La lección no es «el trigo era buen negocio», sino que todo uso de un recurso escaso se compara con su mejor uso alternativo.',
          limites: 'La frontera recta supone que toda la tierra sirve igual para los dos usos. En la realidad, alguna tierra es mejor para trigo y otra para ganado, y por eso la frontera real es curva. El modelo tampoco considera el transporte, los riesgos del viaje ni que se podía incorporar tierra nueva al cultivo.',
        },
      },
    },

    2: {
      competencia: 'Al terminar este ciclo deberías poder explicar que, cuando algo escaso no se reparte por precio, se reparte de otra forma: por tiempo en una fila, por suerte o por contactos. Cada mecanismo tiene costos y ganadores distintos. Vas a separar lo que muestra el cálculo (cuánto valor se pierde, cuánto dura la fila) de tu opinión sobre qué es más justo.',
      lectura: {
        observa: 'Hay un número fijo de entradas. A un precio, el que vaciaría el mercado, se venden todas sin que sobre ni falte nadie. La productora quiere cobrar menos y duda entre fila virtual y sorteo.',
        modelo: 'Una demanda de entradas con oferta fija: las entradas no aumentan aunque cambie el precio. Sirve para ver qué pasa cuando el precio queda por debajo del que vacía el mercado: cuántas personas se quedan sin entrada y qué decide quién entra.',
        preguntas: [
          '¿Qué es lo escaso aquí, y por qué la cantidad no puede aumentar?',
          'Si el precio queda por debajo del que vacía el mercado, ¿cómo se compara la cantidad de gente que quiere entrada con las entradas que hay?',
          'Si el precio no decide quién entra, ¿qué lo decide en una fila y qué en un sorteo?',
          '¿Qué estás suponiendo: que nadie revende, que todos valoran igual su tiempo?',
          '¿Qué no puede decir el cálculo sobre si un mecanismo es justo?',
        ],
      },
      contextos: {
        a: 'La demanda resume cuántas personas quieren entrada a cada precio. Si al precio que vacía el mercado se piden exactamente K entradas, esa condición te permite despejar cuántas personas las querrían si fueran gratis: el intercepto.',
        exceso: 'Al bajar el precio, más gente quiere entrar, pero las entradas siguen siendo las mismas. La diferencia entre quienes las quieren y las que hay es el exceso de demanda.',
        horas_fila: 'En una fila, el tiempo hace el trabajo que no hace el precio: la gente «paga» con horas, y la fila crece hasta que el costo total de conseguir una entrada se acerca al precio que vaciaría el mercado.',
        prima_reventa: 'Si alguien compra a precio popular y puede revender, ¿hasta cuánto le pagaría quien se quedó sin entrada? Piensa en el precio que vacía el mercado.',
        V_precio: 'El valor total que obtienen los asistentes depende de quién termina con las entradas: si las tiene quien más las valora o si se reparten al azar.',
      },
      mini_caso: {
        titulo: 'Cortes de luz con horario: el racionamiento eléctrico de 1998 y 1999',
        epoca: '1998 y 1999',
        estado: 'por_verificar',
        desplazamiento: null,
        verificar: [
          'Una sequía severa redujo la generación hidroeléctrica de la zona central entre 1998 y 1999.',
          'Hubo cortes de electricidad programados por sector y por horario en Santiago y otras ciudades.',
          'Las tarifas a los hogares no subieron lo suficiente para igualar el consumo con la electricidad disponible.',
        ],
        relato: [
          'Entre 1998 y 1999, una sequía muy fuerte dejó con poca agua los embalses que movían las centrales hidroeléctricas de la zona central. Había menos electricidad disponible de la que hogares y empresas querían usar.',
          'La respuesta no fue que la tarifa de la luz subiera hasta que el consumo bajara. Se programaron cortes: cada sector de Santiago y de otras ciudades quedaba sin luz algunas horas, según un calendario publicado. La electricidad se repartió por turnos.',
          'Para mucha gente fue la primera vez que entendió, con la luz cortada, que algo escaso siempre se reparte de alguna forma. Si no lo hace el precio, lo hace otra regla.',
        ],
        analisis: {
          observa: 'Menos electricidad disponible por la sequía; tarifas a los hogares que no se ajustaron para igualar consumo y disponibilidad; cortes programados por sector y por horario.',
          modelo: 'Un mercado con oferta fija en el corto plazo (la electricidad que se puede generar con poca agua) y una demanda con pendiente negativa. Lo elegimos porque el hecho central es una escasez que no se resolvió por precio.',
          lectura: {
            cambio: 'La sequía reduce la electricidad que se puede generar.',
            componente: 'La oferta disponible en el corto plazo.',
            direccion: 'Se contrae: hay menos para repartir.',
            supuestos: 'En el corto plazo no se pueden construir centrales nuevas, la tarifa no se ajusta y todo lo demás se mantiene (ceteris paribus).',
          },
          efectos: 'Si la tarifa no sube, la cantidad que se quiere consumir supera la que hay: aparece un exceso de demanda. Algo tiene que decidir quién consume y quién no. Aquí lo decidió un calendario: cada sector recibe luz por turnos, sin importar cuánto la valore cada uno en esa hora.',
          narracion: 'La sequía redujo la electricidad que se podía producir. Con tarifas que no subieron lo necesario, la cantidad que hogares y empresas querían usar superó la disponible. Ese exceso de demanda no desaparece: hay que repartirlo. El mecanismo fue un racionamiento por horarios, que reparte la escasez de manera pareja, pero no según quién valora más la electricidad en cada momento: a un taller en plena jornada puede costarle mucho más una hora sin luz que a una casa vacía. El cálculo muestra quién gana y quién pierde con cada regla; decidir cuál es más justa es otra discusión, y conviene no mezclarlas.',
          limites: 'El modelo trata la electricidad como un solo bien, cuando su valor cambia con la hora del día y con quién la usa. Tampoco incluye los contratos entre generadoras y distribuidoras ni la discusión sobre quién debía responder por la falta de energía.',
        },
      },
    },

    3: {
      competencia: 'Al terminar este ciclo deberías poder leer una noticia y decir, con argumentos, si mueve la demanda, la oferta o ninguna, hacia dónde y por qué. La clave es preguntarse a quién afecta primero la noticia: a los que compran o a los que venden. Y distinguir un cambio en el precio del propio bien, que te mueve a lo largo de una curva, de un cambio en otra cosa, que mueve la curva completa.',
      lectura: {
        observa: 'Tres noticias en la misma semana: subió el dólar, creció el ingreso de los hogares y bajó el precio de las tablets. La empresa importa notebooks y los vende a tiendas.',
        modelo: 'Demanda y oferta de notebooks en un mercado competitivo. Lo elegimos porque cada noticia cambia algo distinto del precio de los notebooks, y el modelo te obliga a decir a quién afecta: a quienes compran (la demanda) o a quienes venden (la oferta).',
        preguntas: [
          'Para cada noticia: ¿a quién afecta primero, a los que compran notebooks o a los que los venden?',
          '¿Esa noticia cambia cuánto se quiere comprar o vender a cada precio? Entonces, ¿qué curva se mueve?',
          '¿Hacia dónde: más o menos cantidad a cada precio?',
          '¿Qué estás suponiendo constante al analizar cada noticia por separado?',
          'Si las tres noticias llegan juntas, ¿puedes saber qué pasa con el precio sin saber cuánto se mueve cada curva?',
        ],
      },
      contextos: {
        noticia_dolar: 'Un notebook importado se paga en dólares. Pregúntate quién siente primero el cambio del dólar: el que vende o el que compra.',
        noticia_ingreso: 'Con otro ingreso, ¿cambia cuántos notebooks quieren comprar los hogares a cada precio?',
        noticia_tablets: 'Una tablet puede reemplazar a un notebook para algunas personas. Si cambia el precio de la tablet, ¿qué pasa con las ganas de comprar notebooks a cada precio?',
        c1: 'El intercepto de la oferta dice cuántos notebooks se ofrecerían si el precio fuera cero. Si traerlos cuesta más, a cada precio se ofrecen menos: la oferta completa se corre.',
        P1: 'Con la nueva oferta y la misma demanda, el precio de equilibrio vuelve a ser el que iguala lo que se quiere comprar con lo que se quiere vender.',
      },
      mini_caso: {
        titulo: 'De casi cero a potencia mundial: la revolución del salmón chileno',
        epoca: 'desde la década de 1980',
        estado: 'por_verificar',
        desplazamiento: 'la oferta, a la derecha',
        verificar: [
          'El salmón no es una especie nativa de Chile.',
          'La salmonicultura en jaulas se desarrolló en el sur de Chile desde la década de 1980, con participación de Fundación Chile.',
          'Chile llegó a ser uno de los mayores productores de salmón del mundo.',
          'El salmón se volvió más accesible para los consumidores chilenos.',
        ],
        relato: [
          'El salmón no es nativo de Chile. Durante buena parte del siglo XX hubo intentos de introducirlo en ríos del sur, con resultados modestos.',
          'En la década de 1980, con apoyo de instituciones como Fundación Chile, empresas del sur aprendieron a criar salmón en jaulas en el mar, aprovechando las aguas frías y protegidas de los fiordos y canales. La técnica se difundió, se instalaron más centros de cultivo y la producción creció año tras año.',
          'En pocas décadas, Chile pasó a ser uno de los mayores productores de salmón del mundo, y el salmón dejó de ser un pescado raro para aparecer en las góndolas y en los rolls de sushi de todo el país.',
        ],
        analisis: {
          observa: 'Una técnica nueva para criar salmón; más centros de cultivo; mucha más producción; salmón más común y más accesible en el mercado.',
          modelo: 'Demanda y oferta de salmón. Lo elegimos porque hay que decidir qué cambió: ¿las ganas de comer salmón o la capacidad de producirlo?',
          lectura: {
            cambio: 'Una técnica que permite producir salmón a menor costo.',
            componente: 'La oferta, porque afecta primero a quienes producen.',
            direccion: 'Se expande, a la derecha: a cada precio se ofrece más salmón.',
            supuestos: 'La demanda no cambia por esta razón (ceteris paribus).',
          },
          efectos: 'Con más oferta y la misma demanda, al precio antiguo sobra salmón. Los vendedores compiten por los compradores y el precio baja. Con el precio más bajo, la gente compra más: se mueve a lo largo de la demanda. Nuevo equilibrio: precio más bajo y cantidad más alta.',
          narracion: 'Aprender a criar salmón en jaulas no cambió las ganas de comer salmón: cambió cuánto costaba producirlo. Por eso se movió la oferta, hacia la derecha. Al precio de antes sobraba salmón, así que el precio bajó, y con el precio más bajo más personas lo compraron. Ojo con el error típico: decir «la demanda subió porque ahora se come más salmón». Se come más porque está más barato, y eso es un movimiento a lo largo de la demanda, no un desplazamiento de la curva.',
          limites: 'En la realidad, la demanda también cambió en esos años (por ejemplo, con la moda del sushi), así que los datos mezclan los dos movimientos. Para separar cuánto se debe a la oferta y cuánto a la demanda no basta con mirar el precio y la cantidad: hacen falta más datos.',
        },
      },
    },

    4: {
      competencia: 'Al terminar este ciclo deberías poder encontrar un equilibrio y, sobre todo, explicar qué significa: el único precio en que lo que se quiere comprar coincide con lo que se quiere vender. También deberías poder contar, eslabón por eslabón, cómo un cambio en las condiciones del mercado mueve ese equilibrio, y usar el resultado para tomar una decisión de negocio.',
      lectura: {
        observa: 'Una distribuidora compra cada semana una fracción fija de lo que se transa en el mercado mayorista. Una helada dañó parte de los parrones. La gerenta tiene que decidir cuánto pedir y a qué precio espera comprar.',
        modelo: 'Demanda y oferta de uva de mesa en el mercado mayorista, con rectas. Lo elegimos porque la decisión de la gerenta depende de dos cosas que el modelo entrega juntas: el precio y la cantidad de equilibrio.',
        preguntas: [
          'Antes de la helada, ¿qué significa que el mercado esté en equilibrio?',
          'La helada, ¿afecta primero a quienes compran uva o a quienes la producen? ¿Qué curva se mueve, entonces?',
          '¿Hacia dónde: a cada precio, se ofrece o se pide más o menos uva?',
          '¿Qué estás suponiendo constante: la demanda, las otras frutas, las importaciones?',
          'Si cambia lo que se transa en el mercado, ¿qué pasa con lo que debería pedir la distribuidora?',
        ],
      },
      contextos: {
        P0: 'Antes de la helada, el mercado está en equilibrio: la cantidad de uva que quieren comprar los compradores del mayorista es igual a la que quieren vender los productores. Resolver el sistema es encontrar el único precio en que esas dos cantidades coinciden.',
        Q0: 'Con ese precio, reemplaza en la demanda y también en la oferta. Si hiciste bien el cálculo, las dos te dan la misma cantidad: esa coincidencia es una buena forma de revisar tu respuesta.',
        c1: 'El intercepto de la oferta dice cuánta uva se ofrecería si el precio fuera cero. Una helada que destruye parte de la cosecha hace que, a cada precio, haya menos uva para vender: la oferta completa se corre.',
        P1: 'Ahora la oferta es otra y la demanda sigue igual. El nuevo equilibrio vuelve a ser el precio en que lo que se quiere comprar coincide con lo que se quiere vender.',
        pedido0: 'La distribuidora compra siempre la misma fracción de lo que se transa. Su pedido depende, entonces, de la cantidad de equilibrio, no del precio.',
      },
      mini_caso: {
        titulo: 'Cuando China quiso cobre: el superciclo de los años 2000',
        epoca: 'década de 2000',
        estado: 'por_verificar',
        desplazamiento: 'la demanda, a la derecha',
        verificar: [
          'China fue el principal motor del aumento del consumo mundial de cobre en la década de 2000.',
          'Chile es el mayor productor de cobre del mundo.',
          'El precio del cobre subió con fuerza durante buena parte de esa década, cayó en la crisis de 2008 y se recuperó después.',
          'Las mineras invirtieron en ampliar y abrir yacimientos durante ese período.',
          'Parte de los ingresos fiscales del cobre se ahorró en fondos del Estado.',
        ],
        relato: [
          'A comienzos de los años 2000, China crecía a una velocidad impresionante: construía ciudades enteras, redes eléctricas, fábricas y millones de departamentos. Todo eso necesita cobre: en cables, cañerías, motores y electrodomésticos.',
          'Chile es el mayor productor de cobre del mundo, y el norte vivió años de bonanza. El precio del cobre subió con fuerza durante buena parte de esa década, con una caída brusca en la crisis financiera de 2008 y una recuperación rápida después.',
          'Se habló de un «superciclo». Las mineras invirtieron en ampliar y abrir yacimientos, y el Estado recibió más ingresos por el cobre; parte de ellos se ahorró en fondos del Estado.',
        ],
        analisis: {
          observa: 'Un país que crece muy rápido y usa cada vez más cobre; un precio del cobre al alza durante varios años; inversión minera en Chile.',
          modelo: 'Demanda y oferta mundial de cobre, con su equilibrio. Lo elegimos porque queremos explicar qué pasó con el precio y con la cantidad, y para eso hay que saber qué curva se movió.',
          lectura: {
            cambio: 'China necesita mucho más cobre.',
            componente: 'La demanda, porque afecta primero a quienes compran cobre.',
            direccion: 'Se expande, a la derecha: a cada precio se quiere comprar más cobre.',
            supuestos: 'En el corto plazo, la capacidad de las minas no cambia, y lo demás se mantiene (ceteris paribus).',
          },
          efectos: 'Al precio antiguo, ahora se quiere comprar más cobre del que se ofrece: hay exceso de demanda. Los compradores compiten y el precio sube. Al subir el precio, las mineras producen algo más (se mueven a lo largo de la oferta) y algunos compradores compran menos. Nuevo equilibrio: precio más alto y cantidad más alta.',
          narracion: 'El crecimiento de China aumentó las ganas de comprar cobre a cualquier precio: se movió la demanda mundial, hacia la derecha. Al precio de antes faltaba cobre, así que el precio subió. Ese precio más alto hizo que las mineras produjeran más con lo que ya tenían, y la cantidad también aumentó. ¿Por qué el precio subió tanto y la cantidad tan poco? Porque abrir una mina toma años: en el corto plazo la oferta reacciona poco al precio, y casi todo el ajuste lo hace el precio.',
          limites: 'El modelo trata el mercado como si se ajustara de inmediato. En el cobre, la oferta de largo plazo reacciona más que la de corto plazo: las inversiones del superciclo aumentaron la producción años después, cuando la demanda ya crecía menos. Además, el precio del cobre también se mueve por expectativas y por el dólar, que el modelo deja afuera.',
        },
      },
    },

    5: {
      competencia: 'Al terminar este ciclo deberías poder explicar qué miden el excedente del consumidor y el del productor, calcularlos como áreas y, sobre todo, usarlos para responder quién gana y quién pierde cuando algo cambia en un mercado. Con esa herramienta, la pregunta «¿a quién beneficia?» deja de ser solo una opinión y pasa a tener una respuesta que se puede revisar.',
      lectura: {
        observa: 'Una cadena de supermercados abre un centro de distribución y le cuesta menos llevar arroz a sus salas. Dos gerentes discuten cuánto debería cambiar el precio y quién se queda con la ganancia.',
        modelo: 'Demanda y oferta de arroz, con excedentes. Lo elegimos porque la discusión entre los gerentes es, justamente, sobre cómo se reparte entre clientes y supermercados el beneficio de un cambio de costos.',
        preguntas: [
          'El menor costo, ¿afecta primero a quienes compran arroz o a quienes lo venden? ¿Qué curva se mueve?',
          '¿Hacia dónde se mueve y cuánto, medido en pesos por kilo?',
          '¿Qué tendrías que saber para responder cuánto cambia el precio?',
          '¿Qué estás suponiendo: que los supermercados compiten entre sí, que la demanda no cambia?',
          '¿Qué mide el excedente y qué deja afuera?',
        ],
      },
      contextos: {
        EC0: 'El excedente del consumidor mide cuánto más estarían dispuestos a pagar los clientes por el arroz que compran, comparado con lo que efectivamente pagan. En el gráfico es el área entre la demanda y el precio, hasta la cantidad que se transa.',
        EP0: 'El excedente del productor mide cuánto reciben los vendedores por sobre el mínimo que habrían aceptado. Es el área entre el precio y la oferta. Ojo: la oferta no parte necesariamente en precio cero.',
        P1: 'Un menor costo de llevar el arroz hace que, a cada precio, los supermercados estén dispuestos a vender más: la oferta se corre. Con la demanda igual, busca de nuevo el precio que iguala las dos cantidades.',
        traspaso: 'Compara cuánto cambió el precio con cuánto bajó el costo. Esa fracción te dice qué parte del ahorro llegó a los clientes; el resto se lo quedan los supermercados.',
      },
      mini_caso: {
        titulo: 'El Mundial de 1962 y la fiebre de los televisores',
        epoca: '1962',
        estado: 'por_verificar',
        desplazamiento: 'la demanda, a la derecha',
        verificar: [
          'Chile organizó la Copa Mundial de Fútbol de 1962.',
          'El terremoto de Valdivia de 1960 es el de mayor magnitud registrado.',
          'La televisión en Chile comenzó con canales universitarios a fines de la década de 1950.',
          'El Mundial de 1962 aumentó el interés por comprar televisores en Chile.',
          'Chile obtuvo el tercer lugar en ese Mundial.',
        ],
        relato: [
          'En 1962 Chile organizó la Copa Mundial de Fútbol, apenas dos años después del terremoto de Valdivia de 1960, el más fuerte registrado en la historia. Sacar adelante el torneo igual fue una cuestión de orgullo nacional.',
          'La televisión chilena estaba recién empezando: unos pocos canales universitarios transmitían algunas horas al día y muy pocos hogares tenían televisor. El Mundial cambió eso: mucha gente quiso ver los partidos y creció el interés por comprar un televisor.',
          'Chile llegó al tercer lugar del torneo, su mejor resultado en un Mundial. Muchas familias vieron esos partidos en un televisor nuevo, o en el de algún vecino.',
        ],
        analisis: {
          observa: 'Un evento que muchos quieren ver; una tecnología nueva y escasa en los hogares; más interés por comprar televisores en esos meses.',
          modelo: 'Demanda y oferta de televisores, con excedentes. Lo elegimos porque, además de saber qué pasa con el precio y la cantidad, queremos saber quién gana con el cambio.',
          lectura: {
            cambio: 'Aumentan las ganas de tener televisor por el Mundial.',
            componente: 'La demanda, porque afecta primero a quienes compran.',
            direccion: 'Se expande, a la derecha.',
            supuestos: 'El costo de fabricar o traer televisores no cambia (ceteris paribus).',
          },
          efectos: 'Con más demanda y la misma oferta, suben el precio y la cantidad vendida. El excedente del productor crece por dos razones: se vende más y a mejor precio. En el modelo con rectas, si la demanda se corre en paralelo, el excedente del consumidor también crece, porque hay más compradores que valoran el televisor por sobre su precio. Pero ojo: quienes igual habrían comprado ahora pagan más.',
          narracion: 'El Mundial de 1962 hizo que más personas quisieran un televisor. Eso no cambió cuánto costaba fabricarlos o traerlos: cambió las ganas de comprar. Por eso se movió la demanda, hacia la derecha. Con la oferta en su lugar, el precio y la cantidad suben. Los vendedores ganan claramente: venden más y más caro, y su excedente crece. Los compradores en conjunto también ganan, porque muchos pudieron ver el Mundial en su casa, aunque los que igual habrían comprado pagaron más. Medir los excedentes permite decir cuánto gana cada grupo, en vez de quedarse en «a todos les fue bien».',
          limites: 'El modelo trata el Mundial como un cambio permanente de la demanda, pero fue un evento de pocas semanas: después, el interés pudo bajar. Además, el excedente mide la disposición a pagar en pesos y no recoge cosas como ver el partido en la casa del vecino, que no pasa por el mercado.',
        },
      },
    },

    6: {
      competencia: 'Al terminar este ciclo deberías poder explicar qué mide la elasticidad precio de la demanda (cuánto reaccionan los compradores, en porcentaje, cuando el precio cambia en un porcentaje) y usarla para decidir. La pregunta del ciclo no tiene una respuesta que sirva para todos: lo que conviene depende del punto de la curva en que estás, y tienes que poder explicar por qué.',
      lectura: {
        observa: 'Una aerolínea opera una ruta. Sabe cuántos pasajes vende hoy y cuántos pierde por cada mil pesos de alza en la tarifa. Quiere aumentar su ingreso semanal.',
        modelo: 'Una demanda lineal de pasajes y el ingreso total (tarifa por pasajes vendidos). Lo elegimos porque la decisión depende de cuánto reaccionan los pasajeros a la tarifa, y eso es lo que mide la elasticidad.',
        preguntas: [
          'Si la aerolínea cambia la tarifa, ¿qué dos efectos opuestos tiene eso sobre su ingreso?',
          '¿Cuál de los dos pesa más, y de qué depende?',
          '¿Por qué no basta con saber cuántos pasajes se pierden por cada mil pesos (la pendiente)?',
          '¿Qué estás suponiendo: que la competencia no reacciona, que la demanda no cambia?',
          '¿Qué no mira el ingreso total que sí le importa a la aerolínea?',
        ],
      },
      contextos: {
        Q0: 'Tu demanda dice cuántos pasajes se venden a cada tarifa. Reemplaza la tarifa actual.',
        IT0: 'El ingreso total es lo que entra a la caja: tarifa por pasajes vendidos.',
        eps0: 'La elasticidad compara cambios en porcentaje: en qué porcentaje cambian los pasajes vendidos cuando la tarifa cambia en uno por ciento. Por eso depende del punto de la curva en que estás, y no solo de la pendiente.',
        tramo: 'Si los pasajes reaccionan más que la tarifa (en porcentaje), la demanda es elástica en ese punto; si reaccionan menos, es inelástica.',
        dIT: 'Compara el ingreso antes y después. Fíjate si el resultado calza con lo que esperabas según el tramo.',
      },
      mini_caso: {
        titulo: 'Volar por menos: la llegada de las aerolíneas de bajo costo',
        epoca: 'década de 2010',
        estado: 'por_verificar',
        desplazamiento: null,
        verificar: [
          'Aerolíneas de bajo costo comenzaron a operar vuelos nacionales en Chile a mediados de la década de 2010.',
          'Las aerolíneas que ya operaban también ajustaron sus tarifas.',
          'El número de pasajeros en vuelos nacionales creció con fuerza en esos años.',
          'Muchas personas viajaron en avión por primera vez en ese período.',
          'Las aerolíneas cobran tarifas distintas según la anticipación de la compra.',
        ],
        relato: [
          'Durante mucho tiempo, viajar en avión dentro de Chile fue algo que muchas familias hacían muy poco. Para ir al norte o al sur, lo habitual era el bus, aunque tomara muchas horas.',
          'A mediados de la década de 2010 empezaron a operar en Chile aerolíneas de bajo costo: tarifas base más bajas, cobro aparte por la maleta o por elegir asiento, y aviones que vuelan más horas al día. Las aerolíneas que ya estaban también ajustaron sus tarifas.',
          'El número de pasajeros en vuelos nacionales creció con fuerza en esos años, y mucha gente se subió a un avión por primera vez.',
        ],
        analisis: {
          observa: 'Tarifas más bajas en vuelos nacionales; más pasajeros; viajeros que antes usaban el bus o no viajaban; tarifas que siguen siendo altas en algunos horarios y fechas.',
          modelo: 'La demanda de pasajes y su elasticidad precio. La elegimos porque la pregunta de negocio es si bajar las tarifas aumenta o reduce el ingreso, y eso depende de cuánto reaccionan los pasajeros.',
          lectura: {
            cambio: 'Bajan las tarifas.',
            componente: 'No mueve la demanda: es un movimiento a lo largo de ella.',
            direccion: 'Menor precio y más pasajes vendidos.',
            supuestos: 'La demanda de cada tipo de viajero no cambia por otras razones (ceteris paribus).',
          },
          efectos: 'Al bajar la tarifa pasan dos cosas: cada pasaje deja menos plata (efecto precio) y se venden más pasajes (efecto cantidad). Si los pasajeros reaccionan mucho, como quien viaja de vacaciones y puede elegir el bus, gana el segundo efecto y el ingreso sube: demanda elástica. Si reaccionan poco, como quien viaja por trabajo y tiene que estar en una fecha fija, gana el primero y bajar la tarifa reduce el ingreso: demanda inelástica.',
          narracion: 'Las aerolíneas de bajo costo apostaron a que muchos viajeros reaccionan fuerte al precio. Para quien viaja de vacaciones, el avión compite con el bus: una tarifa más baja convence a muchos, y vender más pasajes compensa cobrar menos por cada uno. En ese grupo, bajar la tarifa puede aumentar el ingreso. Pero no todos los viajeros son iguales: quien tiene que estar en una reunión el lunes a primera hora reacciona poco al precio, y bajarle la tarifa solo reduce lo que paga. Por eso las mismas aerolíneas cobran poco a quien reserva con anticipación y mucho a quien compra a última hora. «¿Subir o bajar?» no tiene una respuesta única: depende de la elasticidad en el punto en que estás, y eso se calcula.',
          limites: 'El modelo mira solo el ingreso, pero a la aerolínea le importa la ganancia: llenar un asiento en un avión que igual va a volar cuesta poco, y eso también explica las tarifas bajas. Tampoco muestra cómo reacciona la competencia ni pone el bus como alternativa explícita.',
        },
      },
    },
  };

  return { FUENTE: FUENTE, METODO: METODO, PAUTA_NARRACION: PAUTA_NARRACION, AHORA_TU: AHORA_TU,
    PARTES: PARTES, LECTURA: LECTURA, CICLOS: CICLOS };
});
