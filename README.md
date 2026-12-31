# Mi cuarto (My room)

[Español](README.es.md)

A portfolio in the shape of a 3D room, made with Three.js. It is in English and Spanish.

**[Visit the room](https://carl0xfabcol.github.io/micuarto/)**

## Running it

Browsers do not load modules when you open the file directly, so you need a local server:

    cd micuarto
    python3 -m http.server 8000

Then open http://localhost:8000

## Changing the content

| File | What is inside |
| --- | --- |
| `contenido/perfil.js` | Sign, name, introduction, GitHub, LinkedIn and email |
| `contenido/proyectos.js` | What is in the "Proyectos" (Projects) folder of the computer |
| `contenido/libros.js` | Books on the shelf |
| `contenido/estudios.js` | Cards in the education folder |
| `contenido/experiencia.js` | Cards in the work experience folder |
| `contenido/musica.js` | The records next to the turntable |
| `contenido/viajes.js` | Countries painted on the globe |
| `contenido/pizarra.js` | Papers and threads on the corkboard |
| `contenido/pizarra/` | Photos on the corkboard; `mini/` has their thumbnails, for seeing them from afar |
| `contenido/capturas/` | Images of the projects |
| `contenido/en/` | The English version of all of the above |

Each file explains its fields at the top. The shelf rearranges itself: the thickness of each book comes from its page count.

When you choose a record, the vinyl leaves its sleeve and goes to the turntable while the song loads in silence; it plays when the needle drops. The sound is that of the official YouTube video, which is not shown; with it, the waveform is a fixed drawing. If you have a song as an MP3, save it in `contenido/musica/` and write its path in the `archivo` field of its record, in `contenido/musica.js`: the waveform will be drawn from its real volume.

The pictures on the walls are in `contenido/cuadros/`. To change one, save the new photo with the same name and shape: `everest.webp`, above the desk, is 2.8 : 1; `hilma-af-klint.webp` and `ethereum.webp`, by the door, 3 : 4; `merkle.webp` and `benicassim.webp`, by the corkboard, 23 : 30.

## Languages

The site opens in the language of the link (`?lang=en` or `?lang=es`), the last one chosen with the button on the cover, or the one of the browser. If that is not Spanish or another language of Spain, it opens in English.

The files in `contenido/` are in Spanish, and each one has its translation in `contenido/en/`, matched by the Spanish title, name or id. Whatever is not translated appears in Spanish, so if you change a title in `contenido/`, change it in `contenido/en/` too. The texts of the site itself are in `contenido/en/interfaz.js` and, for those in `index.html`, in its `data-en` attributes.

`contenido/capturas/compartir.jpg` (1200 × 630) is the image shown when the link is shared.

## Publishing it

It is a static site with nothing to build: GitHub Pages serves the `main` branch as it is, and every `git push` updates the site.

## Code

- `js/carga.js`: loading screen; it counts the files in the `modulepreload` list of `index.html`, so if you add one, put it there
- `js/idioma.js`, `js/contenido.js`: language of the page, and the content already in that language
- `js/habitacion.js`: floor, walls and furniture
- `js/estanteria.js`: books, folders and ornaments
- `js/globo.js`, `js/mundo.js`: globe and map data
- `js/pizarra.js`: cork, papers, pins and threads
- `js/exterior.js`: the 3D village seen through the window
- `js/ordenador.js`, `js/serpiente.js`: desktop and game
- `js/lector.js`: open books and folders, turning pages and corkboard cards
- `js/papel.js`: splits the texts into pages and paints them
- `js/hoja.js`: HTML copy of those texts, for the keyboard and screen readers
- `js/discos.js`: record sleeves and the path of the vinyl to the platter
- `js/musica.js`: turntable player
- `js/unir.js`: joins the fixed parts of each piece of furniture to draw less; anything that moves on its own needs `userData.suelto` or `accion`
- `js/nitidez.js`: lowers the resolution if the computer is slow
- `js/tiempo.js`: Madrid time and the path of the sun and the moon
- `js/resaltar.js`: outline of the objects you can touch
- `js/main.js`: camera, lights, clicks and navigation

## Licenses

The code is under the [MIT](LICENSE) license, which does not cover the third-party material below.

The map comes from Natural Earth (public domain). Three.js r188 (MIT) is in `vendor/`, minified by jsDelivr; the Gabarito, Literata and Reenie Beanie (OFL) and Special Elite (Apache 2.0) typefaces are in `fuentes/`. The corkboard images are in the public domain, except the photo of Juan Maldacena (CC BY 3.0), the one of Saint Teresa (CC BY-SA 4.0) and the one of Foucault's pendulum (CC BY 2.0); the credit for each is in `contenido/pizarra.js` and appears on its sheet. The Everest painting is a crop of [Everest Nuptse sunset panorama](https://commons.wikimedia.org/wiki/File:Everest_Nuptse_sunset_panorama.jpg), by Konstantin Viktorov (CC BY-SA 3.0). The one with the pyramid is [Altarpiece No. 1](https://commons.wikimedia.org/wiki/File:Hilma_af_Klint_-_Altarpiece_No._1_Group_X_(13919).jpg), by Hilma af Klint (1915, public domain); the Ethereum, Merkle tree and Benicàssim ones were drawn for this room.
