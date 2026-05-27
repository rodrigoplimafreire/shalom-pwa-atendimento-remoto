import React, { useEffect, useRef, useState } from "react";
import { useForm, SubmitHandler } from "react-hook-form";
import type { FormFieldSchema, Especialidade, TargetAudience } from "../types";
import { formSchema } from "../schema";
import { usePacisStore } from "../store";
import {
  CheckCircle2,
  AlertCircle,
  ArrowRight,
  ArrowLeft,
  Activity,
  Stethoscope,
  Lock,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";

interface FormEngineProps {
  specialty: Especialidade;
  targetAudience: TargetAudience;
  onSubmit: SubmitHandler<Record<string, any>>;
}

export const FormEngine: React.FC<FormEngineProps> = ({
  specialty,
  targetAudience,
  onSubmit,
}) => {
  const { formData: savedData, atualizarFormData } = usePacisStore();

  const {
    register,
    handleSubmit,
    watch,
    trigger,
    formState: { errors },
  } = useForm({
    defaultValues: savedData,
  });

  const debounceTimer = useRef<NodeJS.Timeout | null>(null);
  const [currentStep, setCurrentStep] = useState(0);
  const [safeToSubmit, setSafeToSubmit] = useState(false);

  // Estados e Refs para a barra de navegação estilo Dribbble
  const scrollContainerRef = useRef<HTMLElement>(null);
  const [showLeftArrow, setShowLeftArrow] = useState(false);
  const [showRightArrow, setShowRightArrow] = useState(true);

  const handleScroll = () => {
    if (scrollContainerRef.current) {
      const { scrollLeft, scrollWidth, clientWidth } =
        scrollContainerRef.current;
      // Seta esquerda só aparece se saiu do zero
      setShowLeftArrow(scrollLeft > 0);
      // Seta direita some se chegou no final (com margem de 1px para arredondamento)
      setShowRightArrow(Math.ceil(scrollLeft + clientWidth) < scrollWidth - 1);
    }
  };

  useEffect(() => {
    const subscription = watch((value) => {
      if (debounceTimer.current) clearTimeout(debounceTimer.current);
      debounceTimer.current = setTimeout(() => {
        atualizarFormData(value);
      }, 800);
    });

    return () => {
      subscription.unsubscribe();
      if (debounceTimer.current) clearTimeout(debounceTimer.current);
    };
  }, [watch, atualizarFormData]);

  const activeFields = formSchema.filter((field) => {
    const specialtyMatch = field.specialty === specialty;
    const audienceMatch =
      field.targetAudience === "both" ||
      field.targetAudience === targetAudience;
    return specialtyMatch && audienceMatch;
  });

  const ITEMS_PER_PAGE = 4;
  const pages: FormFieldSchema[][] = [];
  for (let i = 0; i < activeFields.length; i += ITEMS_PER_PAGE) {
    pages.push(activeFields.slice(i, i + ITEMS_PER_PAGE));
  }

  const isLastStep = currentStep === pages.length - 1;

  useEffect(() => {
    if (isLastStep) {
      setSafeToSubmit(false);
      const timer = setTimeout(() => setSafeToSubmit(true), 400);
      return () => clearTimeout(timer);
    }
  }, [isLastStep]);

  // Atualiza as setas quando a quantidade de páginas muda ou a tela redimensiona
  useEffect(() => {
    handleScroll();
    window.addEventListener("resize", handleScroll);
    return () => window.removeEventListener("resize", handleScroll);
  }, [pages]);

  const scrollNav = (direction: "left" | "right") => {
    if (scrollContainerRef.current) {
      const scrollAmount = 250; // Quantidade de pixels a rolar
      scrollContainerRef.current.scrollBy({
        left: direction === "left" ? -scrollAmount : scrollAmount,
        behavior: "smooth",
      });
    }
  };

  const getFixedFieldsToValidate = () => {
    if (currentStep !== 0) return [];
    if (specialty === "Enfermagem") {
      const fields = ["vacinacao_em_dia"];
      if (targetAudience === "child") {
        fields.push("peso_kg", "altura_cm");
      }
      return fields;
    }
    if (specialty === "Medicina") {
      return ["diagnosticos_primarios"];
    }
    return [];
  };

  const getTabName = (pageFields: FormFieldSchema[], index: number) => {
    const firstField = pageFields[0];
    if (!firstField) return `Parte ${index + 1}`;
    const id = firstField.id;

    if (id.startsWith("med_qp") || id.startsWith("med_hda")) return "Anamnese";
    if (id.startsWith("med_rev_")) return "Sintomas";
    if (id.startsWith("med_ectoscopia") || id.startsWith("med_exfis_"))
      return "Ex. Físico";
    if (id.startsWith("med_mulher_")) return "S. Mulher";
    if (id.startsWith("med_hipotese") || id.startsWith("med_exames"))
      return "Diagnóstico";
    if (id.startsWith("med_conduta") || id.startsWith("med_encaminhamentos"))
      return "Conduta";

    if (
      id.startsWith("enf_sinais_") ||
      id.startsWith("enf_avaliacao_") ||
      id.startsWith("enf_higiene")
    )
      return "Avaliação";
    if (id.startsWith("enf_parto") || id.startsWith("enf_cartao_"))
      return "Histórico Inf.";
    if (
      id.startsWith("enf_hist_") ||
      id.startsWith("enf_uso_") ||
      id.startsWith("enf_alergias")
    )
      return "Histórico";
    if (id.startsWith("enf_queixas_") || id.startsWith("enf_hidratacao_"))
      return "Sintomas";
    if (id.startsWith("enf_alim_") || id.startsWith("enf_aleitamento"))
      return "Nutrição";
    if (
      id.startsWith("enf_elim_") ||
      id.startsWith("enf_sono") ||
      id.startsWith("enf_sinais_alerta")
    )
      return "Rotina/Alerta";

    if (
      id.startsWith("as_participa") ||
      id.startsWith("as_endereco") ||
      id.startsWith("as_tipo_moradia")
    )
      return "Moradia";
    if (
      id.startsWith("as_irmaos") ||
      id.startsWith("as_agua") ||
      id.startsWith("as_banheiro")
    )
      return "Saneamento";
    if (id.startsWith("as_sit_")) return "Socioeconômico";
    if (
      id.startsWith("as_beneficio") ||
      id.startsWith("as_vulnerabilidades") ||
      id.startsWith("as_necessita")
    )
      return "Vulnerabilidades";

    if (id.startsWith("odo_escovacao") || id.startsWith("odo_caries"))
      return "Avaliação Bucal";
    if (id.startsWith("odo_achados") || id.startsWith("odo_aplicacao"))
      return "Conduta Clínica";
    if (id.startsWith("odo_protese") || id.startsWith("odo_encaminhamento"))
      return "Conclusão";
    if (
      id.startsWith("nutri_avaliacao") ||
      id.startsWith("nutri_peso") ||
      id.startsWith("nutri_ped")
    )
      return "Antropometria";
    if (
      id.startsWith("nutri_refeicoes") ||
      id.startsWith("nutri_freq") ||
      id.startsWith("nutri_seletividade")
    )
      return "Hábitos Alim.";
    if (id.startsWith("nutri_sinais") || id.startsWith("nutri_conduta"))
      return "Conduta";
    if (
      id.startsWith("psi_humor") ||
      id.startsWith("psi_queixas") ||
      id.startsWith("psi_sono")
    )
      return "Estado Mental";
    if (
      id.startsWith("psi_interacao") ||
      id.startsWith("psi_violencia") ||
      id.startsWith("psi_necessita")
    )
      return "Fatores Risco";
    if (id.startsWith("farm_")) return "Dispensação";
    if (id.startsWith("fin_")) return "Finalização";

    return `Etapa ${index + 1}`;
  };

  const handleTabClick = async (targetIndex: number, e: React.MouseEvent) => {
    e.preventDefault();
    if (targetIndex < currentStep) {
      setCurrentStep(targetIndex);
      return;
    }
    const currentFieldIds = pages[currentStep].map((f) => f.id);
    const fixedFields = getFixedFieldsToValidate();

    const isStepValid = await trigger([...currentFieldIds, ...fixedFields]);
    if (isStepValid) setCurrentStep(targetIndex);
  };

  const handleNext = async (e: React.MouseEvent) => {
    e.preventDefault();
    const currentFieldIds = pages[currentStep].map((f) => f.id);
    const fixedFields = getFixedFieldsToValidate();

    const isStepValid = await trigger([...currentFieldIds, ...fixedFields]);
    if (isStepValid && !isLastStep) {
      setCurrentStep((prev) => prev + 1);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const handlePrev = (e: React.MouseEvent) => {
    e.preventDefault();
    if (currentStep > 0) {
      setCurrentStep((prev) => prev - 1);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  if (activeFields.length === 0) {
    return (
      <div className="p-4 sm:p-12 text-center text-slate-500 text-sm bg-slate-50 rounded-2xl border border-slate-200 border-dashed w-full min-w-0">
        Nenhum campo dinâmico configurado para {specialty}.
      </div>
    );
  }

  const doencasPrevalentes = [
    "Malária",
    "Desnutrição",
    "Verminose",
    "Escabiose",
    "IVAS",
    "Gastroenterite",
    "Infecção Urinária",
    "Outros",
  ];

  return (
    // Corta-fogo 1: w-full min-w-0 na raiz do FormEngine
    <section className="flex flex-col h-full w-full min-w-0 bg-transparent">
      <header className="flex flex-wrap gap-3 justify-between items-center bg-transparent mb-2 w-full min-w-0">
        <h3 className="text-base sm:text-lg font-black text-slate-800 tracking-tight pl-2 truncate">
          Registro Clínico
        </h3>
        <span className="text-[10px] font-bold text-emerald-600 bg-emerald-50 px-3 py-1.5 rounded-full uppercase tracking-widest flex items-center gap-1.5 shadow-sm shrink-0">
          <CheckCircle2 className="w-3.5 h-3.5" /> Salvo
        </span>
      </header>

      {/* Corta-fogo 2: w-full min-w-0 no contêiner da navegação */}
      <div className="relative flex items-center bg-transparent py-2 overflow-hidden w-full mb-6 min-w-0">
        {showLeftArrow && (
          <div className="absolute left-0 top-0 bottom-0 z-10 flex items-center bg-gradient-to-r from-slate-50 via-slate-50 to-transparent pr-8">
            <button
              type="button"
              onClick={() => scrollNav("left")}
              className="flex h-8 w-8 items-center justify-center rounded-full bg-white text-slate-700 shadow-[0_2px_8px_rgba(0,0,0,0.08)] border border-slate-200 hover:bg-slate-100 hover:text-slate-900 transition-all shrink-0"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
          </div>
        )}

        {/* Corta-fogo 3: flex-1 e min-w-0 na tag nav para permitir redução de tamanho */}
        <nav
          ref={scrollContainerRef as any}
          onScroll={handleScroll}
          className="flex flex-1 items-center gap-2 overflow-x-auto px-1 py-1 scroll-smooth [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none] w-full min-w-0"
        >
          {pages.map((pageFields, index) => (
            <button
              key={index}
              type="button"
              onClick={(e) => handleTabClick(index, e)}
              className={`whitespace-nowrap px-5 py-2 text-[13px] transition-all duration-200 rounded-full shrink-0 ${
                currentStep === index
                  ? "bg-white text-slate-900 font-bold shadow-sm border border-slate-200/60"
                  : "bg-transparent text-slate-500 font-semibold hover:text-slate-900 hover:bg-white/60"
              }`}
            >
              {getTabName(pageFields, index)}
            </button>
          ))}
        </nav>

        {showRightArrow && (
          <div className="absolute right-0 top-0 bottom-0 z-10 flex items-center bg-gradient-to-l from-slate-50 via-slate-50 to-transparent pl-8">
            <button
              type="button"
              onClick={() => scrollNav("right")}
              className="flex h-8 w-8 items-center justify-center rounded-full bg-white text-slate-700 shadow-[0_2px_8px_rgba(0,0,0,0.08)] border border-slate-200 hover:bg-slate-100 hover:text-slate-900 transition-all shrink-0"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
          </div>
        )}
      </div>

      {/* Corta-fogo 4: w-full min-w-0 no contêiner do formulário */}
      <form
        onSubmit={handleSubmit(onSubmit)}
        onKeyDown={(e) => {
          if (
            e.key === "Enter" &&
            (e.target as HTMLElement).tagName !== "TEXTAREA"
          ) {
            e.preventDefault();
          }
        }}
        className="flex flex-col flex-1 bg-white rounded-3xl border border-slate-200 shadow-sm relative overflow-hidden w-full min-w-0"
      >
        <div className="p-4 sm:p-6 md:p-8 flex-1 w-full min-w-0">
          <div className="flex flex-col gap-6 sm:gap-8 animate-in fade-in duration-300 w-full min-w-0">
            {specialty === "Enfermagem" && currentStep === 0 && (
              <div className="p-4 sm:p-6 bg-slate-50 border border-slate-200 rounded-2xl shadow-sm w-full min-w-0">
                <div className="flex items-center gap-2 mb-4 sm:mb-6">
                  <Activity className="w-5 h-5 text-blue-600" />
                  <h4 className="text-xs sm:text-sm font-black text-slate-800 uppercase tracking-widest truncate">
                    Indicadores de Saúde Base
                  </h4>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6 w-full min-w-0">
                  {targetAudience === "child" && (
                    <>
                      <div className="w-full min-w-0">
                        <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wide mb-2 ml-1">
                          Peso (kg) *
                        </label>
                        <input
                          type="number"
                          step="0.1"
                          {...register("peso_kg", { required: true })}
                          className={`w-full px-4 py-3 bg-white border rounded-xl text-sm font-bold text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all ${errors.peso_kg ? "border-red-300" : "border-slate-200"}`}
                          placeholder="Ex: 14.5"
                        />
                      </div>
                      <div className="w-full min-w-0">
                        <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wide mb-2 ml-1">
                          Altura (cm) *
                        </label>
                        <input
                          type="number"
                          step="1"
                          {...register("altura_cm", { required: true })}
                          className={`w-full px-4 py-3 bg-white border rounded-xl text-sm font-bold text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all ${errors.altura_cm ? "border-red-300" : "border-slate-200"}`}
                          placeholder="Ex: 110"
                        />
                      </div>
                    </>
                  )}
                  <div
                    className={`w-full min-w-0 ${targetAudience !== "child" ? "md:col-span-3" : ""}`}
                  >
                    <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wide mb-2 ml-1">
                      Vacinação em dia? *
                    </label>
                    <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 w-full min-w-0">
                      <label className="flex-1 flex items-center gap-2 p-3 bg-white border border-slate-200 rounded-xl cursor-pointer hover:border-blue-400 transition-all min-w-0">
                        <input
                          type="radio"
                          value="sim"
                          {...register("vacinacao_em_dia", { required: true })}
                          className="w-4 h-4 text-blue-600 border-slate-300 focus:ring-blue-500 shrink-0"
                        />
                        <span className="text-sm font-bold text-slate-700 truncate">
                          Sim
                        </span>
                      </label>
                      <label className="flex-1 flex items-center gap-2 p-3 bg-white border border-slate-200 rounded-xl cursor-pointer hover:border-red-400 transition-all min-w-0">
                        <input
                          type="radio"
                          value="nao"
                          {...register("vacinacao_em_dia", { required: true })}
                          className="w-4 h-4 text-red-600 border-slate-300 focus:ring-red-500 shrink-0"
                        />
                        <span className="text-sm font-bold text-slate-700 truncate">
                          Não
                        </span>
                      </label>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {specialty === "Medicina" && currentStep === 0 && (
              <div className="p-4 sm:p-6 bg-slate-50 border border-slate-200 rounded-2xl shadow-sm w-full min-w-0">
                <div className="flex items-center gap-2 mb-4 sm:mb-6">
                  <Stethoscope className="w-5 h-5 text-blue-600" />
                  <h4 className="text-xs sm:text-sm font-black text-slate-800 uppercase tracking-widest truncate">
                    Diagnóstico (Painel Epidemiológico) *
                  </h4>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3 w-full min-w-0">
                  {doencasPrevalentes.map((doenca) => (
                    <label
                      key={doenca}
                      className="flex items-start gap-3 p-3 bg-white border border-slate-200 rounded-xl cursor-pointer hover:border-blue-400 transition-all has-checked:border-blue-500 has-checked:bg-blue-50 min-w-0"
                    >
                      <input
                        type="checkbox"
                        value={doenca}
                        {...register("diagnosticos_primarios", {
                          required: true,
                        })}
                        className="w-4 h-4 mt-0.5 text-blue-600 rounded border-slate-300 focus:ring-blue-500 cursor-pointer shrink-0"
                      />
                      <span className="text-xs font-bold text-slate-700 leading-snug break-words">
                        {doenca}
                      </span>
                    </label>
                  ))}
                </div>
                {errors.diagnosticos_primarios && (
                  <p className="text-xs text-red-500 font-bold mt-3">
                    Selecione ao menos um diagnóstico ou "Outros".
                  </p>
                )}
              </div>
            )}

            <div className="grid grid-cols-1 gap-y-6 sm:gap-y-8 w-full min-w-0">
              {pages[currentStep].map((field) => (
                <div key={field.id} className="bg-white w-full min-w-0">
                  <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wide mb-2 ml-1 break-words">
                    {field.label}{" "}
                    {field.required && (
                      <span className="text-red-500 text-sm leading-none ml-0.5">
                        *
                      </span>
                    )}
                  </label>

                  {(field.type === "text" || field.type === "number") && (
                    <input
                      type={field.type}
                      {...register(field.id, { required: field.required })}
                      className={`w-full px-4 sm:px-5 py-3 sm:py-3.5 bg-slate-50 border rounded-xl text-sm font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all min-w-0 ${errors[field.id] ? "border-red-300 bg-red-50 focus:ring-red-500" : "border-slate-200"}`}
                      placeholder={`Digite a resposta...`}
                    />
                  )}

                  {field.type === "textarea" && (
                    <textarea
                      {...register(field.id, { required: field.required })}
                      rows={4}
                      className={`w-full px-4 sm:px-5 py-3 sm:py-3.5 bg-slate-50 border rounded-xl text-sm font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all resize-y min-w-0 ${errors[field.id] ? "border-red-300 bg-red-50 focus:ring-red-500" : "border-slate-200"}`}
                      placeholder={`Descreva em detalhes...`}
                    />
                  )}

                  {field.type === "select" && field.options && (
                    <select
                      {...register(field.id, { required: field.required })}
                      className={`w-full px-4 sm:px-5 py-3 sm:py-3.5 bg-slate-50 border rounded-xl text-sm font-bold text-blue-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all appearance-none min-w-0 ${errors[field.id] ? "border-red-300 bg-red-50 focus:ring-red-500" : "border-slate-200"}`}
                    >
                      <option value="">Selecione...</option>
                      {field.options.map((opt) => (
                        <option key={opt} value={opt}>
                          {opt}
                        </option>
                      ))}
                    </select>
                  )}

                  {field.type === "radio" && field.options && (
                    <div
                      className={`flex flex-wrap gap-x-4 sm:gap-x-6 gap-y-3 pt-2 w-full min-w-0 ${errors[field.id] ? "p-3 border border-red-200 rounded-xl bg-red-50/50" : ""}`}
                    >
                      {field.options.map((opt) => (
                        <label
                          key={opt}
                          className="flex items-center gap-2.5 cursor-pointer group min-w-0"
                        >
                          <input
                            type="radio"
                            value={opt}
                            {...register(field.id, {
                              required: field.required,
                            })}
                            className="w-4 h-4 text-blue-600 border-slate-300 focus:ring-blue-500 bg-white cursor-pointer shrink-0"
                          />
                          <span className="text-sm font-medium text-slate-700 group-hover:text-slate-900 transition-colors break-words">
                            {opt}
                          </span>
                        </label>
                      ))}
                    </div>
                  )}

                  {field.type === "checkbox" && field.options && (
                    <div
                      className={`flex flex-col gap-3 pt-2 w-full min-w-0 ${errors[field.id] ? "p-3 border border-red-200 rounded-xl bg-red-50/50" : ""}`}
                    >
                      {field.options.map((opt) => (
                        <label
                          key={opt}
                          className="flex items-start gap-3 cursor-pointer group min-w-0"
                        >
                          <input
                            type="checkbox"
                            value={opt}
                            {...register(field.id, {
                              required: field.required,
                            })}
                            className="w-4 h-4 mt-0.5 text-blue-600 border-slate-300 rounded focus:ring-blue-500 bg-white cursor-pointer shrink-0"
                          />
                          <span className="text-sm font-medium text-slate-700 group-hover:text-slate-900 leading-snug transition-colors break-words">
                            {opt}
                          </span>
                        </label>
                      ))}
                    </div>
                  )}

                  {errors[field.id] && (
                    <span className="text-xs text-red-500 mt-2 font-bold tracking-wide uppercase flex items-center gap-1.5 ml-1">
                      <AlertCircle className="w-3.5 h-3.5 shrink-0" /> Campo
                      obrigatório
                    </span>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>

        <footer className="px-4 sm:px-6 md:px-8 py-4 sm:py-5 bg-slate-50 border-t border-slate-200 flex flex-col sm:flex-row items-stretch sm:items-center gap-4 justify-between mt-auto rounded-b-3xl w-full min-w-0">
          <div className="flex-1 flex flex-col sm:flex-row items-stretch sm:items-center gap-3 sm:gap-6 min-w-0 w-full">
            <button
              type="button"
              onClick={handlePrev}
              disabled={currentStep === 0}
              className={`flex justify-center items-center gap-2 w-full sm:w-auto px-6 py-3.5 rounded-xl font-bold text-[11px] uppercase tracking-widest transition-all shrink-0 ${
                currentStep === 0
                  ? "hidden sm:flex opacity-0 pointer-events-none"
                  : "bg-white border border-slate-200 text-slate-600 hover:bg-slate-100"
              }`}
            >
              <ArrowLeft className="w-4 h-4" /> Voltar
            </button>

            {specialty === "Medicina" && isLastStep && (
              <label className="flex items-center justify-center sm:justify-start gap-3 cursor-pointer group bg-white px-4 py-3 sm:py-2 border border-slate-200 rounded-xl hover:border-blue-400 transition-all w-full sm:w-auto has-checked:border-blue-500 has-checked:bg-blue-50 min-w-0">
                <input
                  type="checkbox"
                  {...register("encaminhado_telemedicina")}
                  className="w-4 h-4 text-blue-600 border-slate-300 rounded focus:ring-blue-500 cursor-pointer shrink-0"
                />
                <span className="text-[11px] sm:text-xs font-black text-slate-700 uppercase tracking-widest group-hover:text-blue-700 truncate">
                  Encaminhar p/ Telemedicina
                </span>
              </label>
            )}
          </div>

          <div className="flex flex-col sm:flex-row gap-3 w-full sm:w-auto min-w-0 shrink-0">
            {isLastStep ? (
              <button
                type="submit"
                disabled={!safeToSubmit}
                className={`flex justify-center items-center gap-2 w-full sm:w-auto px-8 py-3.5 text-white text-[11px] font-bold rounded-xl uppercase tracking-widest transition-all ${
                  !safeToSubmit
                    ? "bg-slate-300 cursor-wait shadow-none"
                    : "bg-blue-600 shadow-lg shadow-blue-200 hover:bg-blue-700 hover:-translate-y-0.5"
                }`}
              >
                {!safeToSubmit ? (
                  <Lock className="w-4 h-4 shrink-0" />
                ) : (
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                )}
                Finalizar Triagem
              </button>
            ) : (
              <button
                type="button"
                onClick={handleNext}
                className="flex justify-center items-center gap-2 w-full sm:w-auto px-8 py-3.5 bg-slate-800 text-white text-[11px] font-bold rounded-xl uppercase tracking-widest shadow hover:bg-slate-900 hover:-translate-y-0.5 transition-all"
              >
                Continuar <ArrowRight className="w-4 h-4 shrink-0" />
              </button>
            )}
          </div>
        </footer>
      </form>
    </section>
  );
};
