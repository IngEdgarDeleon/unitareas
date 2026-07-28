// server.js — Servidor Express de UniTareas.
import express from "express";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { store, modo, init } from "./db.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

// ---- API REST ----

app.get("/api/tareas", async (_req, res) => {
  try {
    res.json(await store.listar());
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "No se pudieron obtener las tareas" });
  }
});

app.post("/api/tareas", async (req, res) => {
  try {
    const { titulo, materia, prioridad, fecha_limite } = req.body;
    if (!titulo || !titulo.trim()) {
      return res.status(400).json({ error: "El título es obligatorio" });
    }
    const tarea = await store.crear({
      titulo: titulo.trim(),
      materia,
      prioridad,
      fecha_limite,
    });
    res.status(201).json(tarea);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "No se pudo crear la tarea" });
  }
});

app.patch("/api/tareas/:id", async (req, res) => {
  try {
    const tarea = await store.alternarCompletada(req.params.id);
    if (!tarea) return res.status(404).json({ error: "Tarea no encontrada" });
    res.json(tarea);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "No se pudo actualizar la tarea" });
  }
});

app.delete("/api/tareas/:id", async (req, res) => {
  try {
    const ok = await store.eliminar(req.params.id);
    if (!ok) return res.status(404).json({ error: "Tarea no encontrada" });
    res.status(204).end();
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "No se pudo eliminar la tarea" });
  }
});

// Chequeo de salud (útil para Railway)
app.get("/api/health", (_req, res) => res.json({ ok: true, modo }));

init()
  .then(() => {
    app.listen(PORT, () => {
      console.log(`UniTareas corriendo en http://localhost:${PORT}`);
      console.log(`Almacenamiento: ${modo}`);
    });
  })
  .catch((err) => {
    console.error("Error al iniciar la base de datos:", err);
    process.exit(1);
  });
