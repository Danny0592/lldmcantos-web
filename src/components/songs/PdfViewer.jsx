import React from 'react';

export const PdfViewer = ({ pdf, onClose }) => {
  if (!pdf) return null;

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
        <div className="w-16"></div> {/* Spacer for centering */}
      </div>

      <div className="flex-1 bg-white relative">
        <iframe
          src={pdf.url}
          className="absolute inset-0 w-full h-full border-none"
          title={pdf.titulo}
        />
      </div>
    </div>
  );
};
