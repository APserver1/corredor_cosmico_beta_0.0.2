import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import './UserProfile.css';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:3001';

export default function UserProfile() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [username, setUsername] = useState('');
  const [profilePic, setProfilePic] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    const storedUser = localStorage.getItem('cc_user');
    if (storedUser) {
      const parsedUser = JSON.parse(storedUser);
      setUser(parsedUser);
      setUsername(parsedUser.nombre_usuario || '');
    } else {
      navigate('/login');
    }
  }, [navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);

    try {
      const formData = new FormData();
      formData.append('nombre_usuario', username);
      if (profilePic) {
        formData.append('foto_perfil', profilePic);
      }

      const response = await axios.put(`${API_BASE}/api/users/${user.id}`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });

      const updatedUser = response.data.user;
      setUser(updatedUser);
      localStorage.setItem('cc_user', JSON.stringify(updatedUser));
      window.dispatchEvent(new Event('storage'));

      setSuccess('Perfil actualizado correctamente.');
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.error || 'Error al actualizar el perfil.');
    } finally {
      setLoading(false);
    }
  };

  if (!user) return null;

  const currentProfilePicUrl = user.foto_perfil 
    ? (user.foto_perfil.startsWith('http') ? user.foto_perfil : `${API_BASE}${user.foto_perfil}`) 
    : `${API_BASE}/static/foto_perfil_generico.png`;

  return (
    <div className="page-container">
      <div className="auth-box profile-box">
        <h2>Mi Perfil</h2>
        
        {error && <div className="alert error">{error}</div>}
        {success && <div className="alert success">{success}</div>}

        <div className="profile-info-display">
          <div className="profile-pic-container">
            <img 
              src={profilePic ? URL.createObjectURL(profilePic) : currentProfilePicUrl} 
              alt="Foto de Perfil" 
              className="profile-pic-large"
              onError={(e) => { e.target.src = `${API_BASE}/static/foto_perfil_generico.png`; }}
            />
          </div>
          <div className="profile-details">
            <p><strong>ID de Usuario:</strong> #{user.id}</p>
            <p><strong>Rango:</strong> <span className={`rank-badge rank-${user.user_rank || 'normal'}`}>{user.user_rank || 'normal'}</span></p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="auth-form profile-form">
          <div className="form-group">
            <label>Nombre de Usuario</label>
            <input 
              type="text" 
              value={username} 
              onChange={(e) => setUsername(e.target.value)} 
              required
            />
          </div>

          <div className="form-group">
            <label>Actualizar Foto de Perfil</label>
            <input 
              type="file" 
              accept="image/*"
              onChange={(e) => setProfilePic(e.target.files[0])} 
            />
          </div>

          <button type="submit" className="btn btn-primary btn-block" disabled={loading}>
            {loading ? 'Guardando...' : 'Guardar Cambios'}
          </button>
        </form>
      </div>
    </div>
  );
}