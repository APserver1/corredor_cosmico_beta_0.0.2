import { useState, useEffect } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import axios from 'axios';
import { ImagePlus, Plus, Type, AlignLeft, AlignRight, Save, Trash2, ArrowLeft, Headphones, Search, User, Languages } from 'lucide-react';
import FormattedText from '../components/FormattedText';
import './UniverseEditor.css';
import './UniverseExplorer.css'; // For preview styles

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:3001';

export default function UniverseEditor() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [isAdmin, setIsAdmin] = useState(false);

  // Form states
  const [nombre, setNombre] = useState('');
  const [bannerFile, setBannerFile] = useState(null);
  const [bannerPreview, setBannerPreview] = useState(null);
  const [existingBanner, setExistingBanner] = useState(null);
  
  const [contenido, setContenido] = useState([]);
  const [personajes, setPersonajes] = useState([]); // Selected character IDs
  const [allPersonajes, setAllPersonajes] = useState([]); // All characters from DB
  const [searchQuery, setSearchQuery] = useState('');
  const [notas, setNotas] = useState('');
  
  const [frecuencia, setFrecuencia] = useState({ rojo: 500, verde: 500, azul: 500 });
  const [audioFile, setAudioFile] = useState(null);
  const [existingAudio, setExistingAudio] = useState(null);

  // Consola states
  const [consola, setConsola] = useState({
    comandoApertura: '',
    comandosExtra: []
  });

  // Translation states
  const [isTranslating, setIsTranslating] = useState(false);
  const [translateLang, setTranslateLang] = useState('en');
  const [translations, setTranslations] = useState({
    en: { nombre: '', notas: '', contenido: [], consola: { comandoApertura: '', comandosExtra: [] } },
    ja: { nombre: '', notas: '', contenido: [], consola: { comandoApertura: '', comandosExtra: [] } },
    ru: { nombre: '', notas: '', contenido: [], consola: { comandoApertura: '', comandosExtra: [] } },
    pt: { nombre: '', notas: '', contenido: [], consola: { comandoApertura: '', comandosExtra: [] } }
  });

  useEffect(() => {
    const userStr = localStorage.getItem('cc_user');
    if (!userStr) {
      navigate('/login');
      return;
    }
    const user = JSON.parse(userStr);
    if (user.user_rank?.trim().toLowerCase() !== 'admin') {
      navigate('/');
      return;
    }
    setIsAdmin(true);

    const fetchInitialData = async () => {
      try {
        const [personajesRes, universeRes] = await Promise.all([
          axios.get(`${API_BASE}/api/personajes`),
          axios.get(`${API_BASE}/api/universes/${id}`).catch(() => ({ data: null }))
        ]);

        setAllPersonajes(personajesRes.data.personajes || []);

        if (universeRes.data?.universe) {
          const u = universeRes.data.universe;
          setNombre(u.nombre || '');
          if (u.banner) {
            setExistingBanner(u.banner);
            setBannerPreview(`${API_BASE}${u.banner}`);
          }
          setContenido(typeof u.contenido === 'string' ? JSON.parse(u.contenido) : (u.contenido || []));
          setPersonajes(typeof u.personajes === 'string' ? JSON.parse(u.personajes) : (u.personajes || []));
          setNotas(u.notas || '');
          setFrecuencia(typeof u.frecuencia === 'string' ? JSON.parse(u.frecuencia) : (u.frecuencia || { rojo: 500, verde: 500, azul: 500 }));
          if (u.audio_frecuencia) {
            setExistingAudio(u.audio_frecuencia);
          }
          if (u.consola) {
            setConsola(typeof u.consola === 'string' ? JSON.parse(u.consola) : u.consola);
          }
          if (u.translate) {
            try {
              const transData = typeof u.translate === 'string' ? JSON.parse(u.translate) : u.translate;
              setTranslations(prev => ({ ...prev, ...transData }));
            } catch (e) {
              console.error('Error parsing translations', e);
            }
          }
        }
      } catch (err) {
        console.error('Error fetching data', err);
      } finally {
        setLoading(false);
      }
    };
    fetchInitialData();
  }, [id, navigate]);

  const handleBannerChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setBannerFile(file);
      setBannerPreview(URL.createObjectURL(file));
    }
  };

  const handleAudioChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setAudioFile(file);
    }
  };

  const addSection = (type) => {
    setContenido([...contenido, { id: Date.now(), type, text: '', imageUrl: null, imageFile: null }]);
  };

  const updateSectionText = (id, text) => {
    setContenido(contenido.map(sec => sec.id === id ? { ...sec, text } : sec));
  };

  const updateSectionImage = async (id, file) => {
    if (!file) return;
    const formData = new FormData();
    formData.append('universo_image', file);
    try {
      const res = await axios.post(`${API_BASE}/api/upload-universe-image`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      setContenido(contenido.map(sec => 
        sec.id === id ? { ...sec, imageUrl: res.data.imageUrl } : sec
      ));
    } catch (err) {
      console.error('Error subiendo imagen', err);
      alert('Error al subir imagen');
    }
  };

  const removeSection = (id) => {
    setContenido(contenido.filter(sec => sec.id !== id));
  };

  const togglePersonaje = (personajeId) => {
    if (personajes.includes(personajeId)) {
      setPersonajes(personajes.filter(pId => pId !== personajeId));
    } else {
      setPersonajes([...personajes, personajeId]);
    }
  };

  const filteredPersonajes = allPersonajes
    .filter(p => p.nombre.toLowerCase().includes(searchQuery.toLowerCase()))
    .slice(0, 10);

  const selectedPersonajesObjects = allPersonajes.filter(p => personajes.includes(p.id));

  const handleAddComandoExtra = () => {
    setConsola({
      ...consola,
      comandosExtra: [...(consola.comandosExtra || []), { comando: '', respuesta: '' }]
    });
  };

  const handleUpdateComandoExtra = (index, field, value) => {
    const newComandos = [...(consola.comandosExtra || [])];
    newComandos[index][field] = value;
    setConsola({ ...consola, comandosExtra: newComandos });
  };

  const handleRemoveComandoExtra = (index) => {
    const newComandos = [...(consola.comandosExtra || [])];
    newComandos.splice(index, 1);
    setConsola({ ...consola, comandosExtra: newComandos });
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
      const newContenido = [...(langData.contenido || [])];
      
      const existingIndex = newContenido.findIndex(s => s.id === sectionId);
      if (existingIndex >= 0) {
        newContenido[existingIndex] = { ...newContenido[existingIndex], text: value };
      } else {
        newContenido.push({ id: sectionId, text: value });
      }

      return {
        ...prev,
        [translateLang]: {
          ...langData,
          contenido: newContenido
        }
      };
    });
  };

  const getTranslationSectionContent = (sectionId) => {
    const langData = translations[translateLang];
    if (!langData || !langData.contenido) return '';
    const section = langData.contenido.find(s => s.id === sectionId);
    return section ? section.text : '';
  };

  const handleTranslationConsolaChange = (field, value, index = null) => {
    setTranslations(prev => {
      const langData = prev[translateLang];
      const newConsola = { ...langData.consola };
      
      if (!newConsola.comandosExtra) {
        newConsola.comandosExtra = [];
      }

      if (field === 'comandoApertura') {
        newConsola.comandoApertura = value;
      } else if (field === 'comando' || field === 'respuesta') {
        if (!newConsola.comandosExtra[index]) {
          newConsola.comandosExtra[index] = { comando: '', respuesta: '' };
        }
        newConsola.comandosExtra[index][field] = value;
      }

      return {
        ...prev,
        [translateLang]: {
          ...langData,
          consola: newConsola
        }
      };
    });
  };

  const handleSave = async () => {
    if (!nombre) {
      alert('El nombre es requerido');
      return;
    }
    setLoading(true);
    try {
      const formData = new FormData();
      formData.append('ID', id);
      formData.append('nombre', nombre);
      formData.append('contenido', JSON.stringify(contenido));
      formData.append('personajes', JSON.stringify(personajes));
      formData.append('notas', notas);
      formData.append('frecuencia', JSON.stringify(frecuencia));
      formData.append('consola', JSON.stringify(consola));
      formData.append('translate', JSON.stringify(translations));
      
      if (bannerFile) formData.append('banner', bannerFile);
      if (audioFile) formData.append('audio_frecuencia', audioFile);

      await axios.post(`${API_BASE}/api/universes`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      alert('Universo guardado exitosamente');
      navigate('/mapa-cosmico');
    } catch (error) {
      console.error(error);
      alert('Error al guardar el universo');
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div className="universe-editor loading">Cargando...</div>;
  if (!isAdmin) return null;

  return (
    <div className="universe-editor-container">
      <div className="editor-left-pane">
        <div className="editor-header">
          <button className="btn-back" onClick={() => navigate('/mapa-cosmico')} title="Volver al Mapa">
            <ArrowLeft size={24} />
          </button>
          <h1>Editor de Universo (ID: {id})</h1>
          <div style={{ display: 'flex', gap: '10px' }}>
            <button type="button" onClick={() => setIsTranslating(!isTranslating)} className="btn btn-outline" title="Traducir">
              <Languages size={18} /> {isTranslating ? 'Cerrar Traductor' : 'Traducir'}
            </button>
            <button className="btn-save" onClick={handleSave} disabled={loading}>
              <Save size={20} /> Guardar
            </button>
          </div>
        </div>

        <div className="editor-form">
          <div className="form-group">
            <label>Nombre del Universo *</label>
            <input 
              type="text" 
              value={nombre} 
              onChange={(e) => setNombre(e.target.value)} 
              placeholder="Ej. Universo Prime"
              required
            />
          </div>

          <div className="form-group">
            <label>Banner del Universo (Se mostrará en 16:9)</label>
            <div className="banner-upload">
              <input 
                type="file" 
                accept="image/*" 
                id="banner-input" 
                className="hidden-input" 
                onChange={handleBannerChange} 
              />
              <label htmlFor="banner-input" className="upload-label">
                <ImagePlus size={24} /> Seleccionar Banner
              </label>
            </div>
            {bannerPreview && (
              <div className="banner-preview-container">
                <img src={bannerPreview} alt="Banner Preview" className="banner-preview" />
              </div>
            )}
          </div>

          <div className="form-group">
            <label>Frecuencia de Sintonización (1-1000)</label>
            <div className="frecuencia-inputs">
              <div className="freq-input" style={{color: '#ff4444'}}>
                Rojo: 
                <input type="number" min="1" max="1000" value={frecuencia.rojo} onChange={(e) => setFrecuencia({...frecuencia, rojo: parseInt(e.target.value) || 1})} />
              </div>
              <div className="freq-input" style={{color: '#44ff44'}}>
                Verde: 
                <input type="number" min="1" max="1000" value={frecuencia.verde} onChange={(e) => setFrecuencia({...frecuencia, verde: parseInt(e.target.value) || 1})} />
              </div>
              <div className="freq-input" style={{color: '#4444ff'}}>
                Azul: 
                <input type="number" min="1" max="1000" value={frecuencia.azul} onChange={(e) => setFrecuencia({...frecuencia, azul: parseInt(e.target.value) || 1})} />
              </div>
            </div>
          </div>

          <div className="form-group">
            <label>Audio de Frecuencia (Se reproduce al sintonizar)</label>
            <div className="audio-upload">
              <input 
                type="file" 
                accept="audio/*" 
                id="audio-input" 
                className="hidden-input" 
                onChange={handleAudioChange} 
              />
              <label htmlFor="audio-input" className="upload-label">
                <Headphones size={24} /> {audioFile ? audioFile.name : (existingAudio ? 'Audio ya subido. Seleccionar nuevo para cambiar.' : 'Seleccionar Audio')}
              </label>
            </div>
          </div>

          <div className="form-group">
            <label>Notas del Universo (Soporta formato /**)</label>
            <textarea 
              className="notas-textarea"
              value={notas}
              onChange={(e) => setNotas(e.target.value)}
              placeholder="Escribe notas adicionales sobre este universo..."
              rows={5}
            />
          </div>

          <div className="form-group">
            <label>Personajes Presentes en este Universo</label>
            <div className="search-container">
              <Search size={20} color="#aaa" />
              <input 
                type="text" 
                placeholder="Buscar personajes..." 
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
            
            <div className="personajes-selector">
              {filteredPersonajes.map(p => (
                <div 
                  key={p.id} 
                  className={`personaje-chip ${personajes.includes(p.id) ? 'selected' : ''}`}
                  onClick={() => togglePersonaje(p.id)}
                >
                  {p.foto && <img src={`${API_BASE}${p.foto}`} alt={p.nombre} />}
                  <span>{p.nombre}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="form-group">
            <label>Consola (Comandos interactivos)</label>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              <input 
                type="text" 
                placeholder="Comando de apertura (Ej: universe_01)" 
                value={consola.comandoApertura || ''}
                onChange={(e) => setConsola({...consola, comandoApertura: e.target.value})}
              />
              <div className="comandos-extra">
                <label style={{fontSize: '0.9rem', color: '#ccc'}}>Comandos Extra</label>
                {(consola.comandosExtra || []).map((cmd, index) => (
                  <div key={index} style={{ display: 'flex', gap: '10px', marginTop: '5px' }}>
                    <input 
                      type="text" 
                      placeholder="Comando (Ej: whoami)" 
                      value={cmd.comando || ''}
                      onChange={(e) => handleUpdateComandoExtra(index, 'comando', e.target.value)}
                      style={{flex: 1}}
                    />
                    <input 
                      type="text" 
                      placeholder="Respuesta" 
                      value={cmd.respuesta || ''}
                      onChange={(e) => handleUpdateComandoExtra(index, 'respuesta', e.target.value)}
                      style={{flex: 2}}
                    />
                    <button type="button" className="btn-remove" onClick={() => handleRemoveComandoExtra(index)}>
                      <Trash2 size={16} />
                    </button>
                  </div>
                ))}
                <button type="button" onClick={handleAddComandoExtra} style={{marginTop: '10px', padding: '5px 10px', display: 'flex', alignItems: 'center', gap: '5px', background: 'rgba(255,255,255,0.1)', border: 'none', color: 'white', borderRadius: '4px', cursor: 'pointer'}}>
                  <Plus size={16} /> Añadir Comando Extra
                </button>
              </div>
            </div>
          </div>

          <div className="form-group">
            <label>Contenido del Universo</label>
            <div className="section-buttons">
              <button type="button" onClick={() => addSection('text')}><Type size={18} /> Añadir Texto</button>
              <button type="button" onClick={() => addSection('image-text')}><AlignLeft size={18} /> Añadir Imagen/Texto</button>
              <button type="button" onClick={() => addSection('text-image')}><AlignRight size={18} /> Añadir Texto/Imagen</button>
            </div>

            <div className="sections-container">
              {contenido.map((sec, index) => (
                <div key={sec.id} className="content-section">
                  <div className="section-header">
                    <h4>Sección {index + 1} ({sec.type})</h4>
                    <button type="button" className="btn-remove" onClick={() => removeSection(sec.id)}><Trash2 size={16} /></button>
                  </div>
                  
                  {sec.type === 'text' && (
                    <textarea 
                      value={sec.text} 
                      onChange={(e) => updateSectionText(sec.id, e.target.value)}
                      placeholder="Escribe el texto aquí... (soporta formato /**)"
                    />
                  )}
                  
                  {sec.type === 'image-text' && (
                    <div className="split-section">
                      <div className="image-part">
                        <input 
                          type="file" 
                          accept="image/*" 
                          onChange={(e) => updateSectionImage(sec.id, e.target.files[0])}
                        />
                        {sec.imageUrl && <img src={`${API_BASE}${sec.imageUrl}`} alt="preview" />}
                      </div>
                      <div className="text-part">
                        <textarea 
                          value={sec.text} 
                          onChange={(e) => updateSectionText(sec.id, e.target.value)}
                          placeholder="Texto..."
                        />
                      </div>
                    </div>
                  )}
                  
                  {sec.type === 'text-image' && (
                    <div className="split-section">
                      <div className="text-part">
                        <textarea 
                          value={sec.text} 
                          onChange={(e) => updateSectionText(sec.id, e.target.value)}
                          placeholder="Texto..."
                        />
                      </div>
                      <div className="image-part">
                        <input 
                          type="file" 
                          accept="image/*" 
                          onChange={(e) => updateSectionImage(sec.id, e.target.files[0])}
                        />
                        {sec.imageUrl && <img src={`${API_BASE}${sec.imageUrl}`} alt="preview" />}
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
      
      {/* PREVIEW / TRANSLATOR PANE */}
      <div className="editor-right-pane">
        {isTranslating ? (
          <div className="translator-container" style={{ padding: '2rem', height: '100%', overflowY: 'auto' }}>
            <div className="translator-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', paddingBottom: '10px', borderBottom: '1px solid rgba(255,255,255,0.1)' }}>
              <h3>Traducción</h3>
              <select value={translateLang} onChange={e => setTranslateLang(e.target.value)} style={{ padding: '8px', background: 'rgba(255,255,255,0.1)', color: 'white', border: 'none', borderRadius: '4px' }}>
                <option value="en">Inglés (English)</option>
                <option value="ja">Japonés (日本語)</option>
                <option value="ru">Ruso (Русский)</option>
                <option value="pt">Portugués (Português)</option>
              </select>
            </div>
            
            <div className="translator-body" style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
              <div className="form-group">
                <label>Nombre del Universo ({translateLang})</label>
                <input 
                  type="text" 
                  value={translations[translateLang]?.nombre || ''} 
                  onChange={e => handleTranslationChange('nombre', e.target.value)} 
                  placeholder="Traducción del nombre..." 
                />
              </div>

              <div className="form-group">
                <label>Notas del Universo ({translateLang})</label>
                <textarea 
                  value={translations[translateLang]?.notas || ''} 
                  onChange={e => handleTranslationChange('notas', e.target.value)} 
                  rows="5" 
                  placeholder="Traducción de las notas..."
                />
              </div>

              <div className="form-group">
                <label>Consola - Comando de Apertura ({translateLang})</label>
                <input 
                  type="text" 
                  value={translations[translateLang]?.consola?.comandoApertura || ''} 
                  onChange={e => handleTranslationConsolaChange('comandoApertura', e.target.value)} 
                  placeholder="Traducción del comando de apertura..." 
                />
              </div>

              {consola.comandosExtra?.length > 0 && (
                <div className="form-group">
                  <label>Consola - Comandos Extra ({translateLang})</label>
                  {consola.comandosExtra.map((cmd, index) => (
                    <div key={index} style={{ display: 'flex', gap: '10px', marginTop: '10px' }}>
                      <input 
                        type="text" 
                        value={translations[translateLang]?.consola?.comandosExtra?.[index]?.comando || ''} 
                        onChange={e => handleTranslationConsolaChange('comando', e.target.value, index)} 
                        placeholder="Comando traducido..." 
                        style={{ flex: 1 }}
                      />
                      <input 
                        type="text" 
                        value={translations[translateLang]?.consola?.comandosExtra?.[index]?.respuesta || ''} 
                        onChange={e => handleTranslationConsolaChange('respuesta', e.target.value, index)} 
                        placeholder="Respuesta traducida..." 
                        style={{ flex: 2 }}
                      />
                    </div>
                  ))}
                </div>
              )}

              {contenido.length > 0 && (
                <div className="translator-sections">
                  <h4>Contenido del Universo</h4>
                  {contenido.map((sec, index) => (
                    <div key={sec.id} className="form-group" style={{ marginTop: '15px' }}>
                      <label>Sección {index + 1} ({translateLang})</label>
                      <textarea
                        value={getTranslationSectionContent(sec.id)}
                        onChange={e => handleTranslationSectionChange(sec.id, e.target.value)}
                        placeholder={`Traducción en ${translateLang}...`}
                        rows={12}
                        style={{ width: '100%', minHeight: '150px', padding: '10px', background: 'rgba(255,255,255,0.05)', color: 'white', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '4px' }}
                      />
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        ) : (
          <div className="universe-explorer preview-mode" style={{ minHeight: '100%', paddingBottom: '2rem' }}>
            {bannerPreview && (
            <div className="universe-banner">
              <img src={bannerPreview} alt={`Banner de ${nombre || 'Universo'}`} />
              <div className="banner-overlay"></div>
            </div>
          )}

          <div className="universe-header" style={{ maxWidth: '100%' }}>
            <h1 className="universe-title">{nombre || 'Nombre del Universo'}</h1>
          </div>

          <div className="universe-content" style={{ maxWidth: '100%' }}>
            {contenido.map((sec, index) => (
              <div key={index} className={`content-section type-${sec.type}`}>
                {sec.type === 'text' && (
                  <div className="text-only">
                    <FormattedText text={sec.text} />
                  </div>
                )}
                
                {sec.type === 'image-text' && (
                  <div className="split-view">
                    <div className="image-container">
                      {sec.imageUrl ? (
                        <img src={`${API_BASE}${sec.imageUrl}`} alt={`Sección ${index}`} />
                      ) : (
                        <div style={{width:'100%', height:'200px', background:'rgba(255,255,255,0.1)', borderRadius:'8px', display:'flex', alignItems:'center', justifyContent:'center', color:'#aaa'}}>Imagen (Vista Previa)</div>
                      )}
                    </div>
                    <div className="text-container">
                      <FormattedText text={sec.text || 'Texto de la sección...'} />
                    </div>
                  </div>
                )}
                
                {sec.type === 'text-image' && (
                  <div className="split-view">
                    <div className="text-container">
                      <FormattedText text={sec.text || 'Texto de la sección...'} />
                    </div>
                    <div className="image-container">
                      {sec.imageUrl ? (
                        <img src={`${API_BASE}${sec.imageUrl}`} alt={`Sección ${index}`} />
                      ) : (
                        <div style={{width:'100%', height:'200px', background:'rgba(255,255,255,0.1)', borderRadius:'8px', display:'flex', alignItems:'center', justifyContent:'center', color:'#aaa'}}>Imagen (Vista Previa)</div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>

          {notas && (
            <div className="universe-notes" style={{ maxWidth: '90%' }}>
              <h3>Notas del Investigador</h3>
              <div className="notes-content">
                <FormattedText text={notas} />
              </div>
            </div>
          )}

          {selectedPersonajesObjects.length > 0 && (
            <div className="universe-characters" style={{ maxWidth: '100%' }}>
              <h3>Habitantes Conocidos</h3>
              <div className="characters-grid">
                {selectedPersonajesObjects.map(p => (
                  <div key={p.id} className="character-card">
                    <div className="character-img">
                      {p.foto ? (
                        <img src={`${API_BASE}${p.foto}`} alt={p.nombre} />
                      ) : (
                        <User size={48} />
                      )}
                    </div>
                    <h4>{p.nombre}</h4>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
      </div>
    </div>
  );
}
