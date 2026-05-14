# LinguaComp — Compilador Traductor EN↔ES
### Universidad Mariano Gálvez de Guatemala — Proyecto Grupal 2026

---

## 📁 Estructura del Proyecto

```
translator-compiler/
├── index.html          ← Interfaz principal
├── css/
│   └── styles.css      ← Estilos (tema oscuro, diseño tipo IDE)
├── js/
│   ├── lexer.js        ← Fase 1: Análisis léxico + tokenizador
│   ├── parser.js       ← Fase 2: Análisis sintáctico + AST + BNF
│   ├── semantic.js     ← Fase 3: Análisis semántico
│   ├── translator.js   ← Fase 4: Síntesis / Traducción
│   └── ui.js           ← Controlador de interfaz y orquestador
└── README.md
```

---

## 🚀 Guía de Instalación Paso a Paso

### Paso 1 — Obtener los archivos

**Opción A: Descargar directamente**
1. Descarga todos los archivos del proyecto (proporcionados por tu catedrática o compañero)
2. Descomprime en una carpeta de tu escritorio, por ejemplo: `C:\Proyectos\LinguaComp\`

**Opción B: Clonar desde GitHub** (si ya tienes Git instalado)
```bash
git clone https://github.com/TU_USUARIO/linguacomp.git
cd linguacomp
```

---

### Paso 2 — Verificar la estructura

Asegúrate de que la carpeta quede así:
```
LinguaComp/
  ├── index.html
  ├── css/
  │   └── styles.css
  └── js/
      ├── lexer.js
      ├── parser.js
      ├── semantic.js
      ├── translator.js
      └── ui.js
```

> ⚠️ Importante: el archivo `index.html` debe estar en la raíz, y las carpetas `css/` y `js/` deben estar dentro de la misma carpeta que `index.html`.

---

### Paso 3 — Abrir el proyecto

**Método 1 — Doble clic (más sencillo):**
- Ve a la carpeta del proyecto
- Haz doble clic en `index.html`
- Se abrirá directamente en tu navegador (Chrome, Firefox, Edge)

**Método 2 — Usando VS Code + Live Server (recomendado):**
1. Instala Visual Studio Code: https://code.visualstudio.com
2. Instala la extensión **Live Server** (busca "Live Server" de Ritwick Dey)
3. Abre la carpeta del proyecto en VS Code: `Archivo → Abrir Carpeta`
4. Haz clic derecho en `index.html` → **"Open with Live Server"**
5. Se abrirá en `http://127.0.0.1:5500`

**Método 3 — Servidor Python (si tienes Python instalado):**
```bash
# Entra a la carpeta del proyecto
cd C:\Proyectos\LinguaComp

# Python 3
python -m http.server 8080

# Luego abre en el navegador:
# http://localhost:8080
```

> ✅ El proyecto NO requiere Node.js, npm, ni instalación de librerías. Es HTML/CSS/JS puro.

---

### Paso 4 — Primer uso

1. **Selecciona el modo**: `EN → ES` (Inglés a Español) o `ES → EN`
2. **Escribe una oración** en el panel izquierdo. Ejemplo:
   - Inglés: `The big dog runs quickly in the park.`
   - Español: `El perro grande corre rápidamente en el parque.`
3. **Haz clic en "Compilar & Traducir"**
4. Revisa los resultados en las pestañas:
   - **Tokens**: tabla de tokens generados
   - **Tabla de Símbolos**: todos los lexemas clasificados
   - **Errores**: errores léxicos, sintácticos y semánticos
   - **Árbol de Derivación**: estructura AST de la oración
   - **BNF**: gramática formal del compilador

---

### Paso 5 — Funciones adicionales

| Función | Cómo usarla |
|---------|-------------|
| Cargar archivo .txt | Clic en el ícono 📂 en la barra superior |
| Dictado por voz | Clic en 🎙️ → habla en el idioma seleccionado |
| Copiar traducción | Botón "⧉ Copiar" en el panel derecho |
| Limpiar todo | Botón "✕ Limpiar" en el panel izquierdo |

> 🎙️ El reconocimiento de voz requiere Chrome o Edge con micrófono habilitado.

---

### Paso 6 — Subir a GitHub

```bash
# 1. Crea un repositorio en https://github.com/new
# 2. Inicializa git en tu carpeta
git init
git add .
git commit -m "feat: versión inicial del compilador traductor"

# 3. Conecta con tu repositorio remoto
git remote add origin https://github.com/TU_USUARIO/linguacomp.git
git push -u origin main
```

**Estructura de commits recomendada:**
- `feat: análisis léxico completo`
- `feat: parser y AST`
- `feat: análisis semántico`
- `feat: módulo de traducción`
- `feat: reconocimiento de voz`
- `docs: agregar informe y capturas`

---

## 🔬 Cómo funciona el compilador

### Fase 1 — Análisis Léxico (`lexer.js`)
- Usa **expresiones regulares** para separar el texto en tokens
- Clasifica cada token según las categorías del proyecto (sustantivo, verbo, artículo, etc.)
- Detecta errores léxicos: palabras no reconocidas, tokens mixtos
- Genera la **tabla de tokens** y la lista de errores léxicos

**Categorías reconocidas:**
- Sustantivos, Adjetivos calificativos
- Artículos definidos e indefinidos
- Posesivos, Demostrativos, Indefinidos, Numerales
- Pronombres personales, demostrativos, interrogativos
- Verbos, Adverbios (tiempo, lugar, cantidad, modo, afirmación, negación, duda)
- Preposiciones, Conjunciones (coordinantes y subordinantes)
- Interjecciones, Contracciones (al, del), Signos de puntuación

### Fase 2 — Análisis Sintáctico (`parser.js`)
- Aplica las reglas **BNF** (Backus-Naur Form) definidas en el proyecto
- Construye el **Árbol de Sintaxis Abstracta (AST)**
- Detecta errores sintácticos: ausencia de verbo, falta de puntuación final, determinante sin sustantivo

**Gramática BNF principal:**
```
<oracion> ::= <sujeto> <predicado> <punt_final>
           |  <predicado> <punt_final>
           |  <interjeccion> <punt_final>?
```

### Fase 3 — Análisis Semántico (`semantic.js`)
- Detecta mezcla de idiomas
- Verifica el uso correcto de `a` vs `an` (inglés)
- Detecta oraciones sin sujeto explícito (inglés)
- Alerta cuando hay demasiadas palabras desconocidas
- Construye la **tabla de símbolos** completa

### Fase 4 — Síntesis / Traducción (`translator.js`)
- Solo se activa si no hay errores léxicos ni sintácticos
- Traduce palabra por palabra usando diccionarios bilingües
- Capitaliza automáticamente el inicio de oraciones
- Maneja correctamente la puntuación

---

## 📋 Ejemplos de prueba

### Entradas válidas (EN → ES):
```
The big dog runs quickly.
She loves beautiful music.
I am very happy today.
The teacher reads a book in the class.
He can speak three languages.
```

### Entradas válidas (ES → EN):
```
El perro grande corre rápidamente.
Ella ama la música hermosa.
Yo soy muy feliz hoy.
El maestro lee un libro en la clase.
```

### Entradas con errores léxicos:
```
The xyz123 runs.          → Error: "xyz123" no reconocido
El perro zxyqwerty corre. → Error: palabra desconocida
```

### Entradas con errores sintácticos:
```
The big dog              → Error: falta puntuación final
quickly runs in          → Error: sin sujeto nominal
The .                    → Error: determinante sin sustantivo
```

### Entradas con errores semánticos:
```
The perro runs.          → Error: mezcla de idiomas
A apple is red.          → Error: "a" antes de vocal (debe ser "an")
```

---

## 📄 Informe — Puntos a documentar

Para el informe escrito, incluye:
1. **Captura del lexer**: tabla de tokens generada para una oración de prueba
2. **Captura del parser**: árbol de derivación para la misma oración
3. **Captura semántica**: ejemplo de error semántico detectado
4. **Captura sin errores**: traducción exitosa con tabla de símbolos completa
5. **Código fuente**: incluir los 5 archivos .js con explicación de funciones clave

---

## 📊 Presentación Mercadológica

**Nombre comercial:** LinguaComp Translator  
**Público objetivo:** Estudiantes universitarios, viajeros, profesores de idiomas  
**Precio sugerido:** Freemium — gratis en web, US$2.99/mes versión Pro  
**Plataformas:** Navegadores web (Chrome, Firefox, Edge, Safari)  
**Archivos aceptados:** .txt  
**Ventajas competitivas:**
- Muestra el análisis lingüístico completo (no solo traduce)
- Identifica y clasifica errores gramaticales
- Herramienta educativa + funcional
- Sin instalación requerida

---

## 🎯 Lista de Verificación del Proyecto

- [x] Interfaz estilo Google Translate (panel izq/der)
- [x] Selección de idioma de entrada (EN/ES)
- [x] Análisis léxico con clasificación de tokens
- [x] Análisis sintáctico con BNF y AST
- [x] Análisis semántico con tabla de símbolos
- [x] Tabla de errores con tipo, ubicación y descripción
- [x] Generación de tokens por palabra
- [x] Expresiones regulares para reconocimiento de patrones
- [x] BNF con entradas válidas e inválidas
- [x] Árbol de derivación
- [x] Traducción final cuando no hay errores
- [x] Análisis de signos de puntuación
- [x] Clasificación completa de cada palabra en síntesis
- [x] Traducción de párrafos completos
- [x] Carga de archivos .txt
- [x] Reconocimiento de voz (puntos extra)
- [ ] Subir a GitHub con commits incrementales
- [ ] Informe escrito con capturas
- [ ] Diapositivas de presentación
- [ ] Video de presentación mercadológica

---

**Fecha de entrega:** 30 de mayo de 2026  
**Catedrática:** Inga. M.A. Sheyla Esquivel  
**Campus:** Jutiapa
