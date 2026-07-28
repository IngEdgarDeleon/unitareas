// app.js — Lógica del frontend de UniTareas.
const API = "/api/tareas";
let tareas = [];
let filtro = "todas";

const $ = (sel) => document.querySelector(sel);
const lista = $("#lista");
const vacio = $("#vacio");

// ---- Comunicación con el servidor ----

async function cargar() {
  const res = await fetch(API);
  tareas = await res.json();
  render();
}

async function crear(datos) {
  const res = await fetch(API, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(datos),
  });
  if (res.ok) await cargar();
  else alert("No se pudo crear la tarea");
}

async function alternar(id) {
  await fetch(`${API}/${id}`, { method: "PATCH" });
  await cargar();
}

async function borrar(id) {
  await fetch(`${API}/${id}`, { method: "DELETE" });
  await cargar();
}

// ---- Utilidades ----

function hoyISO() {
  return new Date().toISOString().slice(0, 10);
}

function formatearFecha(iso) {
  if (!iso) return null;
  const f = new Date(iso + "T00:00:00");
  return f.toLocaleDateString("es-DO", { day: "numeric", month: "short" });
}

// ---- Render ----

function actualizarStats() {
  const pendientes = tareas.filter((t) => !t.completada);
  const hoy = pendientes.filter((t) => t.fecha_limite && t.fecha_limite.slice(0, 10) === hoyISO());
  $("#stat-pendientes").textContent = pendientes.length;
  $("#stat-hoy").textContent = hoy.length;
  $("#stat-completadas").textContent = tareas.filter((t) => t.completada).length;
}

function render() {
  actualizarStats();

  let visibles = tareas;
  if (filtro === "pendientes") visibles = tareas.filter((t) => !t.completada);
  if (filtro === "completadas") visibles = tareas.filter((t) => t.completada);

  lista.innerHTML = "";
  vacio.hidden = visibles.length !== 0;

  for (const t of visibles) {
    const fecha = t.fecha_limite ? t.fecha_limite.slice(0, 10) : null;
    const venceHoy = fecha && fecha <= hoyISO() && !t.completada;

    const el = document.createElement("div");
    el.className = `tarea prioridad-${t.prioridad} ${t.completada ? "completada" : ""}`;
    el.innerHTML = `
      <button class="check" aria-label="Completar">${t.completada ? "✓" : ""}</button>
      <div class="tarea-info">
        <div class="titulo"></div>
        <div class="meta">
          ${t.materia ? `<span class="badge materia"></span>` : ""}
          <span class="badge">Prioridad ${t.prioridad}</span>
          ${fecha ? `<span class="badge ${venceHoy ? "vence" : ""}">📅 ${formatearFecha(fecha)}</span>` : ""}
        </div>
      </div>
      <button class="borrar" aria-label="Eliminar">🗑️</button>
    `;
    // Insertar texto de forma segura (evita inyección de HTML)
    el.querySelector(".titulo").textContent = t.titulo;
    if (t.materia) el.querySelector(".materia").textContent = t.materia;

    el.querySelector(".check").addEventListener("click", () => alternar(t.id));
    el.querySelector(".borrar").addEventListener("click", () => borrar(t.id));
    lista.appendChild(el);
  }
}

// ---- Eventos ----

$("#form-tarea").addEventListener("submit", (e) => {
  e.preventDefault();
  const datos = {
    titulo: $("#titulo").value,
    materia: $("#materia").value,
    prioridad: $("#prioridad").value,
    fecha_limite: $("#fecha_limite").value || null,
  };
  crear(datos);
  e.target.reset();
});

document.querySelectorAll(".filtro").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.querySelector(".filtro.activo").classList.remove("activo");
    btn.classList.add("activo");
    filtro = btn.dataset.filtro;
    render();
  });
});

cargar();
