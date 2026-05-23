import React from 'react';

export const PdfViewer = ({ pdf, onClose }) => {
  if (!pdf) return null;

  // Detectar si el usuario está en Android
  const isAndroid = /Android/i.test(navigator.userAgent);

  // Si es Android, usamos el visor de Google Docs embebido para que se muestre en el iframe
  const iframeSrc = isAndroid
    ? `https://docs.google.com/viewer?url=${encodeURIComponent(pdf.url)}&embedded=true`
    : pdf.url;

  return (
    <div className="fixed inset-0 bg-black z-50 flex flex-col">
      <div className="bg-[#12122B] flex items-center px-4 py-3 border-b border-white/10">
        <button
          onClick={onClose}
          className="text-[#4CB2E5] flex items-center gap-1 font-medium"
        >
          <span>Cerrar</span>
        </button>
        <h2 className="flex-1 text-center text-white font-medium truncate px-4">
          {pdf.titulo}
        </h2>
        {/* Botón de respaldo para abrir el PDF directamente en una pestaña nueva si es necesario */}
        <a
          href={pdf.url}
          target="_blank"
          rel="noopener noreferrer"
          className="text-[#4CB2E5] flex items-center gap-1 font-medium text-sm"
        >
          <span>Abrir</span>
        </a>
      </div>

      <div className="flex-1 bg-white relative">
        <iframe
          src={iframeSrc}
          className="absolute inset-0 w-full h-full border-none"
          title={pdf.titulo}
        />
      </div>
    </div>
  );
};

