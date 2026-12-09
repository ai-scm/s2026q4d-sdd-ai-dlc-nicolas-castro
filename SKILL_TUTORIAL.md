## Mapa mental generado con un Skill de Claude Code

El mapa mental de este resumen se genera con un **Skill de Claude Code**: un archivo `SKILL.md` con instrucciones que Claude sigue cada vez que se invoca.

### 1. Crear la carpeta del skill

En la raíz del repositorio:

```bash
mkdir -p .claude/skills/drawio-mindmap
```

### 2. Crear el archivo `SKILL.md`

Ruta: `.claude/skills/drawio-mindmap/SKILL.md`

```markdown
---
name: drawio-mindmap
description: Genera un mapa mental en formato draw.io (.drawio) a partir de un archivo markdown. Úsalo cuando pidan convertir un resumen, README o apuntes en un mapa mental o diagrama de draw.io.
---

# Generar mapa mental en draw.io

Cuando el usuario indique un archivo markdown:

1. Lee el archivo completo.
2. Arma la jerarquía:
   - El título principal (#) es el nodo central.
   - Cada sección (##) es una rama principal.
   - Las subsecciones (###), viñetas y filas de tablas son nodos hijos.
   - Resume cada nodo en pocas palabras (máximo ~12).
3. Genera un archivo `.drawio` válido (XML de draw.io: mxfile > diagram > mxGraphModel):
   - Nodo central al medio, más grande y destacado.
   - Ramas principales a izquierda y derecha, cada una con un color distinto.
   - Los hijos usan el color de su rama, en un tono más claro.
   - Conecta los nodos con flechas curvas, sin que se encimen.
4. Guarda el resultado junto al markdown, con el mismo nombre y extensión `.drawio`.
5. Al terminar, indica qué ramas generaste y dónde quedó el archivo.
```

### 3. Ejecutar el skill

Abrir el repositorio en VS Code, iniciar Claude Code y escribir:

```
/drawio-mindmap README.md
```

O en lenguaje natural:

```
Genera un mapa mental en draw.io a partir del README.md
```

Aprobar la creación del archivo si Claude pide permiso.

### 4. Revisar el resultado

- Abrir `README.drawio` en [app.diagrams.net](https://app.diagrams.net) o con la extensión **Draw.io Integration** de VS Code.
- Si algo no queda bien, se ajusta el `SKILL.md` y se vuelve a generar (se corrige la instrucción, no el resultado).

### 5. Estructura final

```
├── README.md
├── README.drawio
└── .claude/
    └── skills/
        └── drawio-mindmap/
            └── SKILL.md
```