import React from 'react';

/**
 * Componente para renderizar texto con formato personalizado.
 * Sintaxis esperada: /tamaño,atributos*texto*
 * Ejemplo: /1,N,S,D*Texto formateado*
 * 
 * Atributos:
 * - N: Negrita (bold)
 * - S: Subrayado (underline)
 * - D: Difuminado (dim/opacity)
 * - tamaño: 1, 2, 3... (se mapea a rems o escalas)
 */
export default function FormattedText({ text }) {
  if (!text) return null;

  // Expresión regular para buscar la sintaxis: /modificadores*texto*
  const regex = /\/([\w,]+)\*(.*?)\*/g;
  const parts = [];
  let lastIndex = 0;
  let match;

  while ((match = regex.exec(text)) !== null) {
    // Texto normal antes de la coincidencia
    if (match.index > lastIndex) {
      parts.push({ type: 'normal', content: text.slice(lastIndex, match.index) });
    }

    const modifiersRaw = match[1].split(',');
    const modifiers = modifiersRaw.map(m => m.trim().toUpperCase());
    const content = match[2];

    parts.push({ type: 'formatted', modifiers, content });
    lastIndex = regex.lastIndex;
  }

  // Texto normal restante después de la última coincidencia
  if (lastIndex < text.length) {
    parts.push({ type: 'normal', content: text.slice(lastIndex) });
  }

  return (
    <>
      {parts.map((part, index) => {
        if (part.type === 'normal') {
          return <span key={index}>{part.content}</span>;
        }

        // Aplicar estilos según los modificadores
        let style = {};
        
        part.modifiers.forEach(mod => {
          if (!isNaN(mod)) {
            // Es un número, lo usamos para el tamaño (ej: 1 = 1rem, 2 = 1.5rem, etc)
            const sizeNum = parseInt(mod, 10);
            style.fontSize = `${0.8 + (sizeNum * 0.2)}rem`; 
          } else if (mod === 'N') {
            style.fontWeight = 'bold';
          } else if (mod === 'S') {
            style.textDecoration = 'underline';
          } else if (mod === 'D') {
            style.opacity = 0.5;
          }
        });

        return (
          <span key={index} style={style}>
            {part.content}
          </span>
        );
      })}
    </>
  );
}