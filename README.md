# Mini Core MVC – Comisiones por rango de fechas (Node.js + Fastify)

En este proyecto se explica cómo crear desde cero una aplicación **MVC con Node.js y Fastify** y cómo **filtrar ventas por un rango de fechas y calcular la comisión** de cada vendedor según unas reglas.

🎥 **Video explicativo:** [https://youtu.be/bMAkF8jJ2XU](#)
🌐 **Proyecto desplegado:** [https://minicore-comisiones-fastify.onrender.com](#)

---

## ¿Qué hace? (mini-core)

Hay 3 tablas relacionadas:

| Tabla | Campos | Para qué sirve |
|---|---|---|
| `vendedores` | id, nombre | Las personas que venden |
| `ventas` | id, vendedor_id (FK), fecha, monto | Cada venta de un vendedor en una fecha |
| `reglas` | id, nombre, monto_minimo, porcentaje | Los tramos de comisión |

```
vendedores 1 ───< N ventas            reglas (tramos de comisión)
```

**Cálculo de la comisión:**

1. El usuario elige **fecha de inicio** y **fecha de fin**.
2. Se filtran las ventas con fecha **entre** esas dos fechas (las dos incluidas).
3. Se suma el **total vendido** de cada vendedor.
4. Se busca la **regla con el monto mínimo más alto** que ese total alcanza.
5. **Comisión = total vendido × porcentaje ÷ 100.** Si no alcanza ninguna regla, la comisión es $0.00.

**Reglas de ejemplo:**

| Regla | Desde | % |
|---|---|---|
| Básica | $500 | 5% |
| Plata | $1,000 | 8% |
| Oro | $2,000 | 10% |
| Diamante | $5,000 | 15% |

**Ejemplo con los datos de prueba (01/11/2026 al 30/11/2026):**

| Vendedor | Total vendido | Regla | Comisión |
|---|---|---|---|
| Lucía Andrade | $5,300.00 | Diamante 15% | $795.00 |
| Ana Torres | $2,200.00 | Oro 10% | $220.00 |
| Carlos Mena | $650.00 | Básica 5% | $32.50 |
| Diego Salazar | $200.00 | Sin regla | $0.00 |
| **Total** | **$8,350.00** | | **$1,047.50** |

Si se cambia el rango a diciembre, los resultados cambian (Carlos pasa a $250.00), así se comprueba que el filtro funciona.

---

## Tecnologías

| Qué | Para qué sirve en el proyecto |
|---|---|
| **Node.js 22** | Donde corre el código JavaScript del servidor. |
| **Fastify 5** | Framework web. Recibe las peticiones (por ejemplo `/comisiones`), ejecuta el controlador que corresponde y responde con la página. |
| **SQLite (better-sqlite3)** | Base de datos en un solo archivo: `data/comisiones.db`. No hay que instalar ningún servidor. |
| **EJS** (con `@fastify/view`) | Plantillas HTML con datos del servidor, por ejemplo `<%= f.vendedor %>`. Son la **Vista**. |
| **Bootstrap 5** | Diseño responsive (computador y celular). Se sirve **localmente** desde `node_modules`, no desde internet. |
| **node:test** | Pruebas automáticas con `npm test`. |

---

## Arquitectura MVC

```
Navegador ──► Ruta (src/routes) ──► Controlador (src/controllers)
                                         │
                                         ├──► Modelo (src/models) ──► SQLite (data/comisiones.db)
                                         │
                                         └──► Vista EJS (src/views) ──► HTML al navegador
```

- **Modelo (`src/models`)**: habla con la base de datos y tiene la lógica de negocio. El mini-core está en `comisionModel.js` (función `calcularComisiones`).
- **Vista (`src/views`)**: plantillas EJS con Bootstrap. No hacen cálculos, solo muestran datos.
- **Controlador (`src/controllers`)**: recibe la petición, valida los datos, llama al modelo y elige qué vista mostrar.
- **Rutas (`src/routes/index.js`)**: une cada URL con su controlador.

### Estructura de carpetas

```
minicore-comisiones/
├── server.js                    # Arranca el servidor (npm start)
├── render.yaml                  # Configuración para desplegar en Render
├── src/
│   ├── app.js                   # Arma la app: BD → Modelos → Controladores → Rutas → Vistas
│   ├── config/database.js       # Conexión SQLite y creación de las 3 tablas
│   ├── database/
│   │   ├── datosSemilla.js      # Datos de ejemplo
│   │   └── seed.js              # npm run seed (reinicia los datos)
│   ├── models/
│   │   ├── vendedorModel.js
│   │   ├── ventaModel.js
│   │   ├── reglaModel.js
│   │   └── comisionModel.js     # ⭐ MINI-CORE: filtro + cálculo
│   ├── controllers/
│   │   ├── inicioController.js
│   │   ├── comisionController.js
│   │   ├── vendedorController.js
│   │   ├── ventaController.js
│   │   └── reglaController.js
│   ├── routes/index.js
│   ├── utils/validaciones.js    # Validación de fechas y números
│   └── views/                   # EJS (Vista)
│       ├── partials/            # cabecera, pie, alertas
│       ├── inicio.ejs
│       ├── comisiones/index.ejs # ⭐ pantalla del mini-core
│       ├── vendedores/index.ejs
│       ├── ventas/index.ejs
│       ├── reglas/index.ejs
│       └── 404.ejs
├── public/css/estilos.css
└── test/                        # Pruebas automáticas (node:test)
```

### Rutas

| Método | URL | Qué hace |
|---|---|---|
| GET | `/` | Inicio con resumen |
| GET | `/comisiones?fechaInicio=AAAA-MM-DD&fechaFin=AAAA-MM-DD` | **Filtra y calcula las comisiones** |
| GET | `/api/comisiones?fechaInicio=...&fechaFin=...` | Mismo cálculo en JSON |
| GET / POST | `/vendedores` | Listar / crear vendedores |
| POST | `/vendedores/:id/eliminar` | Eliminar vendedor (y sus ventas) |
| GET / POST | `/ventas` | Listar / crear ventas |
| POST | `/ventas/:id/eliminar` | Eliminar venta |
| GET / POST | `/reglas` | Listar / crear reglas |
| POST | `/reglas/:id/eliminar` | Eliminar regla |

---

## Cómo correrlo en tu computador

Necesitas **Node.js 22** o superior.

```bash
git clone https://github.com/EmyPozo/minicore-comisiones-fastify.git
cd minicore-comisiones-fastify
npm install
npm start
```

Abre **http://localhost:3000**.

La primera vez se crea `data/comisiones.db` con los datos de ejemplo.

Otros comandos:

```bash
npm run dev    # se reinicia solo cuando guardas cambios
npm run seed   # borra todo y vuelve a cargar los datos de ejemplo
npm test       # corre las pruebas automáticas
```

---

## Pruebas

```bash
npm test
```

21 pruebas: el cálculo del mini-core (reglas, límites exactos, vendedores sin ventas, redondeo), la validación de fechas y las rutas (páginas, API, crear y eliminar registros).

---

## Despliegue (Render)

1. Subir el código a GitHub.
2. En [render.com](https://render.com) → **New** → **Web Service** → elegir el repositorio.
3. Build Command: `npm install` · Start Command: `npm start` · Plan: **Free**.
4. Render lee `render.yaml` y usa Node 22.

> En el plan gratis de Render el disco no es permanente: cuando el servicio se reinicia, la base vuelve a los datos de ejemplo. Para esta práctica no es un problema. Además, si nadie lo usa por 15 minutos se "duerme" y la primera carga tarda unos segundos.

---

## Documentación y recursos

- Fastify – documentación oficial: https://fastify.dev/docs/latest/
- @fastify/view (vistas EJS): https://github.com/fastify/point-of-view
- @fastify/static: https://github.com/fastify/fastify-static
- EJS: https://ejs.co/
- better-sqlite3 (API): https://github.com/WiseLibs/better-sqlite3/blob/master/docs/api.md
- SQLite: https://www.sqlite.org/docs.html
- Bootstrap 5.3: https://getbootstrap.com/docs/5.3/getting-started/introduction/
- Node.js – test runner: https://nodejs.org/api/test.html
- MVC (MDN): https://developer.mozilla.org/es/docs/Glossary/MVC
- Render – desplegar Fastify: https://render.com/docs/deploy-node-fastify-app
- Video: Fastify Crash Course (Traversy Media): https://www.youtube.com/watch?v=Lk-uVEVGxOA
- Video: What is programming MVC? (DevMarketer): https://www.youtube.com/watch?v=1IsL6g2ixak

---

## Contacto

**Emily Isabella Pozo Quinteros**
Ingeniería en Software – Universidad de las Américas (UDLA)
- Correo UDLA: emily.pozo.quinteros@udla.edu.ec
- GitHub: [@EmyPozo](https://github.com/EmyPozo)
