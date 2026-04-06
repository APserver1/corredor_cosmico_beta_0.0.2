import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { ArrowLeft, Edit, Image as ImageIcon, Lock } from 'lucide-react';
import FormattedText from '../components/FormattedText';
import './NovelDescripcion.css';
import { useLanguage } from '../contexts/LanguageContext';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:3001';

const translations = {
  es: {
    volver: "Volver",
    editarNovela: "Editar Novela",
    sinopsis: "Sinopsis",
    sinSinopsis: "No hay sinopsis disponible.",
    materialExtra: "Material Extra",
    verMasMaterial: "Ver Más Material Extra",
    verMenosMaterial: "Ver Menos Material",
    listaCapitulos: "Lista de Capítulos",
    nuevoCapitulo: "Nuevo Capítulo",
    sinCapitulos: "No hay capítulos disponibles aún.",
    cargando: "Cargando novela...",
    error: "Novela no encontrada."
  },
  en: {
    volver: "Back",
    editarNovela: "Edit Novel",
    sinopsis: "Synopsis",
    sinSinopsis: "No synopsis available.",
    materialExtra: "Extra Material",
    verMasMaterial: "View More Extra Material",
    verMenosMaterial: "View Less Material",
    listaCapitulos: "Chapter List",
    nuevoCapitulo: "New Chapter",
    sinCapitulos: "No chapters available yet.",
    cargando: "Loading novel...",
    error: "Novel not found."
  },
  ja: {
    volver: "戻る",
    editarNovela: "小説を編集する",
    sinopsis: "あらすじ",
    sinSinopsis: "あらすじはありません。",
    materialExtra: "追加資料",
    verMasMaterial: "追加資料をさらに見る",
    verMenosMaterial: "資料を少なく表示",
    listaCapitulos: "チャプターリスト",
    nuevoCapitulo: "新しいチャプター",
    sinCapitulos: "まだチャプターはありません。",
    cargando: "小説を読み込んでいます...",
    error: "小説が見つかりません。"
  },
  ru: {
    volver: "Назад",
    editarNovela: "Редактировать роман",
    sinopsis: "Синопсис",
    sinSinopsis: "Синопсис недоступен.",
    materialExtra: "Дополнительный материал",
    verMasMaterial: "Показать больше дополнительных материалов",
    verMenosMaterial: "Показать меньше материалов",
    listaCapitulos: "Список глав",
    nuevoCapitulo: "Новая глава",
    sinCapitulos: "Главы пока недоступны.",
    cargando: "Загрузка романа...",
    error: "Роман не найден."
  },
  pt: {
    volver: "Voltar",
    editarNovela: "Editar Romance",
    sinopsis: "Sinopse",
    sinSinopsis: "Nenhuma sinopse disponível.",
    materialExtra: "Material Extra",
    verMasMaterial: "Ver Mais Material Extra",
    verMenosMaterial: "Ver Menos Material",
    listaCapitulos: "Lista de Capítulos",
    nuevoCapitulo: "Novo Capítulo",
    sinCapitulos: "Nenhum capítulo disponível ainda.",
    cargando: "Carregando romance...",
    error: "Romance não encontrado."
  }
};

export default function NovelDescripcion() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { language } = useLanguage();
  const t = translations[language] || translations.es;
  const [novela, setNovela] = useState(null);
  const [capitulos, setCapitulos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isAdmin, setIsAdmin] = useState(false);
  const [userRank, setUserRank] = useState('user');
  const [showAllMaterial, setShowAllMaterial] = useState(false);

  useEffect(() => {
    const userStr = localStorage.getItem('cc_user');
    if (userStr) {
      const user = JSON.parse(userStr);
      if (user.user_rank) {
        setUserRank(user.user_rank.trim().toLowerCase());
        if (user.user_rank.trim().toLowerCase() === 'admin') {
          setIsAdmin(true);
        }
      }
    }

    const fetchData = async () => {
      try {
        const [novelRes, chaptersRes] = await Promise.all([
          axios.get(`${API_BASE}/api/novels/${id}`),
          axios.get(`${API_BASE}/api/novels/${id}/chapters`)
        ]);
        setNovela(novelRes.data.novel);
        setCapitulos(chaptersRes.data.chapters || []);
      } catch (error) {
        console.error('Error fetching data:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [id]);

  const getLockedCount = () => {
    if (!novela) return 0;
    const rank = userRank || 'user';
    if (rank === 'admin' || rank === 'cosmic') return 0;
    
    const lockPro = novela.lock_pro || 0;
    const lockUltra = novela.lock_ultra || 0;
    const lockCosmic = novela.lock_cosmic || 0;

    if (rank === 'ultra') return lockCosmic;
    if (rank === 'pro') return Math.max(lockUltra, lockCosmic);
    
    return Math.max(lockPro, lockUltra, lockCosmic);
  };

  const lockedCount = getLockedCount();

  if (loading) {
    return <div className="novel-desc-loading">{t.cargando}</div>;
  }

  if (!novela) {
    return <div className="novel-desc-error">{t.error}</div>;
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
    const defaultMaterial = obj.material_extra || [];
    if (lang === 'es' || !obj.translate) return defaultMaterial;
    try {
      const trans = typeof obj.translate === 'string' ? JSON.parse(obj.translate) : obj.translate;
      if (trans[lang] && trans[lang].material_extra) {
        return defaultMaterial.map((sec, index) => {
          const transText = trans[lang].material_extra[index];
          return transText ? { ...sec, contenido: transText } : sec;
        });
      }
      return defaultMaterial;
    } catch (e) {
      return defaultMaterial;
    }
  };

  const novelaTitulo = getTranslated(novela, 'titulo', language);
  const novelaSinopsis = getTranslated(novela, 'sinopsis', language);
  const novelaMaterialExtra = getTranslatedMaterial(novela, language);

  return (
    <div className="novel-desc-container">
      <div className="novel-desc-header">
        <button className="btn-back" onClick={() => navigate('/novela')}>
          <ArrowLeft size={24} /> {t.volver}
        </button>
        {isAdmin && (
          <button className="btn-edit-novel" onClick={() => navigate(`/editor_novelas/${id}`)}>
            <Edit size={20} /> {t.editarNovela}
          </button>
        )}
      </div>

      <div className="novel-desc-content">
        {/* Izquierda: Portada */}
        <div className="novel-desc-left">
          <div className="novel-portada-large">
            {novela.portada ? (
              <img src={`${API_BASE}${novela.portada}`} alt={novelaTitulo} />
            ) : (
              <div className="novel-portada-large-placeholder">Sin Portada</div>
            )}
          </div>
        </div>

        {/* Derecha: Título, Sinopsis, Material Extra, Capítulos */}
        <div className="novel-desc-right">
          <h1 className="novel-titulo">{novelaTitulo}</h1>
          
          <div className="novel-section">
            <h2>{t.sinopsis}</h2>
            <div className="novel-sinopsis">
              {novelaSinopsis ? <p>{novelaSinopsis}</p> : <p>{t.sinSinopsis}</p>}
            </div>
          </div>

          {novelaMaterialExtra && novelaMaterialExtra.length > 0 && (
            <div className="novel-section">
              <h2>{t.materialExtra}</h2>
              <div className="novel-material-extra">
                {(showAllMaterial ? novelaMaterialExtra : novelaMaterialExtra.slice(0, 1)).map((seccion, index) => (
                  <div key={index} className={`material-section type-${seccion.tipo}`}>
                    {seccion.tipo === 'texto' && (
                      <div className="material-texto">
                        <FormattedText text={seccion.contenido} />
                      </div>
                    )}
                    {seccion.tipo === 'img-texto' && (
                      <div className="material-img-texto">
                        <div className="material-img-wrapper">
                          <img src={`${API_BASE}${seccion.imagen}`} alt="Material Extra" />
                        </div>
                        <div className="material-texto">
                          <FormattedText text={seccion.contenido} />
                        </div>
                      </div>
                    )}
                    {seccion.tipo === 'texto-img' && (
                      <div className="material-texto-img">
                        <div className="material-texto">
                          <FormattedText text={seccion.contenido} />
                        </div>
                        <div className="material-img-wrapper">
                          <img src={`${API_BASE}${seccion.imagen}`} alt="Material Extra" />
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
              {novelaMaterialExtra.length > 1 && (
                <button 
                  className="btn-ver-mas-material" 
                  onClick={() => setShowAllMaterial(!showAllMaterial)}
                >
                  {showAllMaterial ? t.verMenosMaterial : t.verMasMaterial}
                </button>
              )}
            </div>
          )}

          <div className="novel-section novel-capitulos">
            <div className="capitulos-header">
              <h2>{t.listaCapitulos}</h2>
              {isAdmin && (
                <button 
                  className="btn-nuevo-capitulo"
                  onClick={() => navigate(`/cap_editor/${id}`)}
                >
                  <Edit size={18} /> {t.nuevoCapitulo}
                </button>
              )}
            </div>
            
            <div className="capitulos-list">
              {capitulos.length > 0 ? (
                capitulos.map((cap, index) => {
                  const isLocked = !isAdmin && (capitulos.length - index <= lockedCount);
                  return (
                  <div 
                    key={cap.id} 
                    className={`capitulo-item ${isLocked ? 'capitulo-locked' : ''}`}
                    onClick={() => {
                      if (isLocked) {
                        alert('No tienes el rango suficiente para leer este capítulo.');
                        return;
                      }
                      navigate(`/capitulo/${cap.id}`);
                    }}
                  >
                    <div className="capitulo-info-left">
                      {cap.portada ? (
                        <img src={`${API_BASE}${cap.portada}`} alt={`Portada Capítulo ${cap.numero_capitulo}`} className="capitulo-thumb" />
                      ) : (
                        <div className="capitulo-thumb-placeholder"><ImageIcon size={16} /></div>
                      )}
                      <span className="capitulo-numero">Capítulo {cap.numero_capitulo}</span>
                      <span className="capitulo-nombre">
                        {isLocked ? <span className="locked-icon-text"><Lock size={14} /> Bloqueado</span> : getTranslated(cap, 'titulo', language)}
                      </span>
                    </div>
                    
                    <div className="capitulo-actions">
                      <span className="capitulo-fecha">
                        {cap.fecha_creacion ? new Date(cap.fecha_creacion).toLocaleDateString() : ''}
                      </span>
                      {isAdmin && (
                        <button 
                          className="btn-edit-cap"
                          onClick={(e) => {
                            e.stopPropagation(); // Evitar navegar
                            navigate(`/cap_editor/edit/${cap.id}`);
                          }}
                        >
                          <Edit size={16} />
                        </button>
                      )}
                    </div>
                  </div>
                )})
              ) : (
                <p className="capitulos-nota">{t.sinCapitulos}</p>
              )}
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}