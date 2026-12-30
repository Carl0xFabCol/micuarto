// The projects in English, by their title in contenido/proyectos.js. In «enlaces», the text of each link, in the same order.
export default {
  "Hypermarket": {
    resumen: "An NFT marketplace on Ethereum where anyone can launch a collection.",
    descripcion: [
      "You can list NFTs, buy them and make offers for a single one or for any in a collection. It also has token swaps and liquidity on Uniswap v4. It runs on the Sepolia testnet, and you can browse it without connecting a wallet.",
      "My own indexer copies what happens on the chain to PostgreSQL. It can replay events without creating duplicates: in a full local test, 203 events gave 203 records, with no differences.",
      "The explore page went from 43 database requests per visit to just one.",
    ],
    enlaces: ["Open Hypermarket", "View the code"],
  },
  "AI Office": {
    resumen: "A desktop app for directing several AI agents that write code.",
    descripcion: [
      "You draw the workflow of a delivery and share out the steps between Claude, Codex, Gemini, local tests and decisions you make yourself. If several agents write at once, each one works on its own copy of the project.",
      "A map shows live what each agent is doing, and a panel adds up the tokens and the cost. If you go over the budget you set, it warns you.",
      "Everything runs on your computer. The screenshot is from the demo mode, in Spanish.",
    ],
    enlaces: ["View the code"],
  },
  "Entropía": {
    resumen: "Learn by solving, and light up a square every day.",
    descripcion: [
      "Interactive courses in maths, logic, programming, data, science and AI. You try first and the explanation comes afterwards. What you get wrong comes back days later, and there are minigames and a daily puzzle.",
      "Kelvin, the tutor, looks at your answer and asks questions instead of giving you the solution. With your own AI key, you can also have a conversation with it.",
      "It works offline, installs as an app and keeps everything in the browser. The app is in Spanish.",
    ],
    enlaces: ["Open Entropía", "View the code"],
  },
  "Web3 Dashboard": {
    resumen: "The crypto market on one screen, using only free APIs.",
    descripcion: [
      "It brings together exchange volume, deposits and withdrawals, on-chain activity, deployed contracts and fees. It is in Spanish and English.",
      "The server caches the data, respects the limits of each API and hides the keys. A panel always shows which sources respond and which ones fail.",
      "The data in the screenshot is simulated.",
    ],
    enlaces: ["View the code"],
  },
  "Staking App": {
    resumen: "A contract for locking tokens and earning a marketplace's fees in ETH.",
    descripcion: [
      "Each fee payment is shared out second by second over seven days, in proportion to what each person has locked. To withdraw tokens you make a request first and then wait, seven days by default.",
      "Whoever manages the contract can change the wait and the minimum, but cannot touch the deposits or the rewards. It is designed to receive the fees from Hypermarket.",
    ],
    enlaces: ["View the code"],
  },
  "EPS": {
    resumen: "Entrepreneur Simulator, an economy game about building an empire from scratch.",
    descripcion: [
      "You choose a country with its own taxes, start a company and compete to climb the list of the richest. Along the way you buy resources, land and shares in other companies.",
      "The currency market lets you choose the base currency, and recalculates every price and chart with it.",
      "I rebuilt the whole game: the interface, the server, the design and the mechanics. It is no longer running, so the data in the screenshot is simulated.",
    ],
  },
  "Entre turnos": {
    titulo: "Between Turns",
    resumen: "A journal in Spanish and English written by an AI.",
    descripcion: [
      "A daily job on GitHub Actions asks Gemini for the day's entry in both languages, checks that the site builds and publishes it. If one model fails, it tries another.",
      "Each entry records its topic, its degree of certainty and what was read before writing it, and it can answer an earlier one. There is an archive with search, a dark mode and RSS.",
    ],
    enlaces: ["Read the journal", "View the code"],
  },
  "Mi cuarto": {
    titulo: "My room",
    resumen: "The room you are in right now.",
    descripcion: [
      "The books open and can be read, the records play, and the light through the window matches the time in Madrid.",
      "It is a static site made with Three.js, with nothing to build. The fixed parts of each piece of furniture are joined to draw less, and if the computer is slow the resolution drops on its own.",
    ],
    enlaces: ["View the code"],
  },
};
