# 📚 UniTareas

Planificador de tareas y estudio para estudiantes universitarios.
Proyecto de **Elian Manuel Rijo Astacio** · Matrícula **24-MISN-2-017**.

Aplicación web responsive (se ve y se usa como app móvil) para organizar
tareas académicas por materia, prioridad y fecha límite.

## 🛠️ Tecnologías

| Capa | Tecnología | Por qué |
|------|-----------|---------|
| Backend | Node.js + Express | Ligero, rápido y el estándar para APIs REST |
| Base de datos | PostgreSQL | Relacional, robusta y con soporte nativo en Railway |
| Frontend | HTML + CSS + JavaScript | Sin dependencias pesadas; carga rápido en el móvil |
| Hosting | Railway | Despliegue automático desde GitHub |

> La app tiene un modo inteligente: si detecta la variable `DATABASE_URL`
> (Railway) usa PostgreSQL; si no, usa memoria local para que puedas probarla
> en tu PC sin instalar nada.

## ▶️ Probar en tu computadora

```bash
npm install
npm start
```

Abre http://localhost:3000

## 🚀 Desplegar en Railway (paso a paso)

### Parte 1 — Subir el proyecto a GitHub

1. Crea una cuenta en https://github.com (si no tienes).
2. Crea un repositorio nuevo llamado `unitareas` (público, sin README).
3. En la carpeta del proyecto, ejecuta:

   ```bash
   git init
   git add .
   git commit -m "Primera versión de UniTareas"
   git branch -M main
   git remote add origin https://github.com/TU-USUARIO/unitareas.git
   git push -u origin main
   ```

### Parte 2 — Desplegar en Railway

1. Entra a https://railway.app e inicia sesión con tu cuenta de GitHub.
2. Clic en **New Project** → **Deploy from GitHub repo**.
3. Autoriza a Railway y selecciona el repositorio `unitareas`.
4. Railway detecta que es Node.js y lo despliega automáticamente.

### Parte 3 — Agregar la base de datos

1. Dentro del proyecto en Railway, clic en **+ New** → **Database** → **Add PostgreSQL**.
2. Railway crea la base de datos y genera la variable `DATABASE_URL`.
3. Conéctala a tu app: ve al servicio de la app → pestaña **Variables** →
   **+ New Variable** → **Add Reference** → elige `DATABASE_URL` del Postgres.
   *(En proyectos nuevos de Railway esta referencia suele agregarse sola.)*
4. La app se reinicia y crea la tabla `tareas` automáticamente.

### Parte 4 — Generar el dominio público

1. Ve al servicio de la app → pestaña **Settings** → sección **Networking**.
2. Clic en **Generate Domain**.
3. Railway te da una URL tipo `https://unitareas-production.up.railway.app`.
   ¡Esa es tu app en vivo! 🎉

### 🎥 Video-tutoriales recomendados

Busca en YouTube (están actualizados y en español):

- *"Desplegar Node.js en Railway desde GitHub"*
- *"Railway PostgreSQL Node.js tutorial"*
- Canal recomendado: **Fazt** / **midudev** (despliegue en Railway)

## 📡 API

| Método | Ruta | Descripción |
|--------|------|-------------|
| GET | `/api/tareas` | Lista todas las tareas |
| POST | `/api/tareas` | Crea una tarea |
| PATCH | `/api/tareas/:id` | Marca/desmarca como completada |
| DELETE | `/api/tareas/:id` | Elimina una tarea |
| GET | `/api/health` | Estado del servidor |

## 📄 Licencia

MIT
