"use client";

import React, { useRef } from "react";
import { ImageAsset } from "@/types";
import {
  Upload,
  X,
  Image as ImageIcon,
  Trash2,
  FolderPlus,
} from "lucide-react";

interface ImageManagerProps {
  images: ImageAsset[];
  onChange: (images: ImageAsset[]) => void;
}

const ImageManager: React.FC<ImageManagerProps> = ({ images, onChange }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const folderInputRef = useRef<HTMLInputElement>(null);

  const processFiles = async (files: FileList | null) => {
    if (!files) return;

    const newImages: ImageAsset[] = [];

    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      if (!file.type.startsWith("image/")) continue;

      const base64 = await new Promise<string>((resolve) => {
        const reader = new FileReader();
        reader.onloadend = () => resolve(reader.result as string);
        reader.readAsDataURL(file);
      });

      newImages.push({
        id: crypto.randomUUID(),
        src: base64,
        name: file.name,
      });
    }

    onChange([...images, ...newImages]);
  };

  const removeImage = (id: string) => {
    onChange(images.filter((img) => img.id !== id));
  };

  const clearAll = () => {
    if (confirm("Tem certeza que deseja remover TODAS as imagens?")) {
      onChange([]);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-4">
        <input
          type="file"
          multiple
          accept="image/*"
          className="hidden"
          ref={fileInputRef}
          onChange={(e) => processFiles(e.target.files)}
        />
        <input
          type="file"
          multiple
          {...({ webkitdirectory: "", directory: "" } as any)}
          className="hidden"
          ref={folderInputRef}
          onChange={(e) => processFiles(e.target.files)}
        />

        <button
          onClick={() => fileInputRef.current?.click()}
          className="btn btn-secondary flex gap-2"
        >
          <Upload size={18} />
          Adicionar Fotos
        </button>

        <button
          onClick={() => folderInputRef.current?.click()}
          className="btn btn-secondary flex gap-2"
        >
          <FolderPlus size={18} />
          Adicionar Pasta
        </button>

        {images.length > 0 && (
          <button
            onClick={clearAll}
            className="btn btn-outline text-danger border-danger hover:bg-danger hover:text-white flex gap-2"
          >
            <Trash2 size={18} />
            Limpar Tudo
          </button>
        )}
      </div>

      <div className="bg-gray-900/30 rounded-2xl border border-gray-700 p-4">
        {images.length === 0 ? (
          <div className="py-12 text-center text-gray-500">
            <ImageIcon size={48} className="mx-auto mb-4 opacity-20" />
            <p>Nenhuma imagem carregada.</p>
            <p className="text-xs">
              Use os botões acima para carregar os estímulos.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4 max-h-[400px] overflow-y-auto pr-2 custom-scrollbar">
            {images.map((img) => (
              <div
                key={img.id}
                className="relative group aspect-square rounded-xl overflow-hidden border border-gray-700 bg-black shadow-lg shadow-black/40"
              >
                <img
                  src={img.src}
                  alt={img.name}
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center p-2">
                  <span className="text-[10px] text-gray-300 truncate w-full text-center mb-2">
                    {img.name}
                  </span>
                  <button
                    onClick={() => removeImage(img.id)}
                    className="p-2 bg-danger/20 text-danger rounded-full hover:bg-danger hover:text-white transition-all transform group-hover:scale-110"
                  >
                    <X size={16} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="flex justify-between items-center text-xs text-gray-500">
        <span>Total: {images.length} imagens</span>
        {images.length > 0 && (
          <span>
            Tamanho aproximado:{" "}
            {Math.round(JSON.stringify(images).length / 1024)} KB
          </span>
        )}
      </div>
    </div>
  );
};

export default ImageManager;
