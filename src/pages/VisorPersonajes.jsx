import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { ArrowLeft, Edit, Link as LinkIcon, Info } from 'lucide-react';
import { FaYoutube, FaInstagram, FaFacebook, FaTwitter, FaTwitch, FaTiktok, FaDiscord, FaReddit } from 'react-icons/fa';
import { SiKick } from 'react-icons/si';
import FormattedText from '../components/FormattedText';
import './VisorPersonajes.css';
import { useLanguage } from '../contexts/LanguageContext';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:3001';

const translations = {
  es: {
    volver: "Volver a Personajes",
    editar: "Editar Personaje",
    cargando: "Cargando personaje...",
    error: "Personaje no encontrado",
    sinModelo: "Sin Modelo",
    genero: "Género:",
    especie: "Especie:",
    probabilidad: "Probabilidad:",
    biografia: "Biografía",
    materialExtra: "Material Extra",
    enlaces: "Enlaces",
    desconocido: "Desconocido",
    desconocida: "Desconocida",
    neutro: "Neutro"
  },
  en: {
    volver: "Back to Characters",
    editar: "Edit Character",
    cargando: "Loading character...",
    error: "Character not found",
    sinModelo: "No Model",
    genero: "Gender:",
    especie: "Species:",
    probabilidad: "Probability:",
    biografia: "Biography",
    materialExtra: "Extra Material",
    enlaces: "Links",
    desconocido: "Unknown",
    desconocida: "Unknown",
    neutro: "Neutral"
  },
  ja: {
    volver: "キャラクターに戻る",
    editar: "キャラクターを編集する",
    cargando: "キャラクターを読み込んでいます...",
    error: "キャラクターが見つかりません",
    sinModelo: "モデルなし",
    genero: "性別:",
    especie: "種族:",
    probabilidad: "確率:",
    biografia: "バイオグラフィー",
    materialExtra: "追加資料",
    enlaces: "リンク",
    desconocido: "不明",
    desconocida: "不明",
    neutro: "ニュートラル"
  },
  ru: {
    volver: "Вернуться к персонажам",
    editar: "Редактировать персонажа",
    cargando: "Загрузка персонажа...",
    error: "Персонаж не найден",
    sinModelo: "Нет модели",
    genero: "Пол:",
    especie: "Вид:",
    probabilidad: "Вероятность:",
    biografia: "Биография",
    materialExtra: "Дополнительный материал",
    enlaces: "Ссылки",
    desconocido: "Неизвестно",
    desconocida: "Неизвестно",
    neutro: "Нейтральный"
  },
  pt: {
    volver: "Voltar aos Personagens",
    editar: "Editar Personagem",
    cargando: "Carregando personagem...",
    error: "Personagem não encontrado",
    sinModelo: "Sem Modelo",
    genero: "Gênero:",
    especie: "Espécie:",
    probabilidad: "Probabilidade:",
    biografia: "Biografia",
    materialExtra: "Material Extra",
    enlaces: "Links",
    desconocido: "Desconhecido",
    desconocida: "Desconhecida",
    neutro: "Neutro"
  }
};

export default function VisorPersonajes() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { language } = useLanguage();
  const t = translations[language] || translations.es;
  const [personaje, setPersonaje] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [isAdmin, setIsAdmin] = useState(false);

  useEffect(() => {
    // Verificar si es admin
    const userStr = localStorage.getItem('cc_user');
    if (userStr) {
      const user = JSON.parse(userStr);
      if (user.user_rank && user.user_rank.trim().toLowerCase() === 'admin') {
        setIsAdmin(true);
      }
    }

    const fetchPersonaje = async () => {
      try {
        const res = await axios.get(`${API_BASE}/api/personajes/${id}`);
        setPersonaje(res.data.personaje);
      } catch (err) {
        console.error(err);
        setError('Error al cargar el personaje');
      } finally {
        setLoading(false);
      }
    };
    fetchPersonaje();
  }, [id]);

  if (loading) {
    return <div className="visor-container loading">{t.cargando}</div>;
  }

  if (error || !personaje) {
    return <div className="visor-container error">{error || t.error}</div>;
  }

  const getTranslated = (obj, field, lang) => {
    if (lang === 'es' || !obj.translate) return obj[field];
    try {
      const trans = typeof obj.translate === 'string' ? JSON.parse(obj.translate) : obj.translate;
      return trans[lang]?.[field] || obj[field];
    } catch (e) {
      return obj[field];
    }
  };

  const getTranslatedMaterial = (obj, lang) => {
    let defaultMaterial = [];
    try {
      defaultMaterial = typeof obj.material_extra === 'string' ? JSON.parse(obj.material_extra) : (obj.material_extra || []);
    } catch (e) {
      console.error('Error parseando material extra', e);
    }
    if (lang === 'es' || !obj.translate) return defaultMaterial;
    try {
      const trans = typeof obj.translate === 'string' ? JSON.parse(obj.translate) : obj.translate;
      if (trans[lang] && trans[lang].material_extra && trans[lang].material_extra.length > 0) {
        return defaultMaterial.map(sec => {
          const transSec = trans[lang].material_extra.find(s => s.id === sec.id);
          return transSec ? { ...sec, content: transSec.content || sec.content } : sec;
        });
      }
      return defaultMaterial;
    } catch (e) {
      return defaultMaterial;
    }
  };

  const personajeNombre = getTranslated(personaje, 'nombre', language);
  const personajeBiografia = getTranslated(personaje, 'biografia', language);
  const personajeRazonProbabilidad = getTranslated(personaje, 'razon_de_probabilidad', language);
  const materialExtra = getTranslatedMaterial(personaje, language);

  let enlaces = [];
  try {
    enlaces = typeof personaje.enlaces === 'string' ? JSON.parse(personaje.enlaces) : (personaje.enlaces || []);
  } catch (e) {
    console.error('Error parseando enlaces', e);
  }

  const getPlatformIcon = (plataforma) => {
    const p = plataforma.toLowerCase();
    if (p.includes('youtube')) return <FaYoutube size={18} />;
    if (p.includes('instagram')) return <FaInstagram size={18} />;
    if (p.includes('facebook')) return <FaFacebook size={18} />;
    if (p.includes('twitter') || p.includes('x')) return <FaTwitter size={18} />;
    if (p.includes('twitch')) return <FaTwitch size={18} />;
    if (p.includes('kick')) return <SiKick size={18} />;
    if (p.includes('tiktok')) return <FaTiktok size={18} />;
    if (p.includes('discord')) return <FaDiscord size={18} />;
    if (p.includes('reddit')) return <FaReddit size={18} />;
    return <LinkIcon size={18} />;
  };

  return (
    <div className="visor-container">
      <div className="visor-header">
        <Link to="/personajes" className="btn-back">
          <ArrowLeft size={20} /> {t.volver}
        </Link>
        {isAdmin && (
          <button 
            className="btn-edit" 
            onClick={() => navigate(`/editor_personajes/${personaje.id}`)}
          >
            <Edit size={20} /> {t.editar}
          </button>
        )}
      </div>

      <div className="visor-content-wrapper">
        {/* Left Column: Modelo */}
        <div className="visor-modelo-col">
          {personaje.modelo ? (
            <img 
              src={`${API_BASE}${personaje.modelo}`} 
              alt={`Modelo de ${personaje.nombre}`} 
              className="personaje-modelo-img" 
            />
          ) : (
            <div className="modelo-placeholder">
              {personaje.foto ? (
                <img src={`${API_BASE}${personaje.foto}`} alt={personaje.nombre} className="personaje-foto-fallback" />
              ) : (
                t.sinModelo
              )}
            </div>
          )}
        </div>

        {/* Right Column: Info & Extra */}
        <div className="visor-info-col">
          <h1 className="personaje-nombre">{personajeNombre}</h1>
          
          <div className="personaje-stats">
            <div className="stat-item">
              <span className="stat-label">{t.genero}</span>
              <span className="stat-value">{getTranslated(personaje, 'genero', language) || t.desconocido}</span>
            </div>
            <div className="stat-item">
              <span className="stat-label">{t.especie}</span>
              <span className="stat-value">{getTranslated(personaje, 'especie', language) || t.desconocida}</span>
            </div>
            <div className="stat-item tooltip-container">
              <span className="stat-label">{t.probabilidad}</span>
              <span className="stat-value probabilidad-badge" data-prob={personaje.probabilidad}>
                {getTranslated(personaje, 'probabilidad', language) || t.neutro} <Info size={14} className="info-icon" />
              </span>
              {personajeRazonProbabilidad && (
                <div className="tooltip-content">
                  {personajeRazonProbabilidad}
                </div>
              )}
            </div>
          </div>

          {personajeBiografia && (
            <div className="personaje-biografia">
              <h3>{t.biografia}</h3>
              <p>{personajeBiografia}</p>
            </div>
          )}

          {/* Material Extra */}
          {materialExtra.length > 0 && (
            <div className="personaje-material-extra">
              <h3>{t.materialExtra}</h3>
              <div className="post-sections">
                {materialExtra.map((section, index) => (
                  <div key={index} className={`post-section type-${section.type}`}>
                    {section.type === 'img-texto' && section.imageUrl && (
                      <div className="post-img-container">
                        <img src={`${API_BASE}${section.imageUrl}`} alt="Contenido de sección" />
                      </div>
                    )}
                    
                    <div className="post-text-container">
                      {section.content.split('\n').map((line, i) => (
                        <p key={i} className="post-paragraph">
                          <FormattedText text={line} />
                        </p>
                      ))}
                    </div>

                    {section.type === 'texto-img' && section.imageUrl && (
                      <div className="post-img-container">
                        <img src={`${API_BASE}${section.imageUrl}`} alt="Contenido de sección" />
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Enlaces */}
          {enlaces.length > 0 && (
            <div className="personaje-enlaces">
              <h3>{t.enlaces}</h3>
              <div className="enlaces-list">
                {enlaces.map((enlace, index) => (
                  <a 
                    key={index} 
                    href={enlace.url} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className={`enlace-btn plataforma-${enlace.plataforma.toLowerCase()}`}
                  >
                    {getPlatformIcon(enlace.plataforma)} {enlace.plataforma}
                  </a>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
