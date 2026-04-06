import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Menu, X, LogIn, UserPlus, LogOut } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import './Navbar.css';

const translations = {
  es: {
    brand: "Corredor Cosmico",
    logout: "Cerrar Sesión",
    login: "Iniciar Sesión",
    register: "Registrarse",
    menu: "Menú",
    home: "Inicio",
    news: "Novedades",
    novel: "Novela",
    map: "Mapa Cosmico",
    art: "Arte",
    characters: "Personajes",
    game: "Juego",
    config: "Configuración"
  },
  en: {
    brand: "Cosmic Corridor",
    logout: "Log Out",
    login: "Log In",
    register: "Sign Up",
    menu: "Menu",
    home: "Home",
    news: "News",
    novel: "Novel",
    map: "Cosmic Map",
    art: "Art",
    characters: "Characters",
    game: "Game",
    config: "Settings"
  },
  ja: {
    brand: "コズミック・コリドー",
    logout: "ログアウト",
    login: "ログイン",
    register: "登録",
    menu: "メニュー",
    home: "ホーム",
    news: "ニュース",
    novel: "小説",
    map: "コズミックマップ",
    art: "アート",
    characters: "キャラクター",
    game: "ゲーム",
    config: "設定"
  },
  ru: {
    brand: "Космический Коридор",
    logout: "Выйти",
    login: "Войти",
    register: "Регистрация",
    menu: "Меню",
    home: "Главная",
    news: "Новости",
    novel: "Новелла",
    map: "Космическая Карта",
    art: "Искусство",
    characters: "Персонажи",
    game: "Игра",
    config: "Настройки"
  },
  pt: {
    brand: "Corredor Cósmico",
    logout: "Sair",
    login: "Entrar",
    register: "Registrar",
    menu: "Menu",
    home: "Início",
    news: "Novidades",
    novel: "Novela",
    map: "Mapa Cósmico",
    art: "Arte",
    characters: "Personagens",
    game: "Jogo",
    config: "Configurações"
  }
};

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:3001';

export default function Navbar() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [user, setUser] = useState(null);
  const navigate = useNavigate();
  const { language } = useLanguage();
  const t = translations[language] || translations.es;

  // Función para cargar el usuario desde localStorage
  const loadUser = () => {
    const storedUser = localStorage.getItem('cc_user');
    if (storedUser) {
      setUser(JSON.parse(storedUser));
    } else {
      setUser(null);
    }
  };

  useEffect(() => {
    // Cargar usuario al montar el componente
    loadUser();

    // Escuchar el evento de almacenamiento para actualizar cuando se inicie sesión
    window.addEventListener('storage', loadUser);
    
    return () => {
      window.removeEventListener('storage', loadUser);
    };
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('cc_user');
    setUser(null);
    navigate('/');
  };

  const toggleSidebar = () => {
    setIsSidebarOpen(!isSidebarOpen);
  };

  const closeSidebar = () => {
    setIsSidebarOpen(false);
  };

  return (
    <>
      <nav className="navbar">
        <div className="navbar-left">
          <button className="menu-button" onClick={toggleSidebar}>
            <Menu size={28} color="white" />
          </button>
          <div className="navbar-brand">
            <Link to="/" className="brand-link">
              <h2>{t.brand}</h2>
            </Link>
          </div>
        </div>
        
        <div className="navbar-links">
          <div className="auth-buttons">
            {user ? (
              <div className="user-profile-nav">
                <Link to="/user_profile" className="profile-link">
                  <img 
                    src={user.foto_perfil ? (user.foto_perfil.startsWith('http') ? user.foto_perfil : `${API_BASE}${user.foto_perfil}`) : `${API_BASE}/static/foto_perfil_generico.png`} 
                    alt="Perfil" 
                    className="nav-profile-pic"
                    onError={(e) => { e.target.src = `${API_BASE}/static/foto_perfil_generico.png`; }}
                  />
                  <span className="nav-username">{user.nombre_usuario}</span>
                </Link>
                <button onClick={handleLogout} className="btn btn-outline btn-logout" title={t.logout}>
                  <LogOut size={16} />
                </button>
              </div>
            ) : (
              <>
                <Link to="/login" className="btn btn-outline">
                  <LogIn size={16} /> {t.login}
                </Link>
                <Link to="/register" className="btn btn-primary">
                  <UserPlus size={16} /> {t.register}
                </Link>
              </>
            )}
          </div>
        </div>
      </nav>

      {/* Sidebar Overlay */}
      {isSidebarOpen && (
        <div className="sidebar-overlay" onClick={closeSidebar}></div>
      )}

      {/* Sidebar Menu */}
      <div className={`sidebar ${isSidebarOpen ? 'open' : ''}`}>
        <div className="sidebar-header">
          <h2>{t.menu}</h2>
          <button className="close-button" onClick={closeSidebar}>
            <X size={28} color="white" />
          </button>
        </div>
        <div className="sidebar-content">
                  <Link to="/" className="sidebar-item" onClick={closeSidebar}>{t.home}</Link>
                  <Link to="/novedades" className="sidebar-item" onClick={closeSidebar}>{t.news}</Link>
                  <Link to="/novela" className="sidebar-item" onClick={closeSidebar}>{t.novel}</Link>
                  <Link to="/mapa-cosmico" className="sidebar-item" onClick={closeSidebar}>{t.map}</Link>
          <Link to="/arte" className="sidebar-item" onClick={closeSidebar}>{t.art}</Link>
          <Link to="/personajes" className="sidebar-item" onClick={closeSidebar}>{t.characters}</Link>
          <Link to="/juego" className="sidebar-item" onClick={closeSidebar}>{t.game}</Link>
          <Link to="/configuracion" className="sidebar-item" onClick={closeSidebar}>{t.config}</Link>
        </div>
      </div>
    </>
  );
}
