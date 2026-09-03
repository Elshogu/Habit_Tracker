Contratos de los documentos de Mongo.

Viven en `shared` y no dentro de cada feature porque son el equivalente a los
`database/*.sql` de la plantilla de web_tickets: describen la forma de la base,
que varias features leen. La lógica sí se queda en su feature; aquí sólo hay
interfaces.
