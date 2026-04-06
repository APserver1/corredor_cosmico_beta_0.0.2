import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import axios from 'axios';
import { ArrowLeft, ThumbsUp, ThumbsDown, Calendar, MessageSquare, Reply, X } from 'lucide-react';
import FormattedText from '../components/FormattedText';
import './PostView.css';
import { useLanguage } from '../contexts/LanguageContext';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:3001';

export default function PostView() {
  const { id } = useParams();
  const { language } = useLanguage();
  
  const translations = {
    es: {
      volver: "Volver a Novedades",
      escritoPor: "Escrito por:",
      comentarios: "Comentarios",
      enRespuestaA: "en respuesta a",
      responder: "Responder",
      noComentarios: "No hay comentarios aún. ¡Sé el primero en comentar!",
      respondiendoA: "Respondiendo a:",
      cancelar: "Cancelar",
      placeholder: "Escribe tu comentario aquí...",
      comentar: "Comentar",
      debes: "Debes",
      iniciarSesion: "iniciar sesión",
      paraComentar: "para comentar."
    },
    en: {
      volver: "Back to News",
      escritoPor: "Written by:",
      comentarios: "Comments",
      enRespuestaA: "replying to",
      responder: "Reply",
      noComentarios: "No comments yet. Be the first to comment!",
      respondiendoA: "Replying to:",
      cancelar: "Cancel",
      placeholder: "Write your comment here...",
      comentar: "Comment",
      debes: "You must",
      iniciarSesion: "log in",
      paraComentar: "to comment."
    },
    ja: {
      volver: "ニュースに戻る",
      escritoPor: "作成者：",
      comentarios: "コメント",
      enRespuestaA: "返信先：",
      responder: "返信する",
      noComentarios: "まだコメントはありません。最初のコメントをお願いします！",
      respondiendoA: "返信先：",
      cancelar: "キャンセル",
      placeholder: "ここにコメントを書いてください...",
      comentar: "コメントする",
      debes: "",
      iniciarSesion: "ログイン",
      paraComentar: "してコメントする。"
    },
    ru: {
      volver: "Вернуться к новостям",
      escritoPor: "Автор:",
      comentarios: "Комментарии",
      enRespuestaA: "в ответ на",
      responder: "Ответить",
      noComentarios: "Пока нет комментариев. Будьте первым!",
      respondiendoA: "Ответ для:",
      cancelar: "Отмена",
      placeholder: "Напишите ваш комментарий здесь...",
      comentar: "Комментировать",
      debes: "Вы должны",
      iniciarSesion: "войти",
      paraComentar: "чтобы оставить комментарий."
    },
    pt: {
      volver: "Voltar para Novidades",
      escritoPor: "Escrito por:",
      comentarios: "Comentários",
      enRespuestaA: "em resposta a",
      responder: "Responder",
      noComentarios: "Ainda não há comentários. Seja o primeiro a comentar!",
      respondiendoA: "Respondendo a:",
      cancelar: "Cancelar",
      placeholder: "Escreva seu comentário aqui...",
      comentar: "Comentar",
      debes: "Você deve",
      iniciarSesion: "fazer login",
      paraComentar: "para comentar."
    }
  };

  const t = translations[language] || translations.es;

  const [post, setPost] = useState(null);
  const [comments, setComments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  // States para interacciones
  const [hasVoted, setHasVoted] = useState(false);
  const [newComment, setNewComment] = useState('');
  const [replyingTo, setReplyingTo] = useState(null); // guardará el objeto del comentario al que se responde
  const [currentUser, setCurrentUser] = useState(null);

  useEffect(() => {
    const userStr = localStorage.getItem('cc_user');
    if (userStr) {
      setCurrentUser(JSON.parse(userStr));
    }

    const fetchData = async () => {
      try {
        const postRes = await axios.get(`${API_BASE}/api/posts/${id}`);
        setPost(postRes.data.post);
        
        const commentsRes = await axios.get(`${API_BASE}/api/posts/${id}/comments`);
        setComments(commentsRes.data.comments);
      } catch (err) {
        console.error(err);
        setError('Error al cargar el post');
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [id]);

  const handleLike = async () => {
    if (hasVoted) return;
    try {
      const res = await axios.post(`${API_BASE}/api/posts/${id}/like`);
      setPost({ ...post, likes: res.data.likes, dislikes: res.data.dislikes });
      setHasVoted(true);
    } catch (err) {
      console.error(err);
    }
  };

  const handleDislike = async () => {
    if (hasVoted) return;
    try {
      const res = await axios.post(`${API_BASE}/api/posts/${id}/dislike`);
      setPost({ ...post, likes: res.data.likes, dislikes: res.data.dislikes });
      setHasVoted(true);
    } catch (err) {
      console.error(err);
    }
  };

  const handleSubmitComment = async (e) => {
    e.preventDefault();
    if (!newComment.trim() || !currentUser) return;

    try {
      const res = await axios.post(`${API_BASE}/api/posts/${id}/comments`, {
        nombre: currentUser.nombre_usuario,
        comentario: newComment,
        respondiendo_a: replyingTo ? replyingTo.id : null
      });
      
      setComments([...comments, res.data.comment]);
      setNewComment('');
      setReplyingTo(null);
    } catch (err) {
      console.error('Error al publicar comentario', err);
      alert('Hubo un error al publicar tu comentario.');
    }
  };

  if (loading) {
    return <div className="post-view-container loading">Cargando post...</div>;
  }

  if (error || !post) {
    return <div className="post-view-container error">{error || 'Post no encontrado'}</div>;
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
    let defaultContenido = [];
    try {
      defaultContenido = typeof obj.contenido === 'string' ? JSON.parse(obj.contenido) : obj.contenido;
    } catch (e) {
      console.error('Error parseando contenido del post', e);
    }
    if (lang === 'es' || !obj.translate) return defaultContenido;
    try {
      const trans = typeof obj.translate === 'string' ? JSON.parse(obj.translate) : obj.translate;
      if (trans[lang] && trans[lang].contenido && trans[lang].contenido.length > 0) {
        return defaultContenido.map(sec => {
          const transSec = trans[lang].contenido.find(s => s.id === sec.id);
          return transSec ? { ...sec, content: transSec.content || sec.content } : sec;
        });
      }
      return defaultContenido;
    } catch (e) {
      return defaultContenido;
    }
  };

  const postTitulo = getTranslated(post, 'titulo', language);
  const sections = getTranslatedContenido(post, language);

  return (
    <div className="post-view-container">
      <div className="post-view-header">
        <Link to="/novedades" className="btn-back">
          <ArrowLeft size={20} /> {t.volver}
        </Link>
      </div>

      <article className="post-article">
        {post.portada && (
          <div className="post-portada-hero">
            <img src={`${API_BASE}${post.portada}`} alt={postTitulo} />
          </div>
        )}

        <div className="post-article-content">
          <h1 className="post-title">{postTitulo}</h1>
          
          <div className="post-meta">
            <span className="post-date">
              <Calendar size={16} /> {new Date(post.fecha).toLocaleDateString()}
            </span>
            <div className="post-stats">
              <span className="stat likes" onClick={handleLike} title={hasVoted ? "Ya has votado" : "Dar Like"} style={{ opacity: hasVoted ? 0.5 : 1 }}>
                <ThumbsUp size={16} /> {post.likes}
              </span>
              <span className="stat dislikes" onClick={handleDislike} title={hasVoted ? "Ya has votado" : "Dar Dislike"} style={{ opacity: hasVoted ? 0.5 : 1 }}>
                <ThumbsDown size={16} /> {post.dislikes}
              </span>
            </div>
          </div>
          
          <div className="post-author">
            {t.escritoPor} <strong>{post.redactor || 'Admin'}</strong>
          </div>

          <div className="post-sections">
            {sections.map((section, index) => (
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
      </article>

      <section className="post-comments-section">
        <h3><MessageSquare size={24} style={{ marginRight: '10px', verticalAlign: 'middle' }} /> {t.comentarios} ({comments.length})</h3>
        
        <div className="comments-list">
          {comments.map((comment) => {
            const isReply = comment.respondiendo_a !== null;
            let replyingToName = null;
            if (isReply) {
              const parent = comments.find(c => c.id === comment.respondiendo_a);
              if (parent) replyingToName = parent.nombre;
            }

            return (
              <div key={comment.id} className={`comment-item ${isReply ? 'reply' : ''}`}>
                <div className="comment-header">
                  <div>
                    <span className="comment-author">{comment.nombre}</span>
                    {replyingToName && <span className="comment-replying-to">{t.enRespuestaA} {replyingToName}</span>}
                  </div>
                  <span className="comment-date">{new Date(comment.fecha).toLocaleDateString()}</span>
                </div>
                <div className="comment-content">
                  {comment.comentario}
                </div>
                <button 
                  className="btn-reply" 
                  onClick={() => {
                    setReplyingTo(comment);
                    document.getElementById('comment-input').focus();
                  }}
                >
                  <Reply size={14} /> {t.responder}
                </button>
              </div>
            );
          })}
          {comments.length === 0 && <p style={{ color: '#aaa' }}>{t.noComentarios}</p>}
        </div>

        {currentUser ? (
          <form className="add-comment-form" onSubmit={handleSubmitComment}>
            {replyingTo && (
              <div className="replying-indicator">
                <span>{t.respondiendoA} <strong>{replyingTo.nombre}</strong></span>
                <button type="button" className="btn-cancel-reply" onClick={() => setReplyingTo(null)}>
                  <X size={16} /> {t.cancelar}
                </button>
              </div>
            )}
            <textarea 
              id="comment-input"
              className="comment-textarea"
              placeholder={t.placeholder} 
              value={newComment}
              onChange={(e) => setNewComment(e.target.value)}
              required
            />
            <button type="submit" className="btn btn-primary">{t.comentar}</button>
          </form>
        ) : (
          <div className="login-to-comment">
            <p>{t.debes} <Link to="/login">{t.iniciarSesion}</Link> {t.paraComentar}</p>
          </div>
        )}
      </section>
    </div>
  );
}