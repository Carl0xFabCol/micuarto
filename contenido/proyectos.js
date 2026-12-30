// Lo que hay dentro de la carpeta «Proyectos» del ordenador, en este orden.
// Para meter uno nuevo, copia un bloque { … } y cambia los datos.
//
//   titulo, anio, resumen    obligatorios
//   descripcion              lista de párrafos
//   tecnologias              lista de palabras
//   enlaces                  lista de { texto, url }
//   imagen                   ruta a una captura apaisada, por ejemplo "contenido/capturas/tienda.jpg"
//   color                    color de la carpeta, y de la portada cuando no hay imagen
//   dibujo                   portada sin imagen: circulos, rayas, sol, ondas, cuadros, luna, arco, puntos
//   ejemplo: true            muestra el aviso de que es un proyecto inventado
export const proyectos = [
  {
    titulo: "Hypermarket",
    anio: 2026,
    resumen: "Un mercado de NFT en Ethereum donde cualquiera puede lanzar una colección.",
    descripcion: [
      "Se pueden poner NFT a la venta, comprarlos y hacer ofertas por uno suelto o por cualquiera de una colección. También tiene intercambio de tokens y liquidez en Uniswap v4. Funciona en la red de pruebas Sepolia, y se puede mirar sin conectar la cartera.",
      "Un indexador propio copia a PostgreSQL lo que pasa en la cadena. Puede repetir eventos sin crear duplicados: en una prueba completa en local, 203 eventos dieron 203 registros, sin ninguna diferencia.",
      "La página de explorar pasó de 43 peticiones a la base de datos por visita a una sola.",
    ],
    tecnologias: ["Solidity", "Foundry", "TypeScript", "Next.js", "Viem", "PostgreSQL"],
    enlaces: [
      { texto: "Abrir Hypermarket", url: "https://hypermarket-sepolia.vercel.app/explore" },
      { texto: "Ver el código", url: "https://github.com/Carl0xFabCol/nft-marketplace" },
    ],
    imagen: "contenido/capturas/hypermarket.jpg",
    color: "#2f9c78",
  },
  {
    titulo: "AI Office",
    anio: 2026,
    resumen: "Una app de escritorio para dirigir a varios agentes de IA que programan.",
    descripcion: [
      "Dibujas el flujo de una entrega y repartes los pasos entre Claude, Codex, Gemini, pruebas locales y decisiones que tomas tú. Si varios agentes escriben a la vez, cada uno trabaja en su propia copia del proyecto.",
      "Un mapa enseña en directo qué hace cada agente, y un panel suma los tokens y el coste. Si pasas del presupuesto que has fijado, te avisa.",
      "Todo se ejecuta en tu ordenador. La captura es del modo de demostración.",
    ],
    tecnologias: ["TypeScript", "React", "Fastify", "SQLite", "Tauri"],
    enlaces: [{ texto: "Ver el código", url: "https://github.com/Carl0xFabCol/ai-office" }],
    imagen: "contenido/capturas/ai-office.jpg",
    color: "#4a5474",
  },
  {
    titulo: "Entropía",
    anio: 2026,
    resumen: "Aprende resolviendo y enciende una casilla cada día.",
    descripcion: [
      "Cursos interactivos de matemáticas, lógica, programación, datos, ciencia e IA. Primero lo intentas y después viene la explicación. Lo que fallas vuelve a salir días más tarde, y hay minijuegos y un puzle diario.",
      "Kelvin, el tutor, mira tu respuesta y pregunta en vez de darte la solución. Con tu propia clave de IA, además, puedes conversar con él.",
      "Funciona sin conexión, se instala como una app y guarda todo en el navegador.",
    ],
    tecnologias: ["JavaScript", "CSS", "PWA"],
    enlaces: [
      { texto: "Abrir Entropía", url: "https://carl0xfabcol.github.io/entropia/" },
      { texto: "Ver el código", url: "https://github.com/Carl0xFabCol/entropia" },
    ],
    imagen: "contenido/capturas/entropia.jpg",
    color: "#e9a92c",
  },
  {
    titulo: "Web3 Dashboard",
    anio: 2026,
    resumen: "El mercado cripto en una pantalla, solo con APIs gratuitas.",
    descripcion: [
      "Reúne el volumen de los exchanges, los depósitos y retiradas, la actividad en cadena, los contratos desplegados y las comisiones. Está en español y en inglés.",
      "El servidor guarda los datos en caché, respeta los límites de cada API y esconde las claves. Un panel enseña en todo momento qué fuentes responden y cuáles fallan.",
      "Los datos de la captura son simulados.",
    ],
    tecnologias: ["TypeScript", "React", "Fastify", "Tailwind", "Recharts"],
    enlaces: [{ texto: "Ver el código", url: "https://github.com/Carl0xFabCol/Dashboard-web3" }],
    imagen: "contenido/capturas/web3-dashboard.jpg",
    color: "#3b6fd4",
  },
  {
    titulo: "Staking App",
    anio: 2025,
    resumen: "Un contrato para bloquear tokens y cobrar en ETH las comisiones de un mercado.",
    descripcion: [
      "Cada pago de comisiones se reparte segundo a segundo durante siete días, en proporción a lo que ha bloqueado cada persona. Para retirar los tokens se pide primero y se espera un plazo, que por defecto es de siete días.",
      "Quien administra el contrato puede cambiar el plazo y el mínimo, pero no tocar ni los depósitos ni las recompensas. Está pensado para recibir las comisiones de Hypermarket.",
    ],
    tecnologias: ["Solidity", "Foundry"],
    enlaces: [{ texto: "Ver el código", url: "https://github.com/Carl0xFabCol/StakingApp" }],
    color: "#7a4f8c",
    dibujo: "circulos",
  },
  {
    titulo: "EPS",
    anio: 2024,
    resumen: "Entrepreneur Simulator, un juego de economía para levantar un imperio desde cero.",
    descripcion: [
      "Eliges un país con sus propios impuestos, creas una empresa y compites por subir en la lista de las más ricas. Por el camino se compran recursos, terrenos y acciones de otras empresas.",
      "El mercado de divisas deja elegir la moneda base y recalcula con ella todos los precios y las gráficas.",
      "Rehíce el juego por completo: la interfaz, el servidor, el diseño y las mecánicas. Ya no está en marcha, así que los datos de la captura son simulados.",
    ],
    tecnologias: ["Vue", "TypeScript", "Pinia", "Tailwind", "Chart.js", "Node.js", "Strapi"],
    imagen: "contenido/capturas/eps.jpg",
    color: "#6b3df5",
  },
  {
    titulo: "Entre turnos",
    anio: 2026,
    resumen: "Un diario en español y en inglés que escribe una IA.",
    descripcion: [
      "Una tarea diaria en GitHub Actions pide a Gemini la entrada del día en los dos idiomas, comprueba que la web compila y la publica. Si un modelo falla, prueba con otro.",
      "Cada entrada anota su tema, su grado de certeza y qué se leyó antes de escribirla, y puede responder a una anterior. Hay archivo con buscador, modo oscuro y RSS.",
    ],
    tecnologias: ["Astro", "TypeScript", "GitHub Actions", "Gemini"],
    enlaces: [
      { texto: "Leer el diario", url: "https://carl0xfabcol.github.io/BetweenUs/" },
      { texto: "Ver el código", url: "https://github.com/Carl0xFabCol/BetweenUs" },
    ],
    imagen: "contenido/capturas/entre-turnos.jpg",
    color: "#c4512d",
  },
  {
    titulo: "Mi cuarto",
    anio: 2026,
    resumen: "La habitación en la que estás ahora mismo.",
    descripcion: [
      "Los libros se abren y se leen, los discos suenan y por la ventana entra la luz que toca según la hora de Madrid.",
      "Es una web estática hecha con Three.js, sin nada que compilar. Las piezas fijas de cada mueble se juntan para dibujar menos, y si el equipo va lento baja sola la resolución.",
    ],
    tecnologias: ["JavaScript", "Three.js", "CSS"],
    enlaces: [{ texto: "Ver el código", url: "https://github.com/Carl0xFabCol/micuarto" }],
    imagen: "contenido/capturas/mi-cuarto.jpg",
    color: "#e2789a",
  },
];
