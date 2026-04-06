import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import './Pages.css';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:3001';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const response = await axios.post(`${API_BASE}/api/login`, {
        email,
        password
      });
      
      // Guardar información del usuario
      localStorage.setItem('cc_user', JSON.stringify(response.data.user));

      // Despachar evento personalizado para que el Navbar se actualice al instante
      window.dispatchEvent(new Event('storage'));

      // Redirigir a Novedades con un estado para mostrar la notificación verde
      navigate('/novedades', { state: { loginSuccess: true } });
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.error || 'Error al iniciar sesión. Verifica tus credenciales o el servidor.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page-container center-content">
      <div className="auth-card">
        <h2>Iniciar Sesión</h2>

        {error && <div style={{ color: '#ff6b6b', marginBottom: '1rem', textAlign: 'center' }}>{error}</div>}

        <form onSubmit={handleLogin}>
          <div className="form-group">
            <label>Email</label>
            <input 
              type="email" 
              placeholder="tu@email.com" 
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required 
            />
          </div>
          <div className="form-group">
            <label>Contraseña</label>
            <input 
              type="password" 
              placeholder="********" 
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required 
            />
          </div>
          <button type="submit" className="btn btn-primary full-width" disabled={loading}>
            {loading ? 'Iniciando...' : 'Entrar'}
          </button>
        </form>
      </div>
    </div>
  );
}
