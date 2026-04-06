import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import './Pages.css';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:3001';

export default function Register() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [username, setUsername] = useState('');
  const [profilePic, setProfilePic] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const navigate = useNavigate();

  const handleRegister = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (password !== confirmPassword) {
      setError("Las contraseñas no coinciden");
      return;
    }

    setLoading(true);
    try {
      const formData = new FormData();
      formData.append('email', email);
      formData.append('password', password);
      formData.append('nombre_usuario', username);
      if (profilePic) {
        formData.append('foto_perfil', profilePic);
      }

      const response = await axios.post(`${API_BASE}/api/register`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });

      // Auto-iniciar sesión
      localStorage.setItem('cc_user', JSON.stringify(response.data.user));
      
      // Despachar evento personalizado para que el Navbar se actualice al instante
      window.dispatchEvent(new Event('storage'));

      setSuccess('¡Usuario registrado exitosamente! Redirigiendo a Novedades...');
      setTimeout(() => {
        navigate('/novedades', { state: { loginSuccess: true } });
      }, 1500);
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.error || 'Error al registrar el usuario. Asegúrate de que CCDatabase esté corriendo.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page-container center-content">
      <div className="auth-card" style={{ maxWidth: '500px' }}>
        <h2>Crear Cuenta</h2>
        
        {error && <div style={{ color: '#ff6b6b', marginBottom: '1rem', textAlign: 'center' }}>{error}</div>}
        {success && <div style={{ color: '#4CAF50', marginBottom: '1rem', textAlign: 'center' }}>{success}</div>}

        <form onSubmit={handleRegister}>
          <div className="form-group">
            <label>Nombre de Usuario</label>
            <input 
              type="text" 
              placeholder="Ej. ViajeroCosmico" 
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required 
            />
          </div>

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

          <div className="form-group">
            <label>Confirmar Contraseña</label>
            <input 
              type="password" 
              placeholder="********" 
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              required 
            />
          </div>

          <div className="form-group">
            <label>Foto de Perfil (Opcional)</label>
            <input 
              type="file" 
              accept="image/*"
              onChange={(e) => setProfilePic(e.target.files[0])} 
            />
          </div>

          <button type="submit" className="btn btn-primary full-width" disabled={loading}>
            {loading ? 'Registrando...' : 'Registrarse'}
          </button>
        </form>
      </div>
    </div>
  );
}
