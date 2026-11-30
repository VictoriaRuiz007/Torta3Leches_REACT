import styles from "./inicio.module.css";
import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Header from '../../components/public/Header';
import Footer from '../../components/public/Footer';
import img1 from '../../assets/img/torta-chocolate.jpg';
import img2 from "../../assets/img/torta-frutas.jpg";
import img3 from "../../assets/img/torta-vainilla.jpg";
import img4 from "../../assets/img/torta-manjar.webp";
import img5 from "../../assets/img/mousse-chocolate.jpg";
import img6 from "../../assets/img/tiramisu.jpg";
import img7 from "../../assets/img/torta-naranja.jpg";
import img8 from "../../assets/img/cheesecake.avif";
import img9 from "../../assets/img/empanada-manzana.jpg";
import img10 from "../../assets/img/tarta-santiago.jpg";
import img11 from "../../assets/img/brownie.jpg";
import img12 from  "../../assets/img/pan.jpg";
import img13 from "../../assets/img/tortav-chocolate.jpg";
import img14 from "../../assets/img/galletav-avena.jpg";
import img15 from "../../assets/img/torta-cumpleanios.jpg";
import img16 from "../../assets/img/torta-boda.jpg";

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8080/api';

const IMAGENES_POR_CODIGO = {
  TC001: img1,
  TC002: img2,
  TT001: img3,
  TT002: img4,
  PI001: img5,
  PI002: img6,
  PSA001: img7,
  PSA002: img8,
  PT001: img9,
  PT002: img10,
  PG001: img11,
  PG002: img12,
  PV001: img13,
  PV002: img14,
  TE001: img15,
  TE002: img16
};

const CATEGORIAS = [
  { label: "Todos", value: "Todos" },
  { label: "Tortas Cuadradas", value: "Tortas Cuadradas" },
  { label: "Tortas Circulares", value: "Tortas Circulares" },
  { label: "Postres Individuales", value: "Postres Individuales" },
  { label: "Sin Azúcar", value: "Productos Sin Azúcar" },
  { label: "Tradicional", value: "Pastelería Tradicional" },
  { label: "Sin Glúten", value: "Productos Sin Gluten" },
  { label: "Veganos", value: "Productos Vegana" },
  { label: "Especiales", value: "Tortas Especiales" }
];

const normalizarTexto = (str) =>
  (str || '')
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/veganos?/g, "vegan")
    .trim();

export default function Inicio() {
  const navigate = useNavigate();
  const [productos, setProductos] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [categoriaSeleccionada, setCategoriaSeleccionada] = useState("Todos");
  const [usuario, setUsuario] = useState(null);

  useEffect(() => {
    const cargarProductos = async () => {
      try {
        setCargando(true);
        const response = await fetch(`${API_URL}/productos`);
        if (!response.ok) throw new Error('Error al obtener productos');
        const data = await response.json();
        setProductos(data);
      } catch (error) {
        console.error('Error al cargar productos:', error);
      } finally {
        setCargando(false);
      }
    };

    cargarProductos();

    const storedUsuario = JSON.parse(localStorage.getItem('usuarioLogueado'));
    if (storedUsuario) {
      setUsuario(storedUsuario);
    }
  }, []);

  const obtenerImagen = (producto) => {
    if (producto.imagen && (producto.imagen.startsWith('http') || producto.imagen.startsWith('/'))) {
      return producto.imagen;
    }
    return IMAGENES_POR_CODIGO[producto.codigo] || img1;
  };

  const productosFiltrados = categoriaSeleccionada === "Todos"
    ? productos
    : productos.filter(
        (p) => normalizarTexto(p.categoria) === normalizarTexto(categoriaSeleccionada)
      );

  const verDetalle = (id) => {
    navigate(`/detalle-producto/${id}`);
  };

  const agregarAlCarrito = (producto) => {
    if (!producto || producto.stock <= 0) return;

    let carrito = JSON.parse(localStorage.getItem("carrito")) || [];
    const productoExistente = carrito.find((item) => item.id === producto.id);

    if (productoExistente) {
      if (productoExistente.cantidad + 1 > producto.stock) {
        alert(`Solo quedan ${producto.stock} unidades disponibles de ${producto.nombre}.`);
        return;
      }
      productoExistente.cantidad += 1;
    } else {
      carrito.push({ ...producto, cantidad: 1 });
    }

    localStorage.setItem("carrito", JSON.stringify(carrito));
    alert(`✅ ${producto.nombre} añadido al carrito`);
  };

  return (
    <>
      <Header usuario={usuario} />

      <main className={styles.main}>
        <div style={{ textAlign: 'center', marginBottom: '30px', width: '100%' }}>
          <h2 style={{ fontFamily: "'Pacifico', cursive", color: '#8B4513', fontSize: '36px' }}>
            Nuestros Productos
          </h2>
          <p style={{ color: '#5D4037', fontFamily: "'Lato', sans-serif" }}>
            Descubre los sabores más dulces de nuestra pastelería
          </p>
        </div>

        <div className={styles['btns-filtros']} id="filtro-categorias">
          {CATEGORIAS.map((cat) => (
            <button
              key={cat.value}
              className={`${styles['btn-filtro']} ${categoriaSeleccionada === cat.value ? 'active' : ''}`}
              onClick={() => setCategoriaSeleccionada(cat.value)}
            >
              {cat.label}
            </button>
          ))}
        </div>

        <section className={styles['recursos-multimedia']}>
          {cargando ? (
            <p style={{ textAlign: 'center', width: '100%' }}>Cargando productos...</p>
          ) : productosFiltrados.length === 0 ? (
            <p style={{ textAlign: 'center', width: '100%' }}>No hay productos disponibles en esta categoría.</p>
          ) : (
            productosFiltrados.map((producto) => {
              const esStockCritico =
                producto.stockCritico != null && producto.stock <= producto.stockCritico;
              const sinStock = !producto.stock || producto.stock <= 0;

              return (
                <div
                  key={producto.id}
                  className={`${styles.producto} ${esStockCritico ? styles['stock-critico'] : ''}`}
                >
                  <img
                    src={obtenerImagen(producto)}
                    alt={producto.nombre}
                    onError={(e) => {
                      e.target.onerror = null;
                      e.target.src = 'https://via.placeholder.com/280x200?text=Sin+Imagen';
                    }}
                  />
                  <h3>{producto.nombre}</h3>
                  <small>${producto.precio ? producto.precio.toLocaleString('es-CL') : 0}</small>
                  <p style={{ fontSize: '14px', color: '#5D4037', margin: '5px 0' }}>
                    📦 Stock: {producto.stock} unidades
                  </p>
                  <div className={styles['contenedor-btn']}>
                    <button className={styles.btnVer} onClick={() => verDetalle(producto.id)}>
                      Ver
                    </button>
                    <button
                      className={styles.btnComprar}
                      onClick={() => agregarAlCarrito(producto)}
                      disabled={sinStock}
                      style={sinStock ? { backgroundColor: '#9E9E9E', cursor: 'not-allowed' } : undefined}
                    >
                      {sinStock ? 'Agotado' : 'Comprar'}
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </section>
      </main>

      <Footer />
    </>
  );
}