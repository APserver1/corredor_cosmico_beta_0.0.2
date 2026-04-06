import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import Fondo from './components/Fondo';
import Home from './pages/Home';
import Novela from './pages/Novela';
import NovelDescripcion from './pages/NovelDescripcion';
import EditorNovelas from './pages/EditorNovelas';
import Login from './pages/Login';
import Register from './pages/Register';
import TestPage from './pages/TestPage';
import PlaceholderPage from './pages/PlaceholderPage';
import Configuracion from './pages/Configuracion';
import Novedades from './pages/Novedades';
import PostEditor from './pages/PostEditor';
import PostView from './pages/PostView';
import UserProfile from './pages/UserProfile';
import Personajes from './pages/Personajes';
import EditorPersonajes from './pages/EditorPersonajes';
import VisorPersonajes from './pages/VisorPersonajes';
import CapEditor from './pages/CapEditor';
import CapituloVisor from './pages/CapituloVisor';
import MapaCosmico from './pages/MapaCosmico';
import UniverseEditor from './pages/UniverseEditor';
import UniverseExplorer from './pages/UniverseExplorer';
import './App.css';

function App() {
  return (
    <Router>
      <div className="app">
        <Fondo />
        <Navbar />
        <main className="main-content">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/novedades" element={<Novedades />} />
            <Route path="/post_editor" element={<PostEditor />} />
            <Route path="/post/:id" element={<PostView />} />
            <Route path="/user_profile" element={<UserProfile />} />
            <Route path="/novela" element={<Novela />} />
            <Route path="/editor_novelas" element={<EditorNovelas />} />
            <Route path="/editor_novelas/:id" element={<EditorNovelas />} />
            <Route path="/novel_descripcion/:id" element={<NovelDescripcion />} />
            <Route path="/capitulo/:id" element={<CapituloVisor />} />
            <Route path="/cap_editor/:novel_id" element={<CapEditor />} />
            <Route path="/cap_editor/edit/:cap_id" element={<CapEditor />} />
            <Route path="/mapa-cosmico" element={<MapaCosmico />} />
            <Route path="/universe_editor/:id" element={<UniverseEditor />} />
            <Route path="/universe_explorer/:id" element={<UniverseExplorer />} />
            <Route path="/arte" element={<PlaceholderPage title="Arte" />} />
            <Route path="/personajes" element={<Personajes />} />
            <Route path="/editor_personajes" element={<EditorPersonajes />} />
            <Route path="/editor_personajes/:id" element={<EditorPersonajes />} />
            <Route path="/personaje/:id" element={<VisorPersonajes />} />
            <Route path="/juego" element={<PlaceholderPage title="Juego" />} />
            <Route path="/configuracion" element={<Configuracion />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/test" element={<TestPage />} />
          </Routes>
        </main>
      </div>
    </Router>
  );
}

export default App;
