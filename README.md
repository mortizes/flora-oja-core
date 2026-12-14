# Flora del Valle Alto del Oja · búsqueda y mapas

Esta primera edición pública reúne tres módulos de la aplicación [Flora del Valle Alto del Oja](https://vallealtooja.es/). Permiten buscar plantas por nombres comunes, científicos y sinónimos, ordenar las coincidencias y trabajar con puntos y polígonos. El desarrollo de la plataforma y el origen del catálogo se describen en [la web del proyecto](https://vallealtooja.es/proyecto).

## Probarlo

Con Node.js 22.18 o posterior, desde la raíz del repositorio:

```sh
node demo.mjs roble
node --test test/core.test.mjs
```

La primera orden busca entre tres especies de ejemplo y muestra `Quercus pyrenaica · Rebollo`. Ambos comandos funcionan en local y sin instalar dependencias.

## Alcance

Este repositorio contiene el código de búsqueda y cálculo geográfico, un ejemplo y sus pruebas. El catálogo completo se consulta en la web. Las fotografías, observaciones de campo y herramientas de administración pertenecen al proyecto original y quedan fuera de esta distribución.
