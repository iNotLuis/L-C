document.addEventListener("DOMContentLoaded", () => {
  const inicio = document.getElementById("inicio");
  const disculpa = document.getElementById("disculpa");
  const finalPantalla = document.getElementById("final");

  const abrirCarta = document.getElementById("abrirCarta");
  const btnSi = document.getElementById("btnSi");
  const btnNo = document.getElementById("btnNo");
  const btnMusica = document.getElementById("btnMusica");
  const musica = document.getElementById("musica");
  const zonaBotones = document.getElementById("zonaBotones");
  const fondoCorazones = document.getElementById("fondoCorazones");
  const cascadaNubecitas = document.getElementById("cascadaNubecitas");

  const visorMedia = document.getElementById("visorMedia");
  const controlesMedia = document.getElementById("controlesMedia");
  const anteriorMedia = document.getElementById("anteriorMedia");
  const siguienteMedia = document.getElementById("siguienteMedia");

  let corazonesCreados = false;
  let mediaFiles = [];
  let mediaActual = 0;

  if (abrirCarta && inicio && disculpa) {
    abrirCarta.addEventListener("click", () => {
      inicio.classList.remove("activa");
      disculpa.classList.add("activa");
    });
  }

  if (btnMusica && musica) {
    btnMusica.addEventListener("click", async () => {
      try {
        if (musica.paused) {
          await musica.play();
          btnMusica.textContent = "⏸ Pausar canción";
        } else {
          musica.pause();
          btnMusica.textContent = "🎵 Escucha la canción";
        }
      } catch (error) {
        btnMusica.textContent = "No se pudo reproducir la canción";
      }
    });
  }

  function moverBoton() {
    if (!zonaBotones || !btnNo) return;

    const maxX = zonaBotones.clientWidth - btnNo.offsetWidth;
    const maxY = zonaBotones.clientHeight - btnNo.offsetHeight;

    const x = Math.random() * Math.max(maxX, 0);
    const y = Math.random() * Math.max(maxY, 0);

    btnNo.style.left = `${x}px`;
    btnNo.style.top = `${y}px`;
  }

  if (btnNo) {
    btnNo.addEventListener("mouseenter", moverBoton);
    btnNo.addEventListener("click", moverBoton);
  }

  if (btnSi && disculpa && finalPantalla) {
    btnSi.addEventListener("click", () => {
      disculpa.classList.remove("activa");
      finalPantalla.classList.add("activa");

      if (!corazonesCreados) {
        crearCorazones();
        corazonesCreados = true;
      }
    });
  }

  function crearCorazones() {
    if (!fondoCorazones) return;

    for (let i = 0; i < 32; i++) {
      const corazon = document.createElement("span");
      corazon.textContent = Math.random() > 0.5 ? "💜" : "✨";
      corazon.style.left = Math.random() * 100 + "%";
      corazon.style.animationDuration = (Math.random() * 4 + 5) + "s";
      corazon.style.animationDelay = Math.random() * 3 + "s";
      corazon.style.fontSize = (Math.random() * 18 + 18) + "px";
      fondoCorazones.appendChild(corazon);
    }
  }

  function crearNubecitas() {
    if (!cascadaNubecitas) return;

    const flores = ["❀", "✿", "❁", "•", "✾"];

    for (let i = 0; i < 48; i++) {
      const flor = document.createElement("span");
      flor.classList.add("nubecita");
      flor.textContent = flores[Math.floor(Math.random() * flores.length)];
      flor.style.left = Math.random() * 100 + "%";
      flor.style.animationDuration = (Math.random() * 6 + 8) + "s";
      flor.style.animationDelay = Math.random() * 8 + "s";
      flor.style.fontSize = (Math.random() * 10 + 14) + "px";
      cascadaNubecitas.appendChild(flor);
    }
  }

  function esVideo(nombre) {
    return /\.(mp4|webm|ogg)$/i.test(nombre);
  }

  function esImagen(nombre) {
    return /\.(png|jpg|jpeg|gif|webp)$/i.test(nombre);
  }

  function pausarVideosActuales() {
    const videos = visorMedia.querySelectorAll("video");
    videos.forEach(video => {
      video.pause();
      video.currentTime = 0;
    });
  }

  function renderMedia(indice) {
    if (!visorMedia || !mediaFiles.length) return;

    pausarVideosActuales();
    mediaActual = indice;

    const archivo = mediaFiles[indice];
    visorMedia.innerHTML = "";

    let elemento;

    if (esVideo(archivo)) {
      elemento = document.createElement("video");
      elemento.src = `src/${archivo}`;
      elemento.controls = true;
      elemento.autoplay = true;
      elemento.playsInline = true;
      elemento.preload = "metadata";
    } else if (esImagen(archivo)) {
      elemento = document.createElement("img");
      elemento.src = `src/${archivo}`;
      elemento.alt = `Recuerdo ${indice + 1}`;
      elemento.loading = "lazy";
    } else {
      visorMedia.innerHTML = `<p class="cargando-media">Formato no compatible: ${archivo}</p>`;
      return;
    }

    visorMedia.appendChild(elemento);
    actualizarBotones();
  }

  function actualizarBotones() {
    const botones = document.querySelectorAll(".btn-media-item");
    botones.forEach((btn, index) => {
      btn.classList.toggle("activo", index === mediaActual);
    });
  }

  function crearControles() {
    if (!controlesMedia) return;
    controlesMedia.innerHTML = "";

    mediaFiles.forEach((archivo, index) => {
      const boton = document.createElement("button");
      boton.type = "button";
      boton.className = "btn-media-item";
      boton.textContent = `${index + 1}`;
      boton.title = archivo;
      boton.addEventListener("click", () => renderMedia(index));
      controlesMedia.appendChild(boton);
    });

    actualizarBotones();
  }

  async function cargarMedia() {
    if (!visorMedia) return;

    try {
      const respuesta = await fetch("src/media.json");
      if (!respuesta.ok) {
        throw new Error("No se pudo leer media.json");
      }

      const archivos = await respuesta.json();

      if (!Array.isArray(archivos)) {
        throw new Error("media.json no tiene un arreglo válido");
      }

      mediaFiles = archivos.filter(nombre => esImagen(nombre) || esVideo(nombre));

      if (!mediaFiles.length) {
        visorMedia.innerHTML = `<p class="cargando-media">No hay fotos o videos válidos en src/media.json</p>`;
        return;
      }

      crearControles();
      renderMedia(0);
    } catch (error) {
      visorMedia.innerHTML = `<p class="cargando-media">No se pudo cargar src/media.json</p>`;
    }
  }

  if (anteriorMedia) {
    anteriorMedia.addEventListener("click", () => {
      if (!mediaFiles.length) return;
      mediaActual = (mediaActual - 1 + mediaFiles.length) % mediaFiles.length;
      renderMedia(mediaActual);
    });
  }

  if (siguienteMedia) {
    siguienteMedia.addEventListener("click", () => {
      if (!mediaFiles.length) return;
      mediaActual = (mediaActual + 1) % mediaFiles.length;
      renderMedia(mediaActual);
    });
  }

  crearNubecitas();
  cargarMedia();
});