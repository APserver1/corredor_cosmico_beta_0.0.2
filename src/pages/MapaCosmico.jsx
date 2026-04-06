import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { FaPen, FaLock } from 'react-icons/fa';
import axios from 'axios';
import './MapaCosmico.css';
import { useLanguage } from '../contexts/LanguageContext';

const API_BASE = 'http://localhost:3001';

// Componente Perilla (Knob)
const Knob = ({ label, value, onChange, color }) => {
  const dragRef = useRef({ active: false, startY: 0, startVal: 0, pointerId: null });
  const [inputValue, setInputValue] = useState(value);

  useEffect(() => {
    setInputValue(value);
  }, [value]);

  const applyDrag = (clientY) => {
    const deltaY = dragRef.current.startY - clientY;
    let newVal = dragRef.current.startVal + deltaY * 4;
    newVal = Math.max(1, Math.min(1000, newVal));
    onChange(Math.round(newVal));
  };

  const endDrag = (target) => {
    dragRef.current.active = false;
    if (target && dragRef.current.pointerId !== null) {
      try {
        target.releasePointerCapture(dragRef.current.pointerId);
      } catch (error) {
        void error;
      }
    }
    dragRef.current.pointerId = null;
    document.body.style.userSelect = '';
    document.body.style.cursor = '';
  };

  const handlePointerDown = (e) => {
    e.preventDefault();
    e.stopPropagation();
    dragRef.current.active = true;
    dragRef.current.startY = e.clientY;
    dragRef.current.startVal = value;
    dragRef.current.pointerId = e.pointerId;
    e.currentTarget.setPointerCapture(e.pointerId);
    document.body.style.userSelect = 'none';
    document.body.style.cursor = 'ns-resize';
  };

  const handlePointerMove = (e) => {
    if (!dragRef.current.active) return;
    e.preventDefault();
    e.stopPropagation();
    applyDrag(e.clientY);
  };

  const handlePointerUp = (e) => {
    e.preventDefault();
    e.stopPropagation();
    endDrag(e.currentTarget);
  };

  const rotation = -135 + ((value - 1) / 999) * 270;

  return (
    <div className="knob-container">
      <label style={{ color }}>{label}</label>
      <div 
        className="knob-outer"
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        onLostPointerCapture={handlePointerUp}
        onDragStart={(e) => e.preventDefault()}
        onWheel={(e) => {
          e.stopPropagation();
          const val = Math.max(1, Math.min(1000, value + (e.deltaY > 0 ? -1 : 1)));
          onChange(val);
        }}
        style={{ boxShadow: `0 0 10px ${color}40`, borderColor: `${color}80` }}
      >
        <div className="knob-inner" style={{ transform: `rotate(${rotation}deg)` }}>
          <div className="knob-indicator" style={{ backgroundColor: color, boxShadow: `0 0 5px ${color}` }}></div>
        </div>
      </div>
      <input
        type="text"
        className="knob-input"
        value={inputValue}
        onChange={(e) => {
          e.stopPropagation();
          setInputValue(e.target.value);
          const val = parseInt(e.target.value, 10);
          if (!isNaN(val)) {
            onChange(Math.max(1, Math.min(1000, val)));
          }
        }}
        onBlur={() => {
          let val = parseInt(inputValue, 10);
          if (isNaN(val)) val = 1;
          val = Math.max(1, Math.min(1000, val));
          setInputValue(val);
          onChange(val);
        }}
        onKeyDown={(e) => e.stopPropagation()}
        onWheel={(e) => {
          e.stopPropagation();
          const val = Math.max(1, Math.min(1000, value + (e.deltaY > 0 ? -1 : 1)));
          onChange(val);
        }}
        style={{
          width: '50px',
          background: 'transparent',
          color: 'white',
          border: `1px solid ${color}80`,
          borderRadius: '4px',
          textAlign: 'center',
          marginTop: '8px',
          fontSize: '14px',
          fontFamily: 'monospace',
          outline: 'none',
          boxShadow: `0 0 5px ${color}40`
        }}
      />
    </div>
  );
};

// Generador pseudo-aleatorio determinista (LCG) para que todos vean el mismo mapa
function LCG(seed) {
  let state = seed;
  return function() {
    state = (state * 1664525 + 1013904223) % 4294967296;
    return state / 4294967296;
  };
}

const SEED = 42; // Semilla fija

export default function MapaCosmico() {
  const navigate = useNavigate();
  const { language } = useLanguage();

  const translations = {
    es: {
      conexionEstablecida: "Conexión establecida. Esperando comando de apertura...",
      desbloqueado: "Desbloqueado",
      comandoNoReconocido: "Comando no reconocido.",
      sincronizado: "Sincronizado",
      sincronizando: "Sincronizando:",
      frecuencia: "Frecuencia",
      amplitud: "Amplitud",
      fase: "Fase",
      consolaNavegacion: "Consola de Navegación",
      buscandoFrecuencia: "Buscando frecuencia..."
    },
    en: {
      conexionEstablecida: "Connection established. Waiting for opening command...",
      desbloqueado: "Unlocked",
      comandoNoReconocido: "Command not recognized.",
      sincronizado: "Synchronized",
      sincronizando: "Synchronizing:",
      frecuencia: "Frequency",
      amplitud: "Amplitude",
      fase: "Phase",
      consolaNavegacion: "Navigation Console",
      buscandoFrecuencia: "Searching frequency..."
    },
    ja: {
      conexionEstablecida: "接続が確立されました。開始コマンドを待っています...",
      desbloqueado: "ロック解除",
      comandoNoReconocido: "コマンドが認識されません。",
      sincronizado: "同期完了",
      sincronizando: "同期中:",
      frecuencia: "周波数",
      amplitud: "振幅",
      fase: "位相",
      consolaNavegacion: "ナビゲーションコンソール",
      buscandoFrecuencia: "周波数を検索中..."
    },
    ru: {
      conexionEstablecida: "Соединение установлено. Ожидание команды открытия...",
      desbloqueado: "Разблокировано",
      comandoNoReconocido: "Команда не распознана.",
      sincronizado: "Синхронизировано",
      sincronizando: "Синхронизация:",
      frecuencia: "Частота",
      amplitud: "Амплитуда",
      fase: "Фаза",
      consolaNavegacion: "Навигационная консоль",
      buscandoFrecuencia: "Поиск частоты..."
    },
    pt: {
      conexionEstablecida: "Conexão estabelecida. Aguardando comando de abertura...",
      desbloqueado: "Desbloqueado",
      comandoNoReconocido: "Comando não reconhecido.",
      sincronizado: "Sincronizado",
      sincronizando: "Sincronizando:",
      frecuencia: "Frequência",
      amplitud: "Amplitude",
      fase: "Fase",
      consolaNavegacion: "Console de Navegação",
      buscandoFrecuencia: "Procurando frequência..."
    }
  };

  const t = translations[language] || translations.es;

  const canvasRef = useRef(null);
  const [transform, setTransform] = useState({ x: 0, y: 0, scale: 2.5 }); // Nivel de zoom inicial aumentado
  const [isDragging, setIsDragging] = useState(false);
  const [lastPos, setLastPos] = useState({ x: 0, y: 0 });
  const [mouseCoords, setMouseCoords] = useState({ x: 0, y: 0 });
  const [hoveredPoint, setHoveredPoint] = useState(null);
  const [selectedPoint, setSelectedPoint] = useState(null);
  const [waveValues, setWaveValues] = useState({ r: 500, g: 500, b: 500 });
  const waveCanvasRef = useRef(null);

  const [user, setUser] = useState(null);
  const [allUniverses, setAllUniverses] = useState([]);
  const [universeData, setUniverseData] = useState(null);
  const [userProgress, setUserProgress] = useState([]);
  const [isAudioPlaying, setIsAudioPlaying] = useState(false);
  const [isSynced, setIsSynced] = useState(false);
  const [terminalInput, setTerminalInput] = useState('');
  const [terminalOutput, setTerminalOutput] = useState([]);
  const audioRef = useRef(null);
  const audioContextRef = useRef(null);
  const noiseNodeRef = useRef(null);
  const gainNodeRef = useRef(null);
  const terminalInputRef = useRef(null);

  // Initial fetch
  useEffect(() => {
    const savedUser = localStorage.getItem('cc_user');
    if (savedUser) {
      const parsedUser = JSON.parse(savedUser);
      setUser(parsedUser);
      axios.get(`${API_BASE}/api/user-progress/${parsedUser.id}`)
        .then(res => setUserProgress(res.data.universos || []))
        .catch(console.error);
    }
    axios.get(`${API_BASE}/api/universes`)
      .then(res => setAllUniverses(res.data.universes || []))
      .catch(console.error);
  }, []);

  const data = useMemo(() => {
    const rand = LCG(SEED);
    const lines = [];

    for (let i = 0; i < 30; i++) {
      lines.push({
        angle: rand() * Math.PI * 2,
        length: 15000 + rand() * 10000
      });
    }

    const orbits = [];
    let currentRadius = 150;
    for (let i = 0; i < 50; i++) {
      currentRadius += 100 + rand() * 150;
      const stretch = 0.2 + rand() * 0.6;
      orbits.push({
        rx: currentRadius,
        ry: currentRadius * stretch,
        rotation: rand() * Math.PI * 2
      });
    }

    const points = [];
    let pointIdCounter = 1;
    lines.forEach(line => {
      orbits.forEach(orbit => {
        const localAngle = line.angle - orbit.rotation;
        const cosT = Math.cos(localAngle);
        const sinT = Math.sin(localAngle);

        const r = 1 / Math.sqrt(
          (cosT * cosT) / (orbit.rx * orbit.rx) +
          (sinT * sinT) / (orbit.ry * orbit.ry)
        );

        if (r <= line.length) {
          points.push({
            id: pointIdCounter++,
            x: r * Math.cos(line.angle),
            y: r * Math.sin(line.angle)
          });
        }
      });
    });

    return { lines, orbits, points };
  }, []);

  // Desactivar el scroll de la página completamente al entrar
  useEffect(() => {
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = '';
    };
  }, []);

  // Dibujar las ondas senosoidales
  useEffect(() => {
    const canvas = waveCanvasRef.current;
    if (!canvas || !selectedPoint) return;
    const ctx = canvas.getContext('2d');
    let animationFrameId;
    let offset = 0;

    const drawWaves = () => {
      // Ajustar tamaño del canvas
      const container = canvas.parentElement;
      if (canvas.width !== container.clientWidth || canvas.height !== container.clientHeight) {
        canvas.width = container.clientWidth;
        canvas.height = container.clientHeight;
      }

      ctx.clearRect(0, 0, canvas.width, canvas.height);
      
      // Dibujar grid
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.1)';
      ctx.lineWidth = 1;
      const gridSize = 20;
      for(let x = 0; x <= canvas.width; x += gridSize) {
        ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, canvas.height); ctx.stroke();
      }
      for(let y = 0; y <= canvas.height; y += gridSize) {
        ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(canvas.width, y); ctx.stroke();
      }

      const centerY = canvas.height / 2;
      const amplitudeFactor = canvas.height / 2 / 1000; // Normalizar a altura de canvas

      // Función auxiliar para dibujar onda
      const drawWave = (color, value, speedOffset) => {
        ctx.beginPath();
        ctx.strokeStyle = color;
        ctx.lineWidth = 2;
        const frequency = 0.02 + (value / 1000) * 0.05; // Ajustar frecuencia basado en el valor
        const amplitude = value * amplitudeFactor;
        
        for (let x = 0; x < canvas.width; x++) {
          const y = centerY + Math.sin(x * frequency + offset * speedOffset) * amplitude;
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
      };

      // Dibujar las 3 ondas
      drawWave('#ff4444', waveValues.r, 1);
      drawWave('#44ff44', waveValues.g, 1.2);
      drawWave('#4444ff', waveValues.b, 0.8);

      offset += 0.05;
      animationFrameId = requestAnimationFrame(drawWaves);
    };

    drawWaves();
    return () => cancelAnimationFrame(animationFrameId);
  }, [waveValues, selectedPoint]);

  // Manejo de la rueda del ratón para el zoom
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const handleWheelNative = (e) => {
      e.preventDefault(); // Evitar que la página haga scroll accidentalmente
      
      const zoomSensitivity = 0.001;
      const delta = -e.deltaY * zoomSensitivity;
      
      setTransform(prev => {
        let newScale = prev.scale * Math.exp(delta);
        // Limitar el zoom (no muy lejos ni microscópico)
        newScale = Math.max(0.05, Math.min(newScale, 5));
        
        const rect = canvas.getBoundingClientRect();
        const mouseX = e.clientX - rect.left;
        const mouseY = e.clientY - rect.top;
        
        const cx = rect.width / 2;
        const cy = rect.height / 2;
        
        // Calcular la posición del mundo debajo del cursor antes del zoom
        const worldX = (mouseX - cx - prev.x) / prev.scale;
        const worldY = (mouseY - cy - prev.y) / prev.scale;
        
        // Ajustar el paneo (x, y) para que el cursor siga apuntando al mismo sitio
        const newX = mouseX - cx - worldX * newScale;
        const newY = mouseY - cy - worldY * newScale;
        
        return { x: newX, y: newY, scale: newScale };
      });
    };
    
    canvas.addEventListener('wheel', handleWheelNative, { passive: false });
    return () => canvas.removeEventListener('wheel', handleWheelNative);
  }, []);

  // Dibujado del canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    const draw = () => {
      // Ajustar resolución del canvas para que no se vea borroso y encaje en la pantalla
      const container = canvas.parentElement;
      if (canvas.width !== container.clientWidth || canvas.height !== container.clientHeight) {
        canvas.width = container.clientWidth;
        canvas.height = container.clientHeight;
      }

      ctx.clearRect(0, 0, canvas.width, canvas.height);
      
      ctx.save();
      // Mover el origen al centro de la pantalla + paneo del usuario
      ctx.translate(canvas.width / 2 + transform.x, canvas.height / 2 + transform.y);
      ctx.scale(transform.scale, transform.scale);

      const { lines, orbits, points } = data;
      const invScale = 1 / transform.scale; // Para mantener tamaños visuales constantes

      // Dibujar 50 Órbitas
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.15)'; // Gris translúcido
      ctx.lineWidth = Math.max(0.5, invScale); 
      orbits.forEach(orbit => {
        ctx.beginPath();
        ctx.ellipse(0, 0, orbit.rx, orbit.ry, orbit.rotation, 0, Math.PI * 2);
        ctx.stroke();
      });

      // Dibujar 30 Líneas rectas
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.25)';
      lines.forEach(line => {
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(line.length * Math.cos(line.angle), line.length * Math.sin(line.angle));
        ctx.stroke();
      });

      // Puntos de intersección (brillantes pero un poco más pequeños)
      const dotCore = 2 * invScale;
      const dotGlow = 5 * invScale;
      
      // Resplandor (glow)
      ctx.fillStyle = 'rgba(255, 255, 255, 0.2)';
      ctx.beginPath();
      points.forEach(p => {
        const isHovered = hoveredPoint && hoveredPoint.x === p.x && hoveredPoint.y === p.y;
        const radius = isHovered ? dotGlow * 1.5 : dotGlow;
        ctx.moveTo(p.x + radius, p.y);
        ctx.arc(p.x, p.y, radius, 0, Math.PI * 2);
      });
      ctx.fill();
      
      // Núcleo (core)
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      points.forEach(p => {
        const isHovered = hoveredPoint && hoveredPoint.x === p.x && hoveredPoint.y === p.y;
        const radius = isHovered ? dotCore * 1.5 : dotCore;
        ctx.moveTo(p.x + radius, p.y);
        ctx.arc(p.x, p.y, radius, 0, Math.PI * 2);
      });
      ctx.fill();

      // Punto Central (más brillante y grande)
      const isCenterHovered = hoveredPoint && hoveredPoint.isCenter;
      const centerCore = (isCenterHovered ? 9 : 6) * invScale;
      const centerGlow = (isCenterHovered ? 20 : 15) * invScale;

      ctx.fillStyle = 'rgba(255, 255, 255, 0.4)';
      ctx.beginPath();
      ctx.arc(0, 0, centerGlow, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(0, 0, centerCore, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();
    };

    draw();

    // Redibujar si la ventana cambia de tamaño
    window.addEventListener('resize', draw);
    return () => window.removeEventListener('resize', draw);
  }, [data, transform, hoveredPoint]); // Volver a dibujar cuando el usuario hace pan/zoom o hace hover sobre un punto

  // Eventos de Paneo (Drag) y Hover
  const handleMouseDown = (e) => {
    setIsDragging(true);
    setLastPos({ x: e.clientX, y: e.clientY });
  };

  const handleMouseMove = (e) => {
    const canvas = canvasRef.current;
    if (canvas) {
      const rect = canvas.getBoundingClientRect();
      const mouseX = e.clientX - rect.left;
      const mouseY = e.clientY - rect.top;
      
      const cx = rect.width / 2;
      const cy = rect.height / 2;
      
      // Calcular coordenadas en el mundo
      const worldX = (mouseX - cx - transform.x) / transform.scale;
      const worldY = (mouseY - cy - transform.y) / transform.scale;
      
      setMouseCoords({ x: Math.round(worldX), y: Math.round(worldY) });

      // Detectar hover sobre puntos
      let found = null;
      const hitRadius = 10 / transform.scale;

      const centerDist = Math.sqrt(worldX * worldX + worldY * worldY);
      if (centerDist < 15 / transform.scale) {
        found = { id: 0, x: 0, y: 0, isCenter: true };
      } else {
        for (const p of data.points) {
          const dist = Math.sqrt((p.x - worldX) ** 2 + (p.y - worldY) ** 2);
          if (dist < hitRadius) {
            found = p;
            break;
          }
        }
      }

      setHoveredPoint(found);
    }

    if (!isDragging) return;
    const dx = e.clientX - lastPos.x;
    const dy = e.clientY - lastPos.y;
    setTransform(prev => ({ ...prev, x: prev.x + dx, y: prev.y + dy }));
    setLastPos({ x: e.clientX, y: e.clientY });
  };

  const handleMouseUp = () => setIsDragging(false);

  // Manejo de Audio y Estática
  useEffect(() => {
    if (!selectedPoint || !universeData) {
      // Detener todo
      if (audioContextRef.current && audioContextRef.current.state === 'running') {
        audioContextRef.current.suspend();
      }
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current.currentTime = 0;
      }
      setIsAudioPlaying(false);
      return;
    }

    const { frecuencia, audio_frecuencia } = universeData;
    const targetFreq = typeof frecuencia === 'string' ? JSON.parse(frecuencia) : (frecuencia || { rojo: 500, verde: 500, azul: 500 });
    
    const diff = Math.abs(waveValues.r - targetFreq.rojo) + 
                 Math.abs(waveValues.g - targetFreq.verde) + 
                 Math.abs(waveValues.b - targetFreq.azul);

    // Inicializar Web Audio API si no existe
    if (!audioContextRef.current) {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      const ctx = new AudioContext();
      audioContextRef.current = ctx;

      const bufferSize = ctx.sampleRate * 2; // 2 segundos de buffer
      const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const output = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        output[i] = Math.random() * 2 - 1;
      }

      const noise = ctx.createBufferSource();
      noise.buffer = buffer;
      noise.loop = true;

      const gain = ctx.createGain();
      gain.gain.value = 0;

      noise.connect(gain);
      gain.connect(ctx.destination);
      noise.start(0);

      noiseNodeRef.current = noise;
      gainNodeRef.current = gain;
    }

    if (audioContextRef.current.state === 'suspended') {
      audioContextRef.current.resume();
    }

    if (diff === 0 && !isAudioPlaying) {
      // ¡Encontró la frecuencia correcta!
      if (gainNodeRef.current) gainNodeRef.current.gain.value = 0;
      setIsAudioPlaying(true);
      
      if (audio_frecuencia && audioRef.current) {
        audioRef.current.src = `${API_BASE}${audio_frecuencia}`;
        audioRef.current.play().catch(e => console.error('Error al reproducir audio', e));
      } else {
        // Fallback si no hay audio configurado para este universo
        setTimeout(handleAudioEnded, 1500);
      }
    } else if (diff > 0) {
      // Ajustar volumen de la estática basado en la diferencia (max diff 3000)
      if (gainNodeRef.current && !isAudioPlaying) {
        // Mapear diferencia a volumen: mayor diferencia -> mayor volumen de estática
        const vol = Math.min(1, diff / 500); 
        gainNodeRef.current.gain.value = vol * 0.5; // max 50% volumen para no ser molesto
      }
    }
  }, [waveValues, selectedPoint, universeData, isAudioPlaying]);

  const handleAudioEnded = async () => {
    setIsSynced(true);
    setTerminalOutput([{ type: 'system', text: t.conexionEstablecida }]);
    setTimeout(() => {
      if (terminalInputRef.current) {
        terminalInputRef.current.focus();
      }
    }, 100);
  };

  const getTranslated = (obj, field, lang) => {
    if (lang === 'es' || !obj.translate) return obj[field];
    try {
      const trans = typeof obj.translate === 'string' ? JSON.parse(obj.translate) : obj.translate;
      return trans[lang]?.[field] || obj[field];
    } catch (e) {
      return obj[field];
    }
  };

  const getTranslatedConsola = (obj, lang) => {
    const defaultConsola = typeof obj.consola === 'string' ? JSON.parse(obj.consola) : (obj.consola || {});
    if (lang === 'es' || !obj.translate) return defaultConsola;
    try {
      const trans = typeof obj.translate === 'string' ? JSON.parse(obj.translate) : obj.translate;
      if (trans[lang] && trans[lang].consola) {
        return {
          ...defaultConsola,
          comandoApertura: trans[lang].consola.comandoApertura || defaultConsola.comandoApertura,
          comandosExtra: defaultConsola.comandosExtra?.map((cmd, i) => {
            const transCmd = trans[lang].consola.comandosExtra?.[i];
            if (transCmd) {
              return {
                comando: transCmd.comando || cmd.comando,
                respuesta: transCmd.respuesta || cmd.respuesta
              };
            }
            return cmd;
          }) || []
        };
      }
      return defaultConsola;
    } catch (e) {
      return defaultConsola;
    }
  };

  const handleTerminalSubmit = async (e) => {
    e.preventDefault();
    if (!terminalInput.trim()) return;

    const input = terminalInput.trim();
    const newOutput = [...terminalOutput, { type: 'user', text: `> ${input}` }];
    setTerminalInput('');

    if (!universeData) return;

    const consola = getTranslatedConsola(universeData, language);
    const comandoApertura = consola.comandoApertura || '';
    const comandosExtra = consola.comandosExtra || [];

    if (input.toLowerCase() === comandoApertura.toLowerCase()) {
      newOutput.push({ type: 'success', text: t.desbloqueado });
      setTerminalOutput(newOutput);
      
      // Guardar progreso y redirigir
      if (user && selectedPoint) {
        try {
          await axios.post(`${API_BASE}/api/user-progress`, {
            userId: user.id,
            universeId: selectedPoint.id
          });
          setUserProgress([...userProgress, selectedPoint.id]);
        } catch (err) {
          console.error('Error guardando progreso', err);
        }
      }
      setTimeout(() => {
        navigate(`/universe_explorer/${selectedPoint.id}`);
      }, 1500);
      return;
    }

    // Buscar en comandos extra
    const extraMatch = comandosExtra.find(cmd => cmd.comando.toLowerCase() === input.toLowerCase());
    if (extraMatch) {
      newOutput.push({ type: 'system', text: extraMatch.respuesta });
    } else {
      newOutput.push({ type: 'error', text: t.comandoNoReconocido });
    }

    setTerminalOutput(newOutput);
  };

  const handleCanvasClick = async () => {
    // Si la consola está abierta, ciérrala y reinicia estado
    if (isSynced) {
      setIsSynced(false);
      setWaveValues({ r: 500, g: 500, b: 500 });
      setTerminalOutput([]);
      setSelectedPoint(null);
      setUniverseData(null);
      setIsAudioPlaying(false);
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current.currentTime = 0;
      }
      return;
    }

    if (hoveredPoint && !isDragging) {
      if (userProgress.includes(hoveredPoint.id)) {
        navigate(`/universe_explorer/${hoveredPoint.id}`);
        return;
      }
      setSelectedPoint(hoveredPoint);
      try {
        const res = await axios.get(`${API_BASE}/api/universes/${hoveredPoint.id}`);
        setUniverseData(res.data.universe);
      } catch (err) {
        setUniverseData(null);
      }
      setWaveValues({ r: 500, g: 500, b: 500 });
    } else if (!hoveredPoint && !isDragging) {
      setSelectedPoint(null);
      setUniverseData(null);
    }
  };

  return (
    <div 
      className="mapa-cosmico-container"
      onMouseDown={handleMouseDown}
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUp}
      onMouseLeave={handleMouseUp}
      onClick={handleCanvasClick}
    >
      <div className="coordenadas-display">
        X: {mouseCoords.x} | Y: {mouseCoords.y}
      </div>

      {hoveredPoint && !isDragging && (
        (() => {
          const hoveredUniverse = allUniverses.find(u => u.ID === hoveredPoint.id);
          if (!hoveredUniverse) return null;
          
          const isUnlocked = userProgress.includes(hoveredPoint.id);
          
          return (
            <div 
              className={`hover-rect-overlay ${isUnlocked ? 'unlocked' : 'locked'}`}
              style={{
                left: `calc(50% + ${transform.x + hoveredPoint.x * transform.scale}px)`,
                top: `calc(50% + ${transform.y + hoveredPoint.y * transform.scale - 20}px)`
              }}
            >
              {isUnlocked ? (
                <>
                  <div className="hover-banner" style={{ backgroundImage: `url(${API_BASE}${hoveredUniverse.banner})` }}></div>
                  <div className="hover-name">{getTranslated(hoveredUniverse, 'nombre', language)}</div>
                </>
              ) : (
                <div className="hover-locked">
                  <FaLock className="lock-icon" />
                </div>
              )}
            </div>
          );
        })()
      )}

      {selectedPoint && user?.user_rank?.trim().toLowerCase() === 'admin' && (
        <div className="admin-point-editor">
          <span>ID: {selectedPoint.id}</span>
          <button onClick={() => navigate(`/universe_editor/${selectedPoint.id}`)} title="Editar Universo">
            <FaPen />
          </button>
        </div>
      )}

      <audio ref={audioRef} onEnded={handleAudioEnded} style={{ display: 'none' }} />

      <canvas ref={canvasRef} className="mapa-cosmico-canvas" />

      {/* Menú inferior para las ondas */}
      {selectedPoint && !userProgress.includes(selectedPoint.id) && universeData && (
        <div className={`mapa-bottom-menus-container ${isSynced ? 'synced' : ''} open`}>
          <div 
            className="mapa-bottom-menu"
            onMouseDown={e => e.stopPropagation()}
            onMouseMove={e => e.stopPropagation()}
            onMouseUp={e => e.stopPropagation()}
            onClick={e => e.stopPropagation()}
            onWheel={e => e.stopPropagation()}
          >
            <h3 className={isSynced ? 'synced-title' : ''} style={{ textAlign: 'center', color: 'white', marginBottom: '10px' }}>
              {isSynced ? t.sincronizado : `${t.sincronizando} ${getTranslated(universeData, 'nombre', language)}`}
            </h3>
            <div style={{ display: 'flex', gap: '20px', flex: 1, minHeight: 0 }}>
              <div className="wave-viewer">
                <canvas ref={waveCanvasRef} className="wave-canvas"></canvas>
              </div>
              <div className="wave-controls">
                <Knob label={t.frecuencia} value={waveValues.r} onChange={v => setWaveValues({...waveValues, r: v})} color="#ff4444" />
                <Knob label={t.amplitud} value={waveValues.g} onChange={v => setWaveValues({...waveValues, g: v})} color="#44ff44" />
                <Knob label={t.fase} value={waveValues.b} onChange={v => setWaveValues({...waveValues, b: v})} color="#4444ff" />
              </div>
            </div>
          </div>

          {isSynced && (
            <div className="mapa-terminal-menu" onClick={(e) => e.stopPropagation()}>
              <h3 style={{ textAlign: 'center', color: 'white', marginBottom: '10px' }}>{t.consolaNavegacion}</h3>
              <div className="terminal-output">
                {terminalOutput.map((out, i) => (
                  <div key={i} className={`terminal-line ${out.type}`}>
                    {out.text}
                  </div>
                ))}
              </div>
              <form onSubmit={handleTerminalSubmit} className="terminal-input-form">
                <span className="terminal-prompt">{'>'}</span>
                <input
                  ref={terminalInputRef}
                  type="text"
                  value={terminalInput}
                  onChange={(e) => setTerminalInput(e.target.value)}
                  className="terminal-input"
                  autoFocus
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      handleTerminalSubmit(e);
                      // Auto-scroll to bottom after submitting command
                      setTimeout(() => {
                        const terminalOutputElement = document.querySelector('.terminal-output');
                        if (terminalOutputElement) {
                          terminalOutputElement.scrollTop = terminalOutputElement.scrollHeight;
                        }
                      }, 100);
                    }
                  }}
                />
              </form>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
