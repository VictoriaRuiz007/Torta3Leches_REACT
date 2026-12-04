import React from 'react'
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Header from '../../components/public/Header';
import Footer from '../../components/public/Footer';
import {estaLogueado, getToken, getDatosUsuario} from '../../auth/auth';
import styles from './carrito.module.css';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8080/api';

export default function Carrito() {
  const navigate = useNavigate();
  const [carrito, setCarrito] = useState([]);
  const [procesando, setProcesando] = useState(false);

  useEffect(() => {
    const carritoGuardado = JSON.parse(localStorage.getItem('carrito')) || [];
    setCarrito(carritoGuardado);
  }, []);

  const guardarCarrito = (nuevoCarrito) => {
    setCarrito(nuevoCarrito);
    localStorage.setItem('carrito', JSON.stringify(nuevoCarrito));
  };

  const cambiarCantidad = (index, delta) => {
    const nuevoCarrito = [...carrito];
    nuevoCarrito[index].cantidad += delta;

    if (nuevoCarrito[index].cantidad <= 0) {
      nuevoCarrito.splice(index, 1);
    }

    guardarCarrito(nuevoCarrito);
  };

  const eliminarProducto = (index) => {
    const nuevoCarrito = carrito.filter((_, i) => i !== index);
    guardarCarrito(nuevoCarrito);
  };

  const vaciarCarrito = () => {
    if (window.confirm('¿Estás seguro de que quieres vaciar el carrito?')) {
      guardarCarrito([]);
    }
  };

  const finalizarCompra = async () => {
    if (procesando) return;

    if (carrito.length === 0) {
      alert('Tu carrito está vacío. ¡Agrega productos primero!');
      return;
    }

    if (!estaLogueado()) {
      alert('Debes iniciar sesión para finalizar tu compra.');
      navigate('/iniciar-sesion');
      return;
    }

    // 2. Extraer el RUN del usuario desde el payload del JWT (con respaldo en localStorage)
    const datosToken = getDatosUsuario();
    const usuarioGuardado = JSON.parse(localStorage.getItem('usuarioLogueado') || 'null');
    const usuarioRun = datosToken?.run || usuarioGuardado?.run;

    if (!usuarioRun) {
      alert('No se pudo identificar tu RUN de usuario. Inicia sesión nuevamente.');
      navigate('/iniciar-sesion');
      return;
    }

    const payload = {
      usuarioRun,
      items: carrito.map((item) => ({
        productoId: item.id,
        cantidad: item.cantidad
      }))
    };

    try {
      setProcesando(true);
      const response = await fetch(`${API_URL}/pedidos`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${getToken()}`
        },
        body: JSON.stringify(payload)
      });

      const text = await response.text();
      const data = text ? JSON.parse(text) : {};

      if (!response.ok) {
        throw new Error(data.mensaje || `Error ${response.status}: No se pudo procesar el pedido.`);
      }

      alert(`¡Gracias por tu compra! 🍰\nTu pedido #${data.id || ''} ha sido procesado.`);
      guardarCarrito([]);
      navigate('/');
    } catch (error) {
      alert(error.message);
    } finally {
      setProcesando(false);
    }
  };

  const totalGeneral = carrito.reduce(
    (acc, item) => acc + item.precio * item.cantidad,
    0
  );

  return (
    <>
      <Header />

      <main className={styles.carritoMain}>
        <h2 className={styles.carritoTitulo}>Tu Carrito de Compras 🛒</h2>

        <div className={styles.carritoContainer}>
          <div className={styles.tablaWrapper}>
            <table className={styles.tablaCarrito}>
              <thead>
                <tr>
                  <th>Producto</th>
                  <th>Precio</th>
                  <th>Cantidad</th>
                  <th>Subtotal</th>
                  <th>Acción</th>
                </tr>
              </thead>
              <tbody>
                {carrito.length === 0 ? (
                  <tr>
                    <td colSpan="5" className={styles.carritoVacio}>
                      Tu carrito está vacío 🍰
                    </td>
                  </tr>
                ) : (
                  carrito.map((item, index) => {
                    const subtotal = item.precio * item.cantidad;
                    return (
                      <tr key={item.id || index}>
                        <td className={styles.nombreProducto}>{item.nombre}</td>
                        <td>${item.precio ? item.precio.toLocaleString('es-CL') : 0}</td>
                        <td>
                          <button
                            onClick={() => cambiarCantidad(index, -1)}
                            className={styles.btnCantidad}
                            style={{ marginRight: '8px' }}
                            disabled={procesando}
                          >
                            -
                          </button>
                          {item.cantidad}
                          <button
                            onClick={() => cambiarCantidad(index, 1)}
                            className={styles.btnCantidad}
                            style={{ marginLeft: '8px' }}
                            disabled={procesando}
                          >
                            +
                          </button>
                        </td>
                        <td className={styles.subtotalProducto}>
                          ${subtotal.toLocaleString('es-CL')}
                        </td>
                        <td>
                          <button
                            onClick={() => eliminarProducto(index)}
                            className={styles.btnEliminar}
                            disabled={procesando}
                          >
                            Eliminar
                          </button>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>

          <div className={styles.resumenContainer}>
            <h3 className={styles.totalTexto}>
              Total: <span>${totalGeneral.toLocaleString('es-CL')}</span>
            </h3>
            <div className={styles.accionesBox}>
              <button
                className={`${styles.btnAccion} ${styles.btnVaciar}`}
                onClick={vaciarCarrito}
                disabled={procesando}
              >
                🗑️ Vaciar Carrito
              </button>
              <button
                className={`${styles.btnAccion} ${styles.btnComprar}`}
                onClick={finalizarCompra}
                disabled={procesando}
              >
                {procesando ? 'Procesando...' : '💳 Finalizar Compra'}
              </button>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </>
  );
}