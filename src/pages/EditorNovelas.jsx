import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { Upload, Plus, Trash2, Save, X, Image as ImageIcon, Type, AlignLeft, AlignRight, Languages } from 'lucide-react';
import FormattedText from '../components/FormattedText';
import './EditorNovelas.css';
import './NovelDescripcion.css'; // Importamos para usar los estilos en la previsualización

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:3001';

export default function EditorNovelas() {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEditing = !!id;

  const [formData, setFormData] = useState({
    titulo: '',
    sinopsis: '',
    lock_pro: 0,
    lock_ultra: 0,
    lock_cosmic: 0
  });
  
  const [portada, setPortada] = useState(null);
  const [portadaPreview, setPortadaPreview] = useState(null);
  const [existingPortada, setExistingPortada] = useState(null);

  const [materialExtra, setMaterialExtra] = useState([]);
  const [loading, setLoading] = useState(isEditing);

  const [isTranslating, setIsTranslating] = useState(false);
  const [translateLang, setTranslateLang] = useState('en');
  const [translations, setTranslations] = useState({
    en: { titulo: '', sinopsis: '', material_extra: {} },
    ja: { titulo: '', sinopsis: '', material_extra: {} },
    ru: { titulo: '', sinopsis: '', material_extra: {} },
    pt: { titulo: '', sinopsis: '', material_extra: {} }
  });

  useEffect(() => {
    // Check admin
    const userStr = localStorage.getItem('cc_user');
    if (!userStr) {
      navigate('/login');
      return;
    }
    const user = JSON.parse(userStr);
    if (!user.user_rank || user.user_rank.trim().toLowerCase() !== 'admin') {
      navigate('/');
      return;
    }

    if (isEditing) {
      const fetchNovela = async () => {
        try {
          const response = await axios.get(`${API_BASE}/api/novels/${id}`);
          const novela = response.data.novel;
          setFormData({
            titulo: novela.titulo || '',
            sinopsis: novela.sinopsis || '',
            lock_pro: novela.lock_pro || 0,
            lock_ultra: novela.lock_ultra || 0,
            lock_cosmic: novela.lock_cosmic || 0
          });
          if (novela.portada) {
            setExistingPortada(novela.portada);
            setPortadaPreview(`${API_BASE}${novela.portada}`);
          }
          setMaterialExtra(novela.material_extra || []);
        } catch (error) {
          console.error('Error fetching novela:', error);
          alert('Error al cargar la novela.');
        } finally {
          setLoading(false);
        }
      };
      fetchNovela();
    }
  }, [id, isEditing, navigate]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handlePortadaChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setPortada(file);
      setPortadaPreview(URL.createObjectURL(file));
    }
  };

  // Material Extra functions
  const addMaterialSection = (tipo) => {
    setMaterialExtra([...materialExtra, { tipo, contenido: '', imagen: '' }]);
  };

  const updateMaterialSection = (index, field, value) => {
    const newMaterial = [...materialExtra];
    newMaterial[index][field] = value;
    setMaterialExtra(newMaterial);
  };

  const removeMaterialSection = (index) => {
    const newMaterial = [...materialExtra];
    newMaterial.splice(index, 1);
    setMaterialExtra(newMaterial);
  };

  const handleMaterialImageUpload = async (index, e) => {
    const file = e.target.files[0];
    if (!file) return;

    const formData = new FormData();
    formData.append('post_image', file);

    try {
      const response = await axios.post(`${API_BASE}/api/upload-post-image`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      updateMaterialSection(index, 'imagen', response.data.imageUrl);
    } catch (error) {
      console.error('Error uploading material image:', error);
      alert('Error al subir la imagen del material extra.');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.titulo) {
      alert('El título es requerido.');
      return;
    }

    const submitData = new FormData();
    submitData.append('titulo', formData.titulo);
    submitData.append('sinopsis', formData.sinopsis);
    submitData.append('material_extra', JSON.stringify(materialExtra));
    submitData.append('translate', JSON.stringify(translations));
    submitData.append('lock_pro', formData.lock_pro);
    submitData.append('lock_ultra', formData.lock_ultra);
    submitData.append('lock_cosmic', formData.lock_cosmic);

    if (portada) {
      submitData.append('portada', portada);
    } else if (existingPortada) {
      submitData.append('existing_portada', existingPortada);
    }

    try {
      if (isEditing) {
        await axios.put(`${API_BASE}/api/novels/${id}`, submitData, {
          headers: { 'Content-Type': 'multipart/form-data' }
        });
        alert('Novela actualizada con éxito.');
      } else {
        await axios.post(`${API_BASE}/api/novels`, submitData, {
          headers: { 'Content-Type': 'multipart/form-data' }
        });
        alert('Novela creada con éxito.');
      }
      navigate('/novela');
    } catch (error) {
      console.error('Error guardando la novela:', error);
      alert('Error al guardar la novela.');
    }
  };

  if (loading) return <div className="editor-loading">Cargando...</div>;

  return (
    <div className={`editor-novela-container ${isTranslating ? 'translating-mode' : ''}`}>
      <div className="editor-novela-content">
        <div className="editor-header">
          <h2>{isEditing ? 'Editar Novela' : 'Nueva Novela'}</h2>
          <div className="header-actions">
            <button onClick={() => setIsTranslating(!isTranslating)} className="btn btn-outline" title="Traducir">
              <Languages size={18} /> {isTranslating ? 'Cerrar Traductor' : 'Traducir'}
            </button>
          </div>
        </div>
        
        <div className="editor-split-layout">
          {/* Lado Izquierdo: Formulario */}
          <div className="editor-form-side">
            <form onSubmit={handleSubmit} className="editor-novela-form">
              <div className="form-grid">
                <div className="form-column">
                  <div className="form-group">
                    <label>Título *</label>
                    <input 
                      type="text" 
                      name="titulo" 
                      value={formData.titulo} 
                      onChange={handleChange} 
                      required 
                      placeholder="Ej: El Corredor Cósmico"
                    />
                  </div>

                  <div className="form-group flex-expand">
                    <label>Sinopsis</label>
                    <textarea 
                      name="sinopsis" 
                      value={formData.sinopsis} 
                      onChange={handleChange} 
                      placeholder="Describe de qué trata la novela..."
                      className="textarea-expand"
                    />
                  </div>
                </div>

                <div className="form-column">
                  <div className="form-group">
                    <label>Portada (Relación 2:3 recomendada)</label>
                    <div className="upload-box" onClick={() => document.getElementById('portada-upload').click()}>
                      {portadaPreview ? (
                        <img src={portadaPreview} alt="Preview Portada" className="preview-image" />
                      ) : (
                        <div className="upload-placeholder">
                          <Upload size={32} />
                          <span>Subir Portada</span>
                        </div>
                      )}
                      <input 
                        id="portada-upload" 
                        type="file" 
                        accept="image/*" 
                        onChange={handlePortadaChange} 
                        style={{ display: 'none' }} 
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* Material Extra Section */}
              <div className="material-extra-editor">
                <h3>Material Extra</h3>
                <p className="hint-text">Añade secciones adicionales a la novela (lore, mapas, personajes, etc.). Usa sintaxis /tamaño,N,S,D*texto* para dar formato al texto.</p>
                
                <div className="material-sections-list">
                  {materialExtra.map((seccion, index) => (
                    <div key={index} className="material-section-edit">
                      <div className="section-header">
                        <h4>Sección {index + 1} ({seccion.tipo})</h4>
                        <button type="button" className="btn-remove-section" onClick={() => removeMaterialSection(index)} title="Eliminar Sección">
                          <Trash2 size={18} />
                        </button>
                      </div>
                      
                      <div className={`section-body ${seccion.tipo !== 'texto' ? 'body-split' : ''}`}>
                        {seccion.tipo === 'img-texto' && (
                          <div className="section-image-upload">
                            <label className="img-upload-box">
                              {seccion.imagen ? (
                                <img src={`${API_BASE}${seccion.imagen}`} alt={`Sección ${index + 1}`} />
                              ) : (
                                <div className="upload-placeholder-small">
                                  <ImageIcon size={24} />
                                  <span>Subir Imagen</span>
                                </div>
                              )}
                              <input 
                                type="file" 
                                accept="image/*" 
                                onChange={(e) => handleMaterialImageUpload(index, e)} 
                                style={{ display: 'none' }} 
                              />
                            </label>
                          </div>
                        )}

                        <div className="section-text-input">
                          <textarea 
                            placeholder="Contenido de la sección..." 
                            value={seccion.contenido} 
                            onChange={(e) => updateMaterialSection(index, 'contenido', e.target.value)}
                            rows="4"
                          />
                        </div>

                        {seccion.tipo === 'texto-img' && (
                          <div className="section-image-upload">
                            <label className="img-upload-box">
                              {seccion.imagen ? (
                                <img src={`${API_BASE}${seccion.imagen}`} alt={`Sección ${index + 1}`} />
                              ) : (
                                <div className="upload-placeholder-small">
                                  <ImageIcon size={24} />
                                  <span>Subir Imagen</span>
                                </div>
                              )}
                              <input 
                                type="file" 
                                accept="image/*" 
                                onChange={(e) => handleMaterialImageUpload(index, e)} 
                                style={{ display: 'none' }} 
                              />
                            </label>
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>

                <div className="add-section-buttons">
                  <button type="button" className="btn-add-section" onClick={() => addMaterialSection('texto')}>
                    <Type size={16} /> Añadir Texto
                  </button>
                  <button type="button" className="btn-add-section" onClick={() => addMaterialSection('img-texto')}>
                    <AlignLeft size={16} /> Añadir Img/Texto
                  </button>
                  <button type="button" className="btn-add-section" onClick={() => addMaterialSection('texto-img')}>
                    <AlignRight size={16} /> Añadir Texto/Img
                  </button>
                </div>
              </div>

              {/* Bloqueo de Capitulos Section */}
              <div className="bloqueo-capitulos-editor">
                <h3>Bloqueo de Capítulos</h3>
                <p className="hint-text">Define cuántos de los últimos capítulos estarán bloqueados según el rango del usuario (Pro, Ultra, Cosmic). 0 significa sin bloqueo adicional.</p>
                <div className="bloqueo-grid">
                  <div className="form-group">
                    <label className="rango-pro">Rango Pro (ej. 7)</label>
                    <input 
                      type="number" 
                      name="lock_pro" 
                      value={formData.lock_pro} 
                      onChange={handleChange} 
                      min="0"
                    />
                  </div>
                  <div className="form-group">
                    <label className="rango-ultra">Rango Ultra (ej. 5)</label>
                    <input 
                      type="number" 
                      name="lock_ultra" 
                      value={formData.lock_ultra} 
                      onChange={handleChange} 
                      min="0"
                    />
                  </div>
                  <div className="form-group">
                    <label className="rango-cosmic">Rango Cosmic (ej. 3)</label>
                    <input 
                      type="number" 
                      name="lock_cosmic" 
                      value={formData.lock_cosmic} 
                      onChange={handleChange} 
                      min="0"
                    />
                  </div>
                </div>
              </div>

              <div className="form-actions">
                <button type="button" className="btn-cancel" onClick={() => navigate('/novela')}>
                  <X size={20} /> Cancelar
                </button>
                <button type="submit" className="btn-save">
                  <Save size={20} /> Guardar Novela
                </button>
              </div>
            </form>
          </div>

          {/* Lado Derecho: Previsualización o Traducción */}
          <div className="editor-preview-side">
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

                  <label className="translation-label">Sinopsis ({translateLang})</label>
                  <textarea 
                    className="textarea-expand translation-textarea"
                    placeholder={`Sinopsis en ${translateLang}...`}
                    rows={12}
                    value={translations[translateLang].sinopsis}
                    onChange={(e) => setTranslations(prev => ({
                      ...prev, [translateLang]: { ...prev[translateLang], sinopsis: e.target.value }
                    }))}
                  />

                  {materialExtra.length > 0 && (
                    <div className="translation-sections">
                      <h4 className="translation-subtitle">Material Extra</h4>
                      {materialExtra.map((seccion, index) => (
                        <div key={index} className="translation-section-block">
                          <label className="translation-label">Sección {index + 1} ({seccion.tipo}) - Traducción</label>
                          <textarea 
                            className="section-textarea translation-textarea"
                            placeholder={`Traducción en ${translateLang}...`}
                            rows={10}
                            value={translations[translateLang].material_extra[index] || ''}
                            onChange={(e) => setTranslations(prev => ({
                              ...prev, [translateLang]: { 
                                ...prev[translateLang], 
                                material_extra: { ...prev[translateLang].material_extra, [index]: e.target.value } 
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
                <h3>Previsualización</h3>
                <div className="preview-container novel-desc-content">
                  <div className="novel-desc-right" style={{ width: '100%' }}>
                    <h1 className="novel-titulo">{formData.titulo || 'Título de la Novela'}</h1>
                    
                    <div className="novel-section">
                      <h2>Sinopsis</h2>
                      <div className="novel-sinopsis">
                        {formData.sinopsis ? <p>{formData.sinopsis}</p> : <p className="preview-placeholder">La sinopsis aparecerá aquí...</p>}
                      </div>
                    </div>

                    {materialExtra.length > 0 && (
                      <div className="novel-section">
                        <h2>Material Extra</h2>
                        <div className="novel-material-extra">
                          {materialExtra.map((seccion, index) => (
                            <div key={index} className={`material-section type-${seccion.tipo}`}>
                              {seccion.tipo === 'texto' && (
                                <div className="material-texto">
                                  {seccion.contenido ? <FormattedText text={seccion.contenido} /> : <p className="preview-placeholder">Texto de la sección...</p>}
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
                                    {seccion.contenido ? <FormattedText text={seccion.contenido} /> : <p className="preview-placeholder">Texto de la sección...</p>}
                                  </div>
                                </div>
                              )}
                              {seccion.tipo === 'texto-img' && (
                                <div className="material-texto-img">
                                  <div className="material-texto">
                                    {seccion.contenido ? <FormattedText text={seccion.contenido} /> : <p className="preview-placeholder">Texto de la sección...</p>}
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
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}