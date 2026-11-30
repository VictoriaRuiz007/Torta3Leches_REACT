import React from 'react'

import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import Header from '../../components/public/Header';
import Footer from '../../components/public/Footer';
import styles from './bdetalles.module.css';
import img1 from "../../assets/img/torta-gigante.jpg";
import img2 from "../../assets/img/decoracion-tortas.jpg";
const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8080/api';

const IMAGENES_RESPALDO = {
  1: img1,
  2: img2
};

export default function BlogDetalle() {
  const { idBlog: id } = useParams();
  const [blog, setBlog] = useState(null);
  const [cargando, setCargando] = useState(true);

  useEffect(() => {
    const cargarBlogDetalle = async () => {
      try {
        setCargando(true);
        const response = await fetch(`${API_URL}/blogs/${id}`);

        if (!response.ok) {
          setBlog(null);
          return;
        }

        const data = await response.json();
        setBlog(data);
      } catch (error) {
        console.error('Error al cargar el detalle del blog:', error);
        setBlog(null);
      } finally {
        setCargando(false);
      }
    };

    cargarBlogDetalle();
  }, [id]);

  const obtenerImagen = (item) => {
    if (item.imagen && (item.imagen.startsWith('http') || item.imagen.startsWith('/'))) {
      return item.imagen;
    }
    return IMAGENES_RESPALDO[item.id] || img1;
  };

  if (cargando) {
    return (
      <>
        <Header />
        <main className={styles['blog-detalle-main']}>
          <p>Cargando entrada...</p>
        </main>
        <Footer />
      </>
    );
  }

  // Si no se encuentra el artículo del blog
  if (!blog) {
    return (
      <>
        <Header />
        <main className={styles['blog-detalle-main']}>
          <div className={styles['blog-detalle-container']} style={{ padding: '40px', textAlign: 'center' }}>
            <h2 style={{ color: '#8B4513' }}>Blog no encontrado</h2>
            <Link to="/blogs" className={styles['btn-volver']} style={{ display: 'inline-block', marginTop: '15px' }}>
              ← Volver al blog
            </Link>
          </div>
        </main>
        <Footer />
      </>
    );
  }

  return (
    <>
      <Header />

      <main className={styles['blog-detalle-main']}>
        <div className={styles['blog-detalle-container']}>
          <div className={styles['blog-detalle-imagen']}>
            <img
              src={obtenerImagen(blog)}
              alt={blog.titulo}
              onError={(e) => {
                e.target.onerror = null;
                e.target.src = 'https://via.placeholder.com/800x400?text=Sin+Imagen';
              }}
            />
          </div>

          <div className={styles['blog-detalle-contenido']}>
            <h1 className={styles['blog-detalle-titulo']}>{blog.titulo}</h1>
            
            <p className={styles['blog-detalle-descripcion']}>
              {blog.descripcionLarga || blog.contenido || blog.descripcionCorta}
            </p>

            <Link to="/blogs" className={styles['btn-volver']}>
              ← Volver al blog
            </Link>
          </div>
        </div>
      </main>

      <Footer />
    </>
  );
}