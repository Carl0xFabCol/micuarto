// Los libros de la estantería, de izquierda a derecha.
// Para añadir uno, copia un bloque { … } y cambia los datos: aparecerá en 3D.
//
//   titulo, autor   obligatorios
//   resumen         lista de párrafos, con tus palabras
//   opinion         opcional: qué te pareció
//   anio            opcional: año de publicación
//   paginas         opcional: cuanto más páginas, más gordo el libro
//   color           opcional: color de la cubierta
//   dibujo          opcional: circulos, rayas, sol, ondas, cuadros, luna, arco, puntos
//
// Los resúmenes son borradores para que los cambies por los tuyos.
export const libros = [
  {
    titulo: "El verdadero creyente",
    autor: "Eric Hoffer",
    anio: 1951,
    paginas: 190,
    color: "#d8452f",
    dibujo: "rayas",
    resumen: [
      "Un ensayo sobre el fanatismo y los movimientos de masas, sean religiosos, políticos o nacionales. A Hoffer le interesa menos lo que predica cada uno que lo que tienen en común.",
      "Su idea central es que quien se entrega del todo a una causa suele sentir que su propia vida no vale gran cosa. La causa le ofrece dejar de ser él mismo, y por eso puede cambiar una por otra sin cambiar de actitud.",
    ],
  },
  {
    titulo: "Los secretos de la Atlántida",
    autor: "Andrew Tomas",
    paginas: 260,
    color: "#2f7f9c",
    dibujo: "ondas",
    resumen: [
      "Tomas parte de la leyenda del continente hundido y busca su rastro en mitos, monumentos y tradiciones antiguas.",
      "Una de las preguntas que recorre el libro es si los atlantes dejaron tesoros y conocimientos guardados bajo las pirámides y la Esfinge, como afirma una vieja tradición.",
    ],
  },
  {
    titulo: "La Biblia",
    autor: "Varios autores",
    paginas: 1300,
    color: "#3a2a4d",
    dibujo: "sol",
    resumen: [
      "Una biblioteca más que un libro: relatos, leyes, poemas, profecías y cartas escritos por muchas manos a lo largo de siglos.",
      "El Antiguo Testamento cuenta la creación y la historia del pueblo de Israel. El Nuevo reúne la vida y las enseñanzas de Jesús y los primeros pasos de sus seguidores.",
    ],
  },
  {
    titulo: "El arte de cultivar una vida con sentido",
    autor: "Emily Esfahani Smith",
    anio: 2017,
    paginas: 288,
    color: "#e9a92c",
    dibujo: "arco",
    resumen: [
      "La autora defiende que perseguir la felicidad no es lo que hace que una vida valga la pena. Lo que llena, a la larga, es que tenga sentido.",
      "Lo explica con cuatro pilares: la pertenencia, el propósito, la forma en que nos contamos nuestra propia historia y la trascendencia. Mezcla estudios de psicología con literatura, filosofía y vidas de gente corriente.",
    ],
  },
  {
    titulo: "Las leyes espirituales",
    autor: "Vicent Guillem",
    paginas: 240,
    color: "#5a8f5c",
    dibujo: "circulos",
    resumen: [
      "Escrito como una conversación entre el autor e Isaías, un interlocutor que va respondiendo a sus preguntas. Guillem deja que cada lector decida si Isaías es real o un recurso literario.",
      "Hablan de Dios, de la evolución del espíritu, de la reencarnación y del amor como la ley que da sentido a las demás.",
    ],
  },
  {
    titulo: "Sentir es el secreto",
    autor: "Neville Goddard",
    anio: 1944,
    paginas: 76,
    color: "#7a4f8c",
    dibujo: "luna",
    resumen: [
      "Un libro muy breve con una sola idea: el subconsciente toma por cierto lo que sentimos, y acaba dándole forma en nuestra vida.",
      "Por eso Goddard propone no pedir lo que se desea, sino sentirse como si ya se hubiera cumplido, sobre todo en el momento de dormirse y en la oración.",
    ],
  },
  {
    titulo: "La gran enciclopedia de la salud",
    autor: "Gerhard Venzmer",
    anio: 1967,
    paginas: 776,
    color: "#c93f29",
    dibujo: "cuadros",
    resumen: [
      "Un libro de medicina para tener en casa, pensado para quien no es médico: cómo funciona el cuerpo, qué enfermedades son las más comunes y cómo cuidarse.",
      "Es de los años sesenta, así que hoy también se lee como un retrato de lo que la medicina sabía entonces.",
    ],
  },
  {
    titulo: "Out of Their Minds",
    autor: "Dennis Shasha y Cathy Lazere",
    anio: 1995,
    paginas: 290,
    color: "#27325e",
    dibujo: "puntos",
    resumen: [
      "La vida y los descubrimientos de quince grandes de la informática, contados a partir de conversaciones con ellos.",
      "Explica de dónde salieron ideas que hoy se dan por hechas, como los lenguajes de programación o los algoritmos más usados, y qué clase de persona las tuvo.",
    ],
  },
  {
    titulo: "Fuera de este mundo",
    autor: "Neville Goddard",
    anio: 1949,
    paginas: 90,
    color: "#2d5a4c",
    dibujo: "sol",
    resumen: [
      "Goddard propone pensar en cuatro dimensiones: el futuro ya existe, y la atención puede visitarlo antes de que llegue.",
      "De ahí sale su método. Se elige una escena que solo podría ocurrir si el deseo ya se hubiera cumplido, y se vive con la imaginación hasta sentirla real.",
    ],
  },
  {
    titulo: "Los cuatro acuerdos",
    autor: "Miguel Ruiz",
    anio: 1997,
    paginas: 160,
    color: "#ef7f45",
    dibujo: "cuadros",
    resumen: [
      "Según Ruiz, vivimos siguiendo acuerdos que nadie nos preguntó si queríamos firmar. Inspirándose en la tradición tolteca, ofrece cuatro para sustituirlos.",
      "Sé impecable con tus palabras. No te tomes nada personalmente. No hagas suposiciones. Haz siempre lo máximo que puedas.",
    ],
  },
  {
    titulo: "La ley del amor",
    autor: "Vicent Guillem",
    paginas: 240,
    color: "#d65f7e",
    dibujo: "arco",
    resumen: [
      "La segunda parte de Las leyes espirituales. Sigue la conversación con Isaías, ahora centrada en cómo se ama y en lo que lo impide.",
      "Habla de la pareja, de la infidelidad, de la infancia, del amor al prójimo y de lo que el autor llama egosentimientos.",
    ],
  },
  {
    titulo: "Un ataque de lucidez",
    autor: "Jill Bolte Taylor",
    anio: 2009,
    paginas: 220,
    color: "#4a5fb8",
    dibujo: "ondas",
    resumen: [
      "Una neuroanatomista descubre una mañana que está sufriendo un derrame cerebral, y observa desde dentro cómo va perdiendo el habla, la memoria y el movimiento.",
      "Cuenta también lo que encontró cuando el hemisferio izquierdo se calló, una calma que no conocía, y los años que tardó en recuperarse.",
    ],
  },
  {
    titulo: "El Kybalión",
    autor: "Tres Iniciados",
    anio: 1908,
    paginas: 160,
    color: "#12705f",
    dibujo: "sol",
    resumen: [
      "Un tratado breve sobre la filosofía hermética, atribuida a Hermes Trismegisto. Se publicó sin nombre de autor; muchos creen que lo escribió William Walker Atkinson.",
      "Sostiene que todo se rige por siete principios. Mentalismo: el universo es mental. Correspondencia: como es arriba, es abajo. Vibración: nada está quieto. Polaridad: los opuestos son grados de una misma cosa.",
      "Ritmo: todo sube y baja, como un péndulo. Causa y efecto: nada ocurre por azar. Género: en todo hay algo masculino y algo femenino.",
      "Lo que propone es aprender a usarlos. Quien conoce el vaivén de su ánimo, por ejemplo, puede dejar de moverse con él y cambiarlo a voluntad.",
    ],
  },
];
