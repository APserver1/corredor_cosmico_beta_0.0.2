import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { Upload, Plus, Trash2, Save, X, Image as ImageIcon, Type, AlignLeft, AlignRight, ArrowLeft, Languages } from 'lucide-react';
import FormattedText from '../components/FormattedText';
import './EditorNovelas.css'; // Reutilizamos estilos del editor
import './CapEditor.css';
import './NovelDescripcion.css'; // Para la previsualización

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:3001';

export default function CapEditor() {
  const { novel_id, cap_id } = useParams();
  const navigate = useNavigate();
  const isEditing = !!cap_id;

  const [titulo, setTitulo] = useState('');
  const [numero, setNumero] = useState('');
  const [portadaFile, setPortadaFile] = useState(null);
  const [portadaPreview, setPortadaPreview] = useState(null);
  const [existingPortada, setExistingPortada] = useState(null);
  const [contenido, setContenido] = useState([]);
  const [loading, setLoading] = useState(false);
  const [initialLoad, setInitialLoad] = useState(isEditing);

  const [isTranslating, setIsTranslating] = useState(false);
  const [translateLang, setTranslateLang] = useState('en');
  const [translations, setTranslations] = useState({
    en: { titulo: '', contenido: {} },
    ja: { titulo: '', contenido: {} },
    ru: { titulo: '', contenido: {} },
    pt: { titulo: '', contenido: {} }
  });

  useEffect(() => {
    // Check if user is admin
    const userStr = localStorage.getItem('cc_user');
    if (!userStr) {
      navigate('/novela');
      return;
    }
    const user = JSON.parse(userStr);
    if (!user.user_rank || user.user_rank.trim().toLowerCase() !== 'admin') {
      navigate('/novela');
      return;
    }

    if (isEditing) {
      const fetchChapter = async () => {
        try {
          const response = await axios.get(`${API_BASE}/api/chapters/${cap_id}`);
          const chapter = response.data.chapter;
          setTitulo(chapter.titulo);
          setNumero(chapter.numero_capitulo);
          if (chapter.portada) {
            setExistingPortada(chapter.portada);
            setPortadaPreview(`${API_BASE}${chapter.portada}`);
          }
          setContenido(chapter.contenido || []);
        } catch (error) {
          console.error('Error fetching chapter:', error);
          alert('Error al cargar el capítulo.');
        } finally {
          setInitialLoad(false);
        }
      };
      fetchChapter();
    }
  }, [cap_id, isEditing, navigate]);

  const handlePortadaChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setPortadaFile(file);
      setPortadaPreview(URL.createObjectURL(file));
    }
  };

  const removePortada = () => {
    setPortadaFile(null);
    setPortadaPreview(null);
    setExistingPortada(null);
  };

  const addSeccion = (tipo) => {
    setContenido([...contenido, { tipo, contenido: '', imagen: '' }]);
  };

  const updateSeccion = (index, campo, valor) => {
    const newContenido = [...contenido];
    newContenido[index][campo] = valor;
    setContenido(newContenido);
  };

  const removeSeccion = (index) => {
    const newContenido = [...contenido];
    newContenido.splice(index, 1);
    setContenido(newContenido);
  };

  const handleSeccionImageUpload = async (index, e) => {
    const file = e.target.files[0];
    if (!file) return;

    const formData = new FormData();
    formData.append('capitulo_image', file);

    try {
      const response = await axios.post(`${API_BASE}/api/upload-chapter-image`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      updateSeccion(index, 'imagen', response.data.imageUrl);
    } catch (error) {
      console.error('Error uploading chapter image:', error);
      alert('Error al subir la imagen.');
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!titulo || contenido.length === 0 || numero === '') {
      alert('Por favor, ingresa un número de capítulo, un título y al menos una sección de contenido.');
      return;
    }

    setLoading(true);
    const formData = new FormData();
    formData.append('titulo', titulo);
    formData.append('numero_capitulo', numero);
    formData.append('contenido', JSON.stringify(contenido));
    formData.append('translate', JSON.stringify(translations));
    
    if (novel_id) {
      formData.append('novel_id', novel_id);
    }
    
    if (portadaFile) {
      formData.append('capitulo_portada', portadaFile);
    } else if (existingPortada) {
      formData.append('existing_portada', existingPortada);
    }

    try {
      if (isEditing) {
        await axios.put(`${API_BASE}/api/chapters/${cap_id}`, formData, {
          headers: { 'Content-Type': 'multipart/form-data' }
        });
        alert('Capítulo actualizado exitosamente!');
        navigate(-1); // Go back
      } else {
        await axios.post(`${API_BASE}/api/chapters`, formData, {
          headers: { 'Content-Type': 'multipart/form-data' }
        });
        alert('Capítulo creado exitosamente!');
        navigate(`/novel_descripcion/${novel_id}`);
      }
    } catch (error) {
      console.error('Error saving chapter:', error);
      alert('Hubo un error al guardar el capítulo.');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!isEditing) return;
    
    if (window.confirm('¿Estás seguro de que deseas eliminar este capítulo? Esta acción no se puede deshacer.')) {
      setLoading(true);
      try {
        await axios.delete(`${API_BASE}/api/chapters/${cap_id}`);
        alert('Capítulo eliminado exitosamente!');
        navigate(`/novel_descripcion/${novel_id}`);
      } catch (error) {
        console.error('Error deleting chapter:', error);
        alert('Hubo un error al eliminar el capítulo.');
        setLoading(false);
      }
    }
  };

  if (initialLoad) return <div className="loading-screen">Cargando...</div>;

  return (
    <div className={`editor-novela-container cap-editor-override ${isTranslating ? 'translating-mode' : ''}`}>
      <div className="editor-novela-content cap-editor-override">
        <div className="editor-header" style={{ padding: '1rem 2rem', background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(10px)', borderRadius: '12px', margin: '0 2rem 1rem' }}>
          <button type="button" className="btn-cancel" onClick={() => navigate(-1)}>
            <ArrowLeft size={20} /> Volver
          </button>
          <h2>{isEditing ? 'Editar Capítulo' : 'Nuevo Capítulo'}</h2>
          <div style={{ display: 'flex', gap: '1rem' }}>
            <button type="button" onClick={() => setIsTranslating(!isTranslating)} className="btn btn-outline" title="Traducir">
              <Languages size={18} /> {isTranslating ? 'Cerrar Traductor' : 'Traducir'}
            </button>
            {isEditing && (
              <button type="button" className="btn-delete-section" onClick={handleDelete} disabled={loading} style={{ padding: '0.5rem 1rem', background: 'rgba(255, 0, 0, 0.2)', color: '#ff4444', borderRadius: '8px', border: '1px solid #ff4444' }}>
                <Trash2 size={20} /> Eliminar
              </button>
            )}
            <button type="button" className="btn-save" onClick={handleSave} disabled={loading}>
              <Save size={20} /> {loading ? 'Guardando...' : 'Guardar Capítulo'}
            </button>
          </div>
        </div>

        <div className="editor-split-layout cap-editor-override">
          {/* Lado Izquierdo: Formulario */}
          <div className="editor-form-side cap-editor-override">
            <div className="form-group">
              <label>NÚMERO DE CAPÍTULO *</label>
              <input 
                type="number" 
                step="0.01"
                value={numero} 
                onChange={(e) => setNumero(e.target.value)} 
                placeholder="Ej: 1 o 1.5"
                required 
              />
            </div>

            <div className="form-group">
              <label>TÍTULO DEL CAPÍTULO *</label>
              <input 
                type="text" 
                value={titulo} 
                onChange={(e) => setTitulo(e.target.value)} 
                placeholder="Ej: Capítulo 1: El Comienzo"
                required 
              />
            </div>

            <div className="form-group">
              <label>PORTADA (CUADRADA RECOMENDADA)</label>
              <div className="image-upload-container square-upload">
                {portadaPreview ? (
                  <div className="image-preview">
                    <img src={portadaPreview} alt="Portada" />
                    <button type="button" className="btn-remove-img" onClick={removePortada}>
                      <X size={20} />
                    </button>
                  </div>
                ) : (
                  <label className="upload-placeholder">
                    <Upload size={40} />
                    <span>Subir Portada</span>
                    <input 
                      type="file" 
                      accept="image/*" 
                      onChange={handlePortadaChange} 
                      style={{ display: 'none' }} 
                    />
                  </label>
                )}
              </div>
            </div>

            <div className="form-group flex-expand">
              <label>CONTENIDO DEL CAPÍTULO</label>
              <p className="helper-text">Usa sintaxis /tamaño,N,S,D*texto* para dar formato.</p>
              
              <div className="material-extra-list">
                {contenido.map((seccion, index) => (
                  <div key={index} className="material-item">
                    <div className="material-item-header">
                      <h4>Sección {index + 1} ({seccion.tipo})</h4>
                      <button type="button" className="btn-delete-section" onClick={() => removeSeccion(index)}>
                        <Trash2 size={18} />
                      </button>
                    </div>
                    
                    <div className={`material-item-body ${seccion.tipo !== 'texto' ? 'body-split' : ''}`}>
                      {seccion.tipo === 'img-texto' && (
                        <div className="section-image-upload">
                          <label className="img-upload-box">
                            {seccion.imagen ? (
                              <img src={`${API_BASE}${seccion.imagen}`} alt="Sección" />
                            ) : (
                              <>
                                <Upload size={24} />
                                <span>Subir Img</span>
                              </>
                            )}
                            <input type="file" accept="image/*" onChange={(e) => handleSeccionImageUpload(index, e)} style={{ display: 'none' }} />
                          </label>
                        </div>
                      )}
                      
                      <textarea 
                        value={seccion.contenido}
                        onChange={(e) => updateSeccion(index, 'contenido', e.target.value)}
                        placeholder="Contenido de la sección..."
                        className="textarea-expand"
                      />

                      {seccion.tipo === 'texto-img' && (
                        <div className="section-image-upload">
                          <label className="img-upload-box">
                            {seccion.imagen ? (
                              <img src={`${API_BASE}${seccion.imagen}`} alt="Sección" />
                            ) : (
                              <>
                                <Upload size={24} />
                                <span>Subir Img</span>
                              </>
                            )}
                            <input type="file" accept="image/*" onChange={(e) => handleSeccionImageUpload(index, e)} style={{ display: 'none' }} />
                          </label>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>

              <div className="add-section-buttons">
                <button type="button" className="btn-add-section" onClick={() => addSeccion('texto')}>
                  <Type size={18} /> Añadir Texto
                </button>
                <button type="button" className="btn-add-section" onClick={() => addSeccion('img-texto')}>
                  <AlignLeft size={18} /> Añadir Img/Texto
                </button>
                <button type="button" className="btn-add-section" onClick={() => addSeccion('texto-img')}>
                  <AlignRight size={18} /> Añadir Texto/Img
                </button>
              </div>
            </div>
          </div>

          {/* Lado Derecho: Previsualización o Traducción */}
          <div className="editor-preview-side cap-editor-override">
            {isTranslating ? (
              <div className="translation-content" style={{ background: 'rgba(0,0,0,0.6)', padding: '2rem', borderRadius: '12px', backdropFilter: 'blur(10px)' }}>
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

                  {contenido.length > 0 && (
                    <div className="translation-sections">
                      <h4 className="translation-subtitle">Contenido del Capítulo</h4>
                      {contenido.map((seccion, index) => (
                        <div key={index} className="translation-section-block">
                          <label className="translation-label">Sección {index + 1} ({seccion.tipo}) - Traducción</label>
                          <textarea 
                            className="section-textarea translation-textarea"
                            placeholder={`Traducción en ${translateLang}...`}
                            rows={15}
                            value={translations[translateLang].contenido[index] || ''}
                            onChange={(e) => setTranslations(prev => ({
                              ...prev, [translateLang]: { 
                                ...prev[translateLang], 
                                contenido: { ...prev[translateLang].contenido, [index]: e.target.value } 
                              }
                            }))}
                          />
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <>
                <h3 className="preview-title" style={{ background: 'rgba(0,0,0,0.6)', padding: '1rem', borderRadius: '12px', backdropFilter: 'blur(10px)', marginBottom: '1rem' }}>Previsualización</h3>
                
                <div className="preview-mode" style={{ padding: '1rem', background: 'rgba(0,0,0,0.6)', borderRadius: '12px', backdropFilter: 'blur(10px)' }}>
                  <div className="novel-desc-content" style={{ maxWidth: '100%', padding: '0', background: 'transparent', border: 'none', boxShadow: 'none' }}>
                    <div className="novel-desc-right" style={{ width: '100%', gap: '1rem' }}>
                      <h1 className="novel-titulo" style={{ fontSize: '2rem' }}>{titulo || 'Título del Capítulo'}</h1>
                      
                      {portadaPreview && (
                        <div style={{ marginBottom: '1rem', display: 'flex', justifyContent: 'center' }}>
                          <img src={portadaPreview} alt="Portada Preview" style={{ maxWidth: '200px', borderRadius: '12px', boxShadow: '0 4px 15px rgba(0,0,0,0.5)' }} />
                        </div>
                      )}

                      {contenido.length > 0 && (
                        <div className="novel-section">
                          <div className="novel-material-extra" style={{ gap: '1rem' }}>
                            {contenido.map((seccion, index) => (
                              <div key={index} className={`material-section type-${seccion.tipo}`}>
                                {seccion.tipo === 'texto' && (
                                  <div className="material-texto">
                                    {seccion.contenido ? <FormattedText text={seccion.contenido} /> : <p className="preview-placeholder">Texto...</p>}
                                  </div>
                                )}
                                {seccion.tipo === 'img-texto' && (
                                  <div className="material-img-texto">
                                    <div className="material-img-wrapper">
                                      {seccion.imagen ? (
                                        <img src={`${API_BASE}${seccion.imagen}`} alt="Material Extra" />
                                      ) : (
                                        <div className="preview-img-placeholder"><ImageIcon size={32} /></div>
                                      )}
                                    </div>
                                    <div className="material-texto">
                                      {seccion.contenido ? <FormattedText text={seccion.contenido} /> : <p className="preview-placeholder">Texto...</p>}
                                    </div>
                                  </div>
                                )}
                                {seccion.tipo === 'texto-img' && (
                                  <div className="material-texto-img">
                                    <div className="material-texto">
                                      {seccion.contenido ? <FormattedText text={seccion.contenido} /> : <p className="preview-placeholder">Texto...</p>}
                                    </div>
                                    <div className="material-img-wrapper">
                                      {seccion.imagen ? (
                                        <img src={`${API_BASE}${seccion.imagen}`} alt="Material Extra" />
                                      ) : (
                                        <div className="preview-img-placeholder"><ImageIcon size={32} /></div>
                                      )}
                                    </div>
                                  </div>
                                )}
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
