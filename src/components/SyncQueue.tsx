import React, { useState } from "react";
import { useLiveQuery } from "dexie-react-hooks";
import { db } from "../db/database";
import { supabase } from "../lib/supabase";
import {
  CloudUpload,
  CheckCircle2,
  Clock,
  Activity,
  UserCircle,
  FileJson,
  Edit3,
  Trash2,
} from "lucide-react";

interface SyncQueueProps {
  onEditStarted: () => void;
}

export function SyncQueue({ onEditStarted }: SyncQueueProps) {
  const [isSyncing, setIsSyncing] = useState(false);
  const [syncStatus, setSyncStatus] = useState<string | null>(null);

  const atendimentos =
    useLiveQuery(() =>
      db.atendimentos.orderBy("dataAtendimento").reverse().toArray(),
    ) || [];
  const pendentes = atendimentos.filter(
    (a) => a.statusSync === "PENDENTE",
  ).length;

  // FUNÇÃO 1: O FLUXO DA NUVEM (ONLINE)
  const handleSincronizarNuvem = async () => {
    if (!navigator.onLine) {
      alert(
        "Você está offline. Use a opção 'Backup Offline' para transferir via Pendrive.",
      );
      return;
    }

    setIsSyncing(true);
    setSyncStatus("Preparando dados...");

    try {
      const configuracao = await db.configuracao.toArray();
      const voluntarios = await db.voluntarios.toArray();
      const pacientes = await db.pacientes.toArray();
      const todosAtendimentos = await db.atendimentos.toArray();

      if (configuracao.length > 0) {
        setSyncStatus("Sincronizando expedição...");
        const { error } = await supabase
          .from("expedicoes")
          .upsert({ id: configuracao[0].id, nome: configuracao[0].nome });
        if (error) throw error;
      }

      if (voluntarios.length > 0) {
        setSyncStatus("Atualizando equipe...");
        const { error } = await supabase.from("voluntarios").upsert(
          voluntarios.map((v) => ({
            id: v.id,
            email: v.email,
            nome: v.nome,
            especialidade: v.especialidade,
          })),
        );
        if (error) throw error;
      }

      if (pacientes.length > 0) {
        setSyncStatus("Enviando pacientes...");
        const { error } = await supabase.from("pacientes").upsert(
          pacientes.map((p) => ({
            id: p.id,
            expedicao_id: p.expedicaoId,
            nome: p.nome,
            data_nascimento: p.dataNascimento,
            sexo: p.sexo,
            criado_em: p.criadoEm,
          })),
        );
        if (error) throw error;
      }

      if (todosAtendimentos.length > 0) {
        setSyncStatus("Subindo prontuários...");
        const { error } = await supabase.from("atendimentos").upsert(
          todosAtendimentos.map((a) => ({
            id: a.id,
            expedicao_id: a.expedicaoId,
            paciente_id: a.pacienteId,
            especialidade: a.especialidade,
            publico_alvo: a.publicoAlvo,
            data_atendimento: a.dataAtendimento,
            payload: a.payload,
            profissional_id: a.profissionalId,
            profissional_nome: a.profissionalNome,
          })),
        );
        if (error) throw error;

        setSyncStatus("Finalizando...");
        await Promise.all(
          todosAtendimentos.map((a) =>
            db.atendimentos.update(a.id, { statusSync: "SINCRONIZADO" }),
          ),
        );
      }

      setSyncStatus(null);
      alert("Sucesso! Dados enviados para o Servidor Central.");
    } catch (error: any) {
      console.error(error);
      alert(`Erro na comunicação: ${error.message}`);
      setSyncStatus(null);
    } finally {
      setIsSyncing(false);
    }
  };

  // FUNÇÃO 2: O FLUXO DA SELVA (OFFLINE)
  const handleExportarLocal = async () => {
    try {
      const pacientes = await db.pacientes.toArray();
      const todosAtendimentos = await db.atendimentos.toArray();

      // Filtra para exportar apenas os pacientes que o voluntário atendeu (evita pesar o arquivo à toa)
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

      alert(
        "Arquivo gerado! Entregue este arquivo para o Coordenador via pendrive ou Bluetooth.",
      );
    } catch (error) {
      console.error(error);
      alert("Houve um erro ao gerar o arquivo local.");
    }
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
          {/* BOTÃO OFFLINE */}
          <button
            type="button"
            onClick={handleExportarLocal}
            className="flex items-center justify-center gap-2 px-6 py-4 rounded-xl text-xs font-bold uppercase tracking-widest transition-all bg-white border border-slate-200 text-slate-600 hover:bg-slate-50 hover:text-indigo-600 hover:border-indigo-200 shadow-sm"
          >
            <FileJson className="w-5 h-5" /> Backup Offline
          </button>

          {/* BOTÃO ONLINE */}
          <button
            type="button"
            onClick={handleSincronizarNuvem}
            disabled={isSyncing}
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

                  {/* BOTÕES DE CRUD CORRIGIDOS (type="button" e e.preventDefault) */}
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={async (e) => {
                        e.preventDefault();
                        if (atendimento.statusSync === "SINCRONIZADO") {
                          alert(
                            "Este atendimento já foi sincronizado com o Servidor Central e não pode mais ser editado localmente.",
                          );
                          return;
                        }
                        if (
                          window.confirm(
                            "Deseja reabrir este atendimento para edição? Ele voltará para a triagem.",
                          )
                        ) {
                          // Lógica Inteligente de Reabertura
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
                          onEditStarted(); // Dispara a função do pai (App.tsx) que muda a aba para 'triagem' e resgata o rascunho
                        }
                      }}
                      className="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                      title="Editar Prontuário"
                    >
                      <Edit3 className="w-5 h-5" />
                    </button>

                    <button
                      type="button"
                      onClick={async (e) => {
                        e.preventDefault();
                        if (atendimento.statusSync === "SINCRONIZADO") {
                          if (
                            !window.confirm(
                              "ATENÇÃO: Este registro já subiu para a nuvem. Excluir aqui não apagará o dado do Servidor Central. Continuar exclusão local?",
                            )
                          )
                            return;
                        } else {
                          if (
                            !window.confirm(
                              "ATENÇÃO: Deseja excluir este registro de atendimento permanentemente?",
                            )
                          )
                            return;
                        }
                        await db.atendimentos.delete(atendimento.id);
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
    </div>
  );
}
