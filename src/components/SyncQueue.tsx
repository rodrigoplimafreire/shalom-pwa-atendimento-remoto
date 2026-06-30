import React, { useState } from "react";
import { useLiveQuery } from "dexie-react-hooks";
import { db } from "../db/database";
import { usePacisStore } from "../store";
import { ResponsiveModal } from "./ui/ResponsiveModal";
import {
  CloudUpload,
  CloudDownload,
  CheckCircle2,
  Clock,
  Activity,
  UserCircle,
  FileJson,
  Edit3,
  Trash2,
  AlertTriangle,
  Info,
} from "lucide-react";

interface SyncQueueProps {
  onEditStarted: () => void;
}

export function SyncQueue({ onEditStarted }: SyncQueueProps) {
  const [isSyncing, setIsSyncing] = useState(false);
  const [isReceiving, setIsReceiving] = useState(false);
  const [syncStatus, setSyncStatus] = useState<string | null>(null);

  const receberDaNuvem = usePacisStore((s) => s.receberDaNuvem);
  const transmitirParaNuvem = usePacisStore((s) => s.transmitirParaNuvem);

  // Estados de Modais
  const [modalEdicao, setModalEdicao] = useState<{
    isOpen: boolean;
    atendimento: any;
  }>({ isOpen: false, atendimento: null });
  const [modalExclusao, setModalExclusao] = useState<{
    isOpen: boolean;
    atendimento: any;
  }>({ isOpen: false, atendimento: null });

  // Novo Estado: Modal de Aviso Genérico (Substitui os alerts nativos)
  const [modalAviso, setModalAviso] = useState<{
    isOpen: boolean;
    title: string;
    message: string;
    variant: "default" | "warning" | "danger";
    icon: React.ReactNode | null;
  }>({ isOpen: false, title: "", message: "", variant: "default", icon: null });

  const atendimentos =
    useLiveQuery(() =>
      db.atendimentos.orderBy("dataAtendimento").reverse().toArray(),
    ) || [];
  const pendentes = atendimentos.filter(
    (a) => a.statusSync === "PENDENTE",
  ).length;

  // Helper para acionar a modal de aviso facilmente
  const mostrarAviso = (
    title: string,
    message: string,
    variant: "default" | "warning" | "danger",
    icon: React.ReactNode,
  ) => {
    setModalAviso({ isOpen: true, title, message, variant, icon });
  };

  const handleSincronizarNuvem = async () => {
    if (!navigator.onLine) {
      mostrarAviso(
        "Conexão Indisponível",
        "Você está offline. Use a opção 'Backup Offline' para transferir via Pendrive ou aguarde conexão com a internet.",
        "warning",
        <AlertTriangle className="w-5 h-5" />,
      );
      return;
    }

    setIsSyncing(true);
    setSyncStatus("Transmitindo para o Servidor Central...");

    try {
      await transmitirParaNuvem();

      setSyncStatus(null);
      mostrarAviso(
        "Sincronização Concluída",
        "Sucesso! Todos os dados foram enviados para o Servidor Central.",
        "default",
        <CheckCircle2 className="w-5 h-5" />,
      );
    } catch (error: any) {
      console.error(error);
      mostrarAviso(
        "Erro na Comunicação",
        `Falha ao sincronizar: ${error.message}`,
        "danger",
        <AlertTriangle className="w-5 h-5" />,
      );
      setSyncStatus(null);
    } finally {
      setIsSyncing(false);
    }
  };

  const handleReceberDaNuvem = async () => {
    if (!navigator.onLine) {
      mostrarAviso(
        "Conexão Indisponível",
        "Você está offline. É necessário internet para receber os dados atualizados do Servidor Central.",
        "warning",
        <AlertTriangle className="w-5 h-5" />,
      );
      return;
    }

    setIsReceiving(true);
    setSyncStatus("Recebendo do Servidor Central...");

    try {
      const { novosPacientes, novosAtendimentos } = await receberDaNuvem();

      setSyncStatus(null);
      mostrarAviso(
        "Dados Recebidos",
        `Sincronização concluída. ${novosPacientes} novo(s) paciente(s) e ${novosAtendimentos} prontuário(s) adicionados a este dispositivo.`,
        "default",
        <CheckCircle2 className="w-5 h-5" />,
      );
    } catch (error: any) {
      console.error(error);
      mostrarAviso(
        "Erro na Comunicação",
        `Falha ao receber dados: ${error.message}`,
        "danger",
        <AlertTriangle className="w-5 h-5" />,
      );
      setSyncStatus(null);
    } finally {
      setIsReceiving(false);
    }
  };

  const handleExportarLocal = async () => {
    try {
      const pacientes = await db.pacientes.toArray();
      const todosAtendimentos = await db.atendimentos.toArray();

      const pacientesIds = new Set(todosAtendimentos.map((a) => a.pacienteId));
      const pacientesFiltrados = pacientes.filter((p) =>
        pacientesIds.has(p.id),
      );

      const payload = {
        metadata: {
          exportadoEm: new Date().toISOString(),
          tipo: "BACKUP_VOLUNTARIO",
          totalAtendimentos: todosAtendimentos.length,
        },
        dados: {
          pacientes: pacientesFiltrados,
          atendimentos: todosAtendimentos,
        },
      };

      const dataStr =
        "data:text/json;charset=utf-8," +
        encodeURIComponent(JSON.stringify(payload, null, 2));
      const downloadAnchorNode = document.createElement("a");
      downloadAnchorNode.setAttribute("href", dataStr);
      downloadAnchorNode.setAttribute(
        "download",
        `pacis_voluntario_${Date.now()}.json`,
      );
      document.body.appendChild(downloadAnchorNode);
      downloadAnchorNode.click();
      downloadAnchorNode.remove();

      mostrarAviso(
        "Backup Gerado com Sucesso",
        "Arquivo baixado! Entregue este arquivo para o Coordenador via pendrive ou Bluetooth.",
        "default",
        <FileJson className="w-5 h-5" />,
      );
    } catch (error) {
      console.error(error);
      mostrarAviso(
        "Erro na Exportação",
        "Houve um problema ao tentar gerar o arquivo local.",
        "danger",
        <AlertTriangle className="w-5 h-5" />,
      );
    }
  };

  const confirmarEdicao = async () => {
    if (!modalEdicao.atendimento) return;
    const { atendimento } = modalEdicao;
    await db.rascunhos.put({
      id: atendimento.id,
      pacienteId: atendimento.pacienteId,
      expedicaoId: atendimento.expedicaoId,
      especialidade: atendimento.especialidade,
      publicoAlvo: atendimento.publicoAlvo,
      ultimaModificacao: Date.now(),
      dadosParciais: atendimento.payload,
    });
    await db.atendimentos.delete(atendimento.id);
    setModalEdicao({ isOpen: false, atendimento: null });
    onEditStarted();
  };

  const confirmarExclusao = async () => {
    if (!modalExclusao.atendimento) return;
    await db.atendimentos.delete(modalExclusao.atendimento.id);
    setModalExclusao({ isOpen: false, atendimento: null });
  };

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-3xl p-8 border border-slate-200 shadow-sm flex flex-col lg:flex-row items-center justify-between gap-6">
        <div className="text-center lg:text-left">
          <h2 className="text-xl font-black text-slate-800 tracking-tight">
            Fila de Sincronização
          </h2>
          <p className="text-sm text-slate-500 font-medium mt-1">
            {pendentes === 0
              ? "Todos os seus registros estão sincronizados."
              : `Você tem ${pendentes} registro(s) aguardando envio.`}
          </p>
        </div>

        <div className="flex flex-col sm:flex-row gap-3 w-full lg:w-auto">
          <button
            type="button"
            onClick={handleReceberDaNuvem}
            disabled={isReceiving || isSyncing}
            className={`flex items-center justify-center gap-2 px-6 py-4 rounded-xl text-xs font-bold uppercase tracking-widest transition-all shadow-sm border ${
              isReceiving
                ? "bg-emerald-400 text-white border-emerald-400 cursor-not-allowed"
                : "bg-white border-slate-200 text-slate-600 hover:bg-slate-50 hover:text-emerald-600 hover:border-emerald-200"
            }`}
          >
            {isReceiving ? (
              <>
                <CloudDownload className="w-5 h-5 animate-pulse" />{" "}
                {syncStatus || "Recebendo..."}
              </>
            ) : (
              <>
                <CloudDownload className="w-5 h-5" /> Receber da Nuvem
              </>
            )}
          </button>

          <button
            type="button"
            onClick={handleExportarLocal}
            className="flex items-center justify-center gap-2 px-6 py-4 rounded-xl text-xs font-bold uppercase tracking-widest transition-all bg-white border border-slate-200 text-slate-600 hover:bg-slate-50 hover:text-indigo-600 hover:border-indigo-200 shadow-sm"
          >
            <FileJson className="w-5 h-5" /> Backup Offline
          </button>

          <button
            type="button"
            onClick={handleSincronizarNuvem}
            disabled={isSyncing || isReceiving}
            className={`flex items-center justify-center gap-2 px-8 py-4 rounded-xl text-xs font-bold uppercase tracking-widest transition-all shadow-lg ${
              isSyncing
                ? "bg-blue-400 text-white cursor-not-allowed shadow-none"
                : pendentes > 0
                  ? "bg-blue-600 text-white hover:bg-blue-700 hover:-translate-y-0.5 shadow-blue-200"
                  : "bg-slate-100 text-slate-500 hover:bg-slate-200 shadow-none"
            }`}
          >
            {isSyncing ? (
              <>
                <CloudUpload className="w-5 h-5 animate-pulse" />{" "}
                {syncStatus || "Sincronizando..."}
              </>
            ) : (
              <>
                <CloudUpload className="w-5 h-5" /> Transmitir p/ Nuvem
              </>
            )}
          </button>
        </div>
      </div>

      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="p-6 border-b border-slate-50 bg-slate-50/50">
          <h3 className="text-xs font-black text-slate-500 uppercase tracking-widest flex items-center gap-2">
            <Activity className="w-4 h-4" /> Histórico de Produção
          </h3>
        </div>

        <div className="divide-y divide-slate-100">
          {atendimentos.length === 0 ? (
            <div className="p-10 text-center text-slate-400 font-medium text-sm">
              Nenhum atendimento finalizado nesta sessão.
            </div>
          ) : (
            atendimentos.map((atendimento) => (
              <div
                key={atendimento.id}
                className="p-6 flex flex-col md:flex-row md:items-center justify-between gap-4 hover:bg-slate-50 transition-colors"
              >
                <div className="flex items-center gap-4">
                  <div
                    className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 ${atendimento.statusSync === "SINCRONIZADO" ? "bg-emerald-50 text-emerald-600" : "bg-amber-50 text-amber-500"}`}
                  >
                    {atendimento.statusSync === "SINCRONIZADO" ? (
                      <CheckCircle2 className="w-5 h-5" />
                    ) : (
                      <Clock className="w-5 h-5" />
                    )}
                  </div>
                  <div>
                    <p className="text-sm font-bold text-slate-800 flex items-center gap-2">
                      Atendimento: {atendimento.especialidade}
                    </p>
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1 flex items-center gap-1">
                      <UserCircle className="w-3 h-3" /> Paciente ID:{" "}
                      {atendimento.pacienteId.split("-")[0]}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-6 justify-between md:justify-end border-t border-slate-100 md:border-0 pt-4 md:pt-0 mt-2 md:mt-0">
                  <div className="text-left md:text-right">
                    <span
                      className={`text-[9px] font-black uppercase tracking-widest px-2.5 py-1 rounded-md inline-block ${atendimento.statusSync === "SINCRONIZADO" ? "bg-emerald-100 text-emerald-700" : "bg-amber-100 text-amber-700"}`}
                    >
                      {atendimento.statusSync}
                    </span>
                    <span className="block text-[10px] font-medium text-slate-400 mt-1">
                      {new Date(atendimento.dataAtendimento).toLocaleString()}
                    </span>
                  </div>

                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.preventDefault();
                        if (atendimento.statusSync === "SINCRONIZADO") {
                          mostrarAviso(
                            "Edição Bloqueada",
                            "Este atendimento já foi sincronizado com o Servidor Central e não pode mais ser editado localmente.",
                            "warning",
                            <Info className="w-5 h-5" />,
                          );
                          return;
                        }
                        setModalEdicao({ isOpen: true, atendimento });
                      }}
                      className="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                      title="Editar Prontuário"
                    >
                      <Edit3 className="w-5 h-5" />
                    </button>

                    <button
                      type="button"
                      onClick={(e) => {
                        e.preventDefault();
                        setModalExclusao({ isOpen: true, atendimento });
                      }}
                      className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                      title="Excluir Prontuário"
                    >
                      <Trash2 className="w-5 h-5" />
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Modal Genérica para Avisos (Substitui os window.alert) */}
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
                  : "bg-blue-600 shadow-blue-200 hover:bg-blue-700"
            }`}
          >
            Entendido
          </button>
        }
      />

      {/* Modal de Confirmação de Edição */}
      <ResponsiveModal
        isOpen={modalEdicao.isOpen}
        onClose={() => setModalEdicao({ isOpen: false, atendimento: null })}
        title="Reabrir Prontuário"
        description="Deseja reabrir este atendimento para edição? O card retornará para a aba de Triagem como um rascunho."
        icon={<Edit3 className="w-5 h-5" />}
        variant="default"
        footer={
          <>
            <button
              type="button"
              onClick={() =>
                setModalEdicao({ isOpen: false, atendimento: null })
              }
              className="w-full sm:w-auto px-6 py-3 rounded-xl font-bold text-xs uppercase tracking-widest text-slate-600 bg-white border border-slate-200 hover:bg-slate-50 transition-colors"
            >
              Cancelar
            </button>
            <button
              type="button"
              onClick={confirmarEdicao}
              className="w-full sm:w-auto px-6 py-3 rounded-xl font-bold text-xs uppercase tracking-widest text-white bg-blue-600 shadow-lg shadow-blue-200 hover:bg-blue-700 transition-colors"
            >
              Sim, Reabrir
            </button>
          </>
        }
      />

      {/* Modal de Confirmação de Exclusão */}
      <ResponsiveModal
        isOpen={modalExclusao.isOpen}
        onClose={() => setModalExclusao({ isOpen: false, atendimento: null })}
        title="Excluir Prontuário Local"
        description={
          modalExclusao.atendimento?.statusSync === "SINCRONIZADO"
            ? "ATENÇÃO: Este registro já subiu para a nuvem. Excluir aqui não apagará o dado do Servidor Central. Continuar exclusão local?"
            : "Tem certeza que deseja apagar este atendimento permanentemente? Esta ação não pode ser desfeita no seu dispositivo."
        }
        icon={<AlertTriangle className="w-5 h-5" />}
        variant="danger"
        footer={
          <>
            <button
              type="button"
              onClick={() =>
                setModalExclusao({ isOpen: false, atendimento: null })
              }
              className="w-full sm:w-auto px-6 py-3 rounded-xl font-bold text-xs uppercase tracking-widest text-slate-600 bg-white border border-slate-200 hover:bg-slate-50 transition-colors"
            >
              Cancelar
            </button>
            <button
              type="button"
              onClick={confirmarExclusao}
              className="w-full sm:w-auto px-6 py-3 rounded-xl font-bold text-xs uppercase tracking-widest text-white bg-red-600 shadow-lg shadow-red-200 hover:bg-red-700 transition-colors"
            >
              Sim, Excluir
            </button>
          </>
        }
      />
    </div>
  );
}
