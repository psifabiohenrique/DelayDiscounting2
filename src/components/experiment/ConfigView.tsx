"use client";

import React, { useState, useEffect } from "react";
import { useExperiment } from "@/context/ExperimentContext";
import { ExperimentSettings, ExperimentCondition } from "@/types";
import ImageManager from "./ImageManager";
import {
  Settings,
  Image as ImageIcon,
  FileText,
  Sliders,
  HelpCircle,
  Save,
  RotateCcw,
  ArrowLeft,
  Plus,
  Trash2,
  ChevronDown,
  ChevronUp,
  Layers,
  ArrowRight,
} from "lucide-react";

const ConfigView: React.FC = () => {
  const { settings, updateSettings, resetSettings, navigateTo } =
    useExperiment();
  const [localSettings, setLocalSettings] = useState<ExperimentSettings>({
    ...settings,
    conditions: settings.conditions.map((c) => ({ ...c })),
  });
  const [activeTab, setActiveTab] = useState<
    "general" | "images" | "instructions" | "parameters" | "conditions"
  >("general");

  // Local state for raw string inputs
  const [photosRaw, setPhotosRaw] = useState(
    settings.photosToQuestionary.join(", "),
  );
  const [conditionOrderRaw, setConditionOrderRaw] = useState(
    settings.conditionOrder.join(", "),
  );

  // Track which condition card is expanded
  const [expandedCondition, setExpandedCondition] = useState<number | null>(0);

  // Local raw state for interval inputs per condition
  const [intervalRaws, setIntervalRaws] = useState<Record<number, string>>(
    () => {
      const map: Record<number, string> = {};
      settings.conditions.forEach((c, i) => {
        map[i] = c.intervalValues.join(", ");
      });
      return map;
    },
  );

  const handleSave = () => {
    updateSettings(localSettings);
    alert("Configurações salvas com sucesso!");
    navigateTo("HOME");
  };

  const handleReset = () => {
    if (
      confirm(
        "Tem certeza que deseja restaurar as configurações padrão? Isso NÃO removerá suas imagens.",
      )
    ) {
      resetSettings();
      setLocalSettings(settings);
      setPhotosRaw(settings.photosToQuestionary.join(", "));
      setConditionOrderRaw(settings.conditionOrder.join(", "));
      const map: Record<number, string> = {};
      settings.conditions.forEach((c, i) => {
        map[i] = c.intervalValues.join(", ");
      });
      setIntervalRaws(map);
    }
  };

  const updateField = (field: keyof ExperimentSettings, value: any) => {
    setLocalSettings((prev) => ({ ...prev, [field]: value }));
  };

  const handlePhotosChange = (val: string) => {
    setPhotosRaw(val);
    const parsed = val
      .split(",")
      .map((v) => parseInt(v.trim()))
      .filter((v) => !isNaN(v));
    updateField("photosToQuestionary", parsed);
  };

  const handleConditionOrderChange = (val: string) => {
    setConditionOrderRaw(val);
    const parsed = val
      .split(",")
      .map((v) => parseInt(v.trim()))
      .filter((v) => !isNaN(v));
    updateField("conditionOrder", parsed);
  };

  // Sync with context settings when they load (e.g. from localStorage)
  useEffect(() => {
    setLocalSettings({
      ...settings,
      conditions: settings.conditions.map((c) => ({ ...c })),
    });
    setPhotosRaw(settings.photosToQuestionary.join(", "));
    setConditionOrderRaw(settings.conditionOrder.join(", "));
    const map: Record<number, string> = {};
    settings.conditions.forEach((c, i) => {
      map[i] = c.intervalValues.join(", ");
    });
    setIntervalRaws(map);
  }, [settings]);

  // --- Condition management ---
  const updateCondition = (
    index: number,
    field: keyof ExperimentCondition,
    value: any,
  ) => {
    setLocalSettings((prev) => {
      const newConditions = prev.conditions.map((c, i) =>
        i === index ? { ...c, [field]: value } : c,
      );
      return { ...prev, conditions: newConditions };
    });
  };

  const handleConditionIntervalChange = (index: number, val: string) => {
    setIntervalRaws((prev) => ({ ...prev, [index]: val }));
    const parsed = val
      .split(",")
      .map((v) => parseInt(v.trim()))
      .filter((v) => !isNaN(v));
    updateCondition(index, "intervalValues", parsed);
  };

  const addCondition = () => {
    const newIndex = localSettings.conditions.length;
    const newCondition: ExperimentCondition = {
      id: `cond-${Date.now()}`,
      label: `Condição ${String.fromCharCode(65 + newIndex)}`,
      preConditionInstruction: "Instrução exibida antes desta condição iniciar",
      instruction: "Instrução para o questionário desta condição",
      questionHighlight: "Escolha para receber em {valor}",
      minChoice: "Escolha mínima",
      maxChoice: "Escolha máxima",
      intervalValues: [1, 2, 4, 8, 16],
    };
    const newConditions = [...localSettings.conditions, newCondition];
    updateField("conditions", newConditions);
    setIntervalRaws((prev) => ({
      ...prev,
      [newIndex]: newCondition.intervalValues.join(", "),
    }));
    setExpandedCondition(newIndex);
  };

  const removeCondition = (index: number) => {
    if (localSettings.conditions.length <= 1) {
      alert("É necessário ter pelo menos uma condição.");
      return;
    }
    if (!confirm(`Remover "${localSettings.conditions[index].label}"?`)) return;

    const newConditions = localSettings.conditions.filter(
      (_, i) => i !== index,
    );
    updateField("conditions", newConditions);

    // Update conditionOrder to remove references to deleted index and adjust indices
    const newOrder = localSettings.conditionOrder
      .filter((idx) => idx !== index)
      .map((idx) => (idx > index ? idx - 1 : idx));
    updateField("conditionOrder", newOrder.length > 0 ? newOrder : [0]);
    setConditionOrderRaw(
      (newOrder.length > 0 ? newOrder : [0]).join(", "),
    );

    // Rebuild interval raws
    const newIntervalRaws: Record<number, string> = {};
    newConditions.forEach((c, i) => {
      newIntervalRaws[i] = c.intervalValues.join(", ");
    });
    setIntervalRaws(newIntervalRaws);

    if (expandedCondition === index) {
      setExpandedCondition(null);
    } else if (expandedCondition !== null && expandedCondition > index) {
      setExpandedCondition(expandedCondition - 1);
    }
  };

  // Build the order preview string
  const orderPreview = localSettings.conditionOrder
    .map((idx) => {
      const cond = localSettings.conditions[idx];
      return cond ? cond.label : `?${idx}`;
    })
    .join(" → ");

  const TabButton = ({
    id,
    label,
    icon: Icon,
  }: {
    id: typeof activeTab;
    label: string;
    icon: any;
  }) => (
    <button
      onClick={() => setActiveTab(id)}
      className={`flex items-center gap-3 px-6 py-4 border-b-2 transition-all ${
        activeTab === id
          ? "border-primary text-primary bg-primary/5"
          : "border-transparent text-gray-500 hover:text-gray-300 hover:bg-gray-800/30"
      }`}
    >
      <Icon size={18} />
      <span className="font-bold uppercase tracking-widest text-[10px] sm:text-xs">
        {label}
      </span>
    </button>
  );

  return (
    <div className="premium-card w-full max-w-5xl animate-fade-in shadow-2xl overflow-hidden flex flex-col min-h-[80vh]">
      {/* Header */}
      <div className="flex items-center justify-between p-6 border-b border-gray-800 bg-gray-900/50">
        <div className="flex items-center gap-4">
          <button
            onClick={() => navigateTo("HOME")}
            className="p-2 hover:bg-gray-800 rounded-full transition-colors text-gray-400 hover:text-white"
          >
            <ArrowLeft size={24} />
          </button>
          <h2 className="text-2xl font-bold flex items-center gap-2">
            <Settings className="text-primary" />
            Configurações do Pesquisador
          </h2>
        </div>
        <div className="flex gap-3">
          <button
            onClick={handleReset}
            className="btn btn-secondary flex gap-2 text-sm bg-transparent border-gray-700"
          >
            <RotateCcw size={16} />
            Resetar
          </button>
          <button onClick={handleSave} className="btn btn-primary flex gap-2">
            <Save size={18} />
            Salvar
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex overflow-x-auto bg-gray-900/20 scrollbar-hide border-b border-gray-800">
        <TabButton id="general" label="Geral" icon={Settings} />
        <TabButton id="images" label="Estímulos" icon={ImageIcon} />
        <TabButton id="instructions" label="Instruções" icon={FileText} />
        <TabButton id="parameters" label="Parâmetros" icon={Sliders} />
        <TabButton id="conditions" label="Condições" icon={Layers} />
      </div>

      {/* Content */}
      <div className="flex-grow overflow-y-auto p-8 custom-scrollbar">
        {activeTab === "general" && (
          <div className="space-y-8 animate-fade-in max-w-2xl">
            <div className="grid grid-cols-1 gap-6">
              <div className="flex items-center gap-3 bg-gray-900/40 p-4 rounded-xl border border-gray-800">
                <input
                  type="checkbox"
                  id="usePhotosToggle"
                  checked={localSettings.usePhotos ?? true}
                  onChange={(e) => updateField("usePhotos", e.target.checked)}
                  className="w-5 h-5 accent-primary rounded border-gray-700 bg-gray-900 focus:ring-primary focus:ring-2 cursor-pointer"
                />
                <label htmlFor="usePhotosToggle" className="text-sm font-medium text-white cursor-pointer select-none">
                  Utilizar Fotos no Experimento
                </label>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-400 mb-2 uppercase tracking-widest text-[10px]">
                  Tempo de Espera dos Botões (Segundos)
                </label>
                <input
                  type="number"
                  value={isNaN(localSettings.buttonCanPressTime) ? "" : localSettings.buttonCanPressTime}
                  onChange={(e) => {
                    const val = parseInt(e.target.value);
                    updateField("buttonCanPressTime", isNaN(val) ? 0 : val);
                  }}
                  className="max-w-[200px]"
                />
                <p className="mt-2 text-xs text-gray-500 italic">
                  Define o tempo mínimo de leitura antes que os botões de
                  avançar fiquem ativos.
                </p>
              </div>
            </div>
          </div>
        )}

        {activeTab === "images" && (
          <div className="animate-fade-in">
            <div className="mb-6">
              <h3 className="text-xl font-bold mb-2">
                Gerenciador de Estímulos
              </h3>
              <p className="text-gray-400 text-sm">
                Carregue as fotos que serão apresentadas ao participante. As
                imagens ficam salvas localmente no navegador.
              </p>
            </div>
            <ImageManager
              images={localSettings.availableImages}
              onChange={(imgs) => updateField("availableImages", imgs)}
            />
          </div>
        )}

        {activeTab === "instructions" && (
          <div className="space-y-8 animate-fade-in">
            <div>
              <label className="block text-sm font-medium text-gray-400 mb-2 uppercase tracking-widest text-[10px]">
                Instrução Inicial (Boas-vindas)
              </label>
              <textarea
                rows={6}
                value={localSettings.firstInstruction}
                onChange={(e) =>
                  updateField("firstInstruction", e.target.value)
                }
                className="font-serif italic"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-400 mb-2 uppercase tracking-widest text-[10px]">
                Instrução de Seleção de Fotos
              </label>
              <textarea
                rows={3}
                value={localSettings.selectPhotosInstruction}
                onChange={(e) =>
                  updateField("selectPhotosInstruction", e.target.value)
                }
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-400 mb-2 uppercase tracking-widest text-[10px]">
                Instrução de Ranqueamento
              </label>
              <textarea
                rows={3}
                value={localSettings.ratePhotosInstruction}
                onChange={(e) =>
                  updateField("ratePhotosInstruction", e.target.value)
                }
              />
            </div>
          </div>
        )}

        {activeTab === "parameters" && (
          <div className="space-y-8 animate-fade-in max-w-2xl">
            <div className="grid grid-cols-2 gap-8">
              <div>
                <label className="block text-sm font-medium text-gray-400 mb-2 uppercase tracking-widest text-[10px]">
                  Total de Fotos Exibidas
                </label>
                <input
                  type="number"
                  value={isNaN(localSettings.totalPhotosNumber) ? "" : localSettings.totalPhotosNumber}
                  onChange={(e) => {
                    const val = parseInt(e.target.value);
                    updateField("totalPhotosNumber", isNaN(val) ? 0 : val);
                  }}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-400 mb-2 uppercase tracking-widest text-[10px]">
                  Fotos para Selecionar
                </label>
                <input
                  type="number"
                  value={isNaN(localSettings.selectPhotosNumber) ? "" : localSettings.selectPhotosNumber}
                  onChange={(e) => {
                    const val = parseInt(e.target.value);
                    updateField("selectPhotosNumber", isNaN(val) ? 0 : val);
                  }}
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-400 mb-2 uppercase tracking-widest text-[10px]">
                Índices das Fotos no Questionário (CSV)
              </label>
              <input
                type="text"
                placeholder="Ex: 0, 4, 9"
                value={photosRaw}
                onChange={(e) => handlePhotosChange(e.target.value)}
              />
              <p className="mt-2 text-xs text-gray-500 italic">
                0 é a foto mais preferida, 1 a segunda, etc.
              </p>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-400 mb-2 uppercase tracking-widest text-[10px]">
                Mensagem de Agradecimento Final
              </label>
              <textarea
                rows={2}
                value={localSettings.thanksMessage}
                onChange={(e) => updateField("thanksMessage", e.target.value)}
              />
            </div>
          </div>
        )}

        {activeTab === "conditions" && (
          <div className="space-y-8 animate-fade-in">
            {/* Condition Order */}
            <div className="bg-gray-900/50 p-6 rounded-2xl border border-gray-800">
              <label className="block text-sm font-medium text-gray-400 mb-2 uppercase tracking-widest text-[10px]">
                Ordem de Execução das Condições (CSV de índices)
              </label>
              <input
                type="text"
                placeholder="Ex: 0, 1, 2 ou 0, 1, 0 para ABA"
                value={conditionOrderRaw}
                onChange={(e) => handleConditionOrderChange(e.target.value)}
              />
              <div className="mt-3 flex items-center gap-2 flex-wrap">
                <span className="text-[10px] text-gray-500 uppercase tracking-widest font-bold">
                  Sequência:
                </span>
                {localSettings.conditionOrder.map((idx, i) => {
                  const cond = localSettings.conditions[idx];
                  return (
                    <React.Fragment key={i}>
                      {i > 0 && (
                        <ArrowRight
                          size={12}
                          className="text-gray-600 flex-shrink-0"
                        />
                      )}
                      <span
                        className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider ${
                          cond
                            ? "bg-primary/10 text-primary border border-primary/30"
                            : "bg-danger/10 text-danger border border-danger/30"
                        }`}
                      >
                        {cond ? cond.label : `Inválido (${idx})`}
                      </span>
                    </React.Fragment>
                  );
                })}
              </div>
              <p className="mt-3 text-xs text-gray-500 italic">
                Use os índices das condições abaixo (começando em 0). Ex:
                &quot;0, 1, 0&quot; para um delineamento ABA.
              </p>
            </div>

            {/* Condition Cards */}
            <div className="space-y-4">
              {localSettings.conditions.map((condition, index) => (
                <div
                  key={condition.id}
                  className="bg-gray-900/30 border border-gray-700/50 rounded-2xl overflow-hidden transition-all"
                >
                  {/* Condition Header */}
                  <div
                    className="flex items-center justify-between p-5 cursor-pointer hover:bg-gray-800/30 transition-colors"
                    onClick={() =>
                      setExpandedCondition(
                        expandedCondition === index ? null : index,
                      )
                    }
                  >
                    <div className="flex items-center gap-4">
                      <span className="w-8 h-8 flex items-center justify-center bg-primary/10 text-primary rounded-lg text-sm font-black">
                        {index}
                      </span>
                      <div>
                        <h4 className="font-bold text-white text-lg">
                          {condition.label}
                        </h4>
                        <p className="text-xs text-gray-500">
                          {condition.intervalValues.length} atrasos ·{" "}
                          {condition.intervalValues.join(", ")}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          removeCondition(index);
                        }}
                        className="p-2 text-gray-500 hover:text-danger hover:bg-danger/10 rounded-lg transition-colors"
                        title="Remover condição"
                      >
                        <Trash2 size={16} />
                      </button>
                      {expandedCondition === index ? (
                        <ChevronUp size={20} className="text-gray-400" />
                      ) : (
                        <ChevronDown size={20} className="text-gray-400" />
                      )}
                    </div>
                  </div>

                  {/* Condition Body */}
                  {expandedCondition === index && (
                    <div className="p-6 pt-2 border-t border-gray-800 space-y-6 animate-fade-in">
                      <div className="grid grid-cols-2 gap-6">
                        <div>
                          <label className="block text-sm font-medium text-gray-400 mb-2 uppercase tracking-widest text-[10px]">
                            Rótulo da Condição
                          </label>
                          <input
                            type="text"
                            value={condition.label}
                            onChange={(e) =>
                              updateCondition(index, "label", e.target.value)
                            }
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-400 mb-2 uppercase tracking-widest text-[10px]">
                            ID Interno
                          </label>
                          <input
                            type="text"
                            value={condition.id}
                            onChange={(e) =>
                              updateCondition(index, "id", e.target.value)
                            }
                            className="text-gray-500"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-400 mb-2 uppercase tracking-widest text-[10px]">
                          Instrução Pré-Condição (Exibida na tela antes de iniciar a rodada)
                        </label>
                        <textarea
                          rows={2}
                          value={condition.preConditionInstruction || ""}
                          onChange={(e) =>
                            updateCondition(
                              index,
                              "preConditionInstruction",
                              e.target.value,
                            )
                          }
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-400 mb-2 uppercase tracking-widest text-[10px]">
                          Texto da Pergunta (Exibido dentro do questionário — use {"{valor}"} para o atraso)
                        </label>
                        <textarea
                          rows={2}
                          value={condition.instruction}
                          onChange={(e) =>
                            updateCondition(
                              index,
                              "instruction",
                              e.target.value,
                            )
                          }
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-400 mb-2 uppercase tracking-widest text-[10px]">
                          Texto de Destaque (use {"{valor}"} para o atraso)
                        </label>
                        <input
                          type="text"
                          value={condition.questionHighlight}
                          onChange={(e) =>
                            updateCondition(
                              index,
                              "questionHighlight",
                              e.target.value,
                            )
                          }
                        />
                      </div>

                      <div className="grid grid-cols-2 gap-6">
                        <div>
                          <label className="block text-sm font-medium text-gray-400 mb-2 uppercase tracking-widest text-[10px]">
                            Rótulo Esquerdo (Mínimo)
                          </label>
                          <input
                            type="text"
                            value={condition.minChoice}
                            onChange={(e) =>
                              updateCondition(
                                index,
                                "minChoice",
                                e.target.value,
                              )
                            }
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-400 mb-2 uppercase tracking-widest text-[10px]">
                            Rótulo Direito (Máximo)
                          </label>
                          <input
                            type="text"
                            value={condition.maxChoice}
                            onChange={(e) =>
                              updateCondition(
                                index,
                                "maxChoice",
                                e.target.value,
                              )
                            }
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-400 mb-2 uppercase tracking-widest text-[10px]">
                          Valores de Atraso (CSV)
                        </label>
                        <input
                          type="text"
                          placeholder="Ex: 1, 5, 12, 36"
                          value={intervalRaws[index] ?? ""}
                          onChange={(e) =>
                            handleConditionIntervalChange(
                              index,
                              e.target.value,
                            )
                          }
                        />
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>

            {/* Add Condition Button */}
            <button
              onClick={addCondition}
              className="btn btn-secondary w-full py-4 flex gap-3 border-2 border-dashed border-gray-700 hover:border-primary/50 hover:text-primary"
            >
              <Plus size={20} />
              Adicionar Nova Condição
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default ConfigView;
