import React, { useState } from "react";
import { db } from "../db/database";
import { usePacisStore } from "../store";
import { ResponsiveModal } from "./ui/ResponsiveModal";
import {
  Users,
  CheckCircle2,
  BookOpen,
  Megaphone,
  AlertTriangle,
  Info,
} from "lucide-react";

export const AcoesColetivas: React.FC = () => {
  const { expedicaoAtiva, profissionalAtivo } = usePacisStore();
  const [tema, setTema] = useState("");
  const [publico, setPublico] = useState("");
  const [quantidade, setQuantidade] = useState("");
  const [observacoes, setObservacoes] = useState("");

  // Estado da modal de feedback
  const [modalAviso, setModalAviso] = useState<{
    isOpen: boolean;
    title: string;
    message: string;
    variant: "default" | "warning" | "danger";
    icon: React.ReactNode | null;
  }>({ isOpen: false, title: "", message: "", variant: "default", icon: null });

  const mostrarAviso = (
    title: string,
    message: string,
    variant: "default" | "warning" | "danger",
    icon: React.ReactNode,
  ) => {
    setModalAviso({ isOpen: true, title, message, variant, icon });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!expedicaoAtiva || !profissionalAtivo) {
      mostrarAviso(
        "Erro de Contexto",
        "Não foi possível identificar a expedição ou o profissional. Verifique seu login.",
        "danger",
        <AlertTriangle className="w-5 h-5" />,
      );
      return;
    }

    const novaAcao = {
      id: crypto.randomUUID(),
      expedicaoId: expedicaoAtiva.id,
      profissionalId: profissionalAtivo.id,
      tema,
      publico,
      quantidadeParticipantes: parseInt(quantidade, 10),
      observacoes,
      dataRegistro: Date.now(),
      statusSync: "PENDENTE" as const,
    };

    try {
      await db.table("acoes_coletivas").put(novaAcao);

      setTema("");
      setPublico("");
      setQuantidade("");
      setObservacoes("");

      mostrarAviso(
        "Sucesso",
        "Ação coletiva registrada com sucesso!",
        "default",
        <CheckCircle2 className="w-5 h-5" />,
      );
    } catch (error) {
      mostrarAviso(
        "Erro ao Salvar",
        "Ocorreu um problema ao registrar os dados no banco local.",
        "danger",
        <AlertTriangle className="w-5 h-5" />,
      );
    }
  };

  return (
    <div className="max-w-2xl mx-auto mt-10 animate-in fade-in slide-in-from-bottom-4">
      <section className="bg-white rounded-2xl border border-slate-200 shadow-xl shadow-slate-200/50 overflow-hidden">
        <header className="px-8 py-6 border-b border-slate-100 bg-slate-50/50 flex items-center gap-4">
          <div className="w-12 h-12 bg-indigo-100 text-indigo-600 rounded-xl flex items-center justify-center shadow-inner">
            <Megaphone className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-xl font-black tracking-tight text-slate-800">
              Ação Preventiva
            </h2>
            <p className="text-xs text-slate-500 font-medium mt-1">
              Registro de palestras e oficinas comunitárias.
            </p>
          </div>
        </header>

        <form onSubmit={handleSubmit} className="p-8 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="md:col-span-2">
              <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-2 ml-1">
                Tema da Ação *
              </label>
              <select
                value={tema}
                onChange={(e) => setTema(e.target.value)}
                required
                className="w-full px-5 py-3.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-bold text-indigo-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white transition-all appearance-none"
              >
                <option value="">Selecione o tema...</option>
                <option value="Higiene Pessoal e Bucal">
                  Higiene Pessoal e Bucal
                </option>
                <option value="Nutrição e Aleitamento">
                  Nutrição e Aleitamento
                </option>
                <option value="Evangelização Infantil">
                  Evangelização Infantil
                </option>
                <option value="Prevenção de Doenças Endêmicas">
                  Prevenção de Doenças Endêmicas
                </option>
                <option value="Saneamento Básico">Saneamento Básico</option>
                <option value="Outros">Outros</option>
              </select>
            </div>

            <div>
              <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-2 ml-1">
                Público-Alvo *
              </label>
              <select
                value={publico}
                onChange={(e) => setPublico(e.target.value)}
                required
                className="w-full px-5 py-3.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white transition-all appearance-none"
              >
                <option value="">Selecione...</option>
                <option value="Crianças">Crianças</option>
                <option value="Adultos">Adultos</option>
                <option value="Famílias (Misto)">Famílias (Misto)</option>
              </select>
            </div>

            <div>
              <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-2 ml-1">
                Nº de Participantes *
              </label>
              <input
                type="number"
                min="1"
                value={quantidade}
                onChange={(e) => setQuantidade(e.target.value)}
                required
                className="w-full px-5 py-3.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white transition-all"
                placeholder="Ex: 25"
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-2 ml-1">
                Observações Adicionais
              </label>
              <textarea
                value={observacoes}
                onChange={(e) => setObservacoes(e.target.value)}
                rows={3}
                className="w-full px-5 py-3.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white transition-all resize-y"
                placeholder="Anotações sobre engajamento, dúvidas frequentes ou demandas locais..."
              />
            </div>
          </div>

          <div className="pt-4 flex justify-end">
            <button
              type="submit"
              className="flex items-center gap-2 px-8 py-3.5 bg-indigo-600 text-white text-[11px] font-bold rounded-xl uppercase tracking-widest shadow-lg shadow-indigo-200 hover:bg-indigo-700 hover:-translate-y-0.5 transition-all"
            >
              <CheckCircle2 className="w-4 h-4" /> Registrar Ação
            </button>
          </div>
        </form>
      </section>

      {/* Modal de Aviso Genérica */}
      <ResponsiveModal
        isOpen={modalAviso.isOpen}
        onClose={() => setModalAviso({ ...modalAviso, isOpen: false })}
        title={modalAviso.title}
        description={modalAviso.message}
        icon={modalAviso.icon}
        variant={modalAviso.variant}
        footer={
          <button
            type="button"
            onClick={() => setModalAviso({ ...modalAviso, isOpen: false })}
            className={`w-full sm:w-auto px-6 py-3 rounded-xl font-bold text-xs uppercase tracking-widest text-white shadow-lg transition-colors ${
              modalAviso.variant === "warning"
                ? "bg-amber-600 shadow-amber-200 hover:bg-amber-700"
                : modalAviso.variant === "danger"
                  ? "bg-red-600 shadow-red-200 hover:bg-red-700"
                  : "bg-indigo-600 shadow-indigo-200 hover:bg-indigo-700"
            }`}
          >
            Entendido
          </button>
        }
      />
    </div>
  );
};
