/* Lógica de la página */
let datos = cargarDatos();
let idioma = "es";
// gestion.html es el panel de gestión; index.html es la página pública
const PANEL = document.body.dataset.panel === "gestion";
const rol = PANEL ? "admin" : "visitante";
let editando = null;             // número del taller que se está editando
try { idioma = localStorage.getItem("gardeneye-idioma") || "es"; } catch (e) { }

const $ = s => document.querySelector(s);
const t = k => TEXTOS[k][idioma === "es" ? 0 : 1];
const bi = (es, en) => (idioma === "es" ? es || en : en || es) || "";
/* esc() evita que un texto escrito por alguien se ejecute como código */
const esc = v => String(v ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const fechaBonita = f => f ? new Date(f + "T12:00:00").toLocaleDateString(idioma === "es" ? "es-CL" : "en-GB", { day: "numeric", month: "long", year: "numeric" }) : "";
const hoy = () => new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 10);
const curso = id => datos.cursos.find(c => c.id === id);
const especie = id => datos.especies.find(e => e.id === id);
const nombreCultivo = c => { const e = especie(c.cultivo); return e ? bi(e.es, e.en) : ""; };

let reloj;
function avisar(texto) {
  $("#aviso").textContent = texto;
  clearTimeout(reloj);
  reloj = setTimeout(() => $("#aviso").textContent = "", 4000);
}

/* Aplica un cambio, lo guarda y, si no cabe, lo deshace */
function cambiar(fn) {
  const antes = JSON.stringify(datos);
  fn();
  if (guardarDatos(datos)) return true;
  datos = JSON.parse(antes);
  avisar(t("sinEspacio"));
  return false;
}

/* Reduce la foto a un máximo de 1000 píxeles antes de guardarla */
async function reducirFoto(archivo) {
  const img = await createImageBitmap(archivo);
  const escala = Math.min(1, 1000 / Math.max(img.width, img.height));
  const lienzo = document.createElement("canvas");
  lienzo.width = Math.round(img.width * escala);
  lienzo.height = Math.round(img.height * escala);
  lienzo.getContext("2d").drawImage(img, 0, 0, lienzo.width, lienzo.height);
  return lienzo.toDataURL("image/jpeg", 0.75);
}

const galeria = fotos => fotos.length ? `<div class="rejilla">${fotos.map(f => `
  <figure class="tarjeta" style="margin:0"><img class="foto" src="${esc(f.src)}" alt="${esc(f.texto || t("fotos"))}">
  <figcaption>${esc(f.texto)}<br><span class="suave">${fechaBonita(f.fecha)} · ${esc(f.titulo || (f.curso ? curso(f.curso)?.nombre : t("taller") + " " + f.taller))}</span></figcaption></figure>`).join("")}</div>`
  : `<p class="suave">${t("sinFotos")}</p>`;

const ICONOS = {
  inicio: '<path d="M3 11l9-8 9 8M6 9v11h12V9"/>',
  huerto: '<path d="M12 21v-9M12 12C12 7 8 5 4 5c0 5 3 7 8 7zM12 14c0-5 4-7 8-7 0 5-3 7-8 7z"/>',
  avances: '<path d="M4 20h16M6 20v-6M12 20V9M18 20V4"/>',
  comunidad: '<path d="M4 5h16v11H10l-5 4v-4H4z"/>',
  especies: '<path d="M4 5c3-1 6 0 8 2 2-2 5-3 8-2v14c-3-1-6 0-8 2-2-2-5-3-8-2zM12 7v14"/>',
  persona: '<circle cx="12" cy="8" r="4"/><path d="M4 21c1-5 4-7 8-7s7 2 8 7"/>',
  hoja: '<path d="M5 19c0-9 5-14 15-14 0 10-5 15-14 14zM5 19l8-8"/>',
  equipo: '<circle cx="12" cy="8" r="3"/><circle cx="5" cy="10" r="2"/><circle cx="19" cy="10" r="2"/><path d="M7 20c0-4 2-6 5-6s5 2 5 6M2 18c0-3 1-4 3-4M22 18c0-3-1-4-3-4"/>',
  laptop: '<path d="M5 5h14v11H5zM2 19h20"/>',
  reciclar: '<path d="M8 7l3-4 4 6M15 9l-1-4M15 9l4-1M18 12l3 5-3 3h-5M13 20l3-3M13 20l3 3M8 20H5l-2-4 3-5M6 11l-4 1M6 11l1 4"/>',
  check: '<path d="M4 12.500l5 5L20 6.500"/>',
  flecha: '<path d="M4 12h16M13 5l7 7-7 7"/>',
  corazon: '<path d="M12 20S3 15 3 8.5C3 4 9 3 12 7c3-4 9-3 9 1.500C21 15 12 20 12 20z"/>'
};
const icono = n => `<svg class="ico" viewBox="0 0 24 24" aria-hidden="true">${ICONOS[n]}</svg>`;

/* Actualizaciones: noticias de ejemplo más las fotos aprobadas, de la más nueva a la más antigua */
const actualizaciones = () => [
  ...datos.noticias.map(n => ({ id: n.id, img: n.img, fecha: n.fecha, titulo: bi(n.es, n.en), texto: bi(n.textoEs, n.textoEn) })),
  ...datos.fotos.filter(f => f.aprobada).map(f => ({ id: f.id, img: f.src, fecha: f.fecha, titulo: f.titulo || (f.curso ? curso(f.curso)?.nombre : t("taller") + " " + f.taller), texto: f.texto }))
].sort((a, b) => b.fecha.localeCompare(a.fecha));

const tarjetas = lista => `<div class="rejilla">${lista.map(a => {
  const mio = datos.gustas[a.id];
  return `<article class="noticia"><img src="${esc(a.img)}" alt="${esc(a.titulo)}">
    <div><span class="fecha">${fechaBonita(a.fecha)}</span><h3>${esc(a.titulo)}</h3><p>${esc(a.texto)}</p>
    <button type="button" class="gusta" data-accion="gusta" data-id="${esc(a.id)}" aria-pressed="${!!mio}" aria-label="${t("meGusta")}">${icono("corazon")} ${mio ? 1 : 0}</button>
    <a class="gusta" href="#comunidad">${icono("comunidad")} ${t("comentar")}</a></div></article>`;
}).join("")}</div>`;

function progreso() {
  const pct = datos.etapas.filter(Boolean).length * 25;
  return `<section class="progreso" aria-labelledby="h-progreso"><div class="ancho">
    <div><h2 id="h-progreso">${t("progreso")}</h2><p class="pct">${pct}<small>%</small></p><p>${t("general")}</p></div>
    <ol>${datos.etapas.map((ok, i) => `<li class="${ok ? "ok" : ""}"><span class="punto">${ok ? icono("check") : ""}</span>${t("etapa" + i)}</li>`).join("")}</ol>
  </div></section>`;
}

function muro(limite) {
  const lista = datos.comentarios.filter(c => c.aprobado).sort((a, b) => b.fecha.localeCompare(a.fecha)).slice(0, limite);
  return `<section class="tarjeta"><h2>${icono("comunidad")} ${t("comentarios")}</h2>
    ${lista.map(c => `<div class="comentario"><span class="avatar">${esc(c.nombre.charAt(0))}</span><p><strong>${esc(c.nombre)}</strong> <span class="suave">${fechaBonita(c.fecha)}</span><br>${esc(c.texto)}</p></div>`).join("") || `<p class="suave">${t("sinComentarios")}</p>`}
    <form data-form="comentario">
      ${campo(t("tuNombre"), `<input name="nombre" maxlength="20" required>`)}
      ${campo(t("escribe"), `<input name="texto" maxlength="200" required>`)}
      <button class="boton">${t("enviar")}</button>
    </form></section>`;
}

const campo = (etiqueta, html) => `<label>${etiqueta}${html}</label>`;

/* ---------- Páginas ---------- */
const PAGINAS = {
  inicio: () => `
    <section class="portada"><div class="ancho">
      <div class="portada-texto">
        <h1>Garden <span>Eye</span></h1>
        <p class="cinta">${t("subtitulo")}</p>
        <p class="entrada">${t("portadaTexto")}</p>
        <p class="botones"><a class="boton sol" href="#huerto">${t("verHuerto")} ${icono("flecha")}</a> <a class="boton borde" href="#comunidad">${t("unirse")}</a></p>
      </div>
      <img class="portada-foto" src="img/portada.webp" alt="">
    </div></section>
    <div class="franja"><ul class="ancho">${[["hoja", "cultivamos"], ["laptop", "tecnologia"], ["equipo", "enEquipo"], ["reciclar", "cuidamos"]].map(([i, k]) => `<li>${icono(i)}<span>${t(k)}</span></li>`).join("")}</ul></div>
    <section class="ancho bloque">
      <div class="titulo"><h2>${t("actualizaciones")}</h2><a href="#galeria">${t("verTodas")} ${icono("flecha")}</a></div>
      <div class="destacadas">${tarjetas(actualizaciones().slice(0, 3))}</div>
      <p class="suave">${t("ilustrativa")}</p>
    </section>
    ${progreso()}
    <div class="ancho bloque dos">
      <section class="relato"><h2>${t("objetivo")}</h2><p class="grande">${t("objetivoTexto")}</p><p>${t("intro")}</p><h2>${t("equipo")}</h2><p>${t("equipoTexto")}</p></section>
      ${muro(3)}
    </div>`,

  comunidad: () => `<h1>${t("comunidad")}</h1>${muro()}`,

  huerto: () => `
    <h1>${t("huerto")}</h1><p>${t("huertoIntro")}</p>
    <div class="rejilla">${datos.cursos.map((c, i) => `
      <article class="tarjeta"><h2>${t("cama")} ${i + 1}</h2>
      <p><strong>${esc(c.nombre)}</strong><br>${t("cultivo")}: ${esc(nombreCultivo(c)) || "—"}</p>
      <p><a class="boton secundario" href="#cama-${esc(c.id)}">${t("registros")} (${datos.registros.filter(r => r.curso === c.id).length})</a></p></article>`).join("")}</div>`,

  cama: id => {
    const c = curso(id);
    if (!c) return PAGINAS.huerto();
    const puede = rol === "admin" || rol === c.id;
    const regs = datos.registros.filter(r => r.curso === id).sort((a, b) => b.fecha.localeCompare(a.fecha));
    const misPendientes = datos.fotos.filter(f => f.curso === id && !f.aprobada);
    return `
    <h1>${t("cama")} ${datos.cursos.indexOf(c) + 1} · ${esc(c.nombre)}</h1>
    <p>${t("cultivo")}: <a href="#especies">${esc(nombreCultivo(c)) || "—"}</a></p>
    ${puede ? `<div class="rejilla">
      <section class="tarjeta"><h2>${t("nuevoRegistro")}</h2>
        <form data-form="registro" data-curso="${esc(id)}">
          ${campo(t("tipo"), `<select name="tipo">${["riego", "poda", "cosecha", "observacion"].map(k => `<option value="${k}">${t(k)}</option>`).join("")}</select>`)}
          ${campo(t("fecha"), `<input type="date" name="fecha" value="${hoy()}" max="${hoy()}" required>`)}
          ${campo(t("cantidad"), `<input type="number" name="cantidad" min="0" step="0.1" inputmode="decimal">`)}
          ${campo(t("unidad"), `<select name="unidad">${["kg", "unidades", "atados"].map(k => `<option value="${k}">${t(k)}</option>`).join("")}</select>`)}
          ${campo(t("nota"), `<textarea name="nota" maxlength="300"></textarea>`)}
          <button class="boton">${t("guardar")}</button>
        </form></section>
      <section class="tarjeta"><h2>${t("subirFoto")}</h2>
        <form data-form="foto" data-curso="${esc(id)}">
          ${campo(t("elegirFoto"), `<input type="file" name="archivo" accept="image/*" required>`)}
          ${campo(t("fecha"), `<input type="date" name="fecha" value="${hoy()}" max="${hoy()}" required>`)}
          ${campo(t("descripcion"), `<input name="texto" maxlength="120">`)}
          <label class="casilla"><input type="checkbox" name="permiso" required><span>${t("permiso")}</span></label>
          <button class="boton">${t("enviarFoto")}</button>
        </form>
        ${misPendientes.length ? `<p class="etiqueta pendiente">${t("esperando")}: ${misPendientes.length}</p>` : ""}
      </section></div>` : `<p class="tarjeta">${t("soloLectura")}</p>`}
    <h2>${t("registros")}</h2>
    ${regs.length ? `<div class="tabla"><table><tr><th>${t("fecha")}</th><th>${t("tipo")}</th><th>${t("nota")}</th></tr>${regs.map(r => `
      <tr><td>${fechaBonita(r.fecha)}</td><td>${t(r.tipo)}${r.tipo === "cosecha" ? ` · ${esc(r.cantidad)} ${t(r.unidad)}` : ""}</td><td>${esc(r.nota)}</td></tr>`).join("")}</table></div>`
      : `<p class="suave">${t("sinRegistros")}</p>`}
    <h2>${t("fotos")}</h2>${galeria(datos.fotos.filter(f => f.curso === id && f.aprobada))}`;
  },

  galeria: () => `<h1>${t("galeria")}</h1>${tarjetas(actualizaciones())}<p class="suave">${t("ilustrativa")}</p>`,

  especies: () => `
    <h1>${t("especies")}</h1><p>${t("especiesIntro")}</p>
    <div class="rejilla">${datos.especies.map(e => `
      <article class="tarjeta"><h2>${esc(bi(e.es, e.en))}</h2><p class="cursiva suave">${esc(e.cientifico)}</p>
      <h3>${t("cuidados")}</h3><p>${esc(bi(e.cuidadosEs, e.cuidadosEn))}</p>
      <h3>${t("siembra")}</h3><p>${esc(bi(e.siembraEs, e.siembraEn))}</p></article>`).join("")}</div>
    ${rol === "admin" ? `<h2>${t("agregarEspecie")}</h2><form class="tarjeta" data-form="especie">
      ${campo(`${t("nombreComun")} ${t("enEspanol")}`, `<input name="es" required>`)}
      ${campo(`${t("nombreComun")} ${t("enIngles")}`, `<input name="en" required>`)}
      ${campo(t("cientifico"), `<input name="cientifico" required>`)}
      ${campo(`${t("cuidados")} ${t("enEspanol")}`, `<textarea name="cuidadosEs" required></textarea>`)}
      ${campo(`${t("cuidados")} ${t("enIngles")}`, `<textarea name="cuidadosEn" required></textarea>`)}
      ${campo(`${t("siembra")} ${t("enEspanol")}`, `<input name="siembraEs" required>`)}
      ${campo(`${t("siembra")} ${t("enIngles")}`, `<input name="siembraEn" required>`)}
      <button class="boton">${t("guardar")}</button></form>` : ""}`,

  talleres: () => `
    <h1>${t("talleres")}</h1><p>${t("talleresIntro")}</p>
    <div class="rejilla">${datos.talleres.map(w => `
      <article class="tarjeta"><h2>${t("taller")} ${w.n}</h2>
      <p><span class="etiqueta ${w.hecho ? "" : "pendiente"}">${t(w.hecho ? "realizado" : w.fecha ? "programado" : "porProgramar")}</span></p>
      <p><strong>${esc(bi(w.es, w.en))}</strong><br><span class="suave">${fechaBonita(w.fecha)}${w.hecho && w.asistentes !== "" ? ` · ${esc(w.asistentes)} ${t("asistentesCorto")}` : ""}</span></p>
      ${datos.fotos.filter(f => f.taller === w.n && f.aprobada).map(f => `<img class="foto" src="${esc(f.src)}" alt="${esc(bi(w.es, w.en))}">`).join("")}
      ${rol !== "admin" ? "" : editando !== w.n ? `<p><button type="button" class="boton secundario" data-accion="editar" data-n="${w.n}">${t("editarTaller")}</button></p>` : `
        <form data-form="taller" data-n="${w.n}">
          ${campo(t("fecha"), `<input type="date" name="fecha" value="${esc(w.fecha)}">`)}
          ${campo(`${t("tema")} ${t("enEspanol")}`, `<input name="es" value="${esc(w.es)}">`)}
          ${campo(`${t("tema")} ${t("enIngles")}`, `<input name="en" value="${esc(w.en)}">`)}
          ${campo(t("asistentes"), `<input type="number" name="asistentes" min="0" value="${esc(w.asistentes)}">`)}
          <label class="casilla"><input type="checkbox" name="hecho" ${w.hecho ? "checked" : ""}><span>${t("hecho")}</span></label>
          ${campo(t("fotoOpcional"), `<input type="file" name="archivo" accept="image/*">`)}
          <label class="casilla"><input type="checkbox" name="permiso"><span>${t("permiso")}</span></label>
          <button class="boton">${t("guardar")}</button>
        </form>`}
      </article>`).join("")}</div>`,

  avances: () => {
    const cosechas = datos.registros.filter(r => r.tipo === "cosecha");
    const cifra = (n, k) => `<div class="tarjeta"><span class="cifra">${n}</span>${t(k)}</div>`;
    const total = id => ["kg", "unidades", "atados"].map(u => {
      const s = cosechas.filter(r => r.curso === id && r.unidad === u).reduce((a, r) => a + Number(r.cantidad), 0);
      return s ? `${Math.round(s * 10) / 10} ${t(u)}` : "";
    }).filter(Boolean).join(" · ") || "—";
    return `<h1>${t("crecimiento")}</h1><p>${t("avancesIntro")}</p>${progreso()}
    <div class="rejilla">
      ${cifra(datos.talleres.filter(w => w.hecho).length + " / 6", "talleresHechos")}
      ${cifra(datos.cursos.length, "cursosPart")}
      ${cifra(cosechas.length, "cosechasReg")}
      ${cifra(datos.fotos.filter(f => f.aprobada).length, "fotosPub")}
    </div>
    <h2>${t("totalCosechado")}</h2>
    <div class="tabla"><table><tr><th>${t("curso")}</th><th>${t("cosecha")}</th></tr>${datos.cursos.map(c => `<tr><td>${esc(c.nombre)}</td><td>${total(c.id)}</td></tr>`).join("")}</table></div>`;
  },

  admin: () => {
    if (rol !== "admin") return PAGINAS.inicio();
    const pend = datos.fotos.map((f, i) => ({ f, i })).filter(x => !x.f.aprobada);
    return `<h1>${t("administrar")}</h1>
    <h2>${t("pendientes")}</h2>
    ${pend.length ? `<div class="rejilla">${pend.map(({ f, i }) => `
      <div class="tarjeta"><img class="foto" src="${esc(f.src)}" alt="${esc(f.texto)}">
      <p>${esc(f.texto)}<br><span class="suave">${esc(curso(f.curso)?.nombre)} · ${fechaBonita(f.fecha)}</span></p>
      <button type="button" class="boton" data-accion="aprobar" data-i="${i}">${t("aprobar")}</button>
      <button type="button" class="boton secundario" data-accion="rechazar" data-i="${i}">${t("rechazar")}</button></div>`).join("")}</div>`
      : `<p class="suave">${t("nadaPendiente")}</p>`}
    <h2>${t("comentariosPendientes")}</h2>
    ${datos.comentarios.map((c, i) => c.aprobado ? "" : `<div class="tarjeta"><p><strong>${esc(c.nombre)}</strong>: ${esc(c.texto)}</p>
      <button type="button" class="boton" data-accion="aprobarC" data-i="${i}">${t("aprobar")}</button>
      <button type="button" class="boton secundario" data-accion="rechazarC" data-i="${i}">${t("rechazar")}</button></div>`).join("") || `<p class="suave">${t("nadaComentarios")}</p>`}
    <h2>${t("publicarFoto")}</h2>
    <form class="tarjeta" data-form="publicar">
      ${campo(t("elegirFoto"), `<input type="file" name="archivo" accept="image/*" required>`)}
      ${campo(t("tituloFoto"), `<input name="titulo" maxlength="60" required>`)}
      ${campo(t("descripcion"), `<input name="texto" maxlength="120">`)}
      ${campo(t("fecha"), `<input type="date" name="fecha" value="${hoy()}" max="${hoy()}" required>`)}
      <label class="casilla"><input type="checkbox" name="permiso" required><span>${t("permiso")}</span></label>
      <button class="boton">${t("publicar")}</button>
    </form>
    <h2>${t("publicado")}</h2>
    <div class="tabla"><table>${[
      ...datos.comentarios.map((c, i) => c.aprobado ? [`${esc(c.nombre)}: ${esc(c.texto)}`, "rechazarC", i] : null),
      ...datos.fotos.map((f, i) => f.aprobada ? [`${t("fotos")}: ${esc(f.titulo || f.texto || fechaBonita(f.fecha))}`, "rechazar", i] : null)
    ].filter(Boolean).map(([texto, accion, i]) => `<tr><td>${texto}</td><td><button type="button" class="boton secundario" data-accion="${accion}" data-i="${i}">${t("borrar")}</button></td></tr>`).join("") || `<tr><td>${t("nadaPublicado")}</td></tr>`}</table></div>
    <h2>${t("etapas")}</h2>
    <div class="tarjeta">${datos.etapas.map((ok, i) => `<label class="casilla"><input type="checkbox" data-etapa="${i}" ${ok ? "checked" : ""}><span>${t("etapa" + i)}</span></label>`).join("")}</div>
    <h2>${t("agregarCurso")}</h2>
    <form class="tarjeta" data-form="curso">
      ${campo(t("nombreCurso"), `<input name="nombre" maxlength="40" required>`)}
      ${campo(t("cultivo"), `<select name="cultivo">${datos.especies.map(e => `<option value="${esc(e.id)}">${esc(bi(e.es, e.en))}</option>`).join("")}</select>`)}
      <button class="boton">${t("guardar")}</button>
    </form>
    <h2>${t("respaldo")}</h2><p>${t("respaldoTexto")}</p>
    <p><button type="button" class="boton" data-accion="copiar">${t("copiar")}</button>
    <button type="button" class="boton secundario" data-accion="reiniciar">${t("reiniciar")}</button></p>`;
  }
};

/* ---------- Dibujar ---------- */
function ruta() {
  const h = location.hash.slice(1) || (PANEL ? "admin" : "inicio");
  if (h.startsWith("cama-")) return ["cama", h.slice(5)];
  return [Object.hasOwn(PAGINAS, h) && h !== "cama" ? h : "inicio"];
}

function dibujar() {
  const [pagina, id] = ruta();
  document.documentElement.lang = idioma;
  document.querySelectorAll("[data-idioma]").forEach(b => b.setAttribute("aria-pressed", b.dataset.idioma === idioma));

  const grupo = pagina === "cama" ? "huerto" : pagina;
  const principal = PANEL
    ? [["admin", "pendientesMenu", ["admin", "inicio"]], ["huerto", "camas", ["huerto"]], ["talleres", "talleres", ["talleres"]], ["especies", "especies", ["especies"]]]
    : [["inicio", "inicio", ["inicio"]], ["huerto", "nuestroHuerto", ["huerto", "galeria"]], ["avances", "crecimiento", ["avances"]],
      ["comunidad", "comunidad", ["comunidad", "talleres"]], ["especies", "recursos", ["especies"]]];
  const iconos = { admin: "check", talleres: "equipo" };
  $("#menu").innerHTML = principal.map(([h, k, g]) => `<a href="#${h}" ${g.includes(grupo) ? 'aria-current="page"' : ""}>${icono(iconos[h] || h)}${t(k)}</a>`).join("");
  const sub = PANEL ? [] : principal.find(x => x[2].includes(grupo))?.[2] || [];
  $("#demo").innerHTML = PANEL
    ? `<span>${t("panelAviso")}</span><a href="index.html">${t("verPublica")}</a>`
    : `<span>${t("demoAviso")}</span>${sub.length > 1 ? sub.map(x => `<a href="#${x}">${t(x)}</a>`).join("") : ""}`;

  $("#contenido").innerHTML = pagina === "inicio" ? PAGINAS.inicio() : `<div class="ancho pagina">${PAGINAS[pagina](id)}</div>`;
  $("#contenido").classList.toggle("entrando", pagina === "inicio" && !document.body.dataset.visto);
  document.body.dataset.visto = "1";

  $("#pie").innerHTML = `<div class="pie-int"><p><strong>${t("apoyan")}</strong></p>
    <div class="logos">${[t("muni"), "Youth Climate Action Fund 2026", "Bloomberg Philanthropies"].map(n =>
      `<div class="logo-pendiente"><span>${n}<br><small>(${t("logoPendiente")})</small></span></div>`).join("")}</div>
    <p>${t("patrocina")} · Instituto Comercial Alberto Valenzuela Llanos, San Fernando, Chile</p></div>`;
}

/* ---------- Acciones ---------- */
document.addEventListener("click", async ev => {
  const boton = ev.target.closest("button");
  if (!boton) return;
  if (boton.dataset.idioma) {
    idioma = boton.dataset.idioma;
    try { localStorage.setItem("gardeneye-idioma", idioma); } catch (e) { }
    return dibujar();
  }
  const { accion, i, n, id } = boton.dataset;
  if (accion === "gusta") { cambiar(() => datos.gustas[id] = !datos.gustas[id]); dibujar(); }
  if (accion === "aprobarC") { cambiar(() => datos.comentarios[i].aprobado = true); dibujar(); }
  if (accion === "rechazarC") { cambiar(() => datos.comentarios.splice(i, 1)); dibujar(); }
  if (accion === "editar") { editando = Number(n); dibujar(); }
  if (accion === "aprobar") { cambiar(() => datos.fotos[i].aprobada = true); dibujar(); }
  if (accion === "rechazar") { cambiar(() => datos.fotos.splice(i, 1)); dibujar(); }
  if (accion === "copiar") {
    try { await navigator.clipboard.writeText(JSON.stringify(datos)); avisar(t("copiado")); }
    catch (e) { avisar(t("noCopiado")); }
  }
  if (accion === "reiniciar") {
    if (!boton.dataset.seguro) { boton.dataset.seguro = "1"; boton.textContent = t("confirmar"); return; }
    borrarDatos(); datos = copiaEjemplo(); dibujar();
  }
});

document.addEventListener("change", ev => {
  if (ev.target.dataset.etapa) cambiar(() => datos.etapas[ev.target.dataset.etapa] = ev.target.checked);
});

document.addEventListener("submit", async ev => {
  ev.preventDefault();
  const f = ev.target;
  const tipo = f.dataset.form;
  const v = Object.fromEntries(new FormData(f));
  const archivo = f.elements.archivo?.files[0];

  let src = null;
  if (archivo) {
    if (!f.elements.permiso.checked) return avisar(t("permiso"));
    try { src = await reducirFoto(archivo); } catch (e) { return avisar(t("fotoError")); }
  }

  let ok = false, mensaje = "guardado";
  if (tipo === "registro") {
    if (v.tipo === "cosecha" && !(Number(v.cantidad) > 0)) return avisar(t("faltaCantidad"));
    ok = cambiar(() => datos.registros.push({ ...v, curso: f.dataset.curso }));
  }
  if (tipo === "foto") {
    ok = cambiar(() => datos.fotos.push({ id: "f" + Date.now(), src, curso: f.dataset.curso, fecha: v.fecha, texto: v.texto, aprobada: false }));
    mensaje = "fotoEnviada";
  }
  if (tipo === "comentario") {
    ok = cambiar(() => datos.comentarios.push({ nombre: v.nombre.trim(), texto: v.texto.trim(), fecha: hoy(), aprobado: false }));
    mensaje = "comentarioEnviado";
  }
  if (tipo === "publicar") {
    ok = cambiar(() => datos.fotos.push({ id: "f" + Date.now(), src, titulo: v.titulo.trim(), texto: v.texto, fecha: v.fecha, aprobada: true }));
    mensaje = "fotoPublicada";
  }
  if (tipo === "curso") ok = cambiar(() => datos.cursos.push({ id: String(Date.now()), nombre: v.nombre.trim(), cultivo: v.cultivo }));
  if (tipo === "especie") ok = cambiar(() => datos.especies.push({ ...v, id: "e" + Date.now() }));
  if (tipo === "taller") {
    const num = Number(f.dataset.n);
    ok = cambiar(() => {
      Object.assign(datos.talleres[num - 1], { fecha: v.fecha, es: v.es, en: v.en, asistentes: v.asistentes, hecho: f.elements.hecho.checked });
      // Las fotos de taller las sube el administrador, por eso quedan aprobadas
      if (src) datos.fotos.push({ id: "f" + Date.now(), src, taller: num, fecha: v.fecha || hoy(), texto: bi(v.es, v.en), aprobada: true });
    });
    if (ok) editando = null;
  }
  if (ok) { dibujar(); avisar(t(mensaje)); }
});

// Si se aprueba algo en el panel, la página abierta en otra pestaña se actualiza
window.addEventListener("storage", () => { datos = cargarDatos(); dibujar(); });
window.addEventListener("hashchange", () => { dibujar(); window.scrollTo(0, 0); });
dibujar();
