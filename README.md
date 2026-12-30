# Caja de Agentes — EAS

Repositorio central de coordinación para los agentes de IA que colaboran en los proyectos EAS. El primer proyecto administrado aquí es **EAS Business Kit 1.0**.

## Propósito
- Compartir una fuente única de verdad sobre objetivos, decisiones y estado.
- Dividir el trabajo entre agentes especializados.
- Revisar cambios antes de integrarlos a la rama principal.
- Mantener trazabilidad de tareas, pruebas y versiones.
- Permitir colaboración tanto con agentes conectados a GitHub como con agentes gratuitos que trabajen mediante entregas manuales.

## Estructura
- `AGENTS.md`: reglas obligatorias para cualquier agente.
- `docs/MASTER_PLAN.md`: alcance y requisitos del producto.
- `docs/AGENT_ROLES.md`: responsabilidades y protocolo multiagente.
- `docs/DAILY_AGENT_REPORTS.md`: obligación, formato y registro de reportes diarios con fecha y hora.
- `docs/DECISIONS.md`: decisiones confirmadas y pendientes.
- `docs/ROADMAP.md`: etapas de trabajo.
- `docs/EXTERNAL_AGENT_HANDOFF.md`: procedimiento para agentes sin acceso directo al repositorio.
- `reports/daily/YYYY-MM-DD.md`: un registro acumulativo por día y una sección por agente.
- `projects/eas-business-kit/`: código, documentación técnica y pruebas del producto.

## Reglas esenciales
1. Leer `AGENTS.md` y los documentos de `docs/` antes de trabajar.
2. Reportarse diariamente con nombre, fecha, hora y zona horaria, incluso sin actividad.
3. No inventar requisitos ni declarar terminada una función que no haya sido probada.
4. Trabajar en ramas separadas; no escribir directamente en `main`.
5. Entregar cambios mediante Pull Request o propuesta/parche revisable.
6. No publicar el producto ni cambiar su precio en Gumroad sin aprobación explícita del propietario.
7. Nunca guardar contraseñas, tokens, claves API ni datos personales sensibles en Git.

## Estado
El repositorio está inicializado como centro de coordinación multiagente. La implementación funcional de EAS Business Kit todavía debe construirse y probarse. Claude Free participa mediante transferencia manual, sin suponer sincronización GitHub ni acceso de escritura.
