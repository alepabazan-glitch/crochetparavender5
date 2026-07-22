# Crochet para Vender 🧶

> Aprendé a crear piezas de crochet que realmente se venden y descubrí cuánto cobrar por cada una.

Aplicación web (PWA) construida únicamente con **HTML5, CSS3 y JavaScript** — sin frameworks, sin backend, sin bases de datos externas. Toda la información de la usuaria se guarda en el propio navegador (`localStorage`), así que la app funciona incluso sin conexión a Internet una vez instalada.

---

## 📦 Qué incluye este proyecto

```
crochet-para-vender/
├── index.html              → Página principal (debe quedar en la raíz)
├── styles.css               → Todos los estilos de la aplicación
├── app.js                   → Toda la lógica e interactividad
├── manifest.webmanifest     → Configuración de instalación como PWA
├── service-worker.js        → Permite el funcionamiento sin conexión
├── README.md                → Este archivo
├── data/
│   └── projects.js          → Los 30 proyectos de crochet incluidos
├── assets/
│   ├── projects/             → Ilustraciones de cada proyecto
│   └── images/                → Gráficos de los pasos de cada proyecto
└── icons/
    ├── icon-192.png
    ├── icon-512.png
    ├── apple-touch-icon.png
    └── favicon-32.png
```

---

## 🚀 Cómo publicar la app en GitHub Pages

### 1. Descomprimir el archivo
Descomprimí `crochet-para-vender-app.zip` en tu computadora. Vas a obtener la carpeta `crochet-para-vender/`.

### 2. Subir el contenido a GitHub
1. Entrá a [github.com](https://github.com) y creá un repositorio nuevo (puede ser público o privado).
2. Subí **todo el contenido** de la carpeta `crochet-para-vender/` a la raíz del repositorio (no subas la carpeta contenedora, sino los archivos que están adentro: `index.html` debe quedar en la raíz del repositorio).
   - Podés hacerlo arrastrando los archivos desde la web de GitHub ("Add file" → "Upload files"), o usando Git desde la terminal:
     ```bash
     git init
     git add .
     git commit -m "Primera versión de Crochet para Vender"
     git branch -M main
     git remote add origin https://github.com/TU-USUARIO/TU-REPOSITORIO.git
     git push -u origin main
     ```

### 3. Activar GitHub Pages
1. En tu repositorio, entrá a **Settings** → **Pages**.
2. En "Source", elegí la rama `main` y la carpeta `/ (root)`.
3. Guardá los cambios. GitHub te va a mostrar una URL parecida a:
   `https://TU-USUARIO.github.io/TU-REPOSITORIO/`
4. Esperá uno o dos minutos y entrá a esa dirección: la app ya va a estar funcionando.

### 4. Instalar la app en el celular
1. Abrí la URL de GitHub Pages desde el navegador del celular (Chrome en Android o Safari en iPhone).
2. En Android: tocá el menú (⋮) → "Instalar aplicación" o "Agregar a pantalla de inicio".
3. En iPhone: tocá el botón de compartir (□↑) → "Agregar a pantalla de inicio".
4. La app va a quedar instalada con su propio ícono, como cualquier app de la tienda.

---

## ✏️ Cómo agregar nuevos proyectos

Todos los proyectos viven en `data/projects.js`, dentro del arreglo `PROYECTOS_DEMO`. Para agregar uno nuevo, copiá la estructura de cualquier proyecto existente y completá sus datos:

```js
{
  "id": 31,
  "nombre": "Nombre del proyecto",
  "categoria": "Decoracion",   // Decoracion | Amigurumis | Cocina | Navidad | Regalos
  "nivel": "Principiante",     // Principiante | Intermedio | Avanzado
  "tiempoHoras": 3,
  "tiempoTexto": "3 horas",
  "descripcion": "Breve descripción del proyecto.",
  "materiales": [ { "nombre": "Hilo", "tengo": false } ],
  "imagen": "./assets/projects/mi-imagen.png",
  "pasos": [
    { "numero": 1, "texto": "Explicación del paso 1", "imagen": "./assets/images/mi-paso-1.png" }
  ],
  "consejos": ["Consejo útil 1", "Consejo útil 2"],
  "costoMateriales": 500,
  "costoTotal": 6500,
  "precioMinimo": 8500,
  "precioRecomendado": 11700,
  "gananciaEstimada": 5200,
  "tags": ["venta-rapida"]
}
```

No hace falta modificar ningún otro archivo: la aplicación lee automáticamente todos los proyectos que encuentre en ese arreglo.

## 🖼️ Cómo modificar imágenes

- Reemplazá los archivos dentro de `assets/projects/` (imagen principal de cada proyecto) o `assets/images/` (gráficos de los pasos) por tus propias fotografías, respetando el mismo nombre de archivo o actualizando la ruta correspondiente en `data/projects.js`.
- Usá formato `.png` o `.jpg` y un tamaño similar al de las imágenes originales para mantener la app liviana.

## 🔄 Cómo actualizar el contenido

- **Estrategias para vender**: se editan en `app.js`, dentro de la constante `ESTRATEGIAS`.
- **Frases inspiradoras de Inicio**: constante `FRASES_INSPIRADORAS` en `app.js`.
- **Insignias**: constante `INSIGNIAS` en `app.js`.
- **Colores y tipografía**: variables CSS al comienzo de `styles.css` (bloque `:root`).

Después de cualquier cambio, solo tenés que volver a subir los archivos modificados a GitHub: la publicación en GitHub Pages se actualiza sola.

---

## 🔒 Privacidad de los datos

Toda la información que genera la usuaria (favoritos, producción, cálculos, ventas, nombre, progreso) se guarda **únicamente en el navegador de su propio dispositivo**, usando `localStorage`. Nada se envía a ningún servidor.

---

Hecho con 🧶 para acompañar a artesanas que quieren convertir su pasión por el crochet en una fuente de ingresos.
