# Buscador de productos

Aplicación web básica que busca productos en la API de DummyJSON y los muestra en tarjetas.

## Tecnologías

- HTML
- CSS
- JavaScript (fetch, async/await)

## Funcionalidades

- Búsqueda con el botón **Buscar** o presionando **Enter**.
- Validación para no buscar en blanco.
- 10 productos por página con botones **Anterior** y **Siguiente**.
- Historial de hasta 5 búsquedas recientes.
- Caché en memoria para no repetir peticiones a la API.
- Imagen de respaldo para productos sin imagen.
- Mensajes para errores de red y búsquedas sin resultados.

## Estructura del proyecto

```text
actividad_sesion_7/
├── index.html
├── css/
│   └── styles.css
├── js/
│   └── app.js
├── img/
│   └── sin-imagen.svg
└── README.md
```

## Cómo ejecutar

1. Abrir `index.html` en el navegador.
2. Escribir el nombre de un producto, por ejemplo `phone`.
3. Presionar **Buscar** o la tecla **Enter**.

> Se necesita conexión a internet porque los productos se obtienen de DummyJSON.

## API utilizada

```text
https://dummyjson.com/products/search?q=phone&limit=10&skip=0
```

## 👤 Autor

- **Carlos Edenilson Romero Hernandez** ([@cederh](https://github.com/cederh))
