import React from 'react'
import {useState, useEffect} from 'react';
import { Link } from 'react-router-dom';
import Header from '../../components/public/Header';
import Footer from '../../components/public/Footer';
import styles from './blogs.module.css';
import img1 from "../../assets/img/torta-gigante.jpg";
import img2 from "../../assets/img/decoracion-tortas.jpg";

const API_URL=import.meta.env.VITE_API_URL || 'http://localhost:8080/api'

const IMAGENES_RESPALDO = {
  1: img1,
  2: img2
}

export default function Blogs() {
  const [blogs, setBlogs] = useState([]);
  const [cargando, setCargando] = useState(true);

  useEffect(() => {
    const cargarBlogs = async () => {
      try {
        const response = await fetch(`${API_URL}/blogs`);
        if (!response.ok) throw new Error('Error al obtener los blogs');
        const data = await response.json();
        setBlogs(data);
      } catch (error) {
        console.error('Error al cargar blogs:', error);
      } finally {
        setCargando(false);
      }
    };

    cargarBlogs();
  }, []);

  const obtenerImagen = (blog) => {
    if (blog.imagen && (blog.imagen.startsWith('http') || blog.imagen.startsWith('/'))) {
      return blog.imagen;
    }
    return IMAGENES_RESPALDO[blog.id] || img1;
  };
  return (
      <>
      <Header />

      <main className={styles['blogs-main']}>
        <div className={styles['blogs-container']}>
          <h2 className={styles['blogs-titulo']}>Nuestro Blog</h2>
          <p className={styles['blogs-subtitulo']}>
            Noticias, recetas y consejos de repostería
          </p>

          <section id={styles['lista-blogs']}>
            {cargando ? (
              <p style={{ textAlign: 'center', width: '100%' }}>Cargando artículos...</p>
            ) : blogs.length === 0 ? (
              <p style={{ textAlign: 'center', width: '100%' }}>No hay artículos publicados aún.</p>
            ) : (
              blogs.map((blog) => (
                <article key={blog.id} className={styles['blog-card']}>
                  <img
                    src={obtenerImagen(blog)}
                    alt={blog.titulo}
                    onError={(e) => {
                      e.target.onerror = null;
                      e.target.src = 'https://via.placeholder.com/350x200?text=Sin+Imagen';
                    }}
                  />
                  <h3>{blog.titulo}</h3>
                  <p>{blog.descripcionCorta || blog.resumen || blog.contenido}</p>
                  <Link
                    to={`/blogs-detalles/${blog.id}`}
                    className={styles['btn-ver-blog']}
                  >
                    Leer más
                  </Link>
                </article>
              ))
            )}
          </section>
        </div>
      </main>

      <Footer />
    </>
  );
}