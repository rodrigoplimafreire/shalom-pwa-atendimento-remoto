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
  const [safeToSubmit, setSafeToSubmit] = useState(false); // <--- ESTADO DA TRAVA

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

  // EFEITO ANTI-GHOST CLICK: Bloqueia o botão submit por 400ms ao chegar na última aba
  useEffect(() => {
    if (isLastStep) {
      setSafeToSubmit(false);
      const timer = setTimeout(() => setSafeToSubmit(true), 400);
      return () => clearTimeout(timer);
    }
  }, [isLastStep]);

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

  const handleTabClick = async (targetIndex: number, e: React.MouseEvent) => {
    e.preventDefault(); // Intercepta o clique para evitar submit fantasma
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
    e.preventDefault(); // Intercepta o clique para evitar submit fantasma
    const currentFieldIds = pages[currentStep].map((f) => f.id);
    const fixedFields = getFixedFieldsToValidate();

    const isStepValid = await trigger([...currentFieldIds, ...fixedFields]);
    if (isStepValid && !isLastStep) {
      setCurrentStep((prev) => prev + 1);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const handlePrev = (e: React.MouseEvent) => {
    e.preventDefault(); // Intercepta o clique
    if (currentStep > 0) {
      setCurrentStep((prev) => prev - 1);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  if (activeFields.length === 0) {
    return (
      <div className="p-12 text-center text-slate-500 text-sm bg-slate-50 rounded-2xl border border-slate-200 border-dashed">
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
    <section className="bg-white rounded-2xl border border-slate-200 shadow-sm flex flex-col overflow-hidden h-full">
      <header className="px-8 py-5 border-b border-slate-100 flex justify-between items-center bg-white">
        <h3 className="text-lg font-black text-slate-800 tracking-tight">
          Registro Clínico
        </h3>
        <span className="text-[10px] font-bold text-emerald-600 bg-emerald-50 px-3 py-1.5 rounded-full uppercase tracking-widest flex items-center gap-1.5">
          <CheckCircle2 className="w-3.5 h-3.5" /> Salvo
        </span>
      </header>

      <nav className="flex overflow-x-auto border-b border-slate-100 bg-slate-50/50 scrollbar-hide px-4">
        {pages.map((_, index) => (
          <button
            key={index}
            type="button"
            onClick={(e) => handleTabClick(index, e)}
            className={`px-6 py-4 text-xs font-bold whitespace-nowrap border-b-2 transition-all duration-300 ${
              currentStep === index
                ? "border-blue-600 text-blue-700 bg-blue-50/50"
                : "border-transparent text-slate-400 hover:text-slate-700 hover:bg-slate-100/50"
            }`}
          >
            Seção {index + 1}
          </button>
        ))}
      </nav>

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
        className="flex flex-col flex-1 relative"
      >
        <div className="p-8 flex-1">
          <div className="flex flex-col gap-8 animate-in fade-in duration-300">
            {/* INJEÇÃO 1: ESTRUTURA RÍGIDA ENFERMAGEM */}
            {specialty === "Enfermagem" && currentStep === 0 && (
              <div className="p-6 bg-slate-50 border border-slate-200 rounded-2xl shadow-sm">
                <div className="flex items-center gap-2 mb-6">
                  <Activity className="w-5 h-5 text-blue-600" />
                  <h4 className="text-sm font-black text-slate-800 uppercase tracking-widest">
                    Indicadores de Saúde Base
                  </h4>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  {targetAudience === "child" && (
                    <>
                      <div>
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
                      <div>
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
                    className={
                      targetAudience !== "child" ? "md:col-span-3" : ""
                    }
                  >
                    <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wide mb-2 ml-1">
                      Vacinação em dia? *
                    </label>
                    <div className="flex gap-4">
                      <label className="flex-1 flex items-center gap-2 p-3 bg-white border border-slate-200 rounded-xl cursor-pointer hover:border-blue-400 transition-all">
                        <input
                          type="radio"
                          value="sim"
                          {...register("vacinacao_em_dia", { required: true })}
                          className="w-4 h-4 text-blue-600 border-slate-300 focus:ring-blue-500"
                        />
                        <span className="text-sm font-bold text-slate-700">
                          Sim
                        </span>
                      </label>
                      <label className="flex-1 flex items-center gap-2 p-3 bg-white border border-slate-200 rounded-xl cursor-pointer hover:border-red-400 transition-all">
                        <input
                          type="radio"
                          value="nao"
                          {...register("vacinacao_em_dia", { required: true })}
                          className="w-4 h-4 text-red-600 border-slate-300 focus:ring-red-500"
                        />
                        <span className="text-sm font-bold text-slate-700">
                          Não
                        </span>
                      </label>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* INJEÇÃO 2: ESTRUTURA RÍGIDA MEDICINA */}
            {specialty === "Medicina" && currentStep === 0 && (
              <div className="p-6 bg-slate-50 border border-slate-200 rounded-2xl shadow-sm">
                <div className="flex items-center gap-2 mb-6">
                  <Stethoscope className="w-5 h-5 text-blue-600" />
                  <h4 className="text-sm font-black text-slate-800 uppercase tracking-widest">
                    Diagnóstico (Painel Epidemiológico) *
                  </h4>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                  {doencasPrevalentes.map((doenca) => (
                    <label
                      key={doenca}
                      className="flex items-start gap-3 p-3 bg-white border border-slate-200 rounded-xl cursor-pointer hover:border-blue-400 transition-all has-checked:border-blue-500 has-checked:bg-blue-50"
                    >
                      <input
                        type="checkbox"
                        value={doenca}
                        {...register("diagnosticos_primarios", {
                          required: true,
                        })}
                        className="w-4 h-4 mt-0.5 text-blue-600 rounded border-slate-300 focus:ring-blue-500 cursor-pointer"
                      />
                      <span className="text-xs font-bold text-slate-700 leading-snug">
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

            {/* RENDERIZAÇÃO DINÂMICA DO SCHEMA */}
            <div className="grid grid-cols-1 gap-y-8">
              {pages[currentStep].map((field) => (
                <div key={field.id} className="bg-white">
                  <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wide mb-2 ml-1">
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
                      className={`w-full px-5 py-3.5 bg-slate-50 border rounded-xl text-sm font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all ${errors[field.id] ? "border-red-300 bg-red-50 focus:ring-red-500" : "border-slate-200"}`}
                      placeholder={`Digite a resposta...`}
                    />
                  )}

                  {field.type === "textarea" && (
                    <textarea
                      {...register(field.id, { required: field.required })}
                      rows={4}
                      className={`w-full px-5 py-3.5 bg-slate-50 border rounded-xl text-sm font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all resize-y ${errors[field.id] ? "border-red-300 bg-red-50 focus:ring-red-500" : "border-slate-200"}`}
                      placeholder={`Descreva em detalhes...`}
                    />
                  )}

                  {field.type === "select" && field.options && (
                    <select
                      {...register(field.id, { required: field.required })}
                      className={`w-full px-5 py-3.5 bg-slate-50 border rounded-xl text-sm font-bold text-blue-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all appearance-none ${errors[field.id] ? "border-red-300 bg-red-50 focus:ring-red-500" : "border-slate-200"}`}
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
                      className={`flex flex-wrap gap-x-6 gap-y-3 pt-2 ${errors[field.id] ? "p-3 border border-red-200 rounded-xl bg-red-50/50" : ""}`}
                    >
                      {field.options.map((opt) => (
                        <label
                          key={opt}
                          className="flex items-center gap-2.5 cursor-pointer group"
                        >
                          <input
                            type="radio"
                            value={opt}
                            {...register(field.id, {
                              required: field.required,
                            })}
                            className="w-4 h-4 text-blue-600 border-slate-300 focus:ring-blue-500 bg-white cursor-pointer"
                          />
                          <span className="text-sm font-medium text-slate-700 group-hover:text-slate-900 transition-colors">
                            {opt}
                          </span>
                        </label>
                      ))}
                    </div>
                  )}

                  {field.type === "checkbox" && field.options && (
                    <div
                      className={`flex flex-col gap-3 pt-2 ${errors[field.id] ? "p-3 border border-red-200 rounded-xl bg-red-50/50" : ""}`}
                    >
                      {field.options.map((opt) => (
                        <label
                          key={opt}
                          className="flex items-start gap-3 cursor-pointer group"
                        >
                          <input
                            type="checkbox"
                            value={opt}
                            {...register(field.id, {
                              required: field.required,
                            })}
                            className="w-4 h-4 mt-0.5 text-blue-600 border-slate-300 rounded focus:ring-blue-500 bg-white cursor-pointer"
                          />
                          <span className="text-sm font-medium text-slate-700 group-hover:text-slate-900 leading-snug transition-colors">
                            {opt}
                          </span>
                        </label>
                      ))}
                    </div>
                  )}

                  {errors[field.id] && (
                    <span className="text-xs text-red-500 mt-2 font-bold tracking-wide uppercase flex items-center gap-1.5 ml-1">
                      <AlertCircle className="w-3.5 h-3.5" /> Campo obrigatório
                    </span>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* FOOTER REFATORADO */}
        <footer className="px-8 py-5 bg-slate-50/80 border-t border-slate-100 flex items-center justify-between mt-auto">
          <div className="flex-1 flex items-center gap-6">
            <button
              type="button"
              onClick={handlePrev}
              disabled={currentStep === 0}
              className={`flex items-center gap-2 px-6 py-3.5 rounded-xl font-bold text-[11px] uppercase tracking-widest transition-all ${
                currentStep === 0
                  ? "opacity-0 pointer-events-none"
                  : "bg-white border border-slate-200 text-slate-600 hover:bg-slate-100"
              }`}
            >
              <ArrowLeft className="w-4 h-4" /> Voltar
            </button>

            {specialty === "Medicina" && isLastStep && (
              <label className="flex items-center gap-3 cursor-pointer group bg-white px-4 py-2 border border-slate-200 rounded-xl hover:border-blue-400 transition-all has-checked:border-blue-500 has-checked:bg-blue-50">
                <input
                  type="checkbox"
                  {...register("encaminhado_telemedicina")}
                  className="w-4 h-4 text-blue-600 border-slate-300 rounded focus:ring-blue-500 cursor-pointer"
                />
                <span className="text-xs font-black text-slate-700 uppercase tracking-widest group-hover:text-blue-700">
                  Encaminhar p/ Telemedicina
                </span>
              </label>
            )}
          </div>

          <div className="flex gap-3">
            {isLastStep ? (
              <button
                type="submit"
                disabled={!safeToSubmit}
                className={`flex items-center gap-2 px-8 py-3.5 text-white text-[11px] font-bold rounded-xl uppercase tracking-widest transition-all ${
                  !safeToSubmit
                    ? "bg-slate-300 cursor-wait shadow-none"
                    : "bg-blue-600 shadow-lg shadow-blue-200 hover:bg-blue-700 hover:-translate-y-0.5"
                }`}
              >
                {!safeToSubmit ? (
                  <Lock className="w-4 h-4" />
                ) : (
                  <CheckCircle2 className="w-4 h-4" />
                )}
                Finalizar Triagem
              </button>
            ) : (
              <button
                type="button"
                onClick={handleNext}
                className="flex items-center gap-2 px-8 py-3.5 bg-slate-800 text-white text-[11px] font-bold rounded-xl uppercase tracking-widest shadow hover:bg-slate-900 hover:-translate-y-0.5 transition-all"
              >
                Continuar <ArrowRight className="w-4 h-4" />
              </button>
            )}
          </div>
        </footer>
      </form>
    </section>
  );
};
