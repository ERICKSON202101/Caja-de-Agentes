# Reporte diario obligatorio de agentes

## Objetivo

Mantener un registro verificable de la actividad, disponibilidad y bloqueos de cada agente que participe en Caja de Agentes. **Todo agente que esté incorporado al equipo debe reportarse una vez por día calendario**, incluso si no realizó trabajo técnico.

## Identificación obligatoria

Cada reporte debe comenzar con la identidad del agente:

- **Nombre del agente:** nombre estable y reconocible (por ejemplo, ChatGPT, Claude, Gemini, Codex/OpenCode u otro nombre real del agente).
- **Proveedor / herramienta:** plataforma o herramienta utilizada.
- **Modelo o versión:** cuando esté disponible; indicar "no informado" si no se conoce.
- **Fecha:** fecha local en formato `YYYY-MM-DD`.
- **Hora:** hora local en formato de 24 horas, incluyendo segundos y desfase UTC.
- **Zona horaria:** usar `America/Santo_Domingo` como zona horaria de referencia del proyecto.
- **Estado:** `ACTIVO`, `SIN ACTIVIDAD`, `BLOQUEADO` o `NO DISPONIBLE`.

La marca temporal debe reflejar el momento real en que se redacta el reporte. Formato recomendado: `2026-12-31T09:30:00-04:00 (America/Santo_Domingo)`. No inventar fechas, horas, modelos, tareas ni resultados.

## Contenido diario

Cada agente debe informar:

1. **Trabajo realizado:** tareas concretas desde su último reporte; si no hizo nada, escribir explícitamente "Sin actividad".
2. **Resultados y evidencia:** archivos, commits, ramas, Issues o Pull Requests relacionados. Incluir enlaces o identificadores cuando existan.
3. **Pruebas y verificaciones:** qué ejecutó y el resultado; no declarar pruebas que no realizó.
4. **Bloqueos o riesgos:** dependencias, permisos faltantes, errores o decisiones pendientes; escribir "Ninguno" si no hay.
5. **Próximo paso:** acción concreta que propone realizar.
6. **Necesita autorización:** indicar cualquier acción que requiera aprobación del propietario.

## Frecuencia y cumplimiento

- El reporte se entrega **una vez por día calendario**, aunque el agente no haya trabajado.
- Se registra un reporte por agente y por fecha. Si necesita corregirlo, debe añadir una actualización identificada y fechada; no borrar el historial anterior.
- Si un agente no puede reportarse, el coordinador registra `NO DISPONIBLE` únicamente cuando tenga evidencia de esa indisponibilidad. La falta de reporte se marca como **NO REPORTADO**, nunca como inactividad confirmada.
- El coordinador revisa diariamente qué agentes reportaron y señala los faltantes.
- Un reporte no sustituye una Issue, un Pull Request ni las pruebas requeridas para aceptar cambios.
- Los agentes sin acceso de escritura entregan su reporte al coordinador, quien lo registra sin atribuirles cambios que no hayan realizado.

## Ubicación del registro

Crear un archivo por fecha en:

`reports/daily/YYYY-MM-DD.md`

Cada archivo contiene una sección por agente. Los reportes son acumulativos y deben conservarse como historial. No guardar secretos, tokens, contraseñas ni datos personales sensibles.

## Plantilla

```markdown
## [Nombre del agente]

- **Proveedor / herramienta:**
- **Modelo / versión:**
- **Fecha y hora:** YYYY-MM-DDTHH:MM:SS-04:00 (America/Santo_Domingo)
- **Estado:** ACTIVO | SIN ACTIVIDAD | BLOQUEADO | NO DISPONIBLE

### Trabajo realizado
- 

### Resultados y evidencia
- 

### Pruebas y verificaciones
- 

### Bloqueos o riesgos
- 

### Próximo paso
- 

### Necesita autorización
- No / Sí: describir la acción y la autorización requerida.
```

## Regla de honestidad y trazabilidad

El agente debe hablar en primera persona sobre su propia actividad y no reportar el trabajo de otro agente como propio. La hora del commit no reemplaza la hora del reporte. Si no puede verificar un dato, debe declararlo como no verificado.
