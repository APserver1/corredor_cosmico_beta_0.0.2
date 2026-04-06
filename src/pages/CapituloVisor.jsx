import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { ArrowLeft, ThumbsUp, ThumbsDown, MessageSquare, CornerDownRight } from 'lucide-react';
import FormattedText from '../components/FormattedText';
import './CapituloVisor.css';
import { useLanguage } from '../contexts/LanguageContext';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:3001';

const translations = {
  es: {
    volverNovela: "Volver a la Novela",
    volver: "Volver",
    cargando: "Cargando capítulo...",
    error: "Capítulo no encontrado",
    publicado: "Publicado el",
    comentarios: "Comentarios",
    comentar: "Comentar",
    iniciaSesion: "Inicia sesión para dejar un comentario.",
    responder: "Responder",
    respondiendo: "Respondiendo al comentario #",
    cancelar: "Cancelar",
    escribeComentario: "Escribe un comentario..."
  },
  en: {
    volverNovela: "Back to Novel",
    volver: "Back",
    cargando: "Loading chapter...",
    error: "Chapter not found",
    publicado: "Published on",
    comentarios: "Comments",
    comentar: "Comment",
    iniciaSesion: "Log in to leave a comment.",
    responder: "Reply",
    respondiendo: "Replying to comment #",
    cancelar: "Cancel",
    escribeComentario: "Write a comment..."
  },
  ja: {
    volverNovela: "小説に戻る",
    volver: "戻る",
    cargando: "チャプターを読み込んでいます...",
    error: "チャプターが見つかりません",
    publicado: "公開日",
    comentarios: "コメント",
    comentar: "コメントする",
    iniciaSesion: "コメントするにはログインしてください。",
    responder: "返信",
    respondiendo: "コメントに返信中 #",
    cancelar: "キャンセル",
    escribeComentario: "コメントを書く..."
  },
  ru: {
    volverNovela: "Вернуться к роману",
    volver: "Назад",
    cargando: "Загрузка главы...",
    error: "Глава не найдена",
    publicado: "Опубликовано",
    comentarios: "Комментарии",
    comentar: "Комментировать",
    iniciaSesion: "Войдите, чтобы оставить комментарий.",
    responder: "Ответить",
    respondiendo: "Ответ на комментарий #",
    cancelar: "Отмена",
    escribeComentario: "Напишите комментарий..."
  },
  pt: {
    volverNovela: "Voltar para o Romance",
    volver: "Voltar",
    cargando: "Carregando capítulo...",
    error: "Capítulo não encontrado",
    publicado: "Publicado em",
    comentarios: "Comentários",
    comentar: "Comentar",
    iniciaSesion: "Faça login para deixar um comentário.",
    responder: "Responder",
    respondiendo: "Respondendo ao comentário #",
    cancelar: "Cancelar",
    escribeComentario: "Escreva um comentário..."
  }
};

export default function CapituloVisor() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { language } = useLanguage();
  const t = translations[language] || translations.es;
  const [capitulo, setCapitulo] = useState(null);
  const [novela, setNovela] = useState(null);
  const [loading, setLoading] = useState(true);
  
  // States for likes/dislikes and comments
  const [likesDislikes, setLikesDislikes] = useState({ likes: 0, dislikes: 0 });
  const [comentarios, setComentarios] = useState([]);
  const [nuevoComentario, setNuevoComentario] = useState('');
  const [respondiendoA, setRespondiendoA] = useState(null);
  const [userLogged, setUserLogged] = useState(null);

  useEffect(() => {
    // Check logged user
    let userRank = 'user';
    let isAdmin = false;
    const userStr = localStorage.getItem('cc_user');
    if (userStr) {
      const user = JSON.parse(userStr);
      setUserLogged(user);
      if (user.user_rank) {
        userRank = user.user_rank.trim().toLowerCase();
        if (userRank === 'admin') isAdmin = true;
      }
    }

    const fetchData = async () => {
      try {
        const responseCap = await axios.get(`${API_BASE}/api/chapters/${id}`);
        const capData = responseCap.data.chapter;
        
        const responseNov = await axios.get(`${API_BASE}/api/novels/${capData.novel_id}`);
        const novelData = responseNov.data.novel;

        // Check if locked
        if (!isAdmin && userRank !== 'cosmic') {
          const chaptersRes = await axios.get(`${API_BASE}/api/novels/${capData.novel_id}/chapters`);
          const chapters = chaptersRes.data.chapters || [];
          const chapterIndex = chapters.findIndex(c => c.id === capData.id);
          
          let lockedCount = 0;
          const lockPro = novelData.lock_pro || 0;
          const lockUltra = novelData.lock_ultra || 0;
          const lockCosmic = novelData.lock_cosmic || 0;

          if (userRank === 'ultra') lockedCount = lockCosmic;
          else if (userRank === 'pro') lockedCount = Math.max(lockUltra, lockCosmic);
          else lockedCount = Math.max(lockPro, lockUltra, lockCosmic);

          if (chapterIndex !== -1 && chapters.length - chapterIndex <= lockedCount) {
            alert('No tienes el rango suficiente para leer este capítulo.');
            navigate(`/novel_descripcion/${capData.novel_id}`);
            return;
          }
        }

        setCapitulo(capData);
        setNovela(novelData);
        
        if (capData.likes_dislikes) {
          setLikesDislikes(typeof capData.likes_dislikes === 'string' ? JSON.parse(capData.likes_dislikes) : capData.likes_dislikes);
        }

        // Fetch comments
        const responseComments = await axios.get(`${API_BASE}/api/chapters/${id}/comments`);
        setComentarios(responseComments.data.comments || []);
      } catch (error) {
        console.error('Error fetching data:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [id, navigate]);

  const handleLike = async () => {
    if (!userLogged) {
      alert('Debes iniciar sesión para votar.');
      return;
    }
    try {
      const response = await axios.post(`${API_BASE}/api/chapters/${id}/like`, {
        nombre_usuario: userLogged.nombre_usuario
      });
      const updatedCap = response.data.chapter;
      if (updatedCap.likes_dislikes) {
        setLikesDislikes(typeof updatedCap.likes_dislikes === 'string' ? JSON.parse(updatedCap.likes_dislikes) : updatedCap.likes_dislikes);
      }
    } catch (error) {
      console.error('Error liking chapter:', error);
    }
  };

  const handleDislike = async () => {
    if (!userLogged) {
      alert('Debes iniciar sesión para votar.');
      return;
    }
    try {
      const response = await axios.post(`${API_BASE}/api/chapters/${id}/dislike`, {
        nombre_usuario: userLogged.nombre_usuario
      });
      const updatedCap = response.data.chapter;
      if (updatedCap.likes_dislikes) {
        setLikesDislikes(typeof updatedCap.likes_dislikes === 'string' ? JSON.parse(updatedCap.likes_dislikes) : updatedCap.likes_dislikes);
      }
    } catch (error) {
      console.error('Error disliking chapter:', error);
    }
  };

  const handlePostComment = async (e) => {
    e.preventDefault();
    if (!userLogged) {
      alert('Debes iniciar sesión para comentar.');
      return;
    }
    if (!nuevoComentario.trim()) return;

    try {
      const response = await axios.post(`${API_BASE}/api/chapters/${id}/comments`, {
        nombre_usuario: userLogged.nombre_usuario,
        comentario: nuevoComentario,
        respondiendo: respondiendoA
      });
      setComentarios([...comentarios, response.data.comment]);
      setNuevoComentario('');
      setRespondiendoA(null);
    } catch (error) {
      console.error('Error posting comment:', error);
      alert('Hubo un error al publicar el comentario.');
    }
  };

  if (loading) {
    return (
      <div className="visor-page">
        <div className="loading-state">{t.cargando}</div>
      </div>
    );
  }

  if (!capitulo) {
    return (
      <div className="visor-page">
        <div className="error-state">
          <h2>{t.error}</h2>
          <button className="btn-back" onClick={() => navigate(-1)}>
            <ArrowLeft size={20} /> {t.volver}
          </button>
        </div>
      </div>
    );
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

  const getTranslatedContenido = (obj, lang) => {
    const defaultContenido = typeof obj.contenido === 'string' ? JSON.parse(obj.contenido) : (obj.contenido || []);
    if (lang === 'es' || !obj.translate) return defaultContenido;
    try {
      const trans = typeof obj.translate === 'string' ? JSON.parse(obj.translate) : obj.translate;
      if (trans[lang] && trans[lang].contenido) {
        return defaultContenido.map((sec, index) => {
          const transText = trans[lang].contenido[index];
          return transText ? { ...sec, contenido: transText } : sec;
        });
      }
      return defaultContenido;
    } catch (e) {
      return defaultContenido;
    }
  };

  const capituloTitulo = getTranslated(capitulo, 'titulo', language);
  const capituloContenido = getTranslatedContenido(capitulo, language);
  const novelaTitulo = novela ? getTranslated(novela, 'titulo', language) : '';

  return (
    <div className="visor-page">
      <div className="visor-layout">
        
        {/* Lado Izquierdo: Contenido Principal */}
        <div className="visor-main">
          <button 
            className="btn-back" 
            onClick={() => navigate(`/novel_descripcion/${capitulo.novel_id}`)}
          >
            <ArrowLeft size={20} /> {t.volverNovela}
          </button>

          <div className="capitulo-header-visor">
            <div className="visor-header-main">
              {capitulo.portada && (
                <div className="capitulo-portada-cuadrada">
                  <img src={`${API_BASE}${capitulo.portada}`} alt="Portada del Capítulo" />
                </div>
              )}
              <div className="visor-header-text">
                <h1 className="visor-titulo">Capítulo {capitulo.numero_capitulo}: {capituloTitulo}</h1>
                <p className="capitulo-fecha-visor">{t.publicado} {new Date(capitulo.fecha_creacion).toLocaleDateString()}</p>
              </div>
            </div>
          </div>

          <div className="visor-contenido">
            {capituloContenido && capituloContenido.map((seccion, index) => (
              <div key={index} className={`visor-seccion type-${seccion.tipo}`}>
                {seccion.tipo === 'texto' && (
                  <div className="visor-texto">
                    {seccion.contenido ? <FormattedText text={seccion.contenido} /> : null}
                  </div>
                )}
                {seccion.tipo === 'img-texto' && (
                  <div className="visor-img-texto">
                    <div className="visor-img-wrapper">
                      {seccion.imagen ? (
                        <img src={`${API_BASE}${seccion.imagen}`} alt={`Ilustración ${index}`} />
                      ) : null}
                    </div>
                    <div className="visor-texto">
                      {seccion.contenido ? <FormattedText text={seccion.contenido} /> : null}
                    </div>
                  </div>
                )}
                {seccion.tipo === 'texto-img' && (
                  <div className="visor-texto-img">
                    <div className="visor-texto">
                      {seccion.contenido ? <FormattedText text={seccion.contenido} /> : null}
                    </div>
                    <div className="visor-img-wrapper">
                      {seccion.imagen ? (
                        <img src={`${API_BASE}${seccion.imagen}`} alt={`Ilustración ${index}`} />
                      ) : null}
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>

          {/* Sección de Interacción: Likes y Comentarios */}
          <div className="capitulo-interaccion">
            <div className="likes-section">
              <button className="btn-like" onClick={handleLike}>
                <ThumbsUp size={20} />
                <span>{likesDislikes.likes || 0}</span>
              </button>
              <button className="btn-dislike" onClick={handleDislike}>
                <ThumbsDown size={20} />
                <span>{likesDislikes.dislikes || 0}</span>
              </button>
            </div>

            <div className="comentarios-section">
              <h3 className="comentarios-titulo">
                <MessageSquare size={20} /> {t.comentarios} ({comentarios.length})
              </h3>
              
              {userLogged ? (
                <form className="comentario-form" onSubmit={handlePostComment}>
                  {respondiendoA && (
                    <div className="respondiendo-indicator">
                      <CornerDownRight size={16} />
                      <span>{t.respondiendo}{respondiendoA}</span>
                      <button type="button" onClick={() => setRespondiendoA(null)}>{t.cancelar}</button>
                    </div>
                  )}
                  <textarea
                    value={nuevoComentario}
                    onChange={(e) => setNuevoComentario(e.target.value)}
                    placeholder={t.escribeComentario}
                    rows="3"
                    required
                  />
                  <button type="submit" className="btn-submit-comentario">{t.comentar}</button>
                </form>
              ) : (
                <div className="login-prompt-comentarios">
                  {t.iniciaSesion}
                </div>
              )}

              <div className="comentarios-lista">
                {comentarios.filter(c => !c.respondiendo).map(comentario => (
                  <div key={comentario.id} className="comentario-item">
                    <div className="comentario-header">
                      <span className="comentario-autor">{comentario.nombre_usuario}</span>
                      <span className="comentario-fecha">{new Date(comentario.fecha).toLocaleString()}</span>
                    </div>
                    <p className="comentario-texto">{comentario.comentario}</p>
                    <button 
                      className="btn-responder" 
                      onClick={() => setRespondiendoA(comentario.id)}
                    >
                      {t.responder}
                    </button>
                    
                    {/* Render respuestas */}
                    {comentarios.filter(c => c.respondiendo === comentario.id).length > 0 && (
                      <div className="respuestas-lista">
                        {comentarios.filter(c => c.respondiendo === comentario.id).map(respuesta => (
                          <div key={respuesta.id} className="comentario-item respuesta">
                            <div className="comentario-header">
                              <span className="comentario-autor">{respuesta.nombre_usuario}</span>
                              <span className="comentario-fecha">{new Date(respuesta.fecha).toLocaleString()}</span>
                            </div>
                            <p className="comentario-texto">{respuesta.comentario}</p>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
          
          <div className="capitulo-footer-visor">
            <button 
              className="btn-back" 
              onClick={() => navigate(`/novel_descripcion/${capitulo.novel_id}`)}
            >
              <ArrowLeft size={20} /> {t.volverNovela}
            </button>
          </div>
        </div>

        {/* Lado Derecho: Portada de la Novela */}
        <div className="visor-sidebar">
          {novela && novela.portada && (
            <div className="sticky-cover">
              <img src={`${API_BASE}${novela.portada}`} alt={`Portada de ${novelaTitulo}`} />
              <p className="sticky-title">{novelaTitulo}</p>
            </div>
          )}
        </div>

      </div>
    </div>
  );
}
