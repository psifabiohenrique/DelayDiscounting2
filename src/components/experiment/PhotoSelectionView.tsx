"use client";

import React, { useState } from "react";
import { useExperiment } from "@/context/ExperimentContext";
import { ImageAsset } from "@/types";

const PhotoSelectionView: React.FC = () => {
  const { settings, setSelectedPhotos, nextStep } = useExperiment();
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());

  const togglePhoto = (id: string) => {
    const newSelected = new Set(selectedIds);
    if (newSelected.has(id)) {
      newSelected.delete(id);
    } else {
      if (newSelected.size >= settings.selectPhotosNumber) {
        alert(`Você só pode selecionar ${settings.selectPhotosNumber} fotos.`);
        return;
      }
      newSelected.add(id);
    }
    setSelectedIds(newSelected);
  };

  const handleConfirm = () => {
    if (selectedIds.size !== settings.selectPhotosNumber) {
      alert(
        `Por favor, selecione exatamente ${settings.selectPhotosNumber} fotos.`,
      );
      return;
    }

    const selectedPhotos = settings.availableImages.filter((img) =>
      selectedIds.has(img.id),
    );
    setSelectedPhotos(selectedPhotos);
    nextStep();
  };

  const isComplete = selectedIds.size === settings.selectPhotosNumber;

  return (
    <div className="premium-card w-full max-w-4xl animate-fade-in">
      <div className="flex justify-between items-end mb-8 border-b border-gray-700 pb-4">
        <div>
          <h2 className="text-3xl font-bold text-primary mb-2">
            Seleção de Fotos
          </h2>
          <p
            className="text-gray-400"
            dangerouslySetInnerHTML={{
              __html: settings.selectPhotosInstruction,
            }}
          />
        </div>
        <div className="text-right">
          <div className="text-2xl font-bold text-secondary">
            {selectedIds.size} / {settings.selectPhotosNumber}
          </div>
          <div className="text-xs text-gray-500 uppercase tracking-widest">
            Selecionadas
          </div>
        </div>
      </div>

      {settings.availableImages.length === 0 ? (
        <div className="py-20 text-center bg-gray-900/50 rounded-2xl border-2 border-dashed border-gray-700">
          <p className="text-gray-400 mb-4">Nenhuma imagem disponível.</p>
          <p className="text-xs text-gray-600">
            Configure as imagens no menu de configurações (ícone de engrenagem
            na tela inicial).
          </p>
        </div>
      ) : (
        <div className="photo-grid mb-10 max-h-[50vh] overflow-y-auto p-2">
          {settings.availableImages.map((photo) => (
            <div
              key={photo.id}
              className={`photo-item group ${selectedIds.has(photo.id) ? "selected" : ""}`}
              onClick={() => togglePhoto(photo.id)}
            >
              <img src={photo.src} alt={photo.name} />
              <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                <span className="text-sm font-bold">
                  {selectedIds.has(photo.id) ? "Remover" : "Selecionar"}
                </span>
              </div>
              {selectedIds.has(photo.id) && (
                <div className="photo-badge animate-fade-in">✓</div>
              )}
            </div>
          ))}
        </div>
      )}

      <div className="flex justify-between items-center">
        <button
          onClick={() => setSelectedIds(new Set())}
          className="btn btn-secondary"
        >
          Limpar Seleção
        </button>
        <button
          onClick={handleConfirm}
          disabled={!isComplete}
          className="btn btn-primary px-12 py-3 text-lg"
        >
          {isComplete
            ? "Confirmar Escolha"
            : `Selecione mais ${settings.selectPhotosNumber - selectedIds.size}`}
        </button>
      </div>
    </div>
  );
};

export default PhotoSelectionView;
