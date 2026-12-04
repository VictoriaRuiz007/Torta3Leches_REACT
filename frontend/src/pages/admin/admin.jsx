import React from 'react'
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import AdminHeader from '../../components/admin/AdminHeader';
import AdminFooter from '../../components/admin/AdminFooter';
import {getToken, getDatosUsuario} from '../../auth/auth';
import styles from '../../styles/adminGlobal.module.css';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8080/api'

export default function Admin() {
    const navigate = useNavigate();

    const [adminUser, setAdminUser] = useState({
        nombre: 'Administrador',
        correo: 'admin@duoc.cl'
    });

    const [stats, setStats] = useState({
        totalProductos: 0,
        totalUsuarios: 0,
        totalPedidos: 0
    });

    const [cargando, setCargando] = useState(true);

    useEffect(() => {
        // 1. Verificar acceso de administrador
        const datosToken = getDatosUsuario();
        const usuarioGuardado = JSON.parse(localStorage.getItem('usuarioLogueado') || 'null');

        setAdminUser({
            nombre: datosToken?.nombre || usuarioGuardado?.nombre || 'Administrador',
            correo: datosToken?.sub || datosToken?.correo || usuarioGuardado?.correo || 'admin@duoc.cl'
        });

        // 2. Cargar o inicializar Productos
       const cargarEstadisticas = async () => {
            const token = getToken();
            const headersPrivados = {
                'Content-Type': 'application/json',
                Authorization: `Bearer ${token}`
            };

            try {
                const [resProductos, resUsuarios, resPedidos] = await Promise.all([
                    fetch(`${API_URL}/productos`), // Endpoint público
                    fetch(`${API_URL}/usuarios`, { headers: headersPrivados }), // Endpoint privado
                    fetch(`${API_URL}/pedidos`, { headers: headersPrivados })   // Endpoint privado
                ]);

                const productos = resProductos.ok ? await resProductos.json() : [];
                const usuarios = resUsuarios.ok ? await resUsuarios.json() : [];
                const pedidos = resPedidos.ok ? await resPedidos.json() : [];

                setStats({
                    totalProductos: productos.length,
                    totalUsuarios: usuarios.length,
                    totalPedidos: pedidos.length
                });
            } catch (error) {
                console.error('Error al cargar estadísticas del dashboard:', error);
            } finally {
                setCargando(false);
            }
        };

        cargarEstadisticas();
    }, []);
    
    return (
       <>
            <AdminHeader />
            <main className={styles['admin-main']}>
                <header className={styles['admin-header']}>
                    <h1>
                        Bienvenido, <span>{adminUser.nombre}</span>
                    </h1>
                    <div className={styles['admin-user']}>
                        <span>{adminUser.correo}</span>
                    </div>
                </header>

                <section className={styles['admin-dashboard']}>
                    <div className={styles['dashboard-cards']}>
                        <div className={styles['card-stat']}>
                            <h3>📦 Productos</h3>
                            <p>{cargando ? '...' : stats.totalProductos}</p>
                        </div>

                        <div className={styles['card-stat']}>
                            <h3>👤 Usuarios</h3>
                            <p>{cargando ? '...' : stats.totalUsuarios}</p>
                        </div>

                        <div className={styles['card-stat']}>
                            <h3>🛒 Pedidos</h3>
                            <p>{cargando ? '...' : stats.totalPedidos}</p>
                        </div>
                    </div>

                    <div className={styles['dashboard-welcome']}>
                        <h2>Panel de Control</h2>
                        <p>Desde aquí puedes gestionar los productos y usuarios de la pastelería.</p>
                        <p>Usa el menú lateral para navegar.</p>
                    </div>
                </section>
            </main>
            <AdminFooter />
        </>
    );
}
