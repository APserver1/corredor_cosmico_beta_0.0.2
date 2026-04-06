import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import axios from 'axios';
import FormattedText from '../components/FormattedText';
import './EditorPersonajes.css';
import { ImagePlus, Plus, Type, AlignLeft, AlignRight, Save, Link as LinkIcon, Trash2, Languages } from 'lucide-react';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:3001';

export default function EditorPersonajes() {
  const navigate = useNavigate();
  const { id } = useParams();
  const [isAdmin, setIsAdmin] = useState(false);
  const [loading, setLoading] = useState(false);
  
  // Basic Info
  const [nombre, setNombre] = useState('');
  const [genero, setGenero] = useState('Genero Indeterminado');
  const [especie, setEspecie] = useState('');
  const [especiesUsadas, setEspeciesUsadas] = useState([]);
  const [biografia, setBiografia] = useState('');
  
  // Probabilidad
  const [probabilidad, setProbabilidad] = useState('neutro');
  const [razonProbabilidad, setRazonProbabilidad] = useState('');
  
  // Images
  const [fotoFile, setFotoFile] = useState(null);
  const [fotoPreview, setFotoPreview] = useState(null);
  const [modeloFile, setModeloFile] = useState(null);
  const [modeloPreview, setModeloPreview] = useState(null);
  const [existingFoto, setExistingFoto] = useState(null);
  const [existingModelo, setExistingModelo] = useState(null);
  
  // Dynamic arrays
  const [materialExtra, setMaterialExtra] = useState([]);
  const [showSectionMenu, setShowSectionMenu] = useState(false);
  const [enlaces, setEnlaces] = useState([]);
  
  // Translation state
  const [isTranslating, setIsTranslating] = useState(false);
  const [translateLang, setTranslateLang] = useState('en');
  const [translations, setTranslations] = useState({
    en: { nombre: '', biografia: '', razonProbabilidad: '', materialExtra: [] },
    ja: { nombre: '', biografia: '', razonProbabilidad: '', materialExtra: [] },
    ru: { nombre: '', biografia: '', razonProbabilidad: '', materialExtra: [] },
    pt: { nombre: '', biografia: '', razonProbabilidad: '', materialExtra: [] }
  });
  
  useEffect(() => {
    const userStr = localStorage.getItem('cc_user');
    if (userStr) {
      const user = JSON.parse(userStr);
      if (user.user_rank && user.user_rank.trim().toLowerCase() === 'admin') {
        setIsAdmin(true);
      } else {
        navigate('/personajes');
      }
    } else {
      navigate('/login');
    }

    const fetchEspecies = async () => {
      try {
        const res = await axios.get(`${API_BASE}/api/especies`);
        setEspeciesUsadas(res.data.especies);
      } catch (err) {
        console.error(err);
      }
    };
    fetchEspecies();

    if (id) {
      const fetchPersonaje = async () => {
        try {
          const res = await axios.get(`${API_BASE}/api/personajes/${id}`);
          const p = res.data.personaje;
          setNombre(p.nombre || '');
          setGenero(p.genero || 'Genero Indeterminado');
          setEspecie(p.especie || '');
          setBiografia(p.biografia || '');
          setProbabilidad(p.probabilidad || 'neutro');
          setRazonProbabilidad(p.razon_de_probabilidad || '');
          if (p.foto) {
            setExistingFoto(p.foto);
            setFotoPreview(`${API_BASE}${p.foto}`);
          }
          if (p.modelo) {
            setExistingModelo(p.modelo);
            setModeloPreview(`${API_BASE}${p.modelo}`);
          }
          setMaterialExtra(p.material_extra ? (typeof p.material_extra === 'string' ? JSON.parse(p.material_extra) : p.material_extra).map(sec => ({
            ...sec,
            id: Date.now() + Math.random(),
            imagePreview: sec.imageUrl ? `${API_BASE}${sec.imageUrl}` : null
          })) : []);
          setEnlaces(p.enlaces ? (typeof p.enlaces === 'string' ? JSON.parse(p.enlaces) : p.enlaces) : []);
          if (p.translate) {
            try {
              const transData = typeof p.translate === 'string' ? JSON.parse(p.translate) : p.translate;
              setTranslations(prev => ({ ...prev, ...transData }));
            } catch (e) {
              console.error('Error parsing translations', e);
            }
          }
        } catch (err) {
          console.error('Error fetching personaje', err);
        }
      };
      fetchPersonaje();
    }
  }, [id, navigate]);

  const handleFotoChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setFotoFile(file);
      setFotoPreview(URL.createObjectURL(file));
    }
  };

  const handleModeloChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setModeloFile(file);
      setModeloPreview(URL.createObjectURL(file));
    }
  };

  // Enlaces
  const addEnlace = () => {
    setEnlaces([...enlaces, { id: Date.now(), plataforma: 'Instagram', url: '' }]);
  };

  const updateEnlace = (id, field, value) => {
    setEnlaces(enlaces.map(e => e.id === id ? { ...e, [field]: value } : e));
  };

  const removeEnlace = (id) => {
    setEnlaces(enlaces.filter(e => e.id !== id));
  };

  // Material Extra Sections
  const addSection = (type) => {
    setMaterialExtra([...materialExtra, {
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
    setMaterialExtra(materialExtra.map(sec => sec.id === id ? { ...sec, content } : sec));
  };

  const updateSectionImage = async (id, file) => {
    if (!file) return;
    const previewUrl = URL.createObjectURL(file);
    
    setMaterialExtra(materialExtra.map(sec => 
      sec.id === id ? { ...sec, imageFile: file, imagePreview: previewUrl } : sec
    ));

    const formData = new FormData();
    formData.append('post_image', file);
    
    try {
      const response = await axios.post(`${API_BASE}/api/upload-post-image`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      const imageUrl = response.data.imageUrl;
      
      setMaterialExtra(m => m.map(sec => 
        sec.id === id ? { ...sec, uploadedUrl: imageUrl } : sec
      ));
    } catch (err) {
      console.error('Error al subir imagen de sección', err);
      alert('Error al subir la imagen. Intenta de nuevo.');
    }
  };

  const removeSection = (id) => {
    setMaterialExtra(materialExtra.filter(sec => sec.id !== id));
  };

  const handleTranslationChange = (field, value) => {
    setTranslations(prev => ({
      ...prev,
      [translateLang]: {
        ...prev[translateLang],
        [field]: value
      }
    }));
  };

  const handleTranslationSectionChange = (sectionId, value) => {
    setTranslations(prev => {
      const langData = prev[translateLang];
      const newMaterialExtra = [...(langData.materialExtra || [])];
      
      const existingIndex = newMaterialExtra.findIndex(s => s.id === sectionId);
      if (existingIndex >= 0) {
        newMaterialExtra[existingIndex] = { ...newMaterialExtra[existingIndex], content: value };
      } else {
        newMaterialExtra.push({ id: sectionId, content: value });
      }

      return {
        ...prev,
        [translateLang]: {
          ...langData,
          materialExtra: newMaterialExtra
        }
      };
    });
  };

  const getTranslationSectionContent = (sectionId) => {
    const langData = translations[translateLang];
    if (!langData || !langData.materialExtra) return '';
    const section = langData.materialExtra.find(s => s.id === sectionId);
    return section ? section.content : '';
  };

  const savePersonaje = async () => {
    if (!nombre) {
      alert('Debes ingresar un nombre');
      return;
    }
    
    setLoading(true);
    try {
      const finalMaterialExtra = materialExtra.map(sec => ({
        type: sec.type,
        content: sec.content,
        imageUrl: sec.uploadedUrl || (sec.imagePreview ? sec.imagePreview.replace(API_BASE, '') : null) // Keep existing if not changed
      }));

      const finalEnlaces = enlaces.map(e => ({ plataforma: e.plataforma, url: e.url }));

      const formData = new FormData();
      formData.append('nombre', nombre);
      formData.append('genero', genero);
      formData.append('especie', especie);
      formData.append('biografia', biografia);
      formData.append('probabilidad', probabilidad);
      formData.append('razon_de_probabilidad', razonProbabilidad);
      formData.append('material_extra', JSON.stringify(finalMaterialExtra));
      formData.append('enlaces', JSON.stringify(finalEnlaces));
      formData.append('translate', JSON.stringify(translations));
      
      if (existingFoto) formData.append('existing_foto', existingFoto);
      if (existingModelo) formData.append('existing_modelo', existingModelo);

      if (fotoFile) formData.append('foto', fotoFile);
      if (modeloFile) formData.append('modelo', modeloFile);

      if (id) {
        await axios.put(`${API_BASE}/api/personajes/${id}`, formData, {
          headers: { 'Content-Type': 'multipart/form-data' }
        });
        alert('Personaje actualizado exitosamente');
      } else {
        await axios.post(`${API_BASE}/api/personajes`, formData, {
          headers: { 'Content-Type': 'multipart/form-data' }
        });
        alert('Personaje creado exitosamente');
      }
      navigate('/personajes');
    } catch (error) {
      console.error(error);
      alert('Error al guardar el personaje');
    } finally {
      setLoading(false);
    }
  };

  if (!isAdmin) return null;

  return (
    <div className="editor-personaje-container">
      <div className="editor-side scrollable-pane">
        <div className="editor-header">
          <h2>{id ? 'Editar Personaje' : 'Crear Personaje'}</h2>
          <div className="editor-actions">
            <button type="button" onClick={() => setIsTranslating(!isTranslating)} className="btn btn-outline" title="Traducir">
              <Languages size={18} /> {isTranslating ? 'Cerrar Traductor' : 'Traducir'}
            </button>
            <button onClick={savePersonaje} className="btn btn-primary" disabled={loading}>
              <Save size={18} /> {loading ? 'Guardando...' : 'Guardar'}
            </button>
          </div>
        </div>

        <div className="editor-form">
          <div className="images-upload-row">
            <div className="upload-box foto-upload">
              <label>
                {fotoPreview ? (
                  <img src={fotoPreview} alt="Foto" />
                ) : (
                  <div className="upload-placeholder">
                    <ImagePlus size={32} />
                    <span>Foto (Cuadrada)</span>
                  </div>
                )}
                <input type="file" accept="image/*" onChange={handleFotoChange} hidden />
              </label>
            </div>
            <div className="upload-box modelo-upload">
              <label>
                {modeloPreview ? (
                  <img src={modeloPreview} alt="Modelo" />
                ) : (
                  <div className="upload-placeholder">
                    <ImagePlus size={32} />
                    <span>Modelo (Cuerpo Completo)</span>
                  </div>
                )}
                <input type="file" accept="image/*" onChange={handleModeloChange} hidden />
              </label>
            </div>
          </div>

          <div className="form-group">
            <label>Nombre</label>
            <input type="text" value={nombre} onChange={e => setNombre(e.target.value)} placeholder="Nombre del personaje" />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Género</label>
              <select value={genero} onChange={e => setGenero(e.target.value)}>
                <option value="Hombre">Hombre</option>
                <option value="Mujer">Mujer</option>
                <option value="Genero Indeterminado">Género Indeterminado</option>
              </select>
            </div>
            <div className="form-group">
              <label>Especie</label>
              <input 
                type="text" 
                list="especies-list" 
                value={especie} 
                onChange={e => setEspecie(e.target.value)} 
                placeholder="Especie" 
              />
              <datalist id="especies-list">
                {especiesUsadas.map((esp, i) => <option key={i} value={esp} />)}
              </datalist>
            </div>
          </div>

          <div className="form-group">
            <label>Biografía</label>
            <textarea value={biografia} onChange={e => setBiografia(e.target.value)} rows="4" placeholder="Historia del personaje..."></textarea>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Probabilidad de Aparición</label>
              <select value={probabilidad} onChange={e => setProbabilidad(e.target.value)}>
                <option value="improvable">Improbable</option>
                <option value="poco probable">Poco Probable</option>
                <option value="neutro">Neutro</option>
                <option value="probabilidad alta">Probabilidad Alta</option>
                <option value="muy probable">Muy Probable</option>
              </select>
            </div>
          </div>

          <div className="form-group">
            <label>Razón de Probabilidad</label>
            <input type="text" value={razonProbabilidad} onChange={e => setRazonProbabilidad(e.target.value)} placeholder="Explicación para los lectores..." />
          </div>

          <div className="section-divider">
            <h3>Enlaces</h3>
            <button className="btn-add-small" onClick={addEnlace}><Plus size={16} /> Añadir Enlace</button>
          </div>
          <div className="enlaces-list">
            {enlaces.map(enlace => (
              <div key={enlace.id} className="enlace-item">
                <select value={enlace.plataforma} onChange={e => updateEnlace(enlace.id, 'plataforma', e.target.value)}>
                  <option value="Instagram">Instagram</option>
                  <option value="Facebook">Facebook</option>
                  <option value="Youtube">Youtube</option>
                  <option value="Twitter">Twitter/X</option>
                  <option value="Twitch">Twitch</option>
                  <option value="Kick">Kick</option>
                  <option value="Otro">Otro</option>
                </select>
                <input type="url" value={enlace.url} onChange={e => updateEnlace(enlace.id, 'url', e.target.value)} placeholder="URL" />
                <button className="btn-icon-danger" onClick={() => removeEnlace(enlace.id)}><Trash2 size={18} /></button>
              </div>
            ))}
          </div>

          <div className="section-divider">
            <h3>Material Extra</h3>
            <div className="add-section-wrapper" style={{ margin: 0 }}>
              <button className="btn-add-section" onClick={() => setShowSectionMenu(!showSectionMenu)}>
                <Plus size={20} />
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

          <div className="sections-list">
            {materialExtra.map((section) => (
              <div key={section.id} className="section-editor-block">
                <div className="section-header">
                  <span className="section-type-badge">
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
        </div>
      </div>

      <div className="preview-side scrollable-pane">
        {isTranslating ? (
          <div className="translator-container">
            <div className="translator-header">
              <h3>Traducción</h3>
              <select value={translateLang} onChange={e => setTranslateLang(e.target.value)} className="lang-selector">
                <option value="en">Inglés (English)</option>
                <option value="ja">Japonés (日本語)</option>
                <option value="ru">Ruso (Русский)</option>
                <option value="pt">Portugués (Português)</option>
              </select>
            </div>
            <div className="translator-body">
              <div className="form-group">
                <label>Nombre ({translateLang})</label>
                <input 
                  type="text" 
                  value={translations[translateLang]?.nombre || ''} 
                  onChange={e => handleTranslationChange('nombre', e.target.value)} 
                  placeholder={`Traducción del nombre...`} 
                />
              </div>
              <div className="form-group">
                <label>Biografía ({translateLang})</label>
                <textarea 
                  value={translations[translateLang]?.biografia || ''} 
                  onChange={e => handleTranslationChange('biografia', e.target.value)} 
                  rows="10" 
                  placeholder="Traducción de la biografía..."
                />
              </div>
              <div className="form-group">
                <label>Razón de Probabilidad ({translateLang})</label>
                <input 
                  type="text" 
                  value={translations[translateLang]?.razonProbabilidad || ''} 
                  onChange={e => handleTranslationChange('razonProbabilidad', e.target.value)} 
                  placeholder="Traducción de la razón de probabilidad..." 
                />
              </div>
              
              {materialExtra.length > 0 && (
                <div className="translator-sections">
                  <h4>Material Extra</h4>
                  {materialExtra.map((section, index) => (
                    <div key={section.id} className="form-group">
                      <label>Sección {index + 1} ({translateLang})</label>
                      <textarea
                        value={getTranslationSectionContent(section.id)}
                        onChange={e => handleTranslationSectionChange(section.id, e.target.value)}
                        placeholder={`Traducción de sección ${index + 1}...`}
                        rows="10"
                      />
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        ) : (
          <div className="visor-preview-container">
            <div className="visor-header">
              <div className="visor-foto-container">
              {fotoPreview ? <img src={fotoPreview} alt="Foto" /> : <div className="placeholder">Foto</div>}
            </div>
            <div className="visor-info-basic">
              <h1>{nombre || 'Nombre del Personaje'}</h1>
              <div className="info-badges">
                <span className="badge">{genero}</span>
                {especie && <span className="badge">{especie}</span>}
              </div>
              <div className="probabilidad-container" title={razonProbabilidad}>
                <strong>Probabilidad:</strong> <span className={`prob-${probabilidad.replace(' ', '-')}`}>{probabilidad}</span>
              </div>
            </div>
          </div>

          <div className="visor-body">
            <div className="visor-modelo-container">
              {modeloPreview ? <img src={modeloPreview} alt="Modelo" /> : <div className="placeholder">Modelo 3D/Completo</div>}
            </div>
            <div className="visor-details">
              {biografia && (
                <div className="visor-biografia">
                  <h3>Biografía</h3>
                  <p>{biografia}</p>
                </div>
              )}
              
              {enlaces.length > 0 && (
                <div className="visor-enlaces">
                  <h3>Enlaces</h3>
                  <div className="enlaces-grid">
                    {enlaces.map(e => (
                      <a key={e.id} href={e.url} target="_blank" rel="noreferrer" className="enlace-btn">
                        <LinkIcon size={16} /> {e.plataforma}
                      </a>
                    ))}
                  </div>
                </div>
              )}

              {materialExtra.length > 0 && (
                <div className="visor-material-extra">
                  <h3>Material Extra</h3>
                  <div className="preview-sections">
                    {materialExtra.map(section => (
                      <div key={section.id} className={`preview-section preview-${section.type}`}>
                        {section.type === 'img-texto' && section.imagePreview && (
                          <div className="preview-img-container"><img src={section.imagePreview} alt="Extra" /></div>
                        )}
                        <div className="preview-text-container">
                          {section.content.split('\n').map((line, i) => (
                            <p key={i} className="preview-paragraph"><FormattedText text={line} /></p>
                          ))}
                        </div>
                        {section.type === 'texto-img' && section.imagePreview && (
                          <div className="preview-img-container"><img src={section.imagePreview} alt="Extra" /></div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
          </div>
        )}
      </div>
    </div>
  );
}