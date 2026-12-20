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
- `docs/DECISIONS.md`: decisiones confirmadas y pendientes.
- `docs/ROADMAP.md`: etapas de trabajo.
- `docs/EXTERNAL_AGENT_HANDOFF.md`: procedimiento para agentes sin acceso directo al repositorio.
- `projects/eas-business-kit/`: código, documentación técnica y pruebas del producto.

## Reglas esenciales
1. Leer `AGENTS.md` y los documentos de `docs/` antes de trabajar.
2. No inventar requisitos ni declarar terminada una función que no haya sido probada.
3. Trabajar en ramas separadas; no escribir directamente en `main`.
4. Entregar cambios mediante Pull Request o propuesta/parche revisable.
5. No publicar el producto ni cambiar su precio en Gumroad sin aprobación explícita del propietario.
6. Nunca guardar contraseñas, tokens, claves API ni datos personales sensibles en Git.

## Estado
El repositorio está inicializado como centro de coordinación multiagente. La implementación funcional de EAS Business Kit todavía debe construirse y probarse. Claude Free participa mediante transferencia manual, sin suponer sincronización GitHub ni acceso de escritura.

