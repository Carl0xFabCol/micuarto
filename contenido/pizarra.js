// La pizarra de corcho. Cada pieza es un papel clavado; los hilos unen dos piezas por su «id» y dicen por qué.
//
// tipo      "foto" (instantánea), "documento" (a máquina), "dibujo" (papel cuadriculado) o "nota" (papel de color)
// x, y      centímetros desde el centro del corcho: x a la derecha, y hacia arriba. El corcho mide 310 × 160.
// giro      grados. ancho: centímetros (opcional)
// imagen    archivo de contenido/pizarra/. Para cambiar una foto, sustituye el archivo o pon aquí otro nombre.
//           Si la sustituyes, borra también su miniatura de contenido/pizarra/mini/ (sin ella se usa la foto completa).
// pie       lo escrito a mano bajo una foto. rojo: lo escrito en rojo encima
// papel     lo que se lee en el propio documento. texto: lo que sale en la hoja al acercarse
// dibujo    uno de los dibujos de js/pizarra.js: reticula, holografia, caminos, desdoblamiento, regresion, arbol, pendulo, diapason
// libro     título de un libro de la estantería, para enlazarlo
export const piezas = [
  {
    id: "firmamento", tipo: "foto", x: 0, y: 5, giro: -1.5, ancho: 52, imagen: "flammarion.jpg",
    titulo: "¿Qué hay detrás?", pie: "¿qué hay detrás?", subtitulo: "Grabado anónimo, publicado por Camille Flammarion en 1888",
    texto: [
      "Un viajero llega al borde del mundo, asoma la cabeza por debajo del cielo y ve la maquinaria que lo mueve.",
      "Es la pregunta que une todo lo que hay en este corcho. Físicos, místicos y sanadores que no se conocieron sospecharon lo mismo: que lo que vemos es solo una cara de otra cosa.",
      "Las tres notas de papel son las pistas que más se repiten: una red, un tiempo que no es una línea y una puerta que está dentro.",
    ],
    credito: "Autor desconocido, L’atmosphère: météorologie populaire (París, 1888). Dominio público.",
  },

  // ---------- Las tres pistas ----------
  {
    id: "red", tipo: "nota", x: -65, y: 21, giro: 6, color: "#ffe27a", titulo: "Todo es una red", lineas: ["todo es", "una RED"], subtitulo: "Pista 1",
    texto: [
      "La lattice de Grinberg, el árbol de la cábala, el tejido de triángulos del Sri Yantra y el espacio que emerge del entrelazamiento en Maldacena dibujan lo mismo: puntos que solo existen por sus conexiones.",
      "Ojo: que las imágenes se parezcan no prueba que hablen de lo mismo. Solo una de ellas viene con ecuaciones que se pueden comprobar.",
    ],
  },
  {
    id: "tiempo", tipo: "nota", x: -43, y: 14, giro: -7, color: "#ffc3b0", titulo: "El tiempo no es una línea", lineas: ["¿y si el", "tiempo NO es", "una línea?"], subtitulo: "Pista 2",
    texto: [
      "Feynman suma todos los caminos posibles entre dos instantes. Garnier Malet habla de un tiempo que se desdobla. López Martínez trabaja con recuerdos que sus pacientes sitúan antes de nacer.",
      "Lo primero es física comprobada. Lo segundo y lo tercero, no. Pero los tres chocan con la idea de un tiempo que solo avanza.",
    ],
  },
  {
    id: "dentro", tipo: "nota", x: 51, y: 12, giro: 4, color: "#bfe3a6", titulo: "La puerta está dentro", lineas: ["la puerta", "está DENTRO"], subtitulo: "Pista 3",
    texto: [
      "El Evangelio de Tomás dice que el Reino está dentro de vosotros. Las Upanishads, que el atman es Brahman. Santa Teresa describe el alma como un castillo con muchas moradas. Goddard llama Dios a la imaginación.",
      "Cuatro épocas y cuatro culturas distintas, y la misma dirección: hacia dentro.",
    ],
  },

  // ---------- Los nombres ----------
  {
    id: "grinberg", tipo: "foto", x: -130, y: 50, giro: -5, imagen: "neuronas.jpg", titulo: "Jacobo Grinberg", pie: "Jacobo Grinberg", rojo: "¿DÓNDE ESTÁ?",
    subtitulo: "Neurofisiólogo y psicólogo. Ciudad de México, 1946. Desaparecido desde 1994",
    texto: [
      "Estudió la actividad eléctrica del cerebro y quiso llevar el chamanismo, la meditación y la telepatía al laboratorio. En 1987 fundó el Instituto Nacional para el Estudio de la Conciencia, con apoyo de la UNAM y el Conacyt. Escribió más de cincuenta libros.",
      "Su trabajo con la curandera Pachita le llevó a la teoría sintérgica: el cerebro no recibe la realidad, la fabrica al interactuar con la estructura del espacio.",
      "El 8 de diciembre de 1994 desapareció, cuatro días antes de cumplir 48 años. El caso se cerró en 1996 sin respuesta.",
    ],
    credito: "En la foto, neuronas de Purkinje dibujadas por Santiago Ramón y Cajal (1899). Dominio público.",
  },
  {
    id: "bentov", tipo: "foto", x: -59, y: 53, giro: 3, imagen: "pendulo.jpg", titulo: "Itzhak Bentov", pie: "Itzhak Bentov",
    subtitulo: "Inventor y místico. Humenné, Checoslovaquia, 1923 – Chicago, 1979",
    texto: [
      "Sin título universitario, diseñó el primer cohete de Israel en 1948 y un catéter cardíaco orientable en 1967. Para fabricarlo fundó con John Abele la empresa Medi-Tech, de la que nació Boston Scientific.",
      "Meditaba, y se ponía electrodos en la cabeza para ver cómo respondía su cerebro a distintas frecuencias. En 1977 reunió sus ideas en «Al acecho del péndulo errante»: la conciencia lo impregna todo y el cuerpo es un oscilador que se puede afinar.",
      "Murió el 25 de mayo de 1979 en el accidente del vuelo 191 de American Airlines. En 1983, el informe del Ejército de Estados Unidos sobre el Proceso Gateway, que hoy se lee en el archivo de la CIA, se apoyó en sus modelos.",
    ],
    credito: "En la foto, el péndulo de Foucault en El mundo físico, de Amédée Guillemin (1882). Fondo Antiguo de la Universidad de Sevilla, Wikimedia Commons, CC BY 2.0 (recortada).",
  },
  {
    id: "maldacena", tipo: "foto", x: 9, y: 54, giro: 3, imagen: "maldacena.jpg", titulo: "Juan Maldacena", pie: "Juan Maldacena",
    subtitulo: "Físico teórico. Buenos Aires, 1968",
    texto: [
      "En 1997 propuso que un universo con gravedad puede describirse por completo con una teoría cuántica sin gravedad que vive en su borde. Es la correspondencia AdS/CFT, uno de los trabajos más citados de la física.",
      "En 2013, con Leonard Susskind, planteó que dos partículas entrelazadas y un agujero de gusano podrían ser dos formas de contar lo mismo: ER = EPR.",
      "No habla de metafísica. Está aquí porque sus ecuaciones dicen, con rigor, algo que suena a mística: el espacio podría no ser lo fundamental.",
    ],
    credito: "Foto de Lumidek, Wikimedia Commons, CC BY 3.0.",
  },
  {
    id: "feynman", tipo: "foto", x: -132, y: 4, giro: 4, imagen: "feynman.jpg", titulo: "Richard Feynman", pie: "Richard Feynman",
    subtitulo: "Físico. Nueva York, 1918 – Los Ángeles, 1988",
    texto: [
      "Compartió el Nobel de 1965 por la electrodinámica cuántica, la teoría que mejor predice cómo se tratan la luz y la materia.",
      "Su idea más extraña es también la más útil: para ir de un punto a otro, una partícula no sigue un camino, cuentan todos a la vez.",
      "Hace de contrapeso en esta pared. Probó los tanques de aislamiento sensorial de John Lilly, tuvo alucinaciones y las estudió con curiosidad, sin concluir que vinieran de otro mundo. Su regla: no te engañes a ti mismo, que eres la persona más fácil de engañar.",
    ],
    credito: "Foto de su acreditación en Los Álamos, Ejército de Estados Unidos. Dominio público.",
  },
  {
    id: "garnier", tipo: "foto", x: -129, y: -45, giro: -3, imagen: "marey.jpg", titulo: "Jean-Pierre Garnier Malet", pie: "J. P. Garnier Malet",
    subtitulo: "Físico francés, autor de la teoría del desdoblamiento",
    texto: [
      "Desde 1988 sostiene que el tiempo se desdobla: mientras vivimos un instante, un doble nuestro exploraría futuros posibles en aperturas del tiempo que no percibimos.",
      "Publicó el modelo entre 1998 y 2000 en una revista de sistemas anticipatorios y lo divulgó, con Lucile Garnier Malet, en «Cambia tu futuro por las aperturas temporales».",
      "La física no ha aceptado la teoría y no hay experimentos independientes que la confirmen.",
    ],
    credito: "En la foto, un hombre caminando, cronofotografía de Étienne-Jules Marey (1890-1891). Dominio público.",
  },
  {
    id: "lopez", tipo: "foto", x: -15, y: -48, giro: 4, imagen: "bosch.jpg", titulo: "Juan José López Martínez", pie: "Juan José López Mtnez.",
    subtitulo: "Médico y terapeuta regresivo. Cartagena, 1953",
    texto: [
      "Trabajó en ginecología, urgencias y emergencias. Una experiencia inesperada con una paciente le llevó a investigar las regresiones.",
      "Según Última Hora, fue el primer médico español al que una administración sanitaria autorizó a ejercer la terapia regresiva. En esa entrevista de 2018 cuenta que ha vivido 21 regresiones como paciente y dice que «la muerte no es el final, sino el principio».",
      "La medicina no reconoce los recuerdos de vidas pasadas como prueba de que existieran. Queda la otra pregunta: por qué a algunos pacientes les alivia contarlos.",
    ],
    credito: "En la foto, detalle de La ascensión de los bienaventurados, de El Bosco (hacia 1505-1515). Dominio público.",
  },
  {
    id: "goddard", tipo: "foto", x: 60, y: -50, giro: -5, imagen: "goddard.jpg", titulo: "Neville Goddard", pie: "Neville Goddard",
    subtitulo: "Escritor y conferenciante. Barbados, 1905 – Los Ángeles, 1972",
    texto: [
      "Leía la Biblia como un manual de psicología: cada personaje es un estado de la conciencia y Dios es la imaginación humana.",
      "Su método cabe en una frase: siente ahora lo que sentirías si tu deseo ya se hubiera cumplido, y duérmete en esa sensación.",
    ],
    credito: "Fotografía de la contracubierta de un libro suyo. Wikimedia Commons, dominio público.",
    libro: "Sentir es el secreto",
  },
  {
    id: "malby", tipo: "foto", x: 125, y: 51, giro: 5, imagen: "uroboros.jpg", titulo: "André Malby", pie: "André Malby",
    subtitulo: "Filósofo, alquimista y sanador. Orán, 1943 – Granada, 2008",
    texto: [
      "Investigó en Burdeos la relación entre personas y plantas, estudió la cábala con el rabino Benharoche y se dedicó a la herbología y la alquimia. Vivió en Ibiza, Andalucía y la Garrotxa.",
      "Fue un habitual de los programas de Andreas Faber-Kaiser en Catalunya Ràdio y formó parte del comité directivo del Institut Métapsychique International de París.",
      "Quienes le conocieron repiten su idea central: que todos somos maestros y buscamos fuera el tesoro que tenemos debajo.",
    ],
    credito: "En la foto, un uróboros de un manuscrito alquímico griego de 1478. Dominio público.",
  },

  // ---------- Las tradiciones ----------
  {
    id: "cabala", tipo: "documento", x: 84, y: 49, giro: -3, imagen: "portae-lucis.jpg", titulo: "Cábala", subtitulo: "Mística judía. Provenza y Castilla, siglos XII y XIII",
    papel: ["10 sefirot + 22 senderos.", "Lo infinito se contrae para", "hacer sitio al mundo."],
    texto: [
      "Dios en sí, el Ein Sof, no se puede conocer. Lo que llega al mundo son sus diez emanaciones, las sefirot, unidas por veintidós senderos: uno por cada letra del alfabeto hebreo.",
      "Su gran libro, el Zohar, apareció en Castilla a finales del siglo XIII en torno a Moisés de León. Tres siglos después, Isaac Luria añadió la idea del tzimtzum: Dios se retira de una parte de sí mismo para que quepa algo más.",
    ],
    credito: "Portada de Portae Lucis (Augsburgo, 1516), traducción latina de una obra de Yosef Gikatilla. Dominio público.",
  },
  {
    id: "gnosticismo", tipo: "documento", x: 92, y: 3, giro: 3.5, imagen: "nag-hammadi.jpg", titulo: "Gnosticismo", subtitulo: "Corrientes cristianas de los siglos II a IV",
    papel: ["13 códices en una vasija.", "Nag Hammadi, Egipto, 1945.", "¿El creador es un impostor?"],
    texto: [
      "Para muchos grupos gnósticos, este mundo no lo hizo el Dios verdadero, sino un artesano inferior que se cree único: el demiurgo, Yaldabaoth, con cabeza de león y cuerpo de serpiente.",
      "En cada persona queda una chispa del mundo de arriba. No la salva la fe, sino el conocimiento, la gnosis: recordar de dónde viene.",
      "Casi todo se sabía por sus enemigos hasta que en 1945 unos campesinos encontraron en Nag Hammadi una vasija con trece códices. La foto es del códice II: ahí acaba el Apócrifo de Juan y empieza el Evangelio de Tomás.",
    ],
    credito: "Códice II de Nag Hammadi, Museo Copto de El Cairo. Dominio público.",
  },
  {
    id: "catolicismo", tipo: "documento", x: 130, y: 0, giro: -4, imagen: "santa-teresa.jpg", titulo: "Catolicismo", subtitulo: "La vía mística: Teresa de Jesús, 1515-1582",
    papel: ["El alma es un castillo.", "Siete moradas hasta el centro.", "Una sola vida, no muchas."],
    texto: [
      "En 1577 Teresa de Jesús escribió El castillo interior: el alma como un castillo «todo de un diamante o muy claro cristal», con muchas moradas. La oración es la puerta y en la séptima espera Dios.",
      "Bernini esculpió su éxtasis en Roma entre 1647 y 1652, con la luz cayendo de una ventana escondida.",
      "Dos diferencias con el resto del corcho: aquí se vive una sola vida, sin reencarnación, y a Dios se llega por gracia, no por técnica.",
    ],
    credito: "Éxtasis de santa Teresa, Santa Maria della Vittoria, Roma. Foto de Livioandronico2013, Wikimedia Commons, CC BY-SA 4.0 (recortada).",
    libro: "La Biblia",
  },
  {
    id: "hinduismo", tipo: "documento", x: 132, y: -48, giro: 3, imagen: "vishvarupa.jpg", titulo: "Hinduismo", subtitulo: "Vedas, Upanishads y Bhagavad Gita",
    papel: ["Tat tvam asi:", "«eso eres tú».", "El mundo, un velo: maya."],
    texto: [
      "Las Upanishads buscan lo que no cambia detrás de lo que cambia. Lo llaman Brahman, y a lo más hondo de cada uno, atman. La respuesta de la escuela Advaita es que son lo mismo.",
      "Lo que nos hace vernos separados es maya, y mientras dura el engaño se vuelve a nacer una y otra vez.",
      "En la lámina, el capítulo 11 de la Bhagavad Gita: Krishna enseña a Arjuna su forma universal y él ve el cosmos entero en un solo cuerpo.",
    ],
    credito: "Lámina popular india de mediados del siglo XX. Dominio público.",
  },

  // ---------- Pruebas ----------
  {
    id: "sinterg", tipo: "dibujo", x: -94, y: 46, giro: 3, dibujo: "reticula", titulo: "Teoría sintérgica", pie: "el cerebro curva la lattice",
    subtitulo: "Jacobo Grinberg",
    texto: [
      "Grinberg llamó lattice a la estructura del espacio cuando nada la altera: una red perfectamente regular y llena de información.",
      "El cerebro crearía un campo neuronal que deforma esa red. Lo que llamamos realidad sería el dibujo de esa deformación, y cuanto más coherente es el cerebro, más se parece el campo a la red original.",
      "En 1994 publicó en Physics Essays un experimento con parejas que meditaban juntas: decía encontrar en una la respuesta eléctrica a los destellos que solo veía la otra. No se ha consolidado como resultado científico.",
    ],
  },
  {
    id: "pendulo", tipo: "dibujo", x: -52, y: -48, giro: 3, dibujo: "pendulo", titulo: "El péndulo errante", pie: "¿adónde va al pararse?",
    subtitulo: "Stalking the Wild Pendulum, Itzhak Bentov, 1977",
    texto: [
      "Un péndulo se para dos veces en cada vaivén, un instante en cada extremo. Según Bentov, en ese punto de reposo deja de ser material y se expande por el espacio a una velocidad casi infinita.",
      "Como el cuerpo y sus átomos también oscilan, saldríamos y volveríamos muchas veces por segundo sin notarlo. En un estado alterado de conciencia, el tiempo subjetivo se alargaría lo bastante para mirar qué hay ahí: lo absoluto, fijo e invisible, de lo que sale todo lo que vibra.",
      "Que el péndulo se detiene en los extremos es física de instituto. Que en ese instante salga del espacio, no: nadie lo ha observado.",
    ],
  },
  {
    id: "diapason", tipo: "dibujo", x: -54, y: -14, giro: -3, dibujo: "diapason", titulo: "El cuerpo es un diapasón", pie: "7 veces por segundo",
    subtitulo: "Los micromovimientos del cuerpo, Itzhak Bentov, 1976",
    texto: [
      "Con un aparato parecido a un sismógrafo, Bentov registró el temblor que cada latido deja en el cuerpo. Al respirar con normalidad, el pulso que baja por la aorta choca con el eco que rebota donde se bifurca, en el vientre.",
      "Al meditar, decía, los dos se acompasan y el cuerpo entero vibra unas siete veces por segundo. Esa onda llegaría al cerebro y recorrería la corteza, empezando por la zona de los pies: así explicaba la subida de la kundalini.",
      "Lo publicó en un libro del médico Lee Sannella sobre la kundalini. Es un modelo sugerente, no un resultado confirmado.",
    ],
  },
  {
    id: "holograma", tipo: "dibujo", x: -25, y: 49, giro: -5, dibujo: "holografia", titulo: "El universo holográfico", pie: "el borde lo sabe todo",
    subtitulo: "Correspondencia AdS/CFT, 1997",
    texto: [
      "El disco representa un espacio con gravedad. Todas las figuras tienen en realidad el mismo tamaño: se ven pequeñas porque el borde está infinitamente lejos.",
      "La conjetura dice que todo lo que ocurre dentro está escrito en ese borde, que tiene una dimensión menos. Como un holograma.",
      "Nuestro universo no tiene esa forma, así que de momento es un laboratorio de ideas, no una descripción del lugar en el que vivimos.",
    ],
  },
  {
    id: "caminos", tipo: "dibujo", x: -95, y: 5, giro: -4, dibujo: "caminos", titulo: "Todos los caminos a la vez", pie: "de A a B: todos cuentan",
    subtitulo: "Integral de caminos, Feynman, 1948",
    texto: [
      "Para saber cómo llega una partícula de A a B hay que sumar todas las rutas posibles, también las absurdas. Casi todas se anulan entre sí y sobrevive la que vemos.",
      "No es una metáfora: es la forma en la que hoy se calculan las teorías cuánticas.",
    ],
  },
  {
    id: "doble", tipo: "dibujo", x: -91, y: -41, giro: 5, dibujo: "desdoblamiento", titulo: "Las aperturas temporales", pie: "¿quién va por delante?",
    subtitulo: "Teoría del desdoblamiento, Garnier Malet",
    texto: [
      "La línea de arriba es nuestro tiempo. La de abajo, el del doble, que correría mucho más rápido. En los huecos entre instantes se cruzarían y pasaría información del futuro: así explica él las intuiciones.",
      "El momento clave sería la noche: propone dejar una intención antes de dormir. Se parece mucho a lo que recomendaba Goddard.",
    ],
  },
  {
    id: "regresion", tipo: "dibujo", x: 23, y: -47, giro: -4, dibujo: "regresion", titulo: "Hacia atrás", pie: "¿y antes?",
    subtitulo: "Las etapas de una regresión",
    texto: [
      "Así ordena López Martínez lo que puede aparecer en una sesión: la juventud, la infancia, el vientre materno y, antes, lo que algunas personas relacionan con vidas pasadas.",
      "El terapeuta, dice, solo acompaña. Nunca va por delante.",
    ],
  },
  {
    id: "arbol", tipo: "dibujo", x: 46, y: 49, giro: 3, ancho: 22, alto: 39, dibujo: "arbol", titulo: "El árbol de la vida", subtitulo: "Las diez sefirot",
    texto: [
      "De arriba abajo: Kéter (corona), Jojmá (sabiduría), Biná (entendimiento), Jésed (misericordia), Guevurá (rigor), Tiféret (belleza), Nétsaj (victoria), Hod (esplendor), Yesod (fundamento) y Maljut (reino).",
      "Se lee en los dos sentidos: bajando es la creación del mundo; subiendo, el camino de vuelta.",
    ],
  },
  {
    id: "secreto", tipo: "nota", x: 42, y: -14, giro: -6, color: "#fff3c9", titulo: "Sentir es el secreto", lineas: ["«sentir", "es el", "secreto»"], subtitulo: "Neville Goddard, 1944",
    texto: ["El librito en el que Goddard resume su método: la conciencia es la causa y el sentimiento es el idioma en el que se le habla al subconsciente.", "Está en la estantería."],
    libro: "Sentir es el secreto",
  },
  {
    id: "yantra", tipo: "foto", x: 96, y: -50, giro: -3, imagen: "sri-yantra.jpg", titulo: "Sri Yantra", pie: "9 triángulos, 1 punto",
    subtitulo: "Diagrama ritual de la tradición Shri Vidya",
    texto: [
      "Nueve triángulos entrelazados, unos hacia arriba y otros hacia abajo, forman otros cuarenta y tres. En el centro, un punto: el bindu.",
      "Se medita recorriéndolo de fuera adentro, del borde del mundo al lugar del que sale todo.",
    ],
    credito: "Sri Yantra de cobre. Foto de Tangopaso, Wikimedia Commons, dominio público.",
  },
  {
    id: "demiurgo", tipo: "foto", x: 64, y: -18, giro: 8, ancho: 15, imagen: "demiurgo.jpg", titulo: "Yaldabaoth", pie: "el demiurgo",
    subtitulo: "Gema gnóstica copiada por Bernard de Montfaucon",
    texto: ["Cabeza de león y cuerpo de serpiente. Así describe el Apócrifo de Juan al creador de este mundo, que al verse solo grita: «Yo soy Dios y no hay otro más que yo».", "La figura viene de una gema antigua dibujada por el monje Bernard de Montfaucon en el siglo XVIII."],
    credito: "L’antiquité expliquée, siglo XVIII. Dominio público.",
  },
];

// De dónde a dónde va cada hilo y qué relaciona.
export const hilos = [
  ["grinberg", "sinterg", "Su teoría"],
  ["sinterg", "red", "La lattice es una red"],
  ["holograma", "red", "El espacio emerge de las conexiones"],
  ["bentov", "sinterg", "La conciencia, con electrodos"],
  ["bentov", "holograma", "También imaginó un universo holograma"],
  ["bentov", "diapason", "Su experimento"],
  ["diapason", "pendulo", "Del latido a la conciencia"],
  ["pendulo", "doble", "Otro hueco entre dos instantes"],
  ["pendulo", "hinduismo", "Lo absoluto y lo que vibra: Brahman y maya"],
  ["maldacena", "holograma", "Su conjetura"],
  ["feynman", "caminos", "Su método"],
  ["caminos", "tiempo", "Todas las historias a la vez"],
  ["garnier", "doble", "Su teoría"],
  ["doble", "tiempo", "Un tiempo con dos velocidades"],
  ["lopez", "tiempo", "Recuerdos de antes de nacer"],
  ["lopez", "regresion", "El recorrido de una sesión"],
  ["red", "firmamento", "Pista 1"],
  ["tiempo", "firmamento", "Pista 2"],
  ["dentro", "firmamento", "Pista 3"],
  ["arbol", "cabala", "Su mapa"],
  ["arbol", "maldacena", "Lo de abajo refleja lo de arriba"],
  ["cabala", "malby", "La estudió con el rabino Benharoche"],
  ["grinberg", "cabala", "La conoció de joven en Safed"],
  ["dentro", "gnosticismo", "«El Reino está dentro de vosotros»"],
  ["gnosticismo", "catolicismo", "Los mismos orígenes, dos lecturas"],
  ["gnosticismo", "demiurgo", "El creador de este mundo"],
  ["dentro", "goddard", "La imaginación como Dios"],
  ["malby", "catolicismo", "El tesoro que ya se tiene"],
  ["goddard", "secreto", "Su libro"],
  ["hinduismo", "yantra", "Brahman, dibujado"],
  ["dentro", "yantra", "Del borde al centro"],
  ["regresion", "hinduismo", "Volver a nacer"],
  ["hinduismo", "catolicismo", "Muchas vidas o una sola"],
];
