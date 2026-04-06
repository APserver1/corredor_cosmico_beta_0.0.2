import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { Plus, Trash2 } from 'lucide-react';
import './Personajes.css';
import { useLanguage } from '../contexts/LanguageContext';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:3001';

export default function Personajes() {
  const [personajes, setPersonajes] = useState([]);
  const [isAdmin, setIsAdmin] = useState(false);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  const { language } = useLanguage();

  useEffect(() => {
    // Check if user is admin
    const userStr = localStorage.getItem('cc_user');
    if (userStr) {
      const user = JSON.parse(userStr);
      if (user.user_rank && user.user_rank.trim().toLowerCase() === 'admin') {
        setIsAdmin(true);
      }
    }

    // Fetch personajes
    const fetchPersonajes = async () => {
      try {
        const response = await axios.get(`${API_BASE}/api/personajes`);
        setPersonajes(response.data.personajes);
      } catch (error) {
        console.error('Error fetching personajes:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchPersonajes();
  }, []);

  const handleDelete = async (e, id, nombre) => {
    e.preventDefault(); // Evitar que el Link se active
    if (window.confirm(`¿Estás seguro de que quieres eliminar al personaje "${nombre}"? Esta acción no se puede deshacer.`)) {
      try {
        await axios.delete(`${API_BASE}/api/personajes/${id}`);
        setPersonajes(personajes.filter(p => p.id !== id));
      } catch (error) {
        console.error('Error al eliminar el personaje:', error);
        alert('Hubo un error al eliminar el personaje.');
      }
    }
  };

  const getTranslated = (obj, field, lang) => {
    if (lang === 'es' || !obj.translate) return obj[field];
    try {
      const trans = typeof obj.translate === 'string' ? JSON.parse(obj.translate) : obj.translate;
      return trans[lang]?.[field] || obj[field];
    } catch (e) {
      return obj[field];
    }
  };

  return (
    <div className="personajes-container">
      {isAdmin && (
        <button 
          className="btn-add-personaje" 
          onClick={() => navigate('/editor_personajes')}
          title="Añadir Personaje"
        >
          <Plus size={24} />
        </button>
      )}

      {loading ? (
        <div className="loading-state">Cargando personajes...</div>
      ) : personajes.length === 0 ? (
        <div className="empty-state">No hay personajes disponibles.</div>
      ) : (
        <div className="personajes-grid">
          {personajes.map((personaje) => {
            const personajeNombre = getTranslated(personaje, 'nombre', language);
            return (
            <Link to={`/personaje/${personaje.id}`} key={personaje.id} className="personaje-card">
              <div className="personaje-foto-container">
                {personaje.foto ? (
                  <img src={`${API_BASE}${personaje.foto}`} alt={personajeNombre} className="personaje-foto" />
                ) : (
                  <div className="personaje-foto-placeholder">Sin Foto</div>
                )}
              </div>
              <div className="personaje-info">
                <h3>{personajeNombre}</h3>
              </div>
              {isAdmin && (
                <button 
                  className="btn-delete-personaje" 
                  onClick={(e) => handleDelete(e, personaje.id, personajeNombre)}
                  title="Eliminar Personaje"
                >
                  <Trash2 size={18} />
                </button>
              )}
            </Link>
          )})}
        </div>
      )}
    </div>
  );
}