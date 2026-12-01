import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Header from '../../components/public/Header';
import Footer from '../../components/public/Footer';
import styles from "./login.module.css";

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8080/api';

const DOMINIOS_PERMITIDOS = ["@duoc.cl", "@profesor.duoc.cl", "@gmail.com"];

export default function IniciarSesion() {
  const navigate = useNavigate();

  // Estados de los campos del formulario
  const [formData, setFormData] = useState({
    email: '',
    password: ''
  });

  // Estados de los mensajes de error
  const [errors, setErrors] = useState({
    email: '',
    password: ''
  });

  const [enviando, setEnviando] = useState(false);

  // Funciones de validación individuales
  const validarEmail = (value) => {
    const email = value.trim().toLowerCase();
    if (!email) {
      return "El correo es obligatorio";
    }
    const dominioValido = DOMINIOS_PERMITIDOS.some((d) => email.endsWith(d));
    if (!dominioValido) {
      return "Solo se aceptan correos @duoc.cl, @profesor.duoc.cl o @gmail.com";
    }
    return "";
  };

  const validarPassword = (value) => {
    if (!value) {
      return "La contraseña es obligatoria";
    }
    if (value.length < 4 || value.length > 10) {
      return "Entre 4 y 10 caracteres";
    }
    return "";
  };

  // Manejador de cambio en los inputs
  const handleChange = (e) => {
    const { name, value } = e.target;

    const nextFormData = { ...formData, [name]: value };
    setFormData(nextFormData);

    const emailErr = name === 'email' ? validarEmail(value) : errors.email;
    const passErr = name === 'password' ? validarPassword(value) : errors.password;

    setErrors({
      email: emailErr,
      password: passErr
    });
  };

  // Determinar si el formulario es válido para habilitar/deshabilitar el botón
  const isEmailValid = formData.email !== '' && validarEmail(formData.email) === '';
  const isPasswordValid = formData.password !== '' && validarPassword(formData.password) === '';
  const isFormValid = isEmailValid && isPasswordValid;

  // Manejador del envío del formulario
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!isFormValid || enviando) return;

    const payload = {
      correo: formData.email.trim().toLowerCase(),
      password: formData.password
    };

    try {
      setEnviando(true);
      const response = await fetch(`${API_URL}/usuarios/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(payload)
      });

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        setErrors((prev) => ({
          ...prev,
          password: `❌ ${data.mensaje || 'Correo o contraseña incorrectos.'}`
        }));
        return;
      }

      const tokenRecibido = data.token || data.jwt || data.accessToken || "";
      // Estructurar el objeto de usuario activo con respuesta de Spring Boot
      const usuario = {
        run: data.run || "",
        nombre: data.nombre || "",
        apellidos: data.apellidos || "",
        correo: data.correo,
        tipoUsuario: data.tipoUsuario || "cliente",
        rol: data.tipoUsuario || "cliente",
        region: data.region || "",
        comuna: data.comuna || "",
        direccion: data.direccion || "",
        fechaIngreso: new Date().toISOString()
      };
      if (tokenRecibido) {
        localStorage.setItem('token', tokenRecibido);
      } else {
        console.warn("El backend no devolvió token en el JSON:", data);
      }
      localStorage.setItem("usuarioLogueado", JSON.stringify(usuario));

      alert("¡Inicio de sesión exitoso! Bienvenido " + (usuario.nombre || "a PokéComelones"));

      navigate("/");
    } catch (error) {
      console.error('Error al iniciar sesión:', error);
      alert('No se pudo conectar con el servidor. Verifica que el backend esté activo.');
    } finally {
      setEnviando(false);
    }
  };

  // Clases dinámicas para bordes según validación
  const getFieldClass = (fieldName) => {
    if (!formData[fieldName]) return "";
    return errors[fieldName] ? styles.invalido : styles.valido;
  };

  return (
    <>
      <Header />
      <main className={styles['login-main']}>
        <div className={styles['login-container']}>
          <h2 className={styles['login-titulo']}>Inicio de Sesión</h2>
          <p className={styles['login-subtitulo']}>¡Bienvenido de vuelta a PokéComelones!</p>

          <form id="loginForm" noValidate onSubmit={handleSubmit}>
            <div className={styles['form-group']}>
              <label htmlFor="email">Correo Electrónico:</label>
              <input
                type="email"
                id="email"
                name="email"
                maxLength="100"
                placeholder="ejemplo@duoc.cl"
                value={formData.email}
                onChange={handleChange}
                className={getFieldClass('email')}
                required
              />
              <small id="emailError" className={styles['error-msg']}>
                {errors.email}
              </small>
            </div>

            <div className={styles['form-group']}>
              <label htmlFor="password">Contraseña:</label>
              <input
                type="password"
                id="password"
                name="password"
                placeholder="Entre 4 y 10 caracteres"
                value={formData.password}
                onChange={handleChange}
                className={getFieldClass('password')}
                required
              />
              <small id="passwordError" className={styles['error-msg']}>
                {errors.password}
              </small>
            </div>

            <button
              type="submit"
              id="submitBtn"
              className={styles['btn-img']}
              disabled={!isFormValid || enviando}
            >
              {enviando ? 'Ingresando...' : 'Ingresar'}
            </button>
          </form>

          <p className={styles['login-link']}>
            ¿No tienes cuenta? <Link to="/registro">Regístrate aquí</Link>
          </p>
        </div>
      </main>
      <Footer />
    </>
  );
}