import { useEffect, useState } from 'react';
import { useLocation, Link } from 'react-router-dom';
import axios from 'axios';
import { Plus, ThumbsUp, ThumbsDown, Calendar } from 'lucide-react';
import './Novedades.css';
import { useLanguage } from '../contexts/LanguageContext';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:3001';

export default function Novedades() {
  const location = useLocation();
  const [showAlert, setShowAlert] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const { language } = useLanguage();

  const translations = {
    es: {
      sesionIniciada: "Sesion Iniciada Correctamente",
      anadirPost: "Añadir Post",
      novedades: "Novedades",
      descripcion: "Últimas noticias y actualizaciones de la comunidad.",
      cargando: "Cargando...",
      noPosts: "No hay posts disponibles aún.",
      sinPortada: "Sin Portada",
      por: "Por:"
    },
    en: {
      sesionIniciada: "Session Started Successfully",
      anadirPost: "Add Post",
      novedades: "News",
      descripcion: "Latest news and community updates.",
      cargando: "Loading...",
      noPosts: "No posts available yet.",
      sinPortada: "No Cover",
      por: "By:"
    },
    ja: {
      sesionIniciada: "ログインに成功しました",
      anadirPost: "投稿を追加",
      novedades: "ニュース",
      descripcion: "最新のニュースとコミュニティの更新。",
      cargando: "読み込み中...",
      noPosts: "利用可能な投稿はまだありません。",
      sinPortada: "カバーなし",
      por: "投稿者:"
    },
    ru: {
      sesionIniciada: "Сеанс успешно начат",
      anadirPost: "Добавить пост",
      novedades: "Новости",
      descripcion: "Последние новости и обновления сообщества.",
      cargando: "Загрузка...",
      noPosts: "Пока нет доступных постов.",
      sinPortada: "Без обложки",
      por: "От:"
    },
    pt: {
      sesionIniciada: "Sessão Iniciada com Sucesso",
      anadirPost: "Adicionar Post",
      novedades: "Novidades",
      descripcion: "Últimas notícias e atualizações da comunidade.",
      cargando: "Carregando...",
      noPosts: "Ainda não há posts disponíveis.",
      sinPortada: "Sem Capa",
      por: "Por:"
    }
  };

  const t = translations[language] || translations.es;

  useEffect(() => {
    if (location.state?.loginSuccess) {
      setShowAlert(true);
      const timer = setTimeout(() => setShowAlert(false), 5000);
      return () => clearTimeout(timer);
    }
  }, [location]);

  useEffect(() => {
    const userStr = localStorage.getItem('cc_user');
    if (userStr) {
      const user = JSON.parse(userStr);
      console.log("Usuario actual:", user); // Para depuración
      if (user.user_rank && user.user_rank.trim().toLowerCase() === 'admin') {
        setIsAdmin(true);
      }
    }

    const fetchPosts = async () => {
      try {
        const response = await axios.get(`${API_BASE}/api/posts`);
        setPosts(response.data.posts);
      } catch (error) {
        console.error('Error al cargar posts', error);
      } finally {
        setLoading(false);
      }
    };

    fetchPosts();
  }, []);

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
    <div className="novedades-container">
      {showAlert && (
        <div className="success-alert-top-left">
          {t.sesionIniciada}
        </div>
      )}

      {isAdmin && (
        <Link to="/post_editor" className="btn-add-post" title={t.anadirPost}>
          <Plus size={32} />
        </Link>
      )}

      <div className="novedades-header">
        <h1>{t.novedades}</h1>
        <p>{t.descripcion}</p>
      </div>

      {loading ? (
        <div className="loading-posts">{t.cargando}</div>
      ) : (
        <div className="posts-grid">
          {posts.length === 0 ? (
            <p className="no-posts">{t.noPosts}</p>
          ) : (
            posts.map(post => {
              const postTitulo = getTranslated(post, 'titulo', language);
              return (
              <Link to={`/post/${post.id}`} key={post.id} className="post-card">
                {post.portada ? (
                  <div className="post-card-img">
                    <img src={`${API_BASE}${post.portada}`} alt={postTitulo} />
                  </div>
                ) : (
                  <div className="post-card-img placeholder">
                    <span>{t.sinPortada}</span>
                  </div>
                )}
                <div className="post-card-content">
                  <h2 className="post-card-title">{postTitulo}</h2>
                  <p className="post-author" style={{ fontSize: '0.9rem', color: '#aaa', margin: '0.5rem 0' }}>{t.por} {post.redactor || 'Admin'}</p>
                  <div className="post-card-meta">
                      <span className="date">
                        <Calendar size={14} /> {new Date(post.fecha).toLocaleDateString()}
                      </span>
                      <div className="stats">
                        <span className="likes"><ThumbsUp size={14} /> {post.likes}</span>
                        <span className="dislikes"><ThumbsDown size={14} /> {post.dislikes}</span>
                      </div>
                    </div>
                </div>
              </Link>
            )})
          )}
        </div>
      )}
    </div>
  );
}
