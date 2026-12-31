# Mi cuarto

[English](README.md)

Portfolio en forma de habitación 3D, en español y en inglés.

Se puede visitar en https://carl0xfabcol.github.io/micuarto/

## Verlo

Los navegadores no cargan módulos abriendo el archivo directamente, así que hace falta un servidor local:

    cd micuarto
    python3 -m http.server 8000

Después abre http://localhost:8000

## Cambiar el contenido

| Archivo | Qué hay dentro |
| --- | --- |
| `contenido/perfil.js` | Rótulo, nombre, presentación, GitHub, LinkedIn y correo |
| `contenido/proyectos.js` | Lo que hay en la carpeta «Proyectos» del ordenador |
| `contenido/libros.js` | Libros de la estantería |
| `contenido/estudios.js` | Fichas de la carpeta de estudios |
| `contenido/experiencia.js` | Fichas de la carpeta de experiencia laboral |
| `contenido/musica.js` | Los discos que hay junto al tocadiscos |
| `contenido/viajes.js` | Países pintados en el globo terráqueo |
| `contenido/pizarra.js` | Papeles e hilos de la pizarra de corcho |
| `contenido/pizarra/` | Fotos de la pizarra; en `mini/`, sus miniaturas para verlas de lejos |
| `contenido/capturas/` | Imágenes de los proyectos |
| `contenido/en/` | La versión en inglés de todo lo anterior |

Cada archivo explica sus campos al principio. La estantería se recoloca sola: el grosor de cada libro sale de sus páginas.

Al elegir un disco, el vinilo sale de su funda y va al tocadiscos mientras la canción carga en silencio; suena cuando baja la aguja. El sonido es el del vídeo oficial de YouTube, sin enseñarlo; con él, la onda es un dibujo fijo. Si tienes una canción en MP3, guárdala en `contenido/musica/` y escribe la ruta en el campo `archivo` de su disco, en `contenido/musica.js`: la onda se dibujará con su volumen real.

Los cuadros están en `contenido/cuadros/`. Para cambiar uno, guarda la foto nueva con el mismo nombre y la misma forma: `everest.webp`, encima de la mesa, mide 2,8 : 1; `hilma-af-klint.webp` y `ethereum.webp`, junto a la puerta, 3 : 4; `merkle.webp` y `benicassim.webp`, junto a la pizarra, 23 : 30.

## Idiomas

La web se abre en el idioma del enlace (`?lang=en` o `?lang=es`), en el último que se eligió con el botón de la portada o en el del navegador. Si no es español u otra lengua de España, sale en inglés.

Los archivos de `contenido/` están en español y cada uno tiene su traducción en `contenido/en/`, que se busca por el título, el nombre o el id en español. Lo que no esté traducido sale en español, así que si cambias un título en `contenido/`, cámbialo también en `contenido/en/`. Los textos de la propia web están en `contenido/en/interfaz.js` y, los de `index.html`, en sus atributos `data-en`.

`contenido/capturas/compartir.jpg` (1200 × 630) es la imagen que sale al compartir el enlace.

## Publicarlo

Es una web estática y no hay que compilar nada: GitHub Pages sirve la rama `main` tal cual, y cada `git push` actualiza la web.

## Código

- `js/carga.js`: pantalla de carga; cuenta los archivos de la lista `modulepreload` de `index.html`, así que si añades uno, ponlo ahí
- `js/idioma.js`, `js/contenido.js`: idioma de la página y el contenido ya en ese idioma
- `js/habitacion.js`: suelo, paredes y muebles
- `js/estanteria.js`: libros, carpetas y adornos
- `js/globo.js`, `js/mundo.js`: globo terráqueo y datos del mapa
- `js/pizarra.js`: corcho, papeles, chinchetas e hilos
- `js/exterior.js`: el pueblo en 3D que se ve por la ventana
- `js/ordenador.js`, `js/serpiente.js`: escritorio y juego
- `js/lector.js`: libros y carpetas abiertos, páginas que se pasan y fichas de la pizarra
- `js/papel.js`: reparte los textos en páginas y los pinta
- `js/hoja.js`: copia en HTML de esos textos, para el teclado y los lectores de pantalla
- `js/discos.js`: fundas de los discos y camino del vinilo hasta el plato
- `js/musica.js`: reproductor del tocadiscos
- `js/unir.js`: junta las piezas fijas de cada mueble para dibujar menos; lo que se mueva por su cuenta tiene que llevar `userData.suelto` o `accion`
- `js/nitidez.js`: baja la resolución si el equipo va lento
- `js/tiempo.js`: hora de Madrid y recorrido del sol y la luna
- `js/resaltar.js`: contorno de los objetos que se pueden tocar
- `js/main.js`: cámara, luces, clics y navegación

## Licencias

El código está bajo licencia [MIT](LICENSE), que no cubre el material de terceros que sigue.

El mapa sale de Natural Earth (dominio público). Three.js r188 (MIT) está en `vendor/`, minificado por jsDelivr; las tipografías Gabarito, Literata y Reenie Beanie (OFL) y Special Elite (Apache 2.0), en `fuentes/`. Las imágenes de la pizarra son de dominio público, salvo la foto de Juan Maldacena (CC BY 3.0), la de santa Teresa (CC BY-SA 4.0) y la del péndulo de Foucault (CC BY 2.0); el crédito de cada una está en `contenido/pizarra.js` y sale en su hoja. El cuadro del Everest es un recorte de [Everest Nuptse sunset panorama](https://commons.wikimedia.org/wiki/File:Everest_Nuptse_sunset_panorama.jpg), de Konstantin Viktorov (CC BY-SA 3.0). El de la pirámide es el [Retablo n.º 1](https://commons.wikimedia.org/wiki/File:Hilma_af_Klint_-_Altarpiece_No._1_Group_X_(13919).jpg), de Hilma af Klint (1915, dominio público); los de Ethereum, el árbol de Merkle y Benicàssim se dibujaron para esta habitación.
