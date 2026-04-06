import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { Plus, Trash2 } from 'lucide-react';
import './Novela.css';
import { useLanguage } from '../contexts/LanguageContext';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:3001';

export default function Novela() {
  const [novelas, setNovelas] = useState([]);
  const [isAdmin, setIsAdmin] = useState(false);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  const { language } = useLanguage();

  useEffect(() => {
    // Verificar si el usuario es admin
    const userStr = localStorage.getItem('cc_user');
    if (userStr) {
      const user = JSON.parse(userStr);
      if (user.user_rank && user.user_rank.trim().toLowerCase() === 'admin') {
        setIsAdmin(true);
      }
    }

    // Obtener novelas
    const fetchNovelas = async () => {
      try {
        const response = await axios.get(`${API_BASE}/api/novels`);
        setNovelas(response.data.novels || []);
      } catch (error) {
        console.error('Error fetching novelas:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchNovelas();
  }, []);

  const handleDelete = async (e, id, titulo) => {
    e.preventDefault();
    if (window.confirm(`¿Estás seguro de que quieres eliminar la novela "${titulo}"? Esta acción no se puede deshacer.`)) {
      try {
        await axios.delete(`${API_BASE}/api/novels/${id}`);
        setNovelas(novelas.filter(n => n.id !== id));
      } catch (error) {
        console.error('Error al eliminar la novela:', error);
        alert('Hubo un error al eliminar la novela.');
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
    <div className="novela-container">
      {isAdmin && (
        <button 
          className="btn-add-novela" 
          onClick={() => navigate('/editor_novelas')}
          title="Añadir Novela"
        >
          <Plus size={24} />
        </button>
      )}

      {loading ? (
        <div className="loading-state">Cargando novelas...</div>
      ) : novelas.length === 0 ? (
        <div className="empty-state">Aún no hay novelas disponibles.</div>
      ) : (
        <div className="novela-grid">
          {novelas.map((novela) => {
            const novelaTitulo = getTranslated(novela, 'titulo', language);
            return (
            <Link to={`/novel_descripcion/${novela.id}`} key={novela.id} className="novela-card">
              <div className="novela-portada-container">
                {novela.portada ? (
                  <img src={`${API_BASE}${novela.portada}`} alt={novelaTitulo} className="novela-portada" />
                ) : (
                  <div className="novela-portada-placeholder">Sin Portada</div>
                )}
              </div>
              <div className="novela-info">
                <h3>{novelaTitulo}</h3>
              </div>
              {isAdmin && (
                <button 
                  className="btn-delete-novela" 
                  onClick={(e) => handleDelete(e, novela.id, novelaTitulo)}
                  title="Eliminar Novela"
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
