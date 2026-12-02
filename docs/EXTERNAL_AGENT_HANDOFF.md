# Colaboración con agentes externos sin conexión GitHub

Este procedimiento permite usar planes gratuitos de asistentes como Claude Free sin pagar por Claude Code, sincronización de repositorio o conectores que no estén disponibles en la cuenta.

## Paquete de contexto mínimo

Para cada tarea, comparte solo los archivos necesarios:
1. `AGENTS.md`
2. `docs/MASTER_PLAN.md`
3. `docs/DECISIONS.md`
4. `docs/AGENT_ROLES.md`
5. El archivo técnico o de código directamente relacionado con la tarea.

Añade `docs/ROADMAP.md` cuando la tarea afecte a prioridades o dependencias.

Descarga los archivos Markdown desde GitHub o copia su contenido en el chat. Si el asistente permite adjuntar archivos, puedes adjuntar los documentos. Para repositorios privados no compartas enlaces que contengan credenciales ni cambies el repositorio a público para facilitar el acceso.

## Prompt inicial recomendado

> Vas a colaborar en EAS Business Kit 1.0 como agente externo. Lee las instrucciones y documentos adjuntos. Respeta las decisiones confirmadas, diferencia hechos de propuestas y no supongas que tienes acceso al repositorio. Tu tarea es: [DESCRIBIR TAREA]. Devuelve un análisis o una propuesta concreta. Si produces código, indica rutas, archivos completos o un parche unificado, dependencias, pruebas y limitaciones. No declares que has modificado GitHub ni que has ejecutado pruebas que no hayas ejecutado.

## Entrega de código

Pide al agente que:
- entregue el archivo completo cuando sea pequeño, o un diff/patch claro cuando sea más conveniente;
- enumere los archivos nuevos, modificados y eliminados;
- explique cómo aplicar los cambios;
- añada pruebas o indique qué pruebas faltan;
- no incluya tokens, claves, contraseñas ni datos privados.

El coordinador revisa el resultado, compara los cambios con la versión actual del repositorio, ejecuta las pruebas y solo entonces los incorpora mediante un commit o Pull Request.

## Entrega de análisis

Para auditorías o investigación, pide:
- hallazgos ordenados por gravedad;
- evidencia o referencias verificables;
- impacto en requisitos ya confirmados;
- recomendaciones priorizadas;
- preguntas bloqueantes, si las hay.

No integres automáticamente una sugerencia solo porque la produjo otro modelo. El coordinador y el propietario verifican su precisión.

## Límites importantes

- El chat gratuito puede tener límites de uso y tamaño de contexto.
- Una importación de repositorio puede ser una instantánea y quedar desactualizada.
- Sin un conector o agente de programación habilitado, el asistente no puede escribir directamente en GitHub.
- Nunca publiques credenciales o un repositorio privado para evitar estos límites.
