// db.js — Capa de datos de UniTareas.
// Si existe DATABASE_URL (Railway) usa PostgreSQL.
// Si no existe (tu PC, para probar rápido), usa almacenamiento en memoria.

import pg from "pg";

const { Pool } = pg;
const hasDatabase = Boolean(process.env.DATABASE_URL);

let pool = null;

if (hasDatabase) {
  pool = new Pool({
    connectionString: process.env.DATABASE_URL,
    // Railway requiere SSL en las conexiones externas.
    ssl: { rejectUnauthorized: false },
  });
}

// -------------------- Modo PostgreSQL --------------------

async function initPostgres() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS tareas (
      id           SERIAL PRIMARY KEY,
      titulo       TEXT NOT NULL,
      materia      TEXT,
      prioridad    TEXT NOT NULL DEFAULT 'media',
      fecha_limite DATE,
      completada   BOOLEAN NOT NULL DEFAULT false,
      creada_en    TIMESTAMPTZ NOT NULL DEFAULT now()
    );
  `);
}

const postgresStore = {
  async listar() {
    const { rows } = await pool.query(
      "SELECT * FROM tareas ORDER BY completada ASC, fecha_limite ASC NULLS LAST, creada_en DESC"
    );
    return rows;
  },
  async crear({ titulo, materia, prioridad, fecha_limite }) {
    const { rows } = await pool.query(
      `INSERT INTO tareas (titulo, materia, prioridad, fecha_limite)
       VALUES ($1, $2, $3, $4) RETURNING *`,
      [titulo, materia || null, prioridad || "media", fecha_limite || null]
    );
    return rows[0];
  },
  async alternarCompletada(id) {
    const { rows } = await pool.query(
      "UPDATE tareas SET completada = NOT completada WHERE id = $1 RETURNING *",
      [id]
    );
    return rows[0] || null;
  },
  async eliminar(id) {
    const { rowCount } = await pool.query("DELETE FROM tareas WHERE id = $1", [id]);
    return rowCount > 0;
  },
};

// -------------------- Modo en memoria --------------------

let memoria = [];
let siguienteId = 1;

const memoriaStore = {
  async listar() {
    return [...memoria].sort((a, b) => {
      if (a.completada !== b.completada) return a.completada ? 1 : -1;
      const fa = a.fecha_limite || "9999-12-31";
      const fb = b.fecha_limite || "9999-12-31";
      return fa.localeCompare(fb);
    });
  },
  async crear({ titulo, materia, prioridad, fecha_limite }) {
    const tarea = {
      id: siguienteId++,
      titulo,
      materia: materia || null,
      prioridad: prioridad || "media",
      fecha_limite: fecha_limite || null,
      completada: false,
      creada_en: new Date().toISOString(),
    };
    memoria.push(tarea);
    return tarea;
  },
  async alternarCompletada(id) {
    const tarea = memoria.find((t) => t.id === Number(id));
    if (!tarea) return null;
    tarea.completada = !tarea.completada;
    return tarea;
  },
  async eliminar(id) {
    const antes = memoria.length;
    memoria = memoria.filter((t) => t.id !== Number(id));
    return memoria.length < antes;
  },
};

// -------------------- Selección de modo --------------------

export const store = hasDatabase ? postgresStore : memoriaStore;
export const modo = hasDatabase ? "PostgreSQL" : "memoria (local)";

export async function init() {
  if (hasDatabase) await initPostgres();
}
