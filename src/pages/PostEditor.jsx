import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import FormattedText from '../components/FormattedText';
import './PostEditor.css';
import { ImagePlus, Plus, Type, AlignLeft, AlignRight, Save, Languages } from 'lucide-react';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:3001';

export default function PostEditor() {
  const navigate = useNavigate();
  const [isAdmin, setIsAdmin] = useState(false);
  const [titulo, setTitulo] = useState('');
  const [portadaFile, setPortadaFile] = useState(null);
  const [portadaPreview, setPortadaPreview] = useState(null);
  
  // Sections: { id, type: 'texto' | 'img-texto' | 'texto-img', content: '', imageFile: null, imagePreview: null, uploadedUrl: null }
  const [sections, setSections] = useState([]);
  const [showSectionMenu, setShowSectionMenu] = useState(false);
  const [loading, setLoading] = useState(false);

  const [isTranslating, setIsTranslating] = useState(false);
  const [translateLang, setTranslateLang] = useState('en');
  const [translations, setTranslations] = useState({
    en: { titulo: '', sections: {} },
    ja: { titulo: '', sections: {} },
    ru: { titulo: '', sections: {} },
    pt: { titulo: '', sections: {} }
  });

  useEffect(() => {
    const userStr = localStorage.getItem('cc_user');
    if (userStr) {
      const user = JSON.parse(userStr);
      if (user.user_rank === 'admin') {
        setIsAdmin(true);
      } else {
        navigate('/novedades');
      }
    } else {
      navigate('/login');
    }
  }, [navigate]);

  const handlePortadaChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setPortadaFile(file);
      setPortadaPreview(URL.createObjectURL(file));
    }
  };

  const addSection = (type) => {
    setSections([...sections, {
      id: Date.now(),
      type,
      content: '',
      imageFile: null,
      imagePreview: null,
      uploadedUrl: null
    }]);
    setShowSectionMenu(false);
  };

  const updateSectionContent = (id, content) => {
    setSections(sections.map(sec => sec.id === id ? { ...sec, content } : sec));
  };

  const updateSectionImage = async (id, file) => {
    if (!file) return;
    const previewUrl = URL.createObjectURL(file);
    
    // Actualizar previsualización inmediatamente
    setSections(sections.map(sec => 
      sec.id === id ? { ...sec, imageFile: file, imagePreview: previewUrl } : sec
    ));

    // Subir imagen al servidor
    const formData = new FormData();
    formData.append('post_image', file);
    
    try {
      const response = await axios.post(`${API_BASE}/api/upload-post-image`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      const imageUrl = response.data.imageUrl;
      
      setSections(sections => sections.map(sec => 
        sec.id === id ? { ...sec, uploadedUrl: imageUrl } : sec
      ));
    } catch (err) {
      console.error('Error al subir imagen de sección', err);
      alert('Error al subir la imagen. Intenta de nuevo.');
    }
  };

  const removeSection = (id) => {
    setSections(sections.filter(sec => sec.id !== id));
  };

  const savePost = async () => {
    if (!titulo) {
      alert('Debes ingresar un título');
      return;
    }
    
    setLoading(true);
    try {
      // Preparar el contenido final (solo guardamos la url de las imágenes, no los files ni previews locales)
      const finalContent = sections.map(sec => ({
        type: sec.type,
        content: sec.content,
        imageUrl: sec.uploadedUrl
      }));

      const formData = new FormData();
      formData.append('titulo', titulo);
      formData.append('contenido', JSON.stringify(finalContent));
      formData.append('translate', JSON.stringify(translations));
      
      // Obtener el nombre del usuario logeado para usarlo como redactor
      const userStr = localStorage.getItem('cc_user');
      let redactorName = 'Admin';
      if (userStr) {
        const user = JSON.parse(userStr);
        if (user.nombre_usuario) {
          redactorName = user.nombre_usuario;
        }
      }
      formData.append('redactor', redactorName);

      if (portadaFile) {
        formData.append('portada', portadaFile);
      }

      await axios.post(`${API_BASE}/api/posts`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });

      alert('Post publicado exitosamente');
      navigate('/novedades');
    } catch (error) {
      console.error(error);
      alert('Error al publicar el post');
    } finally {
      setLoading(false);
    }
  };

  if (!isAdmin) return null;

  return (
    <div className={`post-editor-container ${isTranslating ? 'translating-mode' : ''}`}>
      {/* Mitad Izquierda: Editor */}
      <div className="editor-side">
        <div className="editor-header">
          <h2>Crear Post</h2>
          <div className="header-actions">
            <button onClick={() => setIsTranslating(!isTranslating)} className="btn btn-outline" title="Traducir">
              <Languages size={18} /> {isTranslating ? 'Cerrar Traductor' : 'Traducir'}
            </button>
            <button onClick={savePost} className="btn btn-primary" disabled={loading}>
              <Save size={18} /> {loading ? 'Guardando...' : 'Guardar Post'}
            </button>
          </div>
        </div>

        <div className="editor-fields">
          <div className="portada-upload">
            <label className="portada-label">
              {portadaPreview ? (
                <img src={portadaPreview} alt="Portada" className="portada-preview-img" />
              ) : (
                <div className="portada-placeholder">
                  <ImagePlus size={32} />
                  <span>Subir Portada</span>
                </div>
              )}
              <input type="file" accept="image/*" onChange={handlePortadaChange} hidden />
            </label>
          </div>

          <input 
            type="text" 
            className="title-input" 
            placeholder="Título del Post" 
            value={titulo}
            onChange={(e) => setTitulo(e.target.value)}
          />

          <div className="sections-list">
            {sections.map((section, index) => (
              <div key={section.id} className="section-editor-block">
                <div className="section-header">
                  <span className="section-type-badge">
                    {section.type === 'texto' && <Type size={14} />}
                    {section.type === 'img-texto' && <AlignLeft size={14} />}
                    {section.type === 'texto-img' && <AlignRight size={14} />}
                    {section.type === 'texto' ? 'Solo Texto' : section.type === 'img-texto' ? 'Imagen / Texto' : 'Texto / Imagen'}
                  </span>
                  <button onClick={() => removeSection(section.id)} className="btn-remove">×</button>
                </div>

                <div className={`section-editor-content ${section.type}`}>
                  {(section.type === 'img-texto' || section.type === 'texto-img') && (
                    <div className={`section-img-upload ${section.type === 'texto-img' ? 'order-last' : ''}`}>
                      <label>
                        {section.imagePreview ? (
                          <img src={section.imagePreview} alt="Sección" />
                        ) : (
                          <div className="upload-placeholder">
                            <ImagePlus size={24} />
                          </div>
                        )}
                        <input type="file" accept="image/*" onChange={(e) => updateSectionImage(section.id, e.target.files[0])} hidden />
                      </label>
                    </div>
                  )}
                  <textarea 
                    className="section-textarea"
                    placeholder="Escribe aquí... (Ej: /1,N*Texto*)"
                    value={section.content}
                    onChange={(e) => updateSectionContent(section.id, e.target.value)}
                  />
                </div>
              </div>
            ))}
          </div>

          <div className="add-section-wrapper">
            <button className="btn-add-section" onClick={() => setShowSectionMenu(!showSectionMenu)}>
              <Plus size={24} />
            </button>
            {showSectionMenu && (
              <div className="section-menu">
                <button onClick={() => addSection('texto')}><Type size={16} /> Solo Texto</button>
                <button onClick={() => addSection('img-texto')}><AlignLeft size={16} /> Imagen / Texto</button>
                <button onClick={() => addSection('texto-img')}><AlignRight size={16} /> Texto / Imagen</button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Mitad Derecha: Previsualización o Traducción */}
      <div className="preview-side">
        {isTranslating ? (
          <div className="translation-content">
            <div className="translation-header">
              <h3>Traducción</h3>
              <select 
                value={translateLang} 
                onChange={(e) => setTranslateLang(e.target.value)}
                className="translate-lang-select"
              >
                <option value="en">English</option>
                <option value="ja">日本語</option>
                <option value="ru">Русский</option>
                <option value="pt">Português</option>
              </select>
            </div>
            
            <div className="translation-fields">
              <label className="translation-label">Título ({translateLang})</label>
              <input 
                type="text" 
                className="title-input" 
                placeholder={`Título en ${translateLang}`}
                value={translations[translateLang].titulo}
                onChange={(e) => setTranslations(prev => ({
                  ...prev, [translateLang]: { ...prev[translateLang], titulo: e.target.value }
                }))}
              />

              <div className="translation-sections">
                {sections.map(section => (
                  <div key={section.id} className="translation-section-block">
                    <label className="translation-label">Sección {section.type} - Traducción</label>
                    <textarea 
                      className="section-textarea translation-textarea"
                      placeholder={`Traducción en ${translateLang}...`}
                      rows={12}
                      value={translations[translateLang].sections[section.id] || ''}
                      onChange={(e) => setTranslations(prev => ({
                        ...prev, [translateLang]: { 
                          ...prev[translateLang], 
                          sections: { ...prev[translateLang].sections, [section.id]: e.target.value } 
                        }
                      }))}
                    />
                  </div>
                ))}
              </div>
            </div>
          </div>
        ) : (
          <div className="preview-content">
            {portadaPreview && (
              <div className="preview-portada">
                <img src={portadaPreview} alt="Portada" />
              </div>
            )}
            <h1 className="preview-title">{titulo || 'Título de Previsualización'}</h1>
            
            <div className="preview-sections">
              {sections.map(section => (
                <div key={section.id} className={`preview-section preview-${section.type}`}>
                  {section.type === 'img-texto' && section.imagePreview && (
                    <div className="preview-img-container">
                      <img src={section.imagePreview} alt="Contenido" />
                    </div>
                  )}
                  
                  <div className="preview-text-container">
                    {section.content.split('\n').map((line, i) => (
                      <p key={i} className="preview-paragraph">
                        <FormattedText text={line} />
                      </p>
                    ))}
                  </div>

                  {section.type === 'texto-img' && section.imagePreview && (
                    <div className="preview-img-container">
                      <img src={section.imagePreview} alt="Contenido" />
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}