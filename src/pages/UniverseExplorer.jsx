import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import axios from 'axios';
import { ArrowLeft, User, Edit } from 'lucide-react';
import FormattedText from '../components/FormattedText';
import './UniverseExplorer.css';
import { useLanguage } from '../contexts/LanguageContext';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:3001';

export default function UniverseExplorer() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { language } = useLanguage();

  const translations = {
    es: {
      volverMapa: "Volver al Mapa",
      notasInvestigador: "Notas del Investigador",
      habitantesConocidos: "Habitantes Conocidos",
      viajando: "Viajando al universo...",
      noEncontrado: "Universo no encontrado.",
      editar: "Editar Universo"
    },
    en: {
      volverMapa: "Back to Map",
      notasInvestigador: "Researcher Notes",
      habitantesConocidos: "Known Inhabitants",
      viajando: "Traveling to universe...",
      noEncontrado: "Universe not found.",
      editar: "Edit Universe"
    },
    ja: {
      volverMapa: "マップに戻る",
      notasInvestigador: "研究者のメモ",
      habitantesConocidos: "知られている住民",
      viajando: "宇宙へ移動中...",
      noEncontrado: "宇宙が見つかりません。",
      editar: "宇宙を編集"
    },
    ru: {
      volverMapa: "Вернуться к карте",
      notasInvestigador: "Заметки исследователя",
      habitantesConocidos: "Известные обитатели",
      viajando: "Путешествие во вселенную...",
      noEncontrado: "Вселенная не найдена.",
      editar: "Редактировать вселенную"
    },
    pt: {
      volverMapa: "Voltar ao Mapa",
      notasInvestigador: "Notas do Investigador",
      habitantesConocidos: "Habitantes Conhecidos",
      viajando: "Viajando para o universo...",
      noEncontrado: "Universo não encontrado.",
      editar: "Editar Universo"
    }
  };

  const t = translations[language] || translations.es;

  const [universe, setUniverse] = useState(null);
  const [personajes, setPersonajes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState(null);

  useEffect(() => {
    const savedUser = localStorage.getItem('cc_user');
    if (savedUser) {
      setUser(JSON.parse(savedUser));
    }

    const fetchData = async () => {
      try {
        const [uniRes, perRes] = await Promise.all([
          axios.get(`${API_BASE}/api/universes/${id}`),
          axios.get(`${API_BASE}/api/personajes`)
        ]);

        const uni = uniRes.data.universe;
        setUniverse(uni);

        // Filter characters that belong to this universe
        const uniPersonajesIds = typeof uni.personajes === 'string' ? JSON.parse(uni.personajes) : (uni.personajes || []);
        const allPersonajes = perRes.data.personajes || [];
        const filteredPersonajes = allPersonajes.filter(p => uniPersonajesIds.includes(p.id));
        setPersonajes(filteredPersonajes);

      } catch (err) {
        console.error('Error fetching universe data', err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [id]);

  const getTranslated = (obj, field, lang) => {
    if (lang === 'es' || !obj.translate) return obj[field];
    try {
      const trans = typeof obj.translate === 'string' ? JSON.parse(obj.translate) : obj.translate;
      return trans[lang]?.[field] || obj[field];
    } catch (e) {
      return obj[field];
    }
  };

  const getTranslatedContenido = (obj, lang) => {
    const defaultContenido = typeof obj.contenido === 'string' ? JSON.parse(obj.contenido) : (obj.contenido || []);
    if (lang === 'es' || !obj.translate) return defaultContenido;
    try {
      const trans = typeof obj.translate === 'string' ? JSON.parse(obj.translate) : obj.translate;
      if (trans[lang] && trans[lang].contenido && trans[lang].contenido.length > 0) {
        return defaultContenido.map(sec => {
          const transSec = trans[lang].contenido.find(s => s.id === sec.id);
          return transSec ? { ...sec, text: transSec.text || sec.text } : sec;
        });
      }
      return defaultContenido;
    } catch (e) {
      return defaultContenido;
    }
  };

  if (loading) return <div className="universe-explorer loading">{t.viajando}</div>;
  if (!universe) return <div className="universe-explorer error">{t.noEncontrado}</div>;

  const contenido = getTranslatedContenido(universe, language);
  const nombre = getTranslated(universe, 'nombre', language);
  const notas = getTranslated(universe, 'notas', language);

  return (
    <div className="universe-explorer">
      {universe.banner && (
        <div className="universe-banner">
          <img src={`${API_BASE}${universe.banner}`} alt={`Banner de ${nombre}`} />
          <div className="banner-overlay"></div>
        </div>
      )}

      <div className="universe-header">
        <button className="btn-back" onClick={() => navigate('/mapa-cosmico')}>
          <ArrowLeft size={24} /> {t.volverMapa}
        </button>
        <div className="title-container">
          <h1 className="universe-title">{nombre}</h1>
          {user?.user_rank?.trim().toLowerCase() === 'admin' && (
            <button 
              className="btn-edit-admin"
              onClick={() => navigate(`/universe_editor/${universe.ID || universe.id}`)}
              title={t.editar}
            >
              <Edit size={20} />
            </button>
          )}
        </div>
      </div>

      <div className="universe-content">
        {contenido.map((sec, index) => (
          <div key={index} className={`content-section type-${sec.type}`}>
            {sec.type === 'text' && (
              <div className="text-only">
                <FormattedText text={sec.text} />
              </div>
            )}
            
            {sec.type === 'image-text' && (
              <div className="split-view">
                <div className="image-container">
                  {sec.imageUrl && <img src={`${API_BASE}${sec.imageUrl}`} alt={`Sección ${index}`} />}
                </div>
                <div className="text-container">
                  <FormattedText text={sec.text} />
                </div>
              </div>
            )}
            
            {sec.type === 'text-image' && (
              <div className="split-view">
                <div className="text-container">
                  <FormattedText text={sec.text} />
                </div>
                <div className="image-container">
                  {sec.imageUrl && <img src={`${API_BASE}${sec.imageUrl}`} alt={`Sección ${index}`} />}
                </div>
              </div>
            )}
          </div>
        ))}
      </div>

      {notas && (
        <div className="universe-notes">
          <h3>{t.notasInvestigador}</h3>
          <div className="notes-content">
            <FormattedText text={notas} />
          </div>
        </div>
      )}

      {personajes.length > 0 && (
        <div className="universe-characters">
          <h3>{t.habitantesConocidos}</h3>
          <div className="characters-grid">
            {personajes.map(p => (
              <Link to={`/personaje/${p.id}`} key={p.id} className="character-card">
                <div className="character-img">
                  {p.foto ? (
                    <img src={`${API_BASE}${p.foto}`} alt={getTranslated(p, 'nombre', language)} />
                  ) : (
                    <User size={48} />
                  )}
                </div>
                <h4>{getTranslated(p, 'nombre', language)}</h4>
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
