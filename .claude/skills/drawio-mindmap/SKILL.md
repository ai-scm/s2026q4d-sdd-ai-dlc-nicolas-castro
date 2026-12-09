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
