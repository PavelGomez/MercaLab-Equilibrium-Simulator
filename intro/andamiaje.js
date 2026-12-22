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
 *   - Lo que ve el estudiante (relato y análisis) no trae cifras, solo años
 *     y meses. Las cifras van en `docente`, la ficha del profesor, que la
 *     interfaz no muestra.
 *   - Revisión histórica: dictamen del profesor del 18-12-2026
 *     (MercaLab_Revision_historica_para_Claude_Code.md). Cada afirmación de
 *     `verificar` dice qué la respalda (confirma, parcial o sin_fuente) y
 *     cita claves de `fuentes`; cuando sustituye a una anterior, la `nota`
 *     lo deja constar. `abiertas` lista lo que sigue sin acreditarse.
 *   - Cada fuente trae autor, fecha, título, URL, referencia APA y
 *     localizador. Las claves en mayúsculas son las del dictamen; las demás,
 *     de la búsqueda anterior (FUENTES_CONSULTA).
 *   - Desde el Ciclo 7 el mini caso trae `escena` (pedido del profesor del
 *     21-12-2026): ficha, voces, decisión, esquema de antes y después, y tres
 *     respuestas que distinguen opinar, describir y razonar. Los personajes son
 *     imaginados y la página lo dice; `observa` separa lo documentado.
 *   - El estado sigue «por_verificar» hasta que el profesor lo cambie.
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
  var FUENTES_CONSULTA = '2026-12-18';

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
  // La pregunta que abre cada parte del análisis. Son las mismas en todos los ciclos.
  var PREGUNTAS_PARTES = {
    observa: '¿Qué está documentado, qué es opinión y qué no se sabe?',
    modelo: '¿Con qué marco ordeno estos hechos, y por qué este y no otro?',
    lectura: '¿Cómo traduzco la historia al modelo?',
    efectos: '¿Qué ocurre después, y por qué cada paso lleva al siguiente?',
    narracion: '¿Puedo contarlo entero, sin saltos, a alguien que no estuvo?',
    limites: '¿Qué queda afuera y qué dato me haría cambiar de conclusión?',
  };
  // La ficha con que se abre la escena de los mini casos 7 en adelante.
  var FICHA = [['sector', 'Sector'], ['lugar', 'Lugar'], ['momento', 'Momento'], ['cambio', 'Qué cambió'], ['decide', 'Quién decide']];
  var RESPUESTAS = [['opinar', 'Opinar'], ['describir', 'Describir'], ['razonar', 'Razonar con un modelo']];
  var ESCENA_IMAGINADA = 'Los personajes de esta escena y lo que dicen son imaginados. El análisis separa lo que está documentado.';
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
        titulo: 'El oro estaba en California. ¿Por qué sembrar más trigo en Chile?',
        epoca: '1848 a 1855, aproximadamente',
        estado: 'por_verificar',
        desplazamiento: null,
        fuentes: {
          BAU: {
            autor: 'Bauer, A. J.',
            fecha: '1970',
            titulo: 'Expansión económica en una sociedad tradicional: Chile central en el siglo XIX',
            url: 'https://www.memoriachilena.gob.cl/archivos2/pdfs/MC0063685.pdf#page=141',
            apa: 'Bauer, A. J. (1970). Expansión económica en una sociedad tradicional: Chile central en el siglo XIX. Historia, 9, 137–235.',
            localizador: 'Apartado «Los nuevos mercados del Pacífico», pp. 146–148, tabla 1-1 y párrafos contiguos.',
          },
          MOO: {
            autor: 'Moore, D. (California State Parks)',
            fecha: '2005',
            titulo: 'Gold Trek: 4th grade pre-visit activity guide',
            url: 'https://www.parks.ca.gov/pages/552/files/goldtrekprevisit.pdf#page=7',
            apa: 'Moore, D. (2005). Gold Trek: 4th grade pre-visit activity guide. Columbia State Historic Park, California State Parks.',
            localizador: 'Apartados sobre la migración de 1849 y el abastecimiento de las minas por río y carreta.',
          },
          PAR: {
            autor: 'California State Parks',
            fecha: 's. f.',
            titulo: 'Gold rush prices worksheet',
            url: 'https://www.parks.ca.gov/pages/22922/files/worksheet-goldrushprices.pdf#page=1',
            apa: 'California State Parks. (s. f.). Gold rush prices worksheet [Material educativo].',
            localizador: 'Introducción y lista de precios de los campamentos en 1851. Usar como apoyo cualitativo.',
          },
          BRO: {
            autor: 'Brock, P. L.',
            fecha: '2022',
            titulo: 'The California Gold Rush and the creation of Chile\'s national mortgage bank: The Caja de Crédito Hipotecario',
            url: 'https://doi.org/10.53077/haal.v3i02.129',
            apa: 'Brock, P. L. (2022). The California Gold Rush and the creation of Chile\'s national mortgage bank: The Caja de Crédito Hipotecario. Historia Agraria de América Latina, 3(2), 1–29.',
            localizador: 'P. 5, tabla 1 y nota de conversión de harina en trigo. Columnas físicas para California y Australia.',
          },
          mc_auge: {
            autor: 'Biblioteca Nacional de Chile, Memoria Chilena',
            fecha: 's. f.',
            titulo: 'Auge cerealero',
            url: 'https://www.memoriachilena.gob.cl/602/w3-article-97781.html',
            apa: 'Biblioteca Nacional de Chile. (s. f.). Auge cerealero. Memoria Chilena.',
            localizador: 'Párrafo sobre los dos nuevos mercados para la exportación de trigo y harina.',
          },
          mc_export: {
            autor: 'Biblioteca Nacional de Chile, Memoria Chilena',
            fecha: 's. f.',
            titulo: 'Exportación de trigo',
            url: 'https://www.memoriachilena.gob.cl/602/w3-article-94448.html',
            apa: 'Biblioteca Nacional de Chile. (s. f.). Exportación de trigo. Memoria Chilena.',
            localizador: 'Párrafo sobre la apertura de los mercados de California y Australia.',
          },
        },
        verificar: [
          { afirmacion: 'En vísperas de la fiebre del oro, un diario de Talca se quejaba de que sobraba trigo y faltaban compradores.', respaldo: 'confirma', fuentes: ['BAU'] },
          { afirmacion: 'En 1849 llegaron decenas de miles de buscadores de oro a California. En los campamentos escaseaban provisiones y en la bahía de San Francisco se dependía de alimentos importados.', respaldo: 'confirma', fuentes: ['MOO', 'PAR', 'BAU'], nota: 'Dictamen del profesor (18-12-2026), n.º 1: acotar la escasez. Sustituye a «Llegaron miles de buscadores de oro a California y la comida escaseaba», que generalizaba la escasez a toda California y no tenía fuente.' },
          { afirmacion: 'Para llegar a las minas, parte de las provisiones pasaba del barco a una embarcación de río y de ahí a una carreta.', respaldo: 'confirma', fuentes: ['MOO'] },
          { afirmacion: 'Entre lo que vendían los comerciantes de los campamentos había palas, café y harina.', respaldo: 'confirma', fuentes: ['PAR'] },
          { afirmacion: 'El descubrimiento de oro en California abrió un mercado nuevo para el trigo y la harina de Chile.', respaldo: 'confirma', fuentes: ['mc_auge', 'mc_export', 'BAU'] },
          { afirmacion: 'A mediados de la década de 1850, California ya producía casi todo el trigo que necesitaba. Las ventas chilenas a ese destino se redujeron drásticamente.', respaldo: 'confirma', fuentes: ['BAU', 'BRO'], nota: 'Dictamen del profesor (18-12-2026), n.º 9: reemplazar «se cerró». Sustituye a «El mercado de California se cerró hacia mediados de la década de 1850, cuando California empezó a producir su propio trigo», que se apoyaba en Wikipedia.' },
        ],
        abiertas: [],
        relato: [
          'En vísperas de la fiebre del oro, un diario de Talca se quejaba de que sobraba trigo y faltaban compradores. En 1849, a miles de kilómetros, los buscadores de oro necesitaban abastecerse. Para llegar a las minas, parte de las provisiones pasaba del barco a una embarcación de río y de ahí a una carreta. Entre las cosas que vendían los comerciantes había palas, café y harina.',
          'Desde Chile se podía hacer negocio con el oro sin sacar una pepita. Imagina que tienes un potrero donde pasta tu ganado y un molino te ofrece comprar trigo. Si siembras ese terreno, ¿qué pierdes aunque sea tuyo y ya esté pagado?',
          'Hacia 1855, California ya cosechaba casi todo el trigo que necesitaba. Ahora que ese comprador pedía mucho menos, ¿volverías a sembrar el mismo potrero?',
        ],
        analisis: {
          observa: 'En Chile sobraba trigo y faltaban compradores. En California, los buscadores de oro necesitaban abastecerse, y entre lo que vendían los comerciantes había harina. Un agricultor tiene un potrero que puede usar para el ganado o para el trigo. Hacia 1855, California ya cosechaba casi todo el trigo que necesitaba.',
          modelo: 'La frontera de posibilidades de producción del predio, con dos usos de la tierra: trigo y ganado. La elegimos porque la decisión del agricultor es cómo repartir un recurso escaso, el potrero, entre dos usos.',
          lectura: {
            cambio: 'Aparece un comprador que paga bien por el trigo: sembrar trigo pasa a rendir más que antes.',
            componente: 'No mueve la frontera: el potrero conserva la misma capacidad productiva. Cambia el punto que conviene elegir sobre ella.',
            direccion: 'Hacia más trigo y menos ganado.',
            supuestos: 'La tierra total y la técnica no cambian (ceteris paribus), y el potrero sirve para los dos usos.',
          },
          efectos: 'Sembrar el potrero significa renunciar al ganado que pastaba ahí. Lo que se deja de ganar con ese ganado es el costo de oportunidad del trigo: el valor de la mejor alternativa sacrificada, aunque el potrero sea propio y esté pagado. Conviene sembrar mientras lo que se gana con el trigo supere lo que se deja de ganar con el ganado. Una oferta de compra más atractiva cambia esa comparación sin cambiar lo que el potrero puede producir. Si el comprador pide mucho menos, la comparación puede darse vuelta.',
          narracion: 'La fiebre del oro le dio al trigo chileno un comprador que pagaba bien. Eso no agrandó el potrero: cambió lo que convenía hacer con él. Sembrar trigo significaba criar menos ganado, y lo que se dejaba de ganar con ese ganado era el costo de oportunidad del trigo, aunque la tierra fuera propia y estuviera pagada. Mientras el trigo rindió más que el ganado, sembrar valió la pena. Hacia 1855, California ya cosechaba casi todo el trigo que necesitaba y pedía mucho menos: había que hacer de nuevo la misma comparación. La lección no es «el trigo era buen negocio», sino que todo uso de un recurso escaso se compara con su mejor alternativa.',
          limites: 'La frontera recta supone que todo el potrero sirve igual para los dos usos; en la realidad, alguna tierra es mejor para trigo y otra para ganado, y la frontera es curva. El modelo tampoco considera el transporte ni los riesgos del viaje. Y deja afuera algo que pasó: si se pierde un comprador y aparece otro en otra parte, la decisión del agricultor cambia otra vez.',
        },
        docente: [
          { titulo: 'Dato docente', texto: 'Según la tabla 1 de Brock, los envíos de trigo y harina a California, expresados en equivalente de trigo, pasaron de 277.000 quintales métricos en 1850 a 15.000 en 1855. Es una caída de 94,6 %. Ese último año, Australia recibió 324.000 quintales equivalentes. Pregunta qué pasaría con la decisión del agricultor si perdiera un comprador y apareciera otro.', fuentes: ['BRO'] },
          { titulo: 'Control histórico y económico', texto: 'Bauer reproduce la queja de Talca y documenta la dependencia alimentaria de la bahía. Moore describe el trayecto de las provisiones. Evita generalizar la escasez a toda California o afirmar que antes nadie cultivaba trigo. Usa la serie de Brock sin sumarle la columna de harina de otra reconstrucción. En el ejemplo, el costo de oportunidad es el valor de la mejor alternativa sacrificada. Una oferta de compra más atractiva cambia los incentivos, aunque el predio conserve la misma capacidad productiva.', fuentes: ['BAU', 'MOO', 'PAR', 'BRO'] },
        ],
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
        titulo: '¿A quién le toca quedarse sin luz?',
        epoca: '1998 y 1999',
        estado: 'por_verificar',
        desplazamiento: null,
        fuentes: {
          BER: {
            autor: 'Bernstein Letelier, J. S. (Centro de Estudios Públicos)',
            fecha: '1999-05',
            titulo: 'Racionamiento eléctrico: Causas y posibles soluciones',
            url: 'https://static.cepchile.cl/uploads/cepchile/2022/09/pder_006_1999_05_n209.pdf#page=2',
            apa: 'Bernstein Letelier, J. S. (1999, mayo). Racionamiento eléctrico: Causas y posibles soluciones (Puntos de Referencia n.º 209). Centro de Estudios Públicos.',
            localizador: 'P. 2, inicio del racionamiento y coordinación de cortes rotativos.',
          },
          IPS: {
            autor: 'Corresponsal de IPS',
            fecha: '1999-04-27',
            titulo: 'Chile: Tras duro emplazamiento de Frei se agrava crisis eléctrica',
            url: 'https://ipsnoticias.net/1999/04/chile-tras-duro-emplazamiento-de-frei-se-agrava-crisis-electrica/',
            apa: 'Corresponsal de IPS. (1999, 27 de abril). Chile: Tras duro emplazamiento de Frei se agrava crisis eléctrica. Inter Press Service.',
            localizador: 'Segundo párrafo, cambio de duración de los cortes programados en Santiago.',
          },
          dgs_2000: {
            autor: 'Díaz, C., Galetovic, A., y Soto, R.',
            fecha: '2000-06',
            titulo: 'La crisis eléctrica de 1998-1999: causas, consecuencias y lecciones',
            url: 'https://fen.uahurtado.cl/wp-content/uploads/2010/07/inv126.pdf',
            apa: 'Díaz, C., Galetovic, A., & Soto, R. (2000, junio). La crisis eléctrica de 1998-1999: causas, consecuencias y lecciones [Documento de trabajo].',
            localizador: 'Resumen, p. 1, e Introducción, pp. 2–3.',
          },
        },
        verificar: [
          { afirmacion: 'La peor sequía del siglo redujo la electricidad disponible en el sistema central entre 1998 y 1999.', respaldo: 'confirma', fuentes: ['dgs_2000'] },
          { afirmacion: 'La central térmica Nehuenco estuvo fuera de servicio por un período largo.', respaldo: 'confirma', fuentes: ['dgs_2000'] },
          { afirmacion: 'Los cortes de luz comenzaron en noviembre de 1998 y al principio hubo descoordinación.', respaldo: 'confirma', fuentes: ['BER'] },
          { afirmacion: 'Hubo cortes rotativos en distintos puntos de la red. En Santiago se programaron interrupciones cuya duración cambió durante abril de 1999.', respaldo: 'confirma', fuentes: ['BER', 'IPS'], nota: 'Dictamen del profesor (18-12-2026), n.º 2: precisar la regla. Sustituye a «Los cortes se organizaron por sector y por horario, según un calendario», que no tenía fuente.' },
          { afirmacion: 'A fines de marzo de 1999 volvió a fallar la central Nehuenco.', respaldo: 'parcial', fuentes: ['dgs_2000'], nota: 'El texto del profesor lo afirma y se conserva. Díaz, Galetovic y Soto documentan una falla prolongada de Nehuenco, sin esa fecha; el artículo de IPS del 27 de abril de 1999 no menciona Nehuenco. Falta una fuente para la fecha.' },
          { afirmacion: 'Los precios no subieron lo suficiente: usuarios y empresas pagaban por la electricidad mucho menos que su costo de oportunidad en la escasez.', respaldo: 'confirma', fuentes: ['dgs_2000'] },
          { afirmacion: 'Hay economistas que sostienen que los cortes se podrían haber evitado con un mejor manejo del agua embalsada y precios más flexibles.', respaldo: 'confirma', fuentes: ['dgs_2000'] },
        ],
        abiertas: [
          'Que todas las comunas conocieran un calendario uniforme de cortes: las fuentes permiten reconstruir la rotación y la programación, no un calendario nacional.',
          'La fecha de la segunda falla de Nehuenco (fines de marzo de 1999).',
        ],
        relato: [
          'En noviembre de 1998 comenzaron los cortes de luz. Al principio hubo descoordinación. Después se organizaron turnos en distintos puntos de la red. A fines de marzo de 1999 volvió a fallar la central Nehuenco y, en abril, en Santiago se alargaron los cortes programados.',
          'Imagina una panadería que acaba de meter el pan al horno eléctrico y una casa donde a esa hora no hay nadie. A ambas les cortan la luz durante el mismo tiempo. ¿Perdieron lo mismo?',
        ],
        analisis: {
          observa: 'Había menos electricidad disponible: una sequía muy fuerte y la falla de una central. Los cortes empezaron en noviembre de 1998 y se organizaron por turnos en distintos puntos de la red; en abril de 1999, en Santiago se alargaron. La tarifa no subió hasta igualar el consumo con la electricidad disponible.',
          modelo: 'Un mercado con oferta fija en el corto plazo (la electricidad que se puede generar) y una demanda con pendiente negativa. Lo elegimos porque obliga a separar dos cosas: cuánta energía hay disponible y qué regla decide quién debe ajustar su consumo.',
          lectura: {
            cambio: 'La sequía, y la falla de una central, reducen la electricidad que se puede generar.',
            componente: 'La oferta disponible en el corto plazo.',
            direccion: 'Se contrae: hay menos para repartir.',
            supuestos: 'En el corto plazo no se pueden construir centrales nuevas, la tarifa no se ajusta y todo lo demás se mantiene (ceteris paribus).',
          },
          efectos: 'Si la tarifa no sube, la cantidad que se quiere consumir supera la que hay: aparece un exceso de demanda. Algo tiene que decidir quién ajusta su consumo. Aquí lo decidieron los cortes rotativos: a cada punto de la red le tocaba su turno sin luz, sin importar cuánto valorara la electricidad en esa hora.',
          narracion: 'La sequía, sumada a la falla de una central, redujo la electricidad que se podía producir. Con tarifas que no subieron lo necesario, la cantidad que hogares y empresas querían usar superó la disponible. Ese exceso de demanda no desaparece: alguien tiene que consumir menos. La regla fue cortar por turnos en distintos puntos de la red. Esa regla reparte el tiempo sin luz, pero no reparte igual el daño: a la panadería con el pan en el horno una hora sin luz le cuesta mucho más que a la casa vacía. Cuánta energía hay es una cosa; qué regla decide quién se ajusta es otra. El cálculo muestra quién gana y quién pierde con cada regla; decidir cuál es más justa es otra discusión, y conviene no mezclarlas.',
          limites: 'El modelo trata la electricidad como un solo bien, cuando su valor cambia con la hora del día y con quién la usa. Tampoco incluye los contratos entre generadoras y distribuidoras ni el agua guardada en los embalses, que se puede usar hoy o dejar para mañana. Algunos economistas que estudiaron la crisis sostienen que los cortes se podrían haber evitado: con precios que subieran en la escasez, el consumo habría bajado antes y el agua habría alcanzado para más tiempo. Es una conclusión discutible y vale la pena discutirla.',
        },
        docente: [
          { titulo: 'Dato docente', texto: 'El 11 de noviembre de 1998, a las 17:30, comenzaron interrupciones de hasta dos horas diarias. El 27 de abril de 1999, la prensa informó que en Santiago los cortes programados pasaron de dos a tres horas. Son dos episodios distintos.', fuentes: ['BER', 'IPS'] },
          { titulo: 'Control histórico y económico', texto: 'Se usa «cortes rotativos en distintos puntos de la red» en vez de «calendario por barrios». Las fuentes permiten reconstruir la rotación y la programación, sin afirmar que todas las comunas conocían un calendario uniforme ni que los daños se repartieran por igual. Se eliminó la conjetura sobre lo que la gente comprendió «por primera vez». Distingue la energía disponible de la regla que determina quién debe ajustar su consumo.', fuentes: ['BER', 'IPS'] },
        ],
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
        titulo: 'Los salmones que no volvieron',
        epoca: 'desde la década de 1970',
        estado: 'por_verificar',
        desplazamiento: 'la oferta, a la derecha',
        fuentes: {
          FAO: {
            autor: 'Brenner, T. (FAO)',
            fecha: '1994',
            titulo: 'Las pesquerías de aguas continentales frías en América Latina',
            url: 'https://www.fao.org/4/t4675s/t4675s02.htm',
            apa: 'Brenner, T. (1994). Las pesquerías de aguas continentales frías en América Latina (COPESCAL, Documento Ocasional n.º 7). Organización de las Naciones Unidas para la Agricultura y la Alimentación.',
            localizador: 'Sección 2.4, «Chile», importación de huevos, río Cautín y criadero de Río Blanco.',
          },
          JIC: {
            autor: 'Japan International Cooperation Agency',
            fecha: '2014-01',
            titulo: 'Chile\'s road to becoming a top salmon exporter',
            url: 'https://www.jica.go.jp/Resource/english/publications/j-world/c8h0vm00008mqace-att/1401_04.pdf#page=1',
            apa: 'Japan International Cooperation Agency. (2014, enero). Chile\'s road to becoming a top salmon exporter. JICA\'s World, 8.',
            localizador: 'Liberación de 1973, regreso del salmón keta en 1986 y cambio de orientación desde 1987.',
          },
          BC: {
            autor: 'Banco Central de Chile',
            fecha: '2003-05',
            titulo: 'Indicadores de comercio exterior',
            url: 'https://si3.bcentral.cl/estadisticas/principal1/informes/se/comex/ice052003.pdf#page=25',
            apa: 'Banco Central de Chile. (2003, mayo). Indicadores de comercio exterior.',
            localizador: 'Cuadro 1, «Variación anual de los índices de cantidad y precio de las exportaciones nacionales, 1998–2002», fila Salmón. Leer las dos columnas de 2001 y las dos de 2002.',
          },
          fch: {
            autor: 'Fundación Chile',
            fecha: 's. f.',
            titulo: 'Salmon farming',
            url: 'https://fch.cl/noticia/salmon-farming',
            apa: 'Fundación Chile. (s. f.). Salmon farming.',
            localizador: 'Párrafos sobre Salmones Antártica y el desarrollo del cultivo en el sur.',
          },
        },
        verificar: [
          { afirmacion: 'El salmón del Atlántico y el coho, también llamado salmón plateado, son especies introducidas en Chile.', respaldo: 'confirma', fuentes: ['FAO', 'JIC'], nota: 'Dictamen del profesor (18-12-2026), n.º 10: precisar especies. Sustituye a «El salmón no es una especie nativa de Chile», que solo respaldaba una fuente sobre el salmón chinook.' },
          { afirmacion: 'En el siglo XX se introdujeron salmones en ríos chilenos. Algunos lograron reproducirse durante años y otros intentos no registraron retornos de adultos.', respaldo: 'confirma', fuentes: ['FAO', 'JIC'], nota: 'Dictamen del profesor (18-12-2026), n.º 3: sustituir «casi todos». Sustituye a «Durante el siglo XX hubo intentos de introducir salmón en ríos del sur, en su mayoría sin éxito», que no tenía fuente.' },
          { afirmacion: 'En 1973, un proyecto chileno-japonés liberó crías de salmón en ríos de Chile. De esa primera liberación no se registró el regreso de adultos; años después remontaron salmones de otra especie desde la bahía de Última Esperanza.', respaldo: 'confirma', fuentes: ['JIC'] },
          { afirmacion: 'En el sur de Chile se desarrolló la crianza de salmón en jaulas en el mar.', respaldo: 'confirma', fuentes: ['fch', 'JIC'] },
          { afirmacion: 'En 2001 aumentó el volumen de salmón que Chile exportó y cayó su índice de precios de exportación.', respaldo: 'confirma', fuentes: ['BC'], nota: 'Dictamen del profesor (18-12-2026), n.º 4: separar dos mercados. Se retira «El precio del salmón bajó y el salmón se volvió más accesible para los consumidores chilenos»: la exportación no dice qué pasó con los hogares chilenos.' },
        ],
        abiertas: [
          'Si el salmón se volvió más accesible para los hogares chilenos: se necesitan precios al por menor comparables y su relación con el ingreso.',
        ],
        relato: [
          'Si sueltas salmones pequeños en un río y esperas que vuelvan de adultos a reproducirse, el día decisivo es el del regreso. En 1973, un proyecto chileno-japonés liberó crías de salmón en ríos de Chile. De esa primera liberación del proyecto no se registró el regreso de adultos. Años después, el equipo vio remontar salmones de otra especie desde la bahía de Última Esperanza.',
          'En el sur de Chile también se desarrolló otra forma de producir. Los peces podían criarse en jaulas en el mar. Imagina que un centro aprende a obtener más kilos con los mismos recursos. Si le ofrecen el precio de antes, ¿cuánto querrá vender ahora?',
          'En 2001, Chile exportó más salmón que el año anterior y el precio de exportación bajó. ¿Alcanza esa información para saber qué pasó en la pescadería de tu barrio?',
        ],
        analisis: {
          observa: 'El salmón del Atlántico y el coho son especies introducidas en Chile. Soltar crías en los ríos no siempre resultó: de la primera liberación del proyecto con Japón no volvieron adultos. En el sur se aprendió a criar peces en jaulas en el mar. En 2001, Chile exportó más salmón que el año anterior y su precio de exportación bajó.',
          modelo: 'Demanda y oferta del salmón que Chile exporta. Los compradores son de otros países: la demanda es la del extranjero, no la de la pescadería de tu barrio. Lo elegimos porque hay que decidir qué cambió: ¿las ganas de comprar salmón o la capacidad de producirlo?',
          lectura: {
            cambio: 'Los centros de cultivo aprenden a obtener más kilos con los mismos recursos.',
            componente: 'La oferta, porque afecta primero a quienes producen.',
            direccion: 'Se expande, a la derecha: a cada precio se ofrece más salmón.',
            supuestos: 'La demanda del extranjero se mantiene estable (ceteris paribus). Es una hipótesis del ejercicio, no un hecho comprobado.',
          },
          efectos: 'Con más oferta y la misma demanda, al precio antiguo sobraría salmón. Los vendedores compiten por los compradores y el precio baja. Con el precio más bajo, los compradores del extranjero compran más: se mueven a lo largo de la demanda. Nuevo equilibrio según el modelo: precio más bajo y cantidad más alta.',
          narracion: 'Aprender a obtener más kilos con los mismos recursos no cambió las ganas de comprar salmón en otros países: cambió cuánto costaba producirlo. Si suponemos que la demanda del extranjero se mantuvo estable, se movió la oferta, hacia la derecha. Al precio de antes sobraría salmón, así que el modelo predice que el precio baja y que se vende más. Lo que pasó en 2001, más salmón exportado a un precio más bajo, es compatible con esa historia, pero no la prueba: la demanda también pudo moverse. Ojo con el error típico: decir «la demanda subió porque se vendió más». Se vende más porque está más barato, y eso es un movimiento a lo largo de la demanda, no un desplazamiento de la curva.',
          limites: 'Los datos de exportación son compatibles con un aumento de la oferta, pero por sí solos no identifican la causa. Tampoco dicen qué pasó en la pescadería de tu barrio: para saber si el salmón se volvió más accesible en Chile se necesitan precios al por menor comparables y su relación con el ingreso de los hogares. Y no sirven para medir cuánto reaccionan los compradores al precio.',
        },
        docente: [
          { titulo: 'Dato docente', texto: 'En el río Cautín, en Lautaro, se recogieron huevos de salmón del Atlántico entre 1916 y 1938. Décadas después, el proyecto con Japón registró en 1986 el regreso de siete salmones keta. Los de la liberación de 1973 eran salmones masú. Son especies y cohortes diferentes. La cooperación japonesa pasó a concentrarse en la acuicultura desde 1987. Esa fecha describe el programa de cooperación y no fija el inicio de toda la industria chilena.', fuentes: ['FAO', 'JIC'] },
          { titulo: 'La sorpresa económica', texto: 'En 2001, frente a 2000, el índice de cantidad exportada de salmón creció 46,3 % y el de precios de exportación cayó 32,2 %. El Banco Central separa salmón y trucha. En 2002 volvió a ocurrir, con un alza de 10,3 % en cantidad y una baja de 6,1 % en precio. Pregunta por qué se podría enviar casi la mitad más y terminar recaudando aproximadamente lo mismo. A modo de ilustración, 1,463 × 0,678 ≈ 0,992. Es un cálculo con índices redondeados.', fuentes: ['BC'] },
          { titulo: 'Control histórico y económico', texto: 'La expansión de oferta con demanda estable es una hipótesis del ejercicio. Los datos son compatibles con ella, pero por sí solos no identifican la causa. Con las exportaciones chilenas, los compradores son externos. Para hablar de asequibilidad en Chile se necesitan precios minoristas comparables y su relación con el ingreso de los hogares. No uses la variación de exportaciones para estimar elasticidad de demanda.', fuentes: [] },
        ],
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
        titulo: 'El cobre cambió de precio antes de que la mina estuviera lista',
        epoca: '2007 a 2011',
        estado: 'por_verificar',
        desplazamiento: 'la demanda, a la derecha',
        fuentes: {
          AA07: {
            autor: 'Anglo American',
            fecha: '2007-11-28',
            titulo: 'Anglo American approves US$1.7bn Los Bronces development project',
            url: 'https://www.angloamerican.com/media/press-releases/archive/2007/2007-11-28',
            apa: 'Anglo American. (2007, 28 de noviembre). Anglo American approves US$1.7bn Los Bronces development project [Comunicado de prensa].',
            localizador: 'Párrafos iniciales, aprobación y presupuesto.',
          },
          AA12: {
            autor: 'Anglo American Chile',
            fecha: '2012-02-17',
            titulo: 'Producción de Anglo American alcanzó las 599.000 toneladas de cobre en 2011',
            url: 'https://chile.angloamerican.com/es-es/medios/noticias/pr-2012/17-02-2012',
            apa: 'Anglo American Chile. (2012, 17 de febrero). Producción de Anglo American alcanzó las 599.000 toneladas de cobre en 2011 [Comunicado de prensa].',
            localizador: 'Párrafo sobre el inicio de producción en octubre de 2011.',
          },
          ANT: {
            autor: 'Antofagasta plc',
            fecha: '2011-03-08',
            titulo: '2010 full year results presentation',
            url: 'https://www.antofagasta.co.uk/media/2396/aplc2010fypresentation20110308.pdf#page=8',
            apa: 'Antofagasta plc. (2011, 8 de marzo). 2010 full year results presentation [Presentación de resultados].',
            localizador: 'Lámina «Esperanza», proyecto nuevo y primer embarque.',
          },
          CU08: {
            autor: 'Ávila, P., y Jara, J. (Comisión Chilena del Cobre)',
            fecha: '2009-01-07',
            titulo: 'Informe semestral del mercado del cobre. Segundo semestre de 2008',
            url: 'https://www.cochilco.cl/web/download/575/2009/8136/informe-mercado-del-cobre-segundo-semestre-2008.pdf#page=3',
            apa: 'Ávila, P., & Jara, J. (2009, 7 de enero). Informe semestral del mercado del cobre. Segundo semestre de 2008. Comisión Chilena del Cobre.',
            localizador: 'Sección 1, «Panorama del mercado», gráfico 1 y texto sobre el 3 de julio. Créditos en p. 31.',
          },
          CU09: {
            autor: 'Ávila, P., y Jara, J. (Comisión Chilena del Cobre)',
            fecha: '2010-01-13',
            titulo: 'Informe semestral del mercado del cobre. Segundo semestre de 2009',
            url: 'https://www.cochilco.cl/web/download/574/2010/8141/informe-mercado-del-cobre-balance-2009-y-perspectivas-2010-2011.pdf#page=3',
            apa: 'Ávila, P., & Jara, J. (2010, 13 de enero). Informe semestral del mercado del cobre. Segundo semestre de 2009. Comisión Chilena del Cobre.',
            localizador: 'Destacados y comentario del gráfico 1(a). Créditos en p. 24.',
          },
          HAC: {
            autor: 'Ministerio de Hacienda de Chile',
            fecha: 's. f.',
            titulo: '¿Cómo y cuándo se constituyeron los fondos?',
            url: 'https://www.hacienda.cl/areas-de-trabajo/finanzas-internacionales/fondos-soberanos/preguntas-frecuentes/como-y-cuando-se-constituyeron-los-fondos',
            apa: 'Ministerio de Hacienda de Chile. (s. f.). ¿Cómo y cuándo se constituyeron los fondos?',
            localizador: 'Primer y último párrafos, autorización en 2006, establecimiento y aporte en 2007.',
          },
          cochilco_2008: {
            autor: 'Comisión Chilena del Cobre',
            fecha: '2008',
            titulo: 'Informe mercado del cobre, primer trimestre 2008',
            url: 'https://cochilco.cl/web/download/571/2008/8132/informe-mercado-del-cobre-primer-trimestre-2008.pdf',
            apa: 'Comisión Chilena del Cobre. (2008). Informe mercado del cobre, primer trimestre 2008.',
            localizador: 'Comentario sobre la demanda china y el déficit del mercado físico desde 2003.',
          },
          mch_superciclo: {
            autor: 'Minería Chilena',
            fecha: 's. f.',
            titulo: 'Expertos analizan el auge, caída y las lecciones que dejó el superciclo del cobre en la industria',
            url: 'https://www.mch.cl/expertos-analizan-el-auge-caida-y-las-lecciones-que-dejo-el-superciclo-del-cobre-en-la-industria/',
            apa: 'Minería Chilena. (s. f.). Expertos analizan el auge, caída y las lecciones que dejó el superciclo del cobre en la industria.',
            localizador: 'Pasaje sobre el crecimiento de la demanda china y de la oferta de cobre de mina entre 2003 y 2012.',
          },
        },
        verificar: [
          { afirmacion: 'La demanda de China fue el principal motor del alza del cobre desde 2003, y la oferta de las minas no creció con la misma rapidez.', respaldo: 'confirma', fuentes: ['cochilco_2008', 'mch_superciclo'] },
          { afirmacion: 'En noviembre de 2007, Anglo American aprobó la ampliación de Los Bronces.', respaldo: 'confirma', fuentes: ['AA07'] },
          { afirmacion: 'En julio de 2008, el cobre marcó un récord de precio.', respaldo: 'confirma', fuentes: ['CU08'] },
          { afirmacion: 'El precio del cobre se desplomó durante la crisis financiera de 2008 y se recuperó a lo largo de 2009.', respaldo: 'confirma', fuentes: ['CU08', 'CU09'], nota: 'Dictamen del profesor (18-12-2026), n.º 5: confirmar. Antes figuraba sin fuente.' },
          { afirmacion: 'Durante el auge se amplió una faena existente, Los Bronces, y entró en operación una mina nueva, Esperanza.', respaldo: 'confirma', fuentes: ['AA07', 'AA12', 'ANT'], nota: 'Dictamen del profesor (18-12-2026), n.º 6: confirmar con proyectos. Sustituye a «Las mineras invirtieron en ampliar y abrir yacimientos durante ese período», que no tenía fuente.' },
          { afirmacion: 'La ampliación de Los Bronces empezó a producir en octubre de 2011.', respaldo: 'confirma', fuentes: ['AA12'] },
          { afirmacion: 'En 2006, la Ley de Responsabilidad Fiscal autorizó la creación del Fondo de Estabilización Económica y Social. El fondo se estableció en febrero de 2007 y recibió su primer aporte el 6 de marzo de ese año.', respaldo: 'confirma', fuentes: ['HAC'], nota: 'Corrección del dictamen del profesor (18-12-2026). Sustituye a «En 2006 se creó el Fondo de Estabilización Económica y Social», que fechaba el fondo en 2006.' },
        ],
        abiertas: [],
        relato: [
          'En noviembre de 2007, Anglo American aprobó la ampliación de Los Bronces. En julio de 2008, el cobre marcó un récord de precio. Antes de terminar ese año, en plena crisis financiera, se había desplomado. Durante 2009 volvió a subir. ¿Y la ampliación que se había aprobado antes de todo eso? Empezó a producir en octubre de 2011.',
          'Ahora imagina que llegan pedidos de cobre para nuevas redes eléctricas. ¿Qué puede hacer una minera esta semana con las instalaciones que ya tiene? ¿Qué podría hacer si supiera que los pedidos van a durar varios años?',
        ],
        analisis: {
          observa: 'Desde comienzos de la década, China necesitaba cada vez más cobre. En 2007 se aprobó la ampliación de una mina. En 2008 el precio marcó un récord y, en plena crisis financiera, se desplomó; en 2009 volvió a subir. La ampliación empezó a producir recién en 2011.',
          modelo: 'Demanda y oferta mundial de cobre, separando el corto plazo (con las instalaciones que ya existen) del largo plazo (con minas ampliadas o nuevas). Lo elegimos porque queremos explicar por qué el precio se mueve mucho antes de que la producción alcance a reaccionar.',
          lectura: {
            cambio: 'China necesita mucho más cobre: es el punto de partida del ejercicio.',
            componente: 'La demanda, porque afecta primero a quienes compran cobre.',
            direccion: 'Se expande, a la derecha: a cada precio se quiere comprar más cobre.',
            supuestos: 'En el corto plazo, las instalaciones de las minas no cambian, y lo demás se mantiene (ceteris paribus).',
          },
          efectos: 'Al precio antiguo, ahora se quiere comprar más cobre del que se ofrece: hay exceso de demanda. Los compradores compiten y el precio sube. Con las instalaciones que ya tiene, una minera puede producir algo más, dentro de ciertos límites: se mueve a lo largo de la oferta de corto plazo. Nuevo equilibrio: precio más alto y cantidad algo más alta. Si la minera cree que los pedidos van a durar, puede ampliar sus instalaciones: eso cambia su capacidad y desplaza la oferta futura, años después.',
          narracion: 'El crecimiento de China aumentó las ganas de comprar cobre a cualquier precio: se movió la demanda mundial, hacia la derecha. Al precio de antes faltaba cobre, así que el precio subió. Con lo que ya tenían, las mineras podían producir solo un poco más, y por eso casi todo el ajuste lo hizo el precio. Ampliar una mina es otra decisión: se toma mirando varios años hacia adelante y tarda en dar frutos. La ampliación aprobada en 2007 empezó a producir en 2011, después de un récord, una caída y una recuperación del precio. Por eso conviene separar dos ofertas: la de esta semana, con las instalaciones de hoy, y la de dentro de unos años, con las que se decida construir.',
          limites: 'El modelo no explica cada giro del precio: la caída de 2008 ocurrió en plena crisis financiera, y el precio del cobre también se mueve por expectativas y por el dólar. Tampoco dice qué se hizo con los ingresos extra del cobre. En 2006, la Ley de Responsabilidad Fiscal autorizó la creación del Fondo de Estabilización Económica y Social, que se estableció en febrero de 2007 y recibió su primer aporte en marzo de ese año.',
        },
        docente: [
          { titulo: 'Dato docente', texto: 'En la Bolsa de Metales de Londres, la libra pasó de US$4,08 el 3 de julio de 2008 a alrededor de US$1,30 al cierre del año. El 31 de diciembre de 2009 llegó a US$3,33. Y aun así el promedio de 2009 fue 25,7 % inferior al de 2008. Pide explicar cómo pueden ser ciertas ambas cosas. Son cotizaciones diarias frente a promedios anuales, en dólares nominales por libra.', fuentes: ['CU08', 'CU09'] },
          { titulo: 'Dos inversiones distintas', texto: 'La ampliación de Los Bronces fue aprobada con un presupuesto anunciado de US$1.700 millones. El lapso hasta su entrada en producción fue de casi cuatro años. En la Región de Antofagasta, Esperanza fue un proyecto nuevo de US$2.600 millones que embarcó su primer concentrado en enero de 2011. No presentes presupuestos como gasto anual efectivo ni sumes los proyectos para estimar la inversión nacional.', fuentes: ['AA07', 'AA12', 'ANT'] },
          { titulo: 'Control histórico y económico', texto: 'Mantén el crecimiento de la demanda china como punto de partida del ejercicio. No le atribuyas cada giro de la cotización. Con la capacidad instalada se puede ajustar la producción dentro de ciertos límites. La ampliación operativa modifica la capacidad y puede desplazar la oferta futura.', fuentes: [] },
        ],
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
        titulo: 'El barco llegó durante el Mundial. ¿Llegaron los televisores a tiempo?',
        epoca: '1962',
        estado: 'por_verificar',
        desplazamiento: 'la demanda, a la derecha',
        fuentes: {
          MUN: {
            autor: 'Biblioteca Nacional de Chile, Memoria Chilena',
            fecha: 's. f.',
            titulo: 'El Mundial de Fútbol de 1962',
            url: 'https://www.memoriachilena.gob.cl/602/w3-article-3618.html',
            apa: 'Biblioteca Nacional de Chile. (s. f.). El Mundial de Fútbol de 1962. Memoria Chilena.',
            localizador: 'Preparativos, fechas del torneo y transmisiones en las calles.',
          },
          CSN: {
            autor: 'Centro Sismológico Nacional, Universidad de Chile',
            fecha: '2019-05-22',
            titulo: 'Efemérides sísmicas: Gran terremoto de Valdivia de 1960',
            url: 'https://www.csn.uchile.cl/efemerides-sismicas-gran-terremoto-de-valdivia-de-1960/',
            apa: 'Centro Sismológico Nacional. (2019, 22 de mayo). Efemérides sísmicas: Gran terremoto de Valdivia de 1960. Universidad de Chile.',
            localizador: 'Primeros párrafos, magnitud de momento y alcance del registro instrumental.',
          },
          USGS: {
            autor: 'U.S. Geological Survey',
            fecha: 's. f.',
            titulo: 'Earthquake facts & earthquake fantasy',
            url: 'https://www.usgs.gov/programs/earthquake-hazards/earthquake-facts-earthquake-fantasy',
            apa: 'U.S. Geological Survey. (s. f.). Earthquake facts & earthquake fantasy.',
            localizador: 'Apartado sobre magnitud máxima. Buscar «May 22, 1960».',
          },
          NAC: {
            autor: 'La Nación',
            fecha: '1962-06-24',
            titulo: 'Fotografía y pie de foto de los talleres de RCA en el camino a Puente Alto',
            url: 'https://culturadigital.udp.cl/dev/wp-content/uploads/2023/05/LN_1962_06_24.pdf#page=24',
            apa: 'La Nación. (1962, 24 de junio). [Fotografía y pie de foto de los talleres de RCA en el camino a Puente Alto]. La Nación.',
            localizador: 'Página 24 del archivo digital de la Universidad Diego Portales. Pie de fotografía sobre los televisores El Dorado.',
          },
          CAM64: {
            autor: 'Cámara de Diputados de Chile',
            fecha: '1964-07-14',
            titulo: 'Diario de sesiones. Sesión ordinaria 18.ª',
            url: 'https://obtienearchivo.bcn.cl/obtienearchivo?id=recursoslegales%2F10221.3%2F9543%2F1%2FC19640714_18.pdf#page=101',
            apa: 'Cámara de Diputados de Chile. (1964, 14 de julio). Diario de sesiones. Sesión ordinaria 18.ª (p. 1593). Biblioteca del Congreso Nacional de Chile.',
            localizador: 'Moción n.º 53 de Carlos Morales Abarzúa. Buscar «Santa Elisa».',
          },
          CAM66: {
            autor: 'Cámara de Diputados de Chile',
            fecha: '1966-01-13',
            titulo: 'Irregularidades cometidas en las armadurías de receptores de televisión. Informe de la Comisión Especial Investigadora',
            url: 'https://www.bcn.cl/laborparlamentaria/participacion?idParticipacion=850753',
            apa: 'Cámara de Diputados de Chile. (1966, 13 de enero). Irregularidades cometidas en las armadurías de receptores de televisión. Informe de la Comisión Especial Investigadora. Empalme de sesiones (Sesión especial n.º 43). Biblioteca del Congreso Nacional de Chile.',
            localizador: 'Pasajes sobre el Decreto n.º 41 y producción anual de las cuatro firmas. Buscar «León Caro Azar» y «335 unidades».',
          },
          mc_tv: {
            autor: 'Biblioteca Nacional de Chile, Memoria Chilena',
            fecha: 's. f.',
            titulo: 'Televisión',
            url: 'https://www.memoriachilena.gob.cl/602/w3-article-96439.html',
            apa: 'Biblioteca Nacional de Chile. (s. f.). Televisión. Memoria Chilena.',
            localizador: 'Párrafo sobre el Mundial de 1962 como evento clave y la demanda de televisores.',
          },
        },
        verificar: [
          { afirmacion: 'El terremoto de Valdivia del 22 de mayo de 1960 alcanzó una magnitud de momento de 9,5 y es el mayor registrado instrumentalmente en el mundo.', respaldo: 'confirma', fuentes: ['CSN', 'USGS'], nota: 'Dictamen del profesor (18-12-2026), n.º 11: confirmar y definir el récord. Sustituye la fuente anterior, Wikipedia.' },
          { afirmacion: 'El terremoto de Valdivia alteró los preparativos del Mundial.', respaldo: 'confirma', fuentes: ['MUN'] },
          { afirmacion: 'Durante el torneo, miles de personas se reunieron en las calles a mirar los partidos por televisión.', respaldo: 'confirma', fuentes: ['MUN'] },
          { afirmacion: 'El Mundial de 1962 generó una notable demanda de televisores por parte del público.', respaldo: 'confirma', fuentes: ['mc_tv'] },
          { afirmacion: 'En 1962 se armaban televisores en Chile. También hay constancia de aparatos traídos del extranjero que llegaron a puerto durante el Mundial. El arribo por sí solo no implica disponibilidad en tiendas.', respaldo: 'confirma', fuentes: ['NAC', 'CAM66', 'CAM64', 'MUN'], nota: 'Dictamen del profesor (18-12-2026), n.º 12: separar armado e importación. Sustituye a «En esos meses también llegaron televisores importados y otros armados en Chile», que se apoyaba en un historiador citado en prensa.' },
          { afirmacion: 'El vapor Santa Elisa llegó a Valparaíso durante el Mundial con televisores donados al Liceo de Niñas Número Once de Santiago, y en 1964 un diputado pedía que se permitiera retirarlos de la Aduana.', respaldo: 'confirma', fuentes: ['CAM64', 'MUN'] },
          { afirmacion: 'Desde enero de 1962 estaba restringida la importación de receptores de televisión armados.', respaldo: 'confirma', fuentes: ['CAM66'] },
        ],
        abiertas: [],
        relato: [
          'En 1960, el terremoto de Valdivia, el de mayor magnitud registrado por instrumentos en el mundo, alteró los preparativos del Mundial. Cuando empezó el torneo en 1962, miles de personas se reunieron en las calles de Chile a mirar los partidos por televisión.',
          'En el camino a Puente Alto, los talleres de RCA armaban televisores El Dorado. Y en pleno campeonato llegó a Valparaíso el vapor Santa Elisa con televisores destinados al Liceo de Niñas Número Once de Santiago. Eran una donación para hacer clases. En 1964, un diputado todavía pedía que se permitiera retirarlos de la Aduana.',
          'Imagina ahora a una familia frente a una vitrina. ¿Cuánto pagaría por tener el televisor instalado antes del próximo partido de Chile? ¿Y si el vendedor solo pudiera entregárselo después de la final?',
        ],
        analisis: {
          observa: 'Un torneo que mucha gente quería ver: miles de personas miraron los partidos en la calle, y el Mundial generó una notable demanda de televisores. En Chile se armaban televisores, y la importación de receptores armados estaba restringida desde enero de 1962. Un envío de televisores llegó a puerto en pleno torneo, pero llegar al puerto no es estar disponible para un comprador.',
          modelo: 'Demanda y oferta de televisores, con excedentes. Lo elegimos porque, además de saber qué pasa con el precio y la cantidad, queremos saber quién gana con el cambio.',
          lectura: {
            cambio: 'Aumentan las ganas de tener un televisor antes del próximo partido.',
            componente: 'La demanda, porque afecta primero a quienes compran.',
            direccion: 'Se expande, a la derecha.',
            supuestos: 'La curva de oferta no se desplaza: el costo de armar o traer televisores no cambia, y la curva conserva su pendiente positiva (ceteris paribus). Es un supuesto para aislar el efecto de la demanda.',
          },
          efectos: 'Con más demanda y la misma curva de oferta, suben el precio y la cantidad vendida: los vendedores se mueven a lo largo de su oferta. El excedente del productor crece: se vende más y a mejor precio. Si la demanda es una recta que se corre en paralelo, el excedente del consumidor también puede crecer, porque hay más compradores que valoran el televisor por sobre su precio. Pero quien igual iba a comprar, con la misma disposición a pagar de antes, pierde: paga más por lo mismo.',
          narracion: 'El Mundial de 1962 hizo que más personas quisieran un televisor, y que lo quisieran pronto: antes del próximo partido de Chile. Eso no cambió cuánto costaba armarlos o traerlos: cambió las ganas de comprar. Por eso se movió la demanda, hacia la derecha. Suponiendo que la curva de oferta no se desplaza, el precio y la cantidad suben. Los vendedores ganan: venden más y más caro. Los compradores en conjunto también pueden ganar, porque hay más personas que valoran el televisor por sobre su precio. Pero quien igual habría comprado, y cuya disposición a pagar no cambió, ahora paga más. Medir los excedentes permite decir cuánto gana cada grupo, en vez de quedarse en «a todos les fue bien».',
          limites: 'La oferta que no se desplaza es un supuesto. En la realidad, en Chile se armaban televisores y la importación de receptores armados estaba restringida: la oferta tenía sus propios límites y tiempos. Un televisor que llega al puerto no es uno que está en la vitrina, y uno entregado después de la final vale menos para quien quería ver el Mundial. El modelo trata el Mundial como un cambio permanente de la demanda, pero fue un evento de pocas semanas. Y la experiencia de una familia no mide el excedente de todos los compradores.',
        },
        docente: [
          { titulo: 'Dato docente', texto: 'El Mundial duró del 30 de mayo al 17 de junio. El barco llegó el 11 de junio de 1962, seis días antes del cierre. Transportaba para el liceo dos televisores Zenith de 23 pulgadas. La moción del 14 de julio de 1964 documenta la gestión, sin acreditar la fecha en que finalmente se retiraron. El 24 de junio de 1962, La Nación había publicado una fotografía de los talleres donde se armaban los El Dorado de RCA. Eran aparatos distintos.', fuentes: ['MUN', 'CAM64', 'NAC'] },
          { titulo: 'Comprobación independiente', texto: 'Una investigación parlamentaria consignó para 1962 la producción de Mellafe y Salas (1.450), Bolocco y Compañía (326), Leopoldo Sanz (989) y León Caro Azar (335). Suman 3.100 televisores. Es el subtotal anual de cuatro firmas. No equivale a ventas del Mundial, al total nacional ni a producción de RCA. El informe también describe la restricción a la importación de receptores armados desde enero de 1962. Evita sugerir una entrada comercial irrestricta.', fuentes: ['CAM66'] },
          { titulo: 'Control histórico y económico', texto: 'La magnitud fue 9,5 en la escala de magnitud de momento. Evita «grados Richter». El caso del liceo muestra por qué llegar al puerto y estar disponible para un comprador son hechos distintos. Para aislar la demanda, presenta como supuesto una oferta fija en el sentido de que la curva no se desplaza. Mantén su pendiente positiva. Con una demanda lineal que se desplaza paralelamente hacia la derecha, pueden crecer ambos excedentes. Si ilustras a una persona que pierde, aclara que su disposición a pagar permaneció igual mientras subió el precio. La experiencia de una familia no mide el excedente agregado.', fuentes: ['CSN', 'USGS'] },
        ],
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
        titulo: '¿Un asiento más vendido significa un pasajero nuevo?',
        epoca: '2017 y 2018',
        estado: 'por_verificar',
        desplazamiento: null,
        fuentes: {
          DGAC: {
            autor: 'Dirección General de Aeronáutica Civil',
            fecha: '2017-08-17',
            titulo: 'La nueva aerolínea ultra low cost JetSMART, comenzó sus operaciones en Chile',
            url: 'https://www.dgac.gob.cl/la-nueva-aerolinea-ultra-low-cost-jetsmart-comenzo-sus-operaciones-en-chile/',
            apa: 'Dirección General de Aeronáutica Civil. (2017, 17 de agosto). La nueva aerolínea ultra low cost JetSMART, comenzó sus operaciones en Chile.',
            localizador: 'Primer y último párrafos, ruta inaugural y club Nuevos del Aire. La fecha es la de actualización de la nota.',
          },
          JAC: {
            autor: 'Junta de Aeronáutica Civil',
            fecha: '2019-11',
            titulo: 'Anuario de transporte aéreo (Edición 2018)',
            url: 'https://www.jac.gob.cl/wp-content/uploads/2015/12/Anuario-2018.pdf#page=8',
            apa: 'Junta de Aeronáutica Civil. (2019, noviembre). Anuario de transporte aéreo (Edición 2018). Ministerio de Transportes y Telecomunicaciones.',
            localizador: '«Movimiento doméstico de pasajeros», tabla 4 y párrafo sobre Santiago–Calama.',
          },
          GON: {
            autor: 'González, A. (CRC América Latina)',
            fecha: 's. f.',
            titulo: 'Estudio sobre el mercado aéreo de transporte de pasajeros en Latinoamérica',
            url: 'https://www.fne.gob.cl/wp-content/uploads/2013/09/Airport-Study-260212-CRCAL.pdf#page=34',
            apa: 'González, A. (s. f.). Estudio sobre el mercado aéreo de transporte de pasajeros en Latinoamérica (Versión inicial). CRC América Latina.',
            localizador: 'Sección 5.2, «Test de costos», subtítulo «Precios». Documento alojado por la Fiscalía Nacional Económica. La portada no consigna año.',
          },
          df_guerra: {
            autor: 'Diario Financiero',
            fecha: 's. f.',
            titulo: 'JAC: flujo de pasajeros aumentará por guerra de precios de aerolíneas',
            url: 'https://www.df.cl/empresas/actualidad/jac-flujo-de-pasajeros-aumentara-por-guerra-de-precios-de-aerolineas',
            apa: 'Diario Financiero. (s. f.). JAC: flujo de pasajeros aumentará por guerra de precios de aerolíneas.',
            localizador: 'Titular y primeros párrafos.',
          },
        },
        verificar: [
          { afirmacion: 'JetSMART empezó a operar en Chile en 2017 con un vuelo de Santiago a Calama, y anunció un club llamado «Nuevos del Aire» para quienes se subían a un avión por primera vez.', respaldo: 'confirma', fuentes: ['DGAC'] },
          { afirmacion: 'Hubo una guerra de precios entre aerolíneas en vuelos nacionales.', respaldo: 'confirma', fuentes: ['df_guerra'] },
          { afirmacion: 'En 2018 aumentó el tráfico aéreo nacional y Santiago–Calama pasó a ser la ruta con más pasajeros. La cantidad de personas que volaron por primera vez en Chile en ese período sigue sin acreditarse.', respaldo: 'confirma', fuentes: ['JAC', 'DGAC'], nota: 'Dictamen del profesor (18-12-2026), n.º 7: sustituir el indicador. Sustituye a «Muchas personas viajaron en avión por primera vez en ese período», que no tenía fuente.' },
          { afirmacion: 'En 2018, Santiago–Calama desplazó a Santiago–Antofagasta como la ruta más transitada del país.', respaldo: 'confirma', fuentes: ['JAC'] },
          { afirmacion: 'Para un mismo vuelo, la tarifa puede variar con la anticipación de la compra, las restricciones y las promociones.', respaldo: 'confirma', fuentes: ['GON'], nota: 'Dictamen del profesor (18-12-2026), n.º 8: confirmar con matiz. Sustituye a «Las aerolíneas cobran tarifas distintas según la anticipación de la compra». Se suprime la promesa de que siempre es más barato reservar antes.' },
        ],
        abiertas: [
          'Cuántas personas volaron por primera vez en Chile en ese período: el club acredita una iniciativa comercial y el tráfico cuenta viajes, no personas.',
        ],
        relato: [
          'JetSMART empezó a operar en Chile en 2017 con un vuelo de Santiago a Calama. La empresa incluso anunció un club llamado «Nuevos del Aire» para quienes se subían a un avión por primera vez. En 2018, Santiago–Calama desplazó a Santiago–Antofagasta como la ruta más transitada del país.',
          'Imagina que Daniela está pensando en ir a ver a su hermana. Puede viajar en bus o dejar la visita para otro mes. Tomás tiene que recibir un equipo en Calama el lunes temprano y ya decidió volar. A los dos les aparece la misma rebaja. ¿A cuál de ellos le cambia la decisión? ¿A cuál le cambia solo lo que paga?',
          'Ahora ponte en el lugar de la aerolínea. Si también les bajas el precio a quienes ya iban a viajar, ¿cuántos pasajes adicionales tienes que vender para recuperar esa plata?',
        ],
        analisis: {
          observa: 'Llegó una aerolínea de bajo costo y hubo una guerra de precios en vuelos nacionales. En 2018 aumentó el tráfico aéreo nacional. En un mismo vuelo se pagan tarifas distintas. Dos viajeros reciben la misma rebaja: a uno puede cambiarle la decisión; al otro, que ya decidió volar, solo le cambia lo que paga.',
          modelo: 'La demanda de pasajes, su elasticidad precio y el ingreso total (tarifa por pasajes vendidos). La elegimos porque la pregunta de negocio es si bajar la tarifa aumenta o reduce el ingreso, y eso depende de cuánto reaccionan los pasajeros.',
          lectura: {
            cambio: 'Baja la tarifa.',
            componente: 'No mueve la demanda: es un movimiento a lo largo de ella.',
            direccion: 'Menor precio y más pasajes vendidos.',
            supuestos: 'La demanda de cada tipo de viajero no cambia por otras razones (ceteris paribus), y hay asientos disponibles.',
          },
          efectos: 'Al bajar la tarifa pasan dos cosas: cada pasaje deja menos plata (efecto precio) y se venden más pasajes (efecto cantidad). La rebaja también la reciben quienes igual iban a volar, como Tomás: con ellos la aerolínea solo pierde. Para recuperar esa plata tiene que vender bastantes pasajes adicionales a viajeros como Daniela. Si muchos reaccionan, gana el efecto cantidad y el ingreso sube: demanda elástica. Si reaccionan pocos, gana el efecto precio y el ingreso baja: demanda inelástica.',
          narracion: 'Las aerolíneas de bajo costo apostaron a que muchos viajeros reaccionan fuerte al precio. Para alguien como Daniela, que puede ir en bus o dejar la visita para otro mes, una rebaja puede cambiar la decisión. Para alguien como Tomás, que ya decidió volar, la rebaja solo baja lo que paga. Si la aerolínea les baja la tarifa a todos, gana con los viajeros como Daniela y pierde con los viajeros como Tomás, y el resultado depende de cuántos hay de cada tipo: de la elasticidad en el punto en que está. Por eso, en un mismo vuelo se pueden pagar tarifas distintas según cuándo se compra, qué restricciones tiene el pasaje y qué promociones están disponibles. «¿Subir o bajar?» no tiene una respuesta única: depende de la elasticidad, y eso se calcula.',
          limites: 'Más pasajes vendidos no significa más personas nuevas: una misma persona puede volar varias veces, y cuántas personas volaron por primera vez sigue sin medirse. El crecimiento anual del tráfico tampoco basta para estimar la elasticidad: para eso se necesitan datos de un grupo de viajeros, en condiciones comparables. Y el modelo mira solo el ingreso, cuando a la aerolínea le importa la ganancia: llenar un asiento en un avión que igual va a volar cuesta poco.',
        },
        docente: [
          { titulo: 'Dato docente', texto: 'En vuelos nacionales, la Junta de Aeronáutica Civil registró 11.597.628 pasajeros transportados en 2017 y 13.454.174 en 2018. El aumento fue de 1.856.546, equivalente a 16,0 %. Una misma persona puede aparecer varias veces. La existencia del club acredita una iniciativa comercial. Ninguno de esos datos mide cuántas personas volaron por primera vez.', fuentes: ['JAC', 'DGAC'] },
          { titulo: 'Control histórico y económico', texto: 'En un mismo vuelo se pueden pagar tarifas distintas según cuándo se compra, qué restricciones tiene el pasaje y qué promociones están disponibles. Se suprimió la promesa de que siempre es más barato reservar antes. Dos viajeros ilustran decisiones distintas. Para estimar la elasticidad de un segmento se necesitan datos de ese segmento, con condiciones comparables. El crecimiento anual del tráfico no basta.', fuentes: ['GON'] },
          { titulo: 'Ejercicio inventado para el profesor', texto: 'Con 100 pasajes a $30.000 se recaudan $3.000.000. A $25.000 se necesitan 120 para empatar y 121 para superar esa cifra, si hay asientos disponibles. Con 115 pasajeros se ocupan más asientos y se recaudan $125.000 menos. Se comparan ingresos por pasajes, sin tasas, extras ni costos. Estos montos no son tarifas históricas.', fuentes: [] },
        ],
      },
    },
    7: {
      competencia: 'Al terminar este ciclo deberías poder explicar qué sacrifica cada parte al producir un bien, distinguir la ventaja absoluta de la comparativa y proponer un precio que le convenga a las dos. La pregunta no es quién trabaja más rápido: es a qué renuncia cada quien.',
      lectura: {
        observa: 'Dos predios pueden cosechar cereza o uva con las mismas horas. Uno rinde más que el otro en las dos frutas. El otro ofrece encargarse de una de ellas y cambiar cajas.',
        modelo: 'Una frontera de posibilidades por predio y el costo de oportunidad de cada fruta. Lo elegimos porque las horas son limitadas: usarlas en una fruta es quitárselas a la otra.',
        preguntas: [
          '¿Qué deja de hacer cada predio cuando pasa una hora en la otra fruta?',
          '¿Por qué rendir más por hora no responde quién debería producir cada fruta?',
          '¿Desde qué precio le convendría a cada parte aceptar el cambio?',
          '¿Qué estás suponiendo sobre la calidad de la fruta, el traslado y el cumplimiento del trato?',
          '¿Qué datos del destino pedirías antes de firmar?',
        ],
      },
      contextos: {
        co_norte: 'El costo de oportunidad mide lo que se deja de cosechar. Piensa en una hora de Norte: qué obtiene con una fruta y qué obtendría con la otra.',
        co_sur: 'Es la misma cuenta, con los rendimientos de Sur. Cuida el orden: la pregunta pide uva por cada caja de cereza.',
        quiebre_x: 'La frontera conjunta suma lo que hacen los dos. Tiene un quiebre donde un predio ya usó todas sus horas en una fruta y el otro todavía no empieza.',
        extra_norte: 'Compara dos maneras de tener la misma cereza: con el trato y produciendo solo. La diferencia está en la uva.',
        extra_sur: 'Sur recibe cereza sin cosecharla. Pregúntate cuánta uva habría perdido para producir esa misma cereza en su predio.',
      },
      mini_caso: {
        titulo: '¿Hasta dónde llega un flete más barato?',
        epoca: 'Caldera y Copiapó, 1851',
        estado: 'por_verificar',
        desplazamiento: null,
        fuentes: {
          MCH: {
            autor: 'Biblioteca Nacional de Chile',
            fecha: 's. f.',
            titulo: 'Ferrocarril Caldera-Copiapó',
            url: 'https://www.memoriachilena.gob.cl/602/w3-article-3401.html',
            apa: 'Biblioteca Nacional de Chile. (s. f.). Ferrocarril Caldera-Copiapó. Memoria Chilena.',
            localizador: 'Presentación, párrafo sobre julio de 1851, y cronología de 1851.',
          },
        },
        verificar: [
          { afirmacion: 'El movimiento de carga de Copiapó en esos años dependía de la minería de la plata y del transporte en mulas y carretas.', respaldo: 'sin_fuente', fuentes: [], nota: 'Conocimiento general incorporado al relato. No está en las fuentes del caso: hay que confirmarlo antes de dar por cerrada la revisión.' },
          { afirmacion: 'En Monte Amargo había que traspasar la carga del tren a los animales para seguir a Copiapó.', respaldo: 'sin_fuente', fuentes: [], nota: 'Conocimiento general incorporado al relato. No está en las fuentes del caso: hay que confirmarlo antes de dar por cerrada la revisión.' },
          { afirmacion: 'En julio de 1851, el primer tramo del ferrocarril que salía de Caldera llegaba a Monte Amargo.', respaldo: 'confirma', fuentes: ['MCH'] },
          { afirmacion: 'La vía se extendió después hacia Copiapó: el primer tramo y el recorrido completo son hechos distintos.', respaldo: 'confirma', fuentes: ['MCH'] },
          { afirmacion: 'El flete bajó para la carga que usó el primer tramo.', respaldo: 'sin_fuente', fuentes: [], nota: 'La fuente documenta el tramo y la fecha, no una tarifa. El relato lo plantea como pregunta.' },
        ],
        abiertas: [
          'Cuánto costaba mover una carga antes y después del primer tramo, y quién se quedó con la diferencia.',
        ],
        relato: [
          'A mediados del siglo XIX, Copiapó vive de la plata. Las minas están en pleno desierto, y casi todo lo que necesitan llega por mar: herramientas, madera, harina, ropa. En el puerto, la carga pasa del barco a las mulas y a las carretas, que cruzan una tierra seca donde también hay que llevar el agua y el pasto de los animales. Para una mina, el camino pesa tanto como el precio de la herramienta.',
          'Por eso el ferrocarril parece un milagro. Hay rieles, una locomotora que echa humo y gente que sale a mirarla. En julio de 1851 la vía ya llega desde Caldera hasta Monte Amargo. Pero Copiapó queda más adentro. En Monte Amargo hay que bajar la carga del tren y volver a subirla a las mulas.',
          'Manuela cotiza fletes en una oficina del puerto. Esa mañana entra un cliente que compra maquinaria para una mina. Viene entusiasmado con la locomotora y quiere salir de ahí con una rebaja por todo el viaje, firmada. Detrás de él espera otro comerciante, con su propia carga y la misma idea.',
        ],
        escena: {
          ficha: { sector: 'Minería de la plata y transporte de carga',
            lugar: 'El puerto de Caldera y el camino a Copiapó, en el desierto de Atacama',
            momento: 'Julio de 1851',
            cambio: 'El ferrocarril llega a Monte Amargo, a medio camino',
            decide: 'Manuela, que cotiza fletes en el puerto' },
          voces: [
            { quien: 'El cliente de la mina', dice: 'Ya llegó el tren. El flete hasta Copiapó tiene que bajar hoy.' },
            { quien: 'Un arriero', dice: 'El tren me ahorra la mitad del camino, pero la otra mitad la sigo haciendo yo, con las mismas mulas.' },
            { quien: 'El encargado de la estación', dice: 'Los vagones de esta semana están casi llenos. Si entra una carga, otra se queda en el muelle.' },
          ],
          decision: 'Manuela tiene que decidir qué rebaja promete, para qué parte del viaje y a cuál de los dos clientes le da el vagón.',
          esquema: { antes: ['Caldera', 'mulas y carretas', 'Monte Amargo', 'mulas y carretas', 'Copiapó'],
            despues: ['Caldera', 'ferrocarril', 'Monte Amargo', 'mulas y carretas', 'Copiapó'],
            cambia: [1], pie: 'Solo cambia un tramo. El viaje completo sigue teniendo dos partes.' },
          respuestas: { opinar: 'El tren es progreso, así que el flete tiene que bajar.',
            describir: 'En julio de 1851 el tren llegó a Monte Amargo y todavía faltaba para Copiapó.',
            razonar: 'Cambió el costo de un tramo. Si el resto del camino cuesta lo mismo, la rebaja posible no puede ser mayor que el ahorro en ese tramo.' },
        },
        analisis: {
          observa: 'Está documentado que en julio de 1851 el tren llegaba a un punto intermedio y que la vía se extendió después. El entusiasmo del cliente es una opinión. Cuánto costaba cada tramo no lo sabemos: la fuente no trae tarifas. Manuela, sus clientes y los vagones llenos son parte de la escena imaginada.',
          modelo: 'El costo de llevar una carga, separado por tramos, junto con lo que se deja de transportar al ocupar un vagón. Un dibujo de oferta y demanda de fletes mostraría un precio, pero escondería lo que aquí importa: en qué parte del viaje cambió el costo. Por eso conviene partir por los tramos.',
          lectura: {
            cambio: 'Se abre un medio de transporte nuevo para una parte del recorrido.',
            componente: 'El costo de ese tramo. El resto del camino sigue igual.',
            direccion: 'Si el tren cuesta menos que el camino, baja el costo total, pero solo por la parte que cubre.',
            supuestos: 'La carga, el camino restante y los viajes disponibles no cambian (ceteris paribus).',
          },
          efectos: [
            'El tren reemplaza a las mulas entre Caldera y Monte Amargo.',
            'Si mover la carga en tren cuesta menos, baja el costo de ese tramo.',
            'El tramo siguiente no cambió, así que el costo del viaje completo baja solo en lo que se ahorró en el primero.',
            'Si los vagones se llenan, llevar una carga significa dejar otra en el muelle. Ese sacrificio también es un costo, aunque no aparezca en la tarifa.',
          ],
          narracion: 'El cliente ve la locomotora y piensa en el viaje completo. Manuela, en cambio, lo separa en dos. Hasta Monte Amargo la carga puede ir en tren, y si ese transporte cuesta menos, ahí hay un ahorro que se puede compartir. Desde Monte Amargo sigue el arriero, con las mismas mulas y el mismo desierto, y en esa parte nada ha cambiado. Prometer una rebaja por todo el trayecto sería descontar un tren que todavía no llega. Falta una cosa más. Los vagones son pocos, y si sube la maquinaria de este cliente, se queda en el muelle la carga del que espera detrás. Por eso Manuela puede ofrecer una rebaja por el primer tramo, sujeta a que haya espacio, y revisarla cuando la vía avance.',
          limites: 'La fuente acredita el tramo y la fecha. No dice cuánto costaba el flete ni si bajó. Tampoco permite saber quién ganó con el cambio: el cliente, el transportista o ambos. Eso se respondería con tarifas y tiempos comparables.',
        },
        docente: [
          { titulo: 'Control histórico', texto: 'El primer trayecto llega a Monte Amargo y es anterior a la conexión con Copiapó. La restricción de capacidad y la rebaja del flete son preguntas del ejercicio, no datos de la fuente.', fuentes: ['MCH'] },
          { titulo: 'Uso en clase', texto: 'El mini caso separa el costo de cada tramo y el costo de oportunidad de un viaje. No reproduce los predios ni sus rendimientos.', fuentes: [] },
        ],
      },
    },
    8: {
      competencia: 'Al terminar este ciclo deberías poder decir a qué unidades se aplica un arancel, seguir el dinero hasta quien lo recibe y separar un gasto de una pérdida para el país. No todo lo que paga el comprador desaparece: una parte cambia de manos.',
      lectura: {
        observa: 'Dos ofertas llegan al puerto con el mismo costo. Una podría entrar sin arancel si acredita su origen. Alguien calcula el ahorro de la empresa con las ventas de todo el país.',
        modelo: 'Demanda y oferta internas, con un precio mundial dado. Lo elegimos porque el país es pequeño: lo que compra no mueve el precio de afuera, y la diferencia entre comprar y producir cruza la frontera.',
        preguntas: [
          '¿Qué unidades pagan el arancel y cuáles no?',
          '¿Quién recibe cada peso que gasta el comprador?',
          '¿Qué fabricantes entran o salen cuando cambia el precio interno?',
          '¿Hacia dónde cruzarían las bicicletas si el precio de afuera fuera mayor que el de adentro sin comercio?',
          '¿Qué documento pedirías antes de dar por hecha la preferencia?',
        ],
      },
      contextos: {
        p_autarquia: 'Es el punto de comparación: el precio al que el país se arreglaría solo. Si el precio mundial es distinto, alguien tiene motivos para comerciar.',
        m_libre: 'Las importaciones no son un nivel de compras. Son la distancia entre lo que se quiere comprar y lo que se fabrica a ese precio.',
        importaciones: 'El arancel mueve los dos lados de esa distancia. Mira qué pasa con las compras y qué pasa con la producción.',
        fisco: 'Pregúntate qué bicicletas pasan por la aduana. Las que se fabrican en el país se venden al mismo precio, pero no pagan arancel.',
        bs: 'La recaudación también es del país. Suma cada cuenta una sola vez y compara después con la entrada libre.',
      },
      mini_caso: {
        titulo: '¿Por qué le importaría la frontera a quien vende carne chilena?',
        epoca: 'Santiago, octubre de 1905',
        estado: 'por_verificar',
        desplazamiento: 'demanda',
        fuentes: {
          GRE: {
            autor: 'Grez Toso, S.',
            fecha: '1999',
            titulo: 'Una mirada al movimiento popular desde dos asonadas callejeras (Santiago, 1888-1905)',
            url: 'https://www.memoriachilena.gob.cl/602/articles-122335_recurso_2.pdf#page=7',
            apa: 'Grez Toso, S. (1999). Una mirada al movimiento popular desde dos asonadas callejeras (Santiago, 1888-1905). Cuadernos de Historia, (19), 157-193.',
            localizador: 'Páginas 7 y 8 del archivo.',
          },
          BNC: {
            autor: 'Biblioteca Nacional de Chile',
            fecha: 's. f.',
            titulo: 'Huelga de la carne',
            url: 'https://www.memoriachilena.gob.cl/602/w3-article-96190.html',
            apa: 'Biblioteca Nacional de Chile. (s. f.). Huelga de la carne. Memoria Chilena.',
            localizador: 'Presentación, párrafos 1 a 3.',
          },
        },
        verificar: [
          { afirmacion: 'Los criadores chilenos defendían el cobro porque limitaba la competencia del ganado argentino.', respaldo: 'sin_fuente', fuentes: [], nota: 'Conocimiento general incorporado al relato. No está en las fuentes del caso: hay que confirmarlo antes de dar por cerrada la revisión.' },
          { afirmacion: 'La carne era un gasto importante para las familias que vivían del jornal y su precio era motivo de reclamo.', respaldo: 'sin_fuente', fuentes: [], nota: 'Conocimiento general incorporado al relato. No está en las fuentes del caso: hay que confirmarlo antes de dar por cerrada la revisión.' },
          { afirmacion: 'El 22 de octubre de 1905 los manifestantes querían entregar una petición al presidente contra un gravamen al ganado que llegaba desde Argentina.', respaldo: 'confirma', fuentes: ['GRE', 'BNC'] },
          { afirmacion: 'La movilización terminó en violencia y represión.', respaldo: 'confirma', fuentes: ['BNC'] },
          { afirmacion: 'El gravamen encareció el kilo de carne en una cantidad conocida.', respaldo: 'sin_fuente', fuentes: [], nota: 'El traspaso del precio del animal al precio del corte es una hipótesis del ejercicio. Las fuentes revisadas no lo miden.' },
        ],
        abiertas: [
          'Cuánto del gravamen al animal llegó al precio de cada corte, y qué otras causas tuvo la protesta.',
        ],
        relato: [
          'En el Santiago de 1905 la carne es un gasto que se nota en cualquier mesa, y mucho más en la de una familia que vive del jornal. Una parte de los animales se cría en Chile. Otra parte viene de Argentina: cruza la cordillera y termina en el matadero, junto a los demás. En el mesón, un corte no dice de qué lado de los Andes nació el animal.',
          'Sobre el ganado argentino pesa un cobro. Quienes crían animales en Chile lo defienden, porque les quita competencia. Quienes compran carne lo culpan de que esté cara. El reclamo pasa de las conversaciones a las organizaciones obreras, y de ahí a la calle. A fines de octubre una multitud quiere entregarle una petición al presidente. La jornada termina en violencia y represión.',
          'Eusebio tiene una carnicería de barrio y le compra siempre al mismo criador chileno. Ninguno de sus animales ha pasado por la frontera. Días antes de la marcha, su proveedor le avisa que hay otros carniceros preguntando por el mismo ganado. Una clienta lo mira con desconfianza y le hace la pregunta que él tampoco sabe responder.',
        ],
        escena: {
          ficha: { sector: 'Ganadería y comercio de carne',
            lugar: 'Santiago, con animales que llegan de los campos chilenos y de Argentina',
            momento: 'Octubre de 1905',
            cambio: 'Un cobro encarece el ganado que cruza desde Argentina',
            decide: 'Eusebio, dueño de una carnicería de barrio' },
          voces: [
            { quien: 'La clienta', dice: 'Si su carne es chilena, ¿qué tiene que ver usted con lo que cobran en la frontera?' },
            { quien: 'El criador', dice: 'Antes compraban animales argentinos. Ahora vienen a golpearme la puerta a mí.' },
            { quien: 'Un dirigente obrero', dice: 'Le ponen un cobro al ganado y quien lo termina pagando es la familia que compra un kilo.' },
          ],
          decision: 'Eusebio tiene que decidir si asegura hoy sus animales con el criador, aunque le salgan más caros, y qué le explica a su clienta.',
          esquema: { antes: ['Ganado argentino y chileno', 'matadero', 'carnicería', 'familia'],
            despues: ['Ganado argentino, con cobro', 'más compradores buscan ganado chileno', 'matadero', 'carnicería', 'familia'],
            cambia: [1], pie: 'El cobro se aplica en la frontera. La pregunta es por dónde viaja hasta el mesón.' },
          respuestas: { opinar: 'Los carniceros se aprovechan de la situación.',
            describir: 'Había un cobro al ganado argentino y la gente marchó contra él.',
            razonar: 'El cobro encarece un animal que se puede reemplazar por otro. Los compradores se cambian, piden más ganado chileno y ese también se encarece, si los criadores no pueden entregar mucho más.' },
        },
        analisis: {
          observa: 'Están documentados el cobro al ganado argentino, la petición y la represión de la protesta. Que los carniceros se aprovechan, o que la familia paga todo el cobro, son opiniones que hay que probar. No sabemos cuánto subió cada corte. Eusebio, su clienta y su proveedor son imaginados.',
          modelo: 'El mercado del ganado con dos orígenes que se pueden reemplazar. Mirar solo la carnicería de Eusebio no explicaría nada, porque en ella no entra ningún animal argentino. El modelo sirve porque conecta a quienes dejan de comprar un ganado con quienes venden el otro.',
          lectura: {
            cambio: 'Se encarece traer un animal desde afuera.',
            componente: 'La demanda por animales criados en Chile, porque algunos compradores buscan reemplazo.',
            direccion: 'A cada precio, los criadores del país encuentran más pedidos: su demanda se expande.',
            supuestos: 'Los animales son reemplazables entre sí y nada más cambia (ceteris paribus).',
          },
          efectos: [
            'El cobro encarece traer un animal desde Argentina.',
            'Algunos carniceros dejan de comprar ese ganado y buscan animales criados en Chile.',
            'Los criadores chilenos reciben más pedidos a cada precio: la demanda por su ganado se expande.',
            'Si no pueden entregar muchos más animales, sube el precio del ganado chileno.',
            'Entre el animal y el kilo quedan la faena, el transporte y el margen de venta. Por eso no se sabe cuánto de esa alza llega a la clienta.',
          ],
          narracion: 'Eusebio no trae animales de Argentina, pero compite por los mismos animales con quienes sí los traían. Cuando un cobro encarece el ganado que cruza la cordillera, varios de esos carniceros prefieren comprar en Chile y llegan donde su proveedor. El criador tiene los mismos animales que la semana pasada y más compradores en la puerta, así que puede pedir un precio mayor. De ese modo, un cobro que Eusebio nunca pagó termina en su cuenta. Lo que sigue es menos claro. Entre el animal en pie y el kilo de carne hay faena, transporte y un margen, y cada paso puede absorber o agregar una parte. Él puede explicarle a su clienta por qué la frontera le importa. Lo que no puede, sin más datos, es decirle cuánto de cada kilo se debe a ese cobro.',
          limites: 'Un precio más alto no explica por sí solo una protesta. Las fuentes hablan también de organización y de respuesta del Estado. Este análisis no mide el traspaso ni reduce el episodio a una curva.',
        },
        docente: [
          { titulo: 'Control histórico', texto: 'Se documentan el gravamen, la petición y la represión. No se entrega una cifra de víctimas ni una causa única. El traspaso del animal al corte es una hipótesis.', fuentes: ['GRE', 'BNC'] },
          { titulo: 'Uso en clase', texto: 'El episodio separa dos mercados con unidades distintas: animales y kilos. No reproduce las cuentas de las bicicletas.', fuentes: [] },
        ],
      },
    },
    9: {
      competencia: 'Al terminar este ciclo deberías poder comparar una sobretasa, una cuota y un impuesto a la exportación, decir quién se queda con la diferencia de precios y separar esa cuenta de un juicio sobre a quién proteger.',
      lectura: {
        observa: 'Una siderúrgica pide protección y una minera defiende su costo. Hablan de dos productos distintos. Unos son insumo de los otros.',
        modelo: 'Un mercado interno con un precio mundial dado y una regla que limita o encarece el comercio. Lo elegimos porque deja ver tres cosas por separado: el precio, la cantidad y quién cobra.',
        preguntas: [
          '¿De qué producto está hablando cada empresa: del insumo o del producto terminado?',
          '¿Qué tienen en común una sobretasa y una cuota que dejan entrar la misma cantidad?',
          '¿Quién recibe la diferencia entre el precio interno y el mundial en cada caso?',
          '¿Qué parte de tu respuesta es una medición y qué parte es un criterio de justicia?',
          '¿Qué dato falta para hablar de empleo?',
        ],
      },
      contextos: {
        cuota: 'La cuota y la sobretasa llegan al mismo lugar por caminos distintos: una fija la cantidad y la otra fija la diferencia de precio.',
        renta: 'Un permiso vale lo que se gana al comprar afuera y vender adentro. Piensa en cuántos permisos se usan de verdad.',
        perdida_renta_nacional: 'Si el dinero solo cambia de manos dentro del país, no es una pérdida. Busca las unidades que dejaron de comprarse o que costó más producir.',
        perdida_renta_extranjera: 'Pregunta en qué país vive quien cobra. Esa respuesta cambia la cuenta nacional sin mover el precio.',
      },
      mini_caso: {
        titulo: '¿Quién alcanza a comprar cuando la regla reserva la harina?',
        epoca: 'Puente Alto, agosto de 1972',
        estado: 'por_verificar',
        desplazamiento: null,
        fuentes: {
          COF: {
            autor: 'Cofré, B.',
            fecha: '2018',
            titulo: 'La lucha por «el pan» y la defensa del «gobierno popular»: las Juntas de Abastecimiento y Control de Precios en la vía chilena al socialismo',
            url: 'https://www.scielo.cl/pdf/izquierdas/n41/0718-5049-izquierdas-41-00224.pdf#page=10',
            apa: 'Cofré, B. (2018). La lucha por «el pan» y la defensa del «gobierno popular»: las Juntas de Abastecimiento y Control de Precios en la vía chilena al socialismo. Izquierdas, (41), 224-249.',
            localizador: 'Página 10 del archivo, caso de Puente Alto y nota 35.',
          },
        },
        verificar: [
          { afirmacion: 'En 1972 muchos precios estaban fijados y faltaban productos básicos en los almacenes.', respaldo: 'sin_fuente', fuentes: [], nota: 'Conocimiento general incorporado al relato. No está en las fuentes del caso: hay que confirmarlo antes de dar por cerrada la revisión.' },
          { afirmacion: 'Las personas de la fila compraban harina para hornear en sus casas.', respaldo: 'sin_fuente', fuentes: [], nota: 'Conocimiento general incorporado al relato. No está en las fuentes del caso: hay que confirmarlo antes de dar por cerrada la revisión.' },
          { afirmacion: 'En agosto de 1972, en Puente Alto, compradores que esperaban harina supieron que el molino no les vendería al detalle, porque debía reservarla para panaderías.', respaldo: 'confirma', fuentes: ['COF'] },
          { afirmacion: 'Los compradores protestaron, consiguieron una venta parcial y se les indicó organizarse para las entregas siguientes.', respaldo: 'confirma', fuentes: ['COF'] },
          { afirmacion: 'La reserva dejó a los hogares de la zona con menos pan.', respaldo: 'sin_fuente', fuentes: [], nota: 'La fuente relata el destino de la harina, no cuánto pan consiguió cada hogar.' },
        ],
        abiertas: [
          'Cuánto pan llegó a los hogares por cada saco que recibieron las panaderías.',
        ],
        relato: [
          'En 1972 comprar comida en Chile toma tiempo. Muchos precios están fijados y varios productos faltan en los almacenes. Las familias aprenden a seguir datos: dónde llegó aceite, quién tiene azúcar, a qué hora abren. Tener dinero ayuda, pero no alcanza. También hay que estar en el lugar correcto y saber esperar.',
          'En Puente Alto ese lugar es el molino. Vecinas y vecinos hacen fila desde temprano para comprar harina y hornear en la casa. Llevan horas ahí cuando se corre la voz de una instrucción nueva: el molino ya no venderá al detalle, porque la harina debe reservarse para las panaderías. La idea es asegurar que haya pan. La fila escucha otra cosa: que esperó para nada.',
          'La gente protesta y consigue una venta parcial. Para las próximas entregas, la autoridad les indica organizarse en las Juntas de Abastecimiento y Control de Precios, las JAP. Teresa alcanzó a llegar cerca de la puerta. Tiene hijos en la casa, no sabe cuánto pan habrá mañana en su panadería y debe elegir qué hacer con el resto del día.',
        ],
        escena: {
          ficha: { sector: 'Molinos, panaderías y abastecimiento de alimentos',
            lugar: 'Puente Alto, en las afueras de Santiago',
            momento: 'Agosto de 1972',
            cambio: 'El molino reserva la harina para las panaderías y deja de venderla al detalle',
            decide: 'Teresa, que lleva horas en la fila' },
          voces: [
            { quien: 'El encargado del molino', dice: 'La harina es la misma de ayer. Lo que cambió es a quién se la puedo entregar.' },
            { quien: 'Un panadero', dice: 'Si la harina llega a los hornos, el pan alcanza para más gente.' },
            { quien: 'Teresa', dice: 'Yo pierdo la harina y también la mañana. ¿Quién me asegura el pan?' },
          ],
          decision: 'Teresa tiene que decidir si sigue esperando la venta parcial, si confía en la panadería o si dedica su tiempo a organizarse con sus vecinos para la próxima entrega.',
          esquema: { antes: ['Molino', 'quien hace la fila', 'horno de la casa'],
            despues: ['Molino', 'panaderías autorizadas', 'mostrador', 'familias'],
            cambia: [1], pie: 'La harina es la misma. La regla cambia el recorrido.' },
          respuestas: { opinar: 'La instrucción es injusta, o es justa: depende de con quién simpatices.',
            describir: 'El molino dejó de vender al detalle, la gente protestó y consiguió una parte.',
            razonar: 'La cantidad no cambió y sí la regla de acceso. Para saber quién pierde hay que seguir la harina hasta el pan y sumar las horas de espera.' },
        },
        analisis: {
          observa: 'Están documentadas la espera, la reserva para las panaderías, la protesta y la venta parcial. Que la regla asegure el pan es la intención de quien la dictó, no un resultado comprobado. No sabemos cuánto pan consiguió después cada familia. Teresa y las frases de la fila son imaginadas.',
          modelo: 'Una cantidad dada y una regla que decide quién accede a ella. La oferta y la demanda ayudan a entender por qué hay fila, pero lo que cambió esa mañana no fue la harina disponible ni las ganas de comprarla. Cambió la regla, y por eso el modelo la pone al centro.',
          lectura: {
            cambio: 'Se reserva la harina para un tipo de comprador.',
            componente: 'La regla de asignación. Ni la demanda ni la oferta de harina cambian por ella.',
            direccion: 'La harina pasa de los hogares a las panaderías. La cantidad total es la misma.',
            supuestos: 'La harina disponible y lo que quiere cada hogar no cambian (ceteris paribus).',
          },
          efectos: [
            'La instrucción reserva la harina para las panaderías.',
            'La harina disponible es la misma, pero cambia quién puede llevársela.',
            'Las familias que querían hornear quedan fuera, y las horas que esperaron no se recuperan.',
            'Las panaderías reciben más harina y pueden producir más pan.',
            'Que una familia termine con más o con menos pan depende de cuánto se hornee, a qué precio se venda y quién alcance a comprarlo.',
          ],
          narracion: 'En la bodega hay la misma harina que en la mañana. Lo que cambió es la regla que dice quién puede llevársela. Hasta ayer, el que esperaba lo suficiente compraba. Desde hoy, compra quien está autorizado, y Teresa no lo está. Su pérdida tiene dos partes: la harina que no recibió y las horas que ya gastó. La primera podría compensarse, porque esa harina va a un horno y vuelve a la calle convertida en pan. Pero nadie le ha dicho cuánto habrá, a qué precio ni si tendrá que hacer otra fila. Por eso la pregunta útil no es si la regla suena bien, sino qué recorrido sigue el saco y dónde queda parada cada familia. Una regla puede ordenar el reparto y también dejar afuera a quien no pertenece al grupo autorizado.',
          limites: 'Es un episodio local. No explica por sí solo el desabastecimiento del país ni prueba si la regla era justa. Lo segundo pide un criterio, no solo una cuenta.',
        },
        docente: [
          { titulo: 'Control histórico', texto: 'La instrucción a los molinos, la protesta y la venta parcial vienen de la reconstrucción de Cofré. El relato no usa cantidades de harina.', fuentes: ['COF'] },
          { titulo: 'Uso en clase', texto: 'Compara una regla de acceso con un permiso de importación: en los dos casos importa quién queda autorizado. No reproduce las cuentas del acero.', fuentes: [] },
        ],
      },
    },
    10: {
      competencia: 'Al terminar este ciclo deberías poder distinguir lo que la gente quiere hacer de lo que logra hacer, decir quién paga un impuesto aunque lo entere otro y seguir el destino de cada peso cuando un precio está regulado.',
      lectura: {
        observa: 'Llegan más postulantes a una empresa pequeña. Su proveedor reclama por un impuesto que él declara. Son dos mercados distintos y dos reglas distintas.',
        modelo: 'Dos curvas y una regla que separa precios o cantidades. Lo elegimos porque permite ver el lado corto del mercado y la distancia entre lo que paga uno y lo que recibe el otro.',
        preguntas: [
          '¿Querer trabajar es lo mismo que tener un contrato?',
          '¿Quién decide cuántas unidades se transan cuando un precio está fijado por ley?',
          '¿Qué separa el precio que paga el comprador del que recibe el vendedor?',
          '¿Qué pasa con las unidades cuando no alcanzan para todos?',
          '¿Qué documento mostraría un contrato y cuál solo una postulación?',
        ],
      },
      contextos: {
        contratos: 'Con un precio fijado por ley, las transacciones las decide el lado que quiere hacer menos. Busca cuál es aquí.',
        sin_contrato: 'Esta diferencia junta dos cosas: puestos que ya no se piden y personas que antes no se ofrecían. Son razones distintas.',
        pc_imp: 'El impuesto abre una distancia entre dos precios. La cantidad tiene que ser la misma para el comprador y para el vendedor.',
        g_imp: 'El Estado cobra por cada caja que de verdad se vende con el impuesto, no por las que se vendían antes.',
        pc_sub: 'El subsidio es la misma cuña con el signo contrario. Parte otra vez del mercado sin intervención.',
        g_sub: 'Ahora el dinero sale del Estado. Al sumar el bienestar, esa salida también cuenta.',
      },
      mini_caso: {
        titulo: '¿La mitad de qué arriendo?',
        epoca: 'Valparaíso y Santiago, verano de 1925',
        estado: 'por_verificar',
        desplazamiento: null,
        fuentes: {
          ESP: {
            autor: 'Espinoza, V.',
            fecha: '1988',
            titulo: 'Para una historia de los pobres de la ciudad',
            url: 'https://www.memoriachilena.gob.cl/archivos2/pdfs/MC0033320.pdf#page=85',
            apa: 'Espinoza, V. (1988). Para una historia de los pobres de la ciudad. Ediciones SUR.',
            localizador: 'Páginas 85 a 87 del archivo.',
          },
          CJA: {
            autor: 'Camus, P., y Jaksic, F.',
            fecha: '2020',
            titulo: 'La extraordinaria sequía de 1924: Crisis socio-ecológica e irrupción del poder militar en Chile',
            url: 'https://www.scielo.cl/scielo.php?lng=es&nrm=iso&pid=S0718-34022020000300397&script=sci_arttext&tlng=es',
            apa: 'Camus, P., & Jaksic, F. (2020). La extraordinaria sequía de 1924: Crisis socio-ecológica e irrupción del poder militar en Chile. Revista de Geografía Norte Grande, (77), 397-416.',
            localizador: 'Página 408.',
          },
          DEC: {
            autor: 'Chile',
            fecha: '1925',
            titulo: 'Decreto Ley n.º 261, 19 de febrero de 1925',
            url: 'https://archivoiinflacso.uy/uploads/r/archivo-historico-del-instituto-interamericano-del-nino-la-nina-y-adolescentes/9/a/d/9ad649aa560738ce3a02cdaa835e160c48a5b8b5a435ddb9d11df93fb19380f1/4285-d_CPN-4_Tomo1General.pdf#page=172',
            apa: 'Chile. (1925, 19 de febrero). Decreto Ley n.º 261. En Antecedentes, actas y trabajos del Cuarto Congreso Panamericano del Niño (t. 1, pp. 179-182). Imprenta Cervantes.',
            localizador: 'Artículos 1, 2 y 3.',
          },
        },
        verificar: [
          { afirmacion: 'Muchas familias trabajadoras de Valparaíso vivían en una sola pieza, en conventillos con servicios compartidos.', respaldo: 'sin_fuente', fuentes: [], nota: 'Conocimiento general incorporado al relato. No está en las fuentes del caso: hay que confirmarlo antes de dar por cerrada la revisión.' },
          { afirmacion: 'En enero de 1925, la Liga de Arrendatarios de Valparaíso acordó pagar solo la mitad del alquiler mientras pedía una rebaja.', respaldo: 'confirma', fuentes: ['ESP', 'CJA'] },
          { afirmacion: 'El Decreto Ley de febrero de 1925 fijó la rebaja a la mitad para las viviendas declaradas insalubres, sobre el arriendo de diciembre de 1924, con reglas distintas para las demás.', respaldo: 'confirma', fuentes: ['DEC'] },
          { afirmacion: 'La norma redujo la cantidad de viviendas ofrecidas en arriendo.', respaldo: 'sin_fuente', fuentes: [], nota: 'Las fuentes revisadas no miden la oferta de viviendas. Es una hipótesis que habría que probar.' },
        ],
        abiertas: [
          'Qué pasó con el número de piezas en arriendo y con los pagos fuera de contrato después de la norma.',
        ],
        relato: [
          'En el Valparaíso de 1925, muchas familias trabajadoras viven en una sola pieza. En los conventillos, varias puertas dan al mismo pasillo y se comparten el agua, el patio y los malos olores. Hay piezas húmedas y sin ventana. El arriendo se paga igual, y cuando sube, se come lo que quedaba para la comida.',
          'En enero, la Liga de Arrendatarios decide actuar. En una manifestación acuerda que, mientras pide una rebaja, sus miembros pagarán solo la mitad del alquiler. Su presidente viaja a Santiago con un memorándum. El ministro de Higiene hace el viaje contrario, para ver el puerto con sus propios ojos.',
          'En febrero, un decreto ley también habla de la mitad. La noticia corre rápido por los pasillos, pero la norma es más precisa que el rumor. La rebaja vale para las viviendas que la autoridad sanitaria declara insalubres, y se calcula sobre lo que se pagaba en diciembre de 1924. Para las demás hay otras reglas.',
          'Carmen y Rosa arriendan piezas vecinas. La de Carmen tiene las paredes negras de humedad y ya la visitó un inspector. La de Rosa está mejor, y a ella le subieron el arriendo en enero. Las dos leyeron «la mitad» en el diario. Mañana hay que pagar.',
        ],
        escena: {
          ficha: { sector: 'Arriendo de piezas y conventillos',
            lugar: 'El puerto de Valparaíso, con una norma que se dicta en Santiago',
            momento: 'Enero y febrero de 1925',
            cambio: 'Un decreto rebaja a la mitad el arriendo de algunas viviendas',
            decide: 'Carmen y Rosa, vecinas de un mismo pasillo' },
          voces: [
            { quien: 'Un dirigente de la Liga', dice: 'Que nadie pague más de la mitad. Si aflojamos ahora, perdemos todos.' },
            { quien: 'La dueña del conventillo', dice: 'Con la mitad no me alcanza para reparar. ¿Quién va a querer arrendar así?' },
            { quien: 'Rosa', dice: 'El diario dice la mitad. ¿La mitad de lo que pago ahora o de lo que pagaba antes?' },
          ],
          decision: 'Carmen y Rosa tienen que decidir cuánto dinero llevan mañana. La dueña tendrá que decidir después si repara, si sigue arrendando o si cierra la pieza.',
          esquema: { rotulos: ['Antes del decreto', 'Después'], antes: ['Todas las piezas', 'arriendo acordado con la dueña'],
            despues: ['Pieza declarada insalubre', 'la mitad del arriendo de diciembre de 1924'],
            cambia: [1], pie: 'Para las demás piezas rigen otras reglas. Antes de calcular hay que saber en qué grupo está cada una.' },
          respuestas: { opinar: 'Los arriendos eran un abuso y había que bajarlos.',
            describir: 'La Liga acordó pagar la mitad, y en febrero un decreto rebajó a la mitad ciertos arriendos.',
            razonar: 'Hay un precio máximo para un grupo de viviendas. Donde queda bajo el precio que habría sin él, más familias quieren arrendar de las que encuentran pieza.' },
        },
        analisis: {
          observa: 'Están documentados el acuerdo de la Liga, los dos viajes y el texto del decreto. Son hechos distintos: uno es una protesta y el otro, una norma. Que falten piezas por culpa del decreto sería una hipótesis, porque no tenemos esos datos. Carmen, Rosa y la dueña son imaginadas.',
          modelo: 'Un precio máximo que rige solo para una parte del mercado. El modelo habitual supone un tope igual para todas las viviendas, y aquí no lo hay. Por eso lo usamos con dos preguntas previas: a quién alcanza la regla y sobre qué base se calcula.',
          lectura: {
            cambio: 'Se fija un tope para algunas viviendas.',
            componente: 'La regla de precio. Ninguna curva cambia por el solo decreto.',
            direccion: 'Donde el tope queda bajo el precio que habría sin él, se quieren arrendar más piezas de las que se ofrecen.',
            supuestos: 'Las piezas son comparables, la regla se cumple y nada más cambia (ceteris paribus).',
          },
          efectos: [
            'El decreto fija un tope para las viviendas declaradas insalubres.',
            'Quien ya vive en una de ellas y la conserva paga menos.',
            'A ese precio, más familias querrían arrendar una pieza así.',
            'La dueña recibe menos por ella. Con el tiempo puede reparar, cerrar o dejar de ofrecerla.',
            'Si se ofrecen menos piezas de las que se buscan, alguien queda afuera, aunque el arriendo escrito sea bajo.',
          ],
          narracion: 'Carmen y Rosa viven a pocos pasos y leyeron la misma palabra, pero no tienen la misma respuesta. Si la pieza de Carmen fue declarada insalubre, su cuenta parte del arriendo de diciembre, y paga la mitad de eso. La de Rosa no está en ese grupo, así que el titular del diario no le sirve: tiene que buscar la regla que corresponde a su vivienda. Para Carmen el tope es un alivio inmediato. Lo que ocurra después depende de la dueña, que ahora recibe menos y tiene que decidir si repara la pieza, la cierra o la sigue arrendando. Si varias dueñas dejan de ofrecer, quien busque una pieza el próximo año puede encontrar un arriendo bajo en el papel y ninguna puerta abierta. Por eso antes de decir quién gana con un tope hay que saber a quién alcanza, sobre qué base se calcula y cuántas piezas siguen disponibles.',
          limites: 'El decreto muestra una regla escrita, no su cumplimiento. Sin datos de arriendos y de piezas ofrecidas no se puede afirmar que faltaran viviendas por esta causa.',
        },
        docente: [
          { titulo: 'Control histórico', texto: 'No confundir el acuerdo de la Liga con la norma. La rebaja a la mitad rige para viviendas insalubres y toma como base el arriendo del 1 de diciembre de 1924.', fuentes: ['ESP', 'DEC'] },
          { titulo: 'Uso en clase', texto: 'Sirve para revisar el alcance de una regla antes de dibujarla. No reproduce las cuentas de las cajas ni de la pyme.', fuentes: ['CJA'] },
        ],
      },
    },
    11: {
      competencia: 'Al terminar este ciclo deberías poder contar los efectos que caen sobre quien no compra ni vende, decir cuándo una medida mejora las cosas y explicar por qué un servicio que todos valoran puede quedarse sin quien lo pague.',
      lectura: {
        observa: 'Una chimenea afecta a hogares que no participan en la venta de energía. Un guardia recorre una calle y cuida a todos los locales, también al que no pagó.',
        modelo: 'Para la generadora, una curva de costo que suma el daño a terceros. Para la calle, una suma de valoraciones sobre las mismas horas. Los elegimos porque muestran lo que un precio de mercado deja fuera.',
        preguntas: [
          '¿Quién recibe un efecto sin haber participado en la compra?',
          '¿Qué unidades valen menos de lo que cuestan cuando se cuenta a todos?',
          '¿La plata que recauda un impuesto es una ganancia o cambia de manos?',
          '¿Qué se suma cuando varios usan la misma hora de vigilancia: las horas o lo que valen?',
          '¿Qué cambiaría si se pudiera dejar fuera a quien no paga?',
        ],
      },
      contextos: {
        qm: 'La generadora y sus compradores deciden mirando solo sus propias curvas. El daño no aparece en ninguna de las dos.',
        qs: 'Suma el daño al costo de cada unidad y vuelve a buscar el cruce.',
        fisco: 'El impuesto se cobra por cada unidad que se sigue produciendo.',
        dano_final: 'Producir menos no elimina el daño. Este es el que sigue llegando a los vecinos.',
        mejora: 'Mira solo las unidades que dejan de producirse: cuánto costaban de más, contando a los vecinos.',
        horas: 'Los tres locales usan las mismas horas. Lo que se suma es cuánto vale cada hora para cada uno.',
        aporte1: 'Los tres aportes juntos tienen que cubrir el costo de la hora.',
      },
      mini_caso: {
        titulo: 'La primera entrega',
        epoca: 'Santiago, 1905 a 1910',
        estado: 'por_verificar',
        desplazamiento: null,
        fuentes: {
          NLL: {
            autor: 'Nazer Ahumada, R., y Llorca-Jaña, M.',
            fecha: '2023',
            titulo: 'Universalización de acceso a agua potable y alcantarillado en un país periférico: el caso chileno, c. 1880-2020',
            url: 'https://www.scielo.cl/article_plus.php?lng=e&pid=S0717-88322023000100320&tlng=es',
            apa: 'Nazer Ahumada, R., & Llorca-Jaña, M. (2023). Universalización de acceso a agua potable y alcantarillado en un país periférico: el caso chileno, c. 1880-2020. Revista de Historia (Concepción), 30.',
            localizador: 'Notas 51 a 53 y el texto que las acompaña.',
          },
        },
        verificar: [
          { afirmacion: 'Antes de las obras, las acequias abiertas de Santiago recibían las aguas sucias de las casas.', respaldo: 'sin_fuente', fuentes: [], nota: 'Conocimiento general incorporado al relato. No está en las fuentes del caso: hay que confirmarlo antes de dar por cerrada la revisión.' },
          { afirmacion: 'Las personas de la época asociaban las acequias con enfermedades.', respaldo: 'sin_fuente', fuentes: [], nota: 'Conocimiento general incorporado al relato. No está en las fuentes del caso: hay que confirmarlo antes de dar por cerrada la revisión.' },
          { afirmacion: 'Las obras del alcantarillado de Santiago comenzaron en 1905.', respaldo: 'confirma', fuentes: ['NLL'] },
          { afirmacion: 'La primera entrega de la obra se hizo en 1910.', respaldo: 'confirma', fuentes: ['NLL'] },
          { afirmacion: 'En 1910 toda la población de Santiago ya tenía alcantarillado y por eso bajaron las enfermedades.', respaldo: 'sin_fuente', fuentes: [], nota: 'Las notas revisadas informan una entrega de obras. No miden hogares conectados ni un efecto sanitario.' },
        ],
        abiertas: [
          'Cuántos hogares se conectaron en los años siguientes y cómo se repartió el costo de la obra entre ellos.',
        ],
        relato: [
          'A comienzos del siglo XX, por muchas calles de Santiago corren acequias abiertas. Llevan agua, y también lo que las casas botan en ella. En verano el olor entra por las ventanas. Los niños juegan en la orilla. Cuando aparece una enfermedad en una casa, la cuadra entera se preocupa, porque la acequia pasa por todas las puertas.',
          'En 1905 comienzan las obras del alcantarillado. Se abren zanjas, se levantan calles y llegan cuadrillas con tubos. Es una obra de años, que se paga entre muchos y se ve poco cuando está terminada. En 1910 se hace la primera entrega. Los diarios pueden anunciarla, pero un tubo bajo la calle todavía no es una casa conectada.',
          'Matilde ya conectó la suya. Pagó, soportó el polvo y esperaba no volver a oler la acequia. Pero la casa de al lado sigue botando las aguas a la calle, y pasan frente a su puerta. Su vecino no es mala persona. Sacó la cuenta y prefiere gastar ese dinero en otra cosa.',
        ],
        escena: {
          ficha: { sector: 'Obras sanitarias y vivienda urbana',
            lugar: 'Santiago',
            momento: 'Entre el comienzo de las obras, en 1905, y la primera entrega, en 1910',
            cambio: 'La ciudad empieza a tener alcantarillado bajo la calle',
            decide: 'Matilde, dueña de una casa, y su vecino' },
          voces: [
            { quien: 'El vecino', dice: 'Para lo que me sirve a mí, la conexión es muy cara. Me las he arreglado siempre así.' },
            { quien: 'Matilde', dice: 'Yo ya pagué la mía y sigo oliendo la suya.' },
            { quien: 'Un inspector', dice: 'Entregamos la obra. Que cada casa se conecte es otra tarea.' },
          ],
          decision: 'El vecino tiene que decidir si se conecta. Matilde y el resto de la cuadra tienen que decidir si reclaman, si esperan o si ayudan a pagar una conexión que no es de ellos.',
          esquema: { antes: ['Casa sin conexión', 'acequia abierta', 'casa de Matilde'],
            despues: ['Casa conectada', 'tubo bajo la calle', 'la acequia ya no lleva sus aguas'],
            cambia: [1], pie: 'Quien paga la conexión es una casa. Quienes reciben el beneficio son varias.' },
          respuestas: { opinar: 'El vecino es un desconsiderado.',
            describir: 'Las obras empezaron en 1905 y se entregó una primera parte en 1910.',
            razonar: 'El vecino compara el costo con su propio beneficio y no anota el de la cuadra. Si todos hacen esa cuenta, se conectan menos casas de las que convendría.' },
        },
        analisis: {
          observa: 'Están documentados el comienzo de las obras y la primera entrega. Que la ciudad ya estuviera sana en 1910 no lo está: una entrega no dice cuántas casas se conectaron ni qué pasó con las enfermedades. Matilde, su vecino y el inspector son imaginados.',
          modelo: 'Un beneficio que cae sobre terceros, o externalidad positiva. Si comparáramos solo el costo y el beneficio del vecino, su decisión parecería correcta y el problema de Matilde no existiría. Este modelo agrega a la cuenta a quienes no participan en la decisión y reciben sus efectos.',
          lectura: {
            cambio: 'Una casa más se conecta a la red.',
            componente: 'El beneficio de los vecinos, que no está en la cuenta de quien decide conectarse.',
            direccion: 'Si cada casa decide mirando solo su propio beneficio, se conectan menos de las que convendría.',
            supuestos: 'La red tiene capacidad, la conexión funciona y nada más cambia (ceteris paribus).',
          },
          efectos: [
            'Una casa más se conecta a la red.',
            'Quien se conecta gana comodidad y paga el costo.',
            'Sus aguas dejan de correr por la acequia, así que los vecinos también ganan algo.',
            'Ese beneficio ajeno no aparece en la cuenta de quien decide.',
            'Por eso algunas conexiones que convendrían a la cuadra no se hacen, salvo que alguien ayude a pagarlas o que una regla las exija.',
          ],
          narracion: 'El tubo ya está bajo la calle, pero el problema de Matilde sigue corriendo frente a su puerta. Su vecino hizo una cuenta razonable: cuánto le cuesta conectarse y cuánto gana él. En esa cuenta no puso lo que gana ella, ni la señora de la esquina, ni los niños que juegan en la orilla. No lo hizo por maldad. Nadie le paga por ese beneficio, así que para él no cuenta. Si cada casa decide de ese modo, quedan sin hacer conexiones que a la cuadra le convendrían. Ahí aparece una posibilidad que al principio suena rara: que a Matilde le convenga ayudar a pagar una obra en casa ajena, o que la ciudad la subsidie o la exija. Cuánto habría que aportar es otra pregunta. Para responderla hay que medir qué ganan los vecinos, y eso no se obtiene contando metros de tubo.',
          limites: 'Una fecha de entrega no prueba cobertura ni mejora sanitaria. Con esta fuente se puede plantear el problema, no calcular el beneficio.',
        },
        docente: [
          { titulo: 'Tres afirmaciones distintas', texto: 'Separar inversión en obras, cobertura de hogares y efecto sanitario demostrado. La fuente solo respalda la primera para estos años.', fuentes: ['NLL'] },
          { titulo: 'Uso en clase', texto: 'Sirve para hablar de beneficios a terceros. No es el caso de la generadora ni entrega un valor para el daño por unidad.', fuentes: ['NLL'] },
        ],
      },
    },
    12: {
      competencia: 'Al terminar este ciclo deberías poder distinguir el total, el promedio y lo que aporta la última jornada, y decidir cuántas contratar comparando lo que agrega con lo que cuesta.',
      lectura: {
        observa: 'El administrador mira el total de cajas. La jefa de cuadrilla mira cuánto rinde cada jornada que se suma. El dueño paga las jornadas y vende las cajas.',
        modelo: 'Una curva de producción con el resto de la viña fijo. La elegimos porque separa tres preguntas que se confunden: cuánto se cosecha, cuánto rinde cada persona en promedio y cuánto agrega una más.',
        preguntas: [
          '¿Qué cambia cuando se suma una jornada y qué queda fijo esta noche?',
          '¿Puede crecer el total mientras cada jornada agrega menos?',
          '¿Qué le dice el promedio al dueño y qué no le dice?',
          '¿Con qué hay que comparar lo que aporta la última jornada?',
          '¿Qué pasa si no se contrata a nadie?',
        ],
      },
      contextos: {
        L_pmg_max: 'Busca el punto donde sumar una jornada agrega más que en cualquier otro. Después de ese punto se sigue ganando, pero menos cada vez.',
        L_pme_max: 'El promedio crece mientras la última jornada agrega más que él. Deja de crecer cuando los dos se encuentran.',
        L_q_max: 'El total deja de crecer cuando la última jornada ya no agrega nada.',
        L_opt: 'Aquí entra el dinero: cuánto vale lo que agrega una jornada y cuánto se paga por ella. Compara también con no contratar.',
        aporte: 'Este monto todavía no paga el costo fijo.',
        resultado: 'El costo fijo ya está comprometido: se paga con cosecha o sin ella.',
      },
      mini_caso: {
        titulo: 'La oficina San Antonio',
        epoca: 'Oficina San Antonio, pampa de Tarapacá, 1876',
        estado: 'por_verificar',
        desplazamiento: null,
        fuentes: {
          MCS: {
            autor: 'Biblioteca Nacional de Chile',
            fecha: 's. f.',
            titulo: 'Explotación del salitre',
            url: 'https://www.memoriachilena.gob.cl/602/w3-article-93821.html',
            apa: 'Biblioteca Nacional de Chile. (s. f.). Explotación del salitre. Memoria Chilena.',
            localizador: 'Texto principal de la página.',
          },
        },
        verificar: [
          { afirmacion: 'En 1876 la pampa de Tarapacá era territorio peruano: pasó a Chile con la Guerra del Pacífico.', respaldo: 'sin_fuente', fuentes: [], nota: 'Conocimiento general incorporado al relato. No está en las fuentes del caso: hay que confirmarlo antes de dar por cerrada la revisión.' },
          { afirmacion: 'El método anterior calentaba el caliche con fuego directo, gastaba más combustible y dejaba más salitre en los restos; el sistema Shanks usa vapor por cañerías.', respaldo: 'sin_fuente', fuentes: [], nota: 'Conocimiento general incorporado al relato. No está en las fuentes del caso: hay que confirmarlo antes de dar por cerrada la revisión.' },
          { afirmacion: 'Santiago Humberstone era un ingeniero inglés.', respaldo: 'sin_fuente', fuentes: [], nota: 'Conocimiento general incorporado al relato. No está en las fuentes del caso: hay que confirmarlo antes de dar por cerrada la revisión.' },
          { afirmacion: 'En 1876 se aplicó en la oficina San Antonio el sistema Shanks, adaptado por Santiago Humberstone.', respaldo: 'confirma', fuentes: ['MCS'] },
          { afirmacion: 'La cantidad de trabajadores de la oficina cambió al mismo tiempo.', respaldo: 'sin_fuente', fuentes: [], nota: 'Es un supuesto del ejercicio. La página no trae cuántas personas trabajaban antes y después.' },
          { afirmacion: 'El cambio aumentó lo que agregaba cada trabajador adicional en esa oficina.', respaldo: 'sin_fuente', fuentes: [], nota: 'La fuente describe un cambio de proceso. No trae producción por cantidad de trabajadores.' },
        ],
        abiertas: [
          'Cuántas personas trabajaban en la oficina antes y después del cambio, y cuánto se producía en cada caso.',
        ],
        relato: [
          'En la pampa de Tarapacá casi no llueve, y bajo la costra del desierto hay caliche, el mineral del que se saca el salitre. Se exporta como fertilizante para campos que quedan al otro lado del mundo. Una oficina salitrera es una fábrica en medio de la nada: unos rompen el terreno, otros acarrean el mineral, otros lo hierven en grandes estanques hasta que el salitre se separa. Todo lo que se come y se bebe ahí llega desde lejos.',
          'Hervir el mineral es la parte más delicada. Con el método antiguo, el fuego va directo bajo los estanques. Se gasta mucho combustible y una parte del salitre se pierde con los restos. Santiago Humberstone, un ingeniero inglés, lleva un tiempo haciendo pruebas. En 1876 introduce en San Antonio el sistema Shanks, que calienta el mineral con vapor que circula por cañerías. El terreno es el mismo. La manera de trabajar, no.',
          'Con las calderas nuevas se reordena la faena. En nuestro relato, además, el administrador cambia la cuadrilla: llegan personas que saben manejar el vapor y otras pasan de un puesto a otro. Al cabo de unos meses tiene sobre el escritorio dos hojas, la producción de antes y la de ahora. La segunda es mejor.',
          'Afuera hay un hombre pidiendo trabajo. Es una persona más para la cuadrilla, un jornal más que pagar cada día. El administrador mira las dos hojas y busca en ellas la respuesta.',
        ],
        escena: {
          ficha: { sector: 'Industria del salitre, un fertilizante que se exporta',
            lugar: 'La oficina San Antonio, en la pampa de Tarapacá, que entonces era territorio peruano',
            momento: '1876',
            cambio: 'Un nuevo proceso, el sistema Shanks, para sacar salitre del mineral',
            decide: 'El administrador de la oficina' },
          voces: [
            { quien: 'El capataz', dice: 'Producimos más que antes. Es que ahora la gente rinde. Contrate a todos los que lleguen.' },
            { quien: 'El encargado de las calderas', dice: 'La gente es buena, pero lo que cambió fue el vapor.' },
            { quien: 'El contador', dice: 'Yo solo pregunto una cosa: con ese hombre adentro, ¿cuánto salitre más sale mañana?' },
          ],
          decision: 'El administrador tiene que decidir si contrata a una persona más. Antes debe decidir si las dos hojas le sirven para responder.',
          esquema: { antes: ['Caliche', 'fuego directo', 'cuadrilla de antes', 'salitre'],
            despues: ['Caliche', 'vapor por cañerías', 'cuadrilla nueva', 'salitre'],
            cambia: [1, 2], pie: 'Entre las dos hojas cambiaron dos cosas a la vez: el proceso y la cuadrilla.' },
          respuestas: { opinar: 'La gente ahora trabaja mejor, así que conviene contratar más.',
            describir: 'En 1876 se introdujo el sistema Shanks en la oficina San Antonio.',
            razonar: 'Entre los dos totales cambiaron la técnica y la cuadrilla. La diferencia mezcla ambos cambios y no dice cuánto agregaría una persona más con la técnica nueva.' },
        },
        analisis: {
          observa: 'Está documentado que Humberstone introdujo el sistema Shanks en la oficina San Antonio en 1876. Que «ahora la gente rinde» es la explicación del capataz, no un hecho. No sabemos cuánto se producía antes y después ni cuántas personas trabajaban. El cambio de cuadrilla, las dos hojas y las voces pertenecen a la escena imaginada.',
          modelo: 'La función de producción: cuánto salitre se obtiene con cada cantidad de personas, dados el mineral, el proceso y los equipos. La elegimos porque distingue dos cosas que los totales confunden. Un cambio de técnica mueve la curva entera. Contratar a una persona más es avanzar sobre la misma curva.',
          lectura: {
            cambio: 'Se instala una técnica nueva: el vapor reemplaza al fuego directo.',
            componente: 'La relación completa entre personas y producción, no un punto de ella.',
            direccion: 'Con la misma cantidad de personas podría producirse más. Cuánto agrega una más es otra pregunta.',
            supuestos: 'Para comparar habría que mantener igual el mineral, las horas y la cuadrilla (ceteris paribus). En el ejercicio no se mantuvieron.',
          },
          efectos: [
            'El vapor reemplaza al fuego directo, y con el mismo mineral se puede sacar más salitre.',
            'La relación entre personas y producción se mueve entera: con cualquier cantidad de personas podría producirse más que antes.',
            'En la escena, al mismo tiempo cambia la cuadrilla. Eso es otro movimiento, a lo largo de la relación nueva.',
            'La diferencia entre las dos hojas suma los dos movimientos y no permite separarlos.',
            'Para decidir la contratación falta comparar dos días con el mismo proceso y una persona de diferencia, y poner al lado lo que cuesta su jornal.',
          ],
          narracion: 'La segunda hoja trae más salitre que la primera, y el capataz ya tiene su explicación: la gente rinde más. Puede ser, pero entre una hoja y la otra pasaron dos cosas. Cambió el proceso, porque el vapor reemplazó al fuego directo, y cambió la cuadrilla. Si solo hubiera cambiado el proceso, las mismas personas habrían producido más sin esforzarse más. Si solo hubiera cambiado la cuadrilla, veríamos cuánto aporta tener más gente con la técnica antigua. Como ocurrieron juntas, la diferencia mezcla las dos, y no hay forma de repartirla mirando los totales. El hombre que espera afuera plantea otra pregunta. El administrador necesita saber cuánto salitre más saldría mañana, con estas calderas y este mineral, si él entra a la cuadrilla. Después tendría que comparar lo que vale ese salitre con el jornal que va a pagar. Las hojas del escritorio cuentan cómo le ha ido a la oficina. Todavía no le dicen si le conviene contratar.',
          limites: 'Un caso con una fecha no mide cuánto agrega un trabajador. Tampoco permite calcular cuántos convenía contratar.',
        },
        docente: [
          { titulo: 'Técnica y cantidad de trabajo', texto: 'El sistema Shanks es un cambio de proceso. Leerlo como producto marginal del trabajo confunde un desplazamiento de la curva con un movimiento sobre ella.', fuentes: ['MCS'] },
          { titulo: 'Uso en clase', texto: 'Pedir qué dato faltaría para dibujar una sola curva. No usar el caso para estimar rendimientos de la viña.', fuentes: ['MCS'] },
        ],
      },
    },
    13: {
      competencia: 'Al terminar este ciclo deberías poder separar lo que se puede evitar de lo que ya está comprometido y dar una respuesta distinta para mañana y para cuando venza un contrato.',
      lectura: {
        observa: 'La contadora muestra facturas. En ellas está el arriendo, pero no está lo que la hermana ganaría en otra parte.',
        modelo: 'Dos cuentas con la misma panadería: la de mañana y la del vencimiento. Las elegimos porque un mismo costo puede ser inevitable en una y evitable en la otra.',
        preguntas: [
          '¿Qué se paga mañana aunque el horno quede apagado?',
          '¿Qué se deja de pagar si el contrato no se renueva?',
          '¿Desde cuándo la hermana tendría que dejar la otra oferta?',
          '¿Qué costo no aparece en ninguna factura?',
          '¿Puede convenir abrir con pérdida y, aun así, no renovar?',
        ],
      },
      contextos: {
        resultado_parar: 'No prender el horno también tiene un resultado. Mira qué se paga de todos modos.',
        resultado_abrir: 'Resta a las ventas las jornadas y el arriendo. Los insumos ya vienen descontados del precio.',
        resultado_renovar: 'Al renovar empieza a contar lo que la hermana deja en otra parte. Compáralo con salir.',
        arriendo_umbral: 'Busca el arriendo que deja la cuenta de renovar justo en cero.',
      },
      mini_caso: {
        titulo: 'Las que cerraron y las que siguieron',
        epoca: 'Pampa salitrera, después de 1929',
        estado: 'por_verificar',
        desplazamiento: null,
        fuentes: {
          MCC: {
            autor: 'Biblioteca Nacional de Chile',
            fecha: 's. f.',
            titulo: 'Crecimiento de la cesantía',
            url: 'https://www.memoriachilena.gob.cl/602/w3-article-644261.html',
            apa: 'Biblioteca Nacional de Chile. (s. f.). Crecimiento de la cesantía. Memoria Chilena.',
            localizador: 'Texto principal de la página.',
          },
        },
        verificar: [
          { afirmacion: 'La competencia del salitre sintético afectaba a la industria desde antes de la crisis.', respaldo: 'sin_fuente', fuentes: [], nota: 'Conocimiento general incorporado al relato. No está en las fuentes del caso: hay que confirmarlo antes de dar por cerrada la revisión.' },
          { afirmacion: 'Las familias de las oficinas que cerraban partían a buscar trabajo a otras ciudades.', respaldo: 'sin_fuente', fuentes: [], nota: 'Conocimiento general incorporado al relato. No está en las fuentes del caso: hay que confirmarlo antes de dar por cerrada la revisión.' },
          { afirmacion: 'Después de la crisis de 1929 algunas oficinas salitreras cerraron.', respaldo: 'confirma', fuentes: ['MCC'] },
          { afirmacion: 'Otras oficinas siguieron funcionando.', respaldo: 'confirma', fuentes: ['MCC'] },
          { afirmacion: 'Las oficinas que cerraron eran las que no cubrían sus costos variables.', respaldo: 'sin_fuente', fuentes: [], nota: 'La fuente no trae las cuentas de cada oficina. Es una hipótesis que habría que probar con sus libros.' },
        ],
        abiertas: [
          'Qué costos podía evitar cada oficina al detenerse y qué contratos seguían corriendo.',
        ],
        relato: [
          'Durante décadas, el norte de Chile vivió del salitre. Alrededor de cada oficina creció un pueblo: casas, escuela, pulpería, a veces un teatro. La gente nace, trabaja y se casa ahí. Todo depende de que en otros países alguien siga comprando el fertilizante. Desde hace años hay un competidor, el salitre sintético, que se fabrica sin desierto y sin caliche.',
          'Entonces llega la crisis de 1929. Los compradores se quedan sin crédito, los pedidos se atrasan y los sacos se acumulan en las bodegas. Algunas oficinas apagan las máquinas y otras siguen funcionando. Las familias de las que cierran juntan lo que pueden cargar y parten a buscar trabajo. Muchas llegarán a ciudades donde tampoco hay.',
          'Julián administra una oficina que todavía funciona. Este mes las ventas no cubrieron todos los costos, y el anterior tampoco. Pero no todos sus pagos son iguales. Los jornales y el combustible se pagan solo si se trabaja. Otros compromisos los firmó el año pasado y corren hasta que venza el contrato, con las máquinas encendidas o apagadas.',
          'Desde la ventana ve el campamento. Tiene una carta de los dueños sobre la mesa que pide una respuesta en una línea: ¿seguimos o cerramos?',
        ],
        escena: {
          ficha: { sector: 'Industria del salitre',
            lugar: 'Una oficina de la pampa, al interior de Iquique (la oficina es imaginada)',
            momento: '1930, después de la crisis de 1929',
            cambio: 'Se vende menos salitre y las ventas ya no cubren todos los costos',
            decide: 'Julián, administrador de la oficina' },
          voces: [
            { quien: 'El contador', dice: 'Llevamos meses con pérdida. Hay que apagar mañana.' },
            { quien: 'El jefe de máquinas', dice: 'Si apagamos, el contrato lo pagamos igual. ¿Y con qué plata?' },
            { quien: 'Una vecina del campamento', dice: 'Para ustedes es una cuenta. Para nosotros es dónde vamos a vivir.' },
          ],
          decision: 'Julián tiene que decidir si detiene las máquinas ahora y, aparte, si renueva los compromisos cuando venzan. La carta le pide una sola respuesta. Quizá necesite dar dos.',
          esquema: { rotulos: ['Mañana', 'Al vencer el contrato'], sin_flechas: true, antes: ['jornales y combustible: se evitan si se detiene', 'contrato: se paga igual'],
            despues: ['jornales y combustible: se evitan', 'contrato: también se puede evitar'],
            cambia: [1], pie: 'El mismo pago cambia de papel según la fecha en que se decide.' },
          respuestas: { opinar: 'Si pierde plata, tiene que cerrar.',
            describir: 'Después de 1929 algunas oficinas cerraron y otras siguieron.',
            razonar: 'Lo que se paga de todos modos no cambia la decisión de mañana. Si las ventas cubren lo que se puede evitar, seguir reduce la pérdida. Al vencer el contrato, la cuenta es otra.' },
        },
        analisis: {
          observa: 'Está documentado que, tras la crisis de 1929, algunas oficinas cerraron y otras siguieron. Que una pérdida obligue a apagar de inmediato es la opinión del contador. No tenemos las cuentas de ninguna oficina, así que no sabemos por qué cada una hizo lo que hizo. La oficina de Julián, la carta y las voces son imaginadas.',
          modelo: 'Los costos de la empresa, separados según se puedan evitar o no en cada fecha. Una sola cuenta de ingresos menos costos muestra que hay pérdida, pero no dice si detenerse la reduce. El modelo sirve porque hace esa pregunta dos veces: para mañana y para cuando venza el contrato.',
          lectura: {
            cambio: 'En el ejercicio se vende menos y las ventas dejan de cubrir todos los costos.',
            componente: 'Los ingresos de cada oficina. Los contratos firmados no cambian ese mismo día.',
            direccion: 'Si las ventas no cubren lo que se paga por producir, conviene detenerse. Si lo cubren, seguir reduce la pérdida mientras duren los contratos.',
            supuestos: 'Se puede detener y volver a partir sin costo, y nada más cambia (ceteris paribus). En una faena minera eso habría que probarlo.',
          },
          efectos: [
            'Se vende menos y los ingresos de la oficina caen.',
            'Los jornales y el combustible se pueden evitar si se detiene la faena. El contrato firmado, no.',
            'Si las ventas alcanzan para lo evitable y sobra algo, eso ayuda a pagar el contrato: seguir reduce la pérdida.',
            'Si las ventas no alcanzan ni para lo evitable, cada día de trabajo agranda la pérdida y conviene detenerse.',
            'Cuando vence el contrato, ese pago también se puede evitar. Entonces las ventas tienen que cubrirlo todo para que convenga continuar.',
          ],
          narracion: 'El contador ve la pérdida del mes y concluye que hay que apagar mañana. Julián le hace una pregunta antes: si apagamos, ¿qué dejamos de pagar? Los jornales y el combustible, sí. El contrato, no, porque está firmado y corre igual. Entonces ese monto no puede inclinar la decisión de mañana, por grande que sea. Lo que importa es si las ventas cubren lo que cuesta trabajar un día más. Si lo cubren y queda algo, seguir con pérdida es menos malo que detenerse. Si no lo cubren, conviene parar. Cuando venza el contrato la situación será otra, porque ese pago ya se podrá evitar y tendrá que entrar en la cuenta. Por eso Julián puede responder la carta con dos frases que parecen contradecirse y no lo hacen: seguir por ahora y no renovar. También entiende lo que dice la vecina. Su cuenta ordena la decisión de la empresa, pero no mide lo que pierde el campamento.',
          limites: 'Sin las cuentas de cada oficina no se puede decir por qué cerró una y siguió otra. Tampoco se cuenta aquí el costo para quienes perdieron el trabajo.',
        },
        docente: [
          { titulo: 'No atribuir causas', texto: 'La fuente muestra cierres y continuidad. No permite asignar a cada oficina una razón de costos.', fuentes: ['MCC'] },
          { titulo: 'Uso en clase', texto: 'Sirve para separar una pérdida corriente de la conveniencia de suspender. Las cifras de la panadería no vienen de este caso.', fuentes: ['MCC'] },
        ],
      },
    },
  };

  return { FUENTE: FUENTE, FUENTES_CONSULTA: FUENTES_CONSULTA, METODO: METODO, PAUTA_NARRACION: PAUTA_NARRACION, AHORA_TU: AHORA_TU,
    PARTES: PARTES, PREGUNTAS_PARTES: PREGUNTAS_PARTES, FICHA: FICHA, RESPUESTAS: RESPUESTAS, ESCENA_IMAGINADA: ESCENA_IMAGINADA, LECTURA: LECTURA, CICLOS: CICLOS };
});
