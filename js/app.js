const API_URL = "https://dummyjson.com/products/search";
const LIMIT = 10;
const MAX_TERMINOS = 5;
const IMAGEN_RESPALDO = "img/sin-imagen.svg";

let terms = [];
let cache = {};
let currentTerm = "";
let currentSkip = 0;
let totalProducts = 0;

const formBusqueda = document.getElementById("formBusqueda");
const inputBusqueda = document.getElementById("inputBusqueda");
const btnBuscar = document.getElementById("btnBuscar");
const contenedorTerminos = document.getElementById("terms");
const mensaje = document.getElementById("mensaje");
const contenedorProductos = document.getElementById("productos");
const contenedorPaginacion = document.getElementById("paginacion");
const btnAnterior = document.getElementById("btnAnterior");
const btnSiguiente = document.getElementById("btnSiguiente");
const infoPagina = document.getElementById("infoPagina");

function normalizar(texto) {
    return texto.trim().toLowerCase();
}

function mostrarMensaje(texto, tipo) {
    mensaje.textContent = texto;
    mensaje.className = tipo;
}

function mostrarTerminos() {
    contenedorTerminos.innerHTML = "";

    terms.forEach(function (term) {
        const boton = document.createElement("button");
        boton.type = "button";
        boton.className = "termino";
        boton.textContent = term;
        boton.addEventListener("click", function () {
            buscar(term, 0);
        });
        contenedorTerminos.appendChild(boton);
    });
}

function agregarTermino(term) {
    if (terms.indexOf(term) !== -1) {
        return;
    }

    terms.unshift(term);

    if (terms.length > MAX_TERMINOS) {
        terms.pop();
    }

    mostrarTerminos();
}

function crearTarjeta(producto) {
    const tarjeta = document.createElement("div");
    tarjeta.className = "tarjeta";

    const imagen = document.createElement("img");
    imagen.src = producto.image;
    imagen.alt = producto.title;

    let cambioImagen = false;
    imagen.addEventListener("error", function () {
        if (!cambioImagen) {
            cambioImagen = true;
            imagen.src = IMAGEN_RESPALDO;
        }
    });

    const titulo = document.createElement("h3");
    titulo.textContent = producto.title;

    const categoria = document.createElement("p");
    categoria.textContent = "Categoría: " + producto.category;

    const precio = document.createElement("p");
    precio.textContent = "Precio: $" + producto.price.toFixed(2);

    const stock = document.createElement("p");
    stock.textContent = "Stock: " + producto.stock;

    tarjeta.appendChild(imagen);
    tarjeta.appendChild(titulo);
    tarjeta.appendChild(categoria);
    tarjeta.appendChild(precio);
    tarjeta.appendChild(stock);

    return tarjeta;
}

function mostrarProductos(productos) {
    contenedorProductos.innerHTML = "";

    productos.forEach(function (producto) {
        contenedorProductos.appendChild(crearTarjeta(producto));
    });
}

function actualizarPaginacion() {
    if (totalProducts === 0) {
        contenedorPaginacion.style.display = "none";
        infoPagina.textContent = "";
        return;
    }

    contenedorPaginacion.style.display = "flex";

    const paginaActual = Math.floor(currentSkip / LIMIT) + 1;
    const totalPaginas = Math.ceil(totalProducts / LIMIT);

    infoPagina.textContent = "Página " + paginaActual + " de " + totalPaginas;
    btnAnterior.disabled = currentSkip === 0;
    btnSiguiente.disabled = currentSkip + LIMIT >= totalProducts;
}

function guardarEnCache(term, skip, productos, total) {
    if (!cache[term]) {
        cache[term] = { total: total, paginas: {} };
    }

    cache[term].total = total;
    cache[term].paginas[skip] = productos;
}

async function buscar(termino, skip) {
    termino = normalizar(termino);

    if (termino === "") {
        mostrarMensaje("Escribe el nombre de un producto antes de buscar.", "error");
        return;
    }

    currentTerm = termino;
    currentSkip = skip;
    inputBusqueda.value = termino;

    const productosEnCache = cache[termino] ? cache[termino].paginas[skip] : null;

    if (productosEnCache) {
        totalProducts = cache[termino].total;
        mostrarProductos(productosEnCache);
        actualizarPaginacion();

        if (productosEnCache.length === 0) {
            mostrarMensaje('No se encontraron productos para "' + termino + '".', "error");
        } else {
            mostrarMensaje('Resultados para "' + termino + '" obtenidos desde la caché.', "exito");
        }
        return;
    }

    btnBuscar.disabled = true;
    btnAnterior.disabled = true;
    btnSiguiente.disabled = true;
    mostrarMensaje("Buscando productos...", "info");

    try {
        const url = API_URL + "?q=" + encodeURIComponent(termino) +
            "&limit=" + LIMIT + "&skip=" + skip;

        const respuesta = await fetch(url);

        if (!respuesta.ok) {
            throw new Error("No se pudo conectar con la API.");
        }

        const datos = await respuesta.json();

        // Conservar solamente los 6 campos solicitados
        const productos = datos.products.map(function (producto) {
            return {
                id: producto.id,
                title: producto.title,
                category: producto.category,
                price: producto.price,
                stock: producto.stock,
                image: producto.images && producto.images.length > 0
                    ? producto.images[0]
                    : IMAGEN_RESPALDO
            };
        });

        totalProducts = datos.total;
        guardarEnCache(termino, skip, productos, totalProducts);

        if (skip === 0) {
            agregarTermino(termino);
        }

        mostrarProductos(productos);
        actualizarPaginacion();

        if (productos.length === 0) {
            mostrarMensaje('No se encontraron productos para "' + termino + '".', "error");
        } else {
            mostrarMensaje('Se encontraron ' + totalProducts + ' productos para "' + termino + '".', "exito");
        }
    } catch (error) {
        totalProducts = 0;
        currentSkip = 0;
        mostrarProductos([]);
        actualizarPaginacion();
        mostrarMensaje("Error: " + error.message, "error");
    } finally {
        btnBuscar.disabled = false;
        actualizarPaginacion();
    }
}

formBusqueda.addEventListener("submit", function (event) {
    event.preventDefault();

    const termino = normalizar(inputBusqueda.value);

    if (termino === "") {
        mostrarMensaje("Escribe el nombre de un producto antes de buscar.", "error");
        return;
    }

    buscar(termino, 0);
});

btnAnterior.addEventListener("click", function () {
    if (currentSkip > 0) {
        buscar(currentTerm, currentSkip - LIMIT);
    }
});

btnSiguiente.addEventListener("click", function () {
    if (currentSkip + LIMIT < totalProducts) {
        buscar(currentTerm, currentSkip + LIMIT);
    }
});

actualizarPaginacion();
