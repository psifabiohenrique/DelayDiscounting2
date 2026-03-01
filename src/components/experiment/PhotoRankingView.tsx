"use client";

import React, { useState, useEffect } from "react";
import { useExperiment } from "@/context/ExperimentContext";
import { ImageAsset } from "@/types";
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent,
} from "@dnd-kit/core";
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
  useSortable,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { GripVertical, Hash } from "lucide-react";
import { TimerButton } from "../common/TimerButton";

interface SortableItemProps {
  photo: ImageAsset;
  index: number;
  onRankChange: (oldIndex: number, newRank: number) => void;
  maxRank: number;
}

const SortablePhotoItem = ({
  photo,
  index,
  onRankChange,
  maxRank,
}: SortableItemProps) => {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: photo.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    zIndex: isDragging ? 10 : 1,
    opacity: isDragging ? 0.5 : 1,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className="flex items-center gap-4 p-4 mb-3 bg-gray-800/40 rounded-xl border border-gray-700/50 hover:border-primary/30 transition-all group"
    >
      <div
        {...attributes}
        {...listeners}
        className="cursor-grab active:cursor-grabbing text-gray-500 hover:text-primary transition-colors h-full flex items-center"
      >
        <GripVertical size={24} />
      </div>

      <div className="w-20 h-20 rounded-lg overflow-hidden flex-shrink-0 border border-gray-700">
        <img
          src={photo.src}
          alt={photo.name}
          className="w-full h-full object-cover"
        />
      </div>

      <div className="flex-grow">
        <h3 className="font-semibold text-gray-200">{photo.name}</h3>
        <p className="text-xs text-gray-500 uppercase tracking-tighter">
          Arraste para reordenar
        </p>
      </div>

      <div className="flex flex-col items-center gap-1">
        <span className="text-[10px] text-gray-500 uppercase font-bold tracking-widest">
          Rank
        </span>
        <div className="relative group/input">
          <input
            type="number"
            value={index + 1}
            min={1}
            max={maxRank}
            onChange={(e) => {
              const val = parseInt(e.target.value);
              if (!isNaN(val)) onRankChange(index, val);
            }}
            className="w-16 text-center py-2 bg-gray-900 border-2 border-gray-700 rounded-lg focus:border-primary font-outfit font-bold text-lg"
          />
        </div>
      </div>
    </div>
  );
};

const PhotoRankingView: React.FC = () => {
  const { settings, state, setPhotoRanking, nextStep } = useExperiment();
  const [items, setItems] = useState<ImageAsset[]>([]);

  useEffect(() => {
    setItems(state.participant.selectedPhotos);
  }, [state.participant.selectedPhotos]);

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    }),
  );

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;

    if (over && active.id !== over.id) {
      setItems((items) => {
        const oldIndex = items.findIndex((i) => i.id === active.id);
        const newIndex = items.findIndex((i) => i.id === over.id);
        return arrayMove(items, oldIndex, newIndex);
      });
    }
  };

  const handleManualRankChange = (oldIndex: number, newRank: number) => {
    const newIndex = Math.max(0, Math.min(items.length - 1, newRank - 1));
    if (oldIndex === newIndex) return;

    setItems((prev) => arrayMove(prev, oldIndex, newIndex));
  };

  const handleConfirm = () => {
    setPhotoRanking(items);
    nextStep();
  };

  return (
    <div className="premium-card w-full max-w-3xl animate-fade-in shadow-2xl">
      <div className="flex items-start gap-4 mb-8">
        <div className="p-3 bg-primary/10 rounded-2xl text-primary">
          <Hash size={32} />
        </div>
        <div>
          <h2 className="text-3xl font-bold text-primary mb-2">Ranqueamento</h2>
          <p
            className="text-gray-400"
            dangerouslySetInnerHTML={{ __html: settings.ratePhotosInstruction }}
          />
        </div>
      </div>

      <div className="max-h-[60vh] overflow-y-auto pr-2 mb-8 custom-scrollbar">
        <DndContext
          sensors={sensors}
          collisionDetection={closestCenter}
          onDragEnd={handleDragEnd}
        >
          <SortableContext
            items={items.map((i) => i.id)}
            strategy={verticalListSortingStrategy}
          >
            {items.map((photo, index) => (
              <SortablePhotoItem
                key={photo.id}
                photo={photo}
                index={index}
                onRankChange={handleManualRankChange}
                maxRank={items.length}
              />
            ))}
          </SortableContext>
        </DndContext>
      </div>

      <div className="flex justify-end gap-4 border-t border-gray-700 pt-6">
        <TimerButton
          onClick={handleConfirm}
          seconds={settings.buttonCanPressTime}
          label="Finalizar Ordem"
          className="px-16 py-4 text-xl"
        />
      </div>
    </div>
  );
};

export default PhotoRankingView;
