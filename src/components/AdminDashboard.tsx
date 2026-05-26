import React, { useState, useRef, useMemo } from "react";
import { useLiveQuery } from "dexie-react-hooks";
import { db } from "../db/database";
import { AcoesColetivas } from "./AcoesColetivas";
import type { Especialidade } from "../types";
import { DashboardDeSaude } from "./DashboardDeSaude";
import { supabase } from "../lib/supabase";
import { ResponsiveModal } from "./ui/ResponsiveModal";
import {
  UploadCloud,
  Users,
  Activity,
  Database,
  Megaphone,
  LogOut,
  BarChart3,
  ChevronDown,
  ChevronUp,
  UserCheck,
  UserCircle,
  Settings,
  UserPlus,
  Trash2,
  AlertTriangle,
  Globe2,
  DownloadCloud,
  MessageCircle,
  Syringe,
  Presentation,
  Bell,
  Info,
  Baby,
} from "lucide-react";

interface AdminDashboardProps {
  onLogout: () => void;
}

// ==========================================
// 1. HELPERS & COMPONENTES DE UI REUTILIZÁVEIS
// ==========================================
const calcularIdadeAdmin = (dataNascimento: string): number | string => {
  if (!dataNascimento) return "--";
  const nascimento = new Date(dataNascimento);
  return new Date().getFullYear() - nascimento.getFullYear();
};

const Tooltip = ({ text }: { text: string }) => {
  const [show, setShow] = useState(false);
  return (
    <div
      className="relative inline-flex items-center z-100"
      onMouseEnter={() => setShow(true)}
      onMouseLeave={() => setShow(false)}
      onClick={(e) => {
        e.stopPropagation();
        setShow(!show);
      }}
    >
      <Info
        className={`w-3.5 h-3.5 transition-colors cursor-help ${show ? "text-blue-600" : "text-slate-300"}`}
      />
      {show && (
        <div className="absolute top-full left-1/2 -translate-x-1/2 mt-2 w-56 p-2.5 bg-slate-800 text-white text-[10px] leading-relaxed rounded-lg shadow-xl pointer-events-none animate-in fade-in zoom-in-95 duration-200 before:content-[''] before:absolute before:bottom-full before:left-1/2 before:-translate-x-1/2 before:border-4 before:border-transparent before:border-b-slate-800 normal-case tracking-normal font-medium">
          {text}
        </div>
      )}
    </div>
  );
};

const StatCard = ({
  icon: Icon,
  title,
  tooltip,
  value,
  subtitle,
  colorClass = "text-blue-600 bg-blue-50",
}: any) => (
  <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm relative">
    <div className="absolute inset-0 overflow-hidden rounded-2xl pointer-events-none">
      <div className="absolute top-0 right-0 p-4 opacity-10">
        <Icon className="w-16 h-16 text-slate-800" />
      </div>
    </div>
    <div className="relative z-10">
      <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1 flex items-center gap-1.5">
        {title} {tooltip && <Tooltip text={tooltip} />}
      </p>
      <h3 className="text-4xl font-black text-slate-800">{value}</h3>
      {subtitle && (
        <div
          className={`mt-3 flex items-center gap-2 text-xs font-bold w-fit px-2.5 py-1 rounded-md ${colorClass}`}
        >
          <span>{subtitle}</span>
        </div>
      )}
    </div>
  </div>
);

// ==========================================
// 2. ABA: VISÃO GERAL (COMBINADA)
// ==========================================
const AnalyticsTab = () => {
  const pacientesLocais = useLiveQuery(() => db.pacientes.toArray()) || [];
  const todosAtendimentos =
    useLiveQuery(() =>
      db.atendimentos.orderBy("dataAtendimento").reverse().toArray(),
    ) || [];
  const acoes = useLiveQuery(() => db.acoes_coletivas?.toArray()) || [];

  const jornadaPacientes = pacientesLocais
    .map((paciente) => ({
      ...paciente,
      atendimentos: todosAtendimentos.filter(
        (a) => a.pacienteId === paciente.id,
      ),
    }))
    .filter((p) => p.atendimentos.length > 0);

  const profissionaisUnicos = new Set(
    todosAtendimentos.map((a) => a.profissionalNome || "Desconhecido"),
  ).size;
  const [expandedPacienteId, setExpandedPacienteId] = useState<string | null>(
    null,
  );

  const indicadores = useMemo(() => {
    const mapaPacientes = new Map(pacientesLocais.map((p) => [p.id, p]));
    const criancasUnicas = new Set(
      todosAtendimentos
        .filter((a) => a.publicoAlvo === "crianca")
        .map((a) => a.pacienteId),
    );
    let criancasEspacoPaz = 0;

    criancasUnicas.forEach((id) => {
      if (mapaPacientes.get(id)?.servico === "Espaço de Paz")
        criancasEspacoPaz++;
    });

    const triagensInfantis = todosAtendimentos.filter(
      (a) => a.especialidade === "Enfermagem" && a.publicoAlvo === "crianca",
    );

    let vacinados = 0;
    triagensInfantis.forEach((a) => {
      if (a.payload?.enf_sit_vacinal === "Completa") vacinados++;
    });

    return {
      totalCriancas: criancasUnicas.size,
      criancasEspacoPaz,
      totalPalestras: acoes.length,
      publicoAlcancado: acoes.reduce(
        (acc, acao) => acc + (acao.quantidadeParticipantes || 0),
        0,
      ),
      taxaVacinacao:
        triagensInfantis.length > 0
          ? Math.round((vacinados / triagensInfantis.length) * 100)
          : 0,
    };
  }, [todosAtendimentos, pacientesLocais, acoes]);

  return (
    <div className="space-y-8">
      <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <StatCard
          icon={Users}
          title="Pacientes Únicos"
          tooltip="Pessoas reais atendidas."
          value={jornadaPacientes.length}
          subtitle="Cadastros Base"
        />
        <StatCard
          icon={Activity}
          title="Intervenções"
          tooltip="Soma de todos os prontuários gerados."
          value={todosAtendimentos.length}
          subtitle="Prontuários Gerados"
          colorClass="text-emerald-600 bg-emerald-50"
        />
        <StatCard
          icon={UserCheck}
          title="Voluntários Operando"
          tooltip="Profissionais que realizaram atendimentos."
          value={profissionaisUnicos}
          subtitle="Equipe Ativa"
          colorClass="text-indigo-600 bg-indigo-50"
        />
      </section>

      <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <StatCard
          icon={Baby}
          title="Crianças Atendidas"
          tooltip="Total de menores de 13 anos."
          value={indicadores.totalCriancas}
          subtitle={`${indicadores.criancasEspacoPaz} do Espaço de Paz`}
        />
        <StatCard
          icon={Syringe}
          title="Vacinação Completa"
          tooltip="Percentual de cadernetas regulares (Enfermagem)."
          value={`${indicadores.taxaVacinacao}%`}
          subtitle="Adesão Imunológica"
          colorClass="text-emerald-600 bg-emerald-50"
        />
        <StatCard
          icon={Megaphone}
          title="Ações Preventivas"
          tooltip="Palestras comunitárias realizadas."
          value={indicadores.totalPalestras}
          subtitle={`Alcance: ${indicadores.publicoAlcancado} pessoas`}
          colorClass="text-amber-600 bg-amber-50"
        />
      </section>

      <DashboardDeSaude />

      <section className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <header className="px-6 py-5 border-b border-slate-100 bg-slate-50/50">
          <h3 className="text-lg font-black text-slate-800 tracking-tight">
            Monitoramento Clínico
          </h3>
          <p className="text-xs font-medium text-slate-500">
            Acompanhe a rota dos pacientes e os responsáveis.
          </p>
        </header>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead className="bg-slate-50/80 border-b border-slate-100">
              <tr>
                <th className="px-6 py-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                  Paciente
                </th>
                <th className="px-6 py-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                  Áreas Visitadas
                </th>
                <th className="px-6 py-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                  Voluntários
                </th>
                <th className="px-6 py-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest text-right">
                  Detalhes
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {jornadaPacientes.length === 0 ? (
                <tr>
                  <td
                    colSpan={4}
                    className="p-8 text-center text-slate-400 text-sm"
                  >
                    Nenhum dado disponível.
                  </td>
                </tr>
              ) : (
                jornadaPacientes.map((paciente) => (
                  <React.Fragment key={paciente.id}>
                    <tr className="hover:bg-slate-50">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-full bg-slate-200 text-slate-600 flex items-center justify-center font-bold text-xs">
                            {paciente.nome.charAt(0).toUpperCase()}
                          </div>
                          <div>
                            <p className="text-sm font-bold text-slate-800 capitalize">
                              {paciente.nome}
                            </p>
                            <p className="text-[10px] text-slate-500">
                              {calcularIdadeAdmin(paciente.dataNascimento)} anos
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex flex-wrap gap-2">
                          {Array.from(
                            new Set(
                              paciente.atendimentos.map((a) => a.especialidade),
                            ),
                          ).map((esp) => (
                            <span
                              key={String(esp)}
                              className="px-2 py-1 bg-blue-50 text-blue-700 text-[9px] font-bold uppercase rounded border border-blue-100"
                            >
                              {String(esp)}
                            </span>
                          ))}
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex flex-col gap-1">
                          {Array.from(
                            new Set(
                              paciente.atendimentos.map(
                                (a) => a.profissionalNome,
                              ),
                            ),
                          ).map((prof) => (
                            <span
                              key={String(prof)}
                              className="text-xs font-medium text-slate-600 flex items-center gap-1.5"
                            >
                              <UserCheck className="w-3 h-3 text-slate-400" />{" "}
                              {String(prof)}
                            </span>
                          ))}
                        </div>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <button
                          onClick={() =>
                            setExpandedPacienteId(
                              expandedPacienteId === paciente.id
                                ? null
                                : paciente.id,
                            )
                          }
                          className="inline-flex items-center gap-1 px-3 py-1.5 text-[10px] font-bold text-blue-600 hover:bg-blue-50 rounded"
                        >
                          Prontuários{" "}
                          {expandedPacienteId === paciente.id ? (
                            <ChevronUp className="w-3 h-3" />
                          ) : (
                            <ChevronDown className="w-3 h-3" />
                          )}
                        </button>
                      </td>
                    </tr>
                    {expandedPacienteId === paciente.id && (
                      <tr className="bg-slate-50 shadow-inner">
                        <td colSpan={4} className="p-0">
                          <div className="px-8 py-6 border-b border-slate-200">
                            <h4 className="text-[11px] font-bold text-slate-500 uppercase tracking-widest mb-4">
                              Linha do Tempo
                            </h4>
                            <div className="space-y-4">
                              {paciente.atendimentos.map(
                                (a: any, idx: number) => (
                                  <div
                                    key={idx}
                                    className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm flex gap-6"
                                  >
                                    <div className="shrink-0 flex flex-col items-center gap-1 min-w-[100px]">
                                      <span className="text-[10px] font-bold text-slate-400">
                                        {new Date(
                                          a.dataAtendimento,
                                        ).toLocaleDateString()}
                                      </span>
                                      <span className="text-sm font-black text-blue-600">
                                        {new Date(
                                          a.dataAtendimento,
                                        ).toLocaleTimeString([], {
                                          hour: "2-digit",
                                          minute: "2-digit",
                                        })}
                                      </span>
                                      <span className="mt-2 px-2 py-0.5 bg-slate-100 text-[9px] font-bold rounded uppercase">
                                        {a.especialidade}
                                      </span>
                                    </div>
                                    <div className="flex-1 border-l border-slate-100 pl-6">
                                      <p className="text-xs font-medium text-slate-500 mb-3 flex items-center gap-1.5">
                                        <UserCircle className="w-4 h-4" />{" "}
                                        Atendido por:{" "}
                                        <strong className="text-slate-800">
                                          {a.profissionalNome}
                                        </strong>
                                      </p>
                                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                        {Object.entries(a.payload).map(
                                          ([k, v]) => (
                                            <div key={k}>
                                              <span className="block text-[9px] font-bold text-slate-400 uppercase mb-0.5">
                                                {k.replace(/_/g, " ")}
                                              </span>
                                              <span className="text-xs text-slate-800 font-medium whitespace-pre-wrap">
                                                {Array.isArray(v)
                                                  ? v.join(", ")
                                                  : (v as string) || "-"}
                                              </span>
                                            </div>
                                          ),
                                        )}
                                      </div>
                                    </div>
                                  </div>
                                ),
                              )}
                            </div>
                          </div>
                        </td>
                      </tr>
                    )}
                  </React.Fragment>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};

// ==========================================
// 3. ABA: INGESTÃO DE DADOS (IMPORT)
// ==========================================
const ImportTab = () => {
  const [isImporting, setIsImporting] = useState(false);
  const [importLog, setImportLog] = useState<string[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileUpload = async (
    event: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setIsImporting(true);
    setImportLog((prev) => [...prev, `Lendo arquivo: ${file.name}...`]);

    const reader = new FileReader();
    reader.onload = async (e) => {
      try {
        const json = JSON.parse(e.target?.result as string);
        if (!json.dados || !json.dados.pacientes || !json.dados.atendimentos)
          throw new Error("Formato inválido.");

        const pacientesLocaisCurrent = await db.pacientes.toArray();
        const mapaIdSubstituicao: Record<string, string> = {};
        let pacientesNovos = 0,
          atendimentosNovos = 0;

        for (const pIn of json.dados.pacientes) {
          const fingerprintIn = `${pIn.nome.trim().toLowerCase()}_${pIn.dataNascimento}`;
          const pacienteExistente = pacientesLocaisCurrent.find(
            (pLoc) =>
              `${pLoc.nome.trim().toLowerCase()}_${pLoc.dataNascimento}` ===
              fingerprintIn,
          );
          if (pacienteExistente) {
            if (pacienteExistente.id !== pIn.id)
              mapaIdSubstituicao[pIn.id] = pacienteExistente.id;
          } else {
            await db.pacientes.put(pIn);
            pacientesLocaisCurrent.push(pIn);
            pacientesNovos++;
          }
        }

        for (const atIn of json.dados.atendimentos) {
          if (mapaIdSubstituicao[atIn.pacienteId])
            atIn.pacienteId = mapaIdSubstituicao[atIn.pacienteId];
          if (!(await db.atendimentos.get(atIn.id))) {
            atIn.statusSync = "SINCRONIZADO";
            await db.atendimentos.put(atIn);
            atendimentosNovos++;
          }
        }
        setImportLog((prev) => [
          ...prev,
          `Sucesso! ${pacientesNovos} novos pacientes e ${atendimentosNovos} prontuários anexados.`,
        ]);
      } catch (error) {
        setImportLog((prev) => [...prev, `ERRO: Formato inválido.`]);
      } finally {
        setIsImporting(false);
        if (fileInputRef.current) fileInputRef.current.value = "";
      }
    };
    reader.readAsText(file);
  };

  return (
    <div className="max-w-3xl mx-auto bg-white rounded-2xl p-8 border border-slate-200 shadow-sm flex flex-col">
      <h3 className="text-base font-black text-slate-800 uppercase tracking-widest flex items-center gap-2 mb-4">
        <Database className="w-5 h-5 text-blue-600" /> Ingestão de Dados (JSON)
      </h3>
      <p className="text-sm text-slate-500 mb-8">
        Arraste os arquivos de backup extraídos dos dispositivos dos
        voluntários.
      </p>
      <input
        type="file"
        accept=".json"
        ref={fileInputRef}
        onChange={handleFileUpload}
        className="hidden"
      />
      <button
        onClick={() => fileInputRef.current?.click()}
        disabled={isImporting}
        className="w-full flex flex-col items-center justify-center p-12 border-2 border-dashed border-slate-300 rounded-xl hover:border-blue-500 hover:bg-blue-50 transition-all disabled:opacity-50"
      >
        <UploadCloud className="w-12 h-12 text-slate-400 mb-4" />
        <span className="text-sm font-bold text-slate-700">
          {isImporting ? "Processando..." : "Clique para enviar"}
        </span>
      </button>
      {importLog.length > 0 && (
        <div className="mt-8 bg-slate-900 rounded-xl p-5 font-mono text-xs text-emerald-400 h-48 overflow-y-auto space-y-2">
          {importLog.map((log, idx) => (
            <div key={idx}>
              <span className="text-slate-500">
                [{new Date().toLocaleTimeString()}]
              </span>{" "}
              {log}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

// ==========================================
// 4. ABA: EQUIPE E SETUP (SETTINGS)
// ==========================================
const SettingsTab = () => {
  const equipe = useLiveQuery(() => db.voluntarios.toArray()) || [];
  const configuracaoAtual = useLiveQuery(() => db.configuracao.toArray()) || [];
  const expedicao = configuracaoAtual[0];

  const [nome, setNome] = useState("");
  const [email, setEmail] = useState("");
  const [esp, setEsp] = useState<Especialidade | "">("");

  // Estados de Modais
  const [modalAcesso, setModalAcesso] = useState<{
    isOpen: boolean;
    email: string | null;
  }>({ isOpen: false, email: null });
  const [modalFormat, setModalFormat] = useState(false);
  const [confirmText, setConfirmText] = useState("");

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (nome && email && esp) {
      await db.voluntarios.put({
        id: `vol_${Date.now()}`,
        nome: nome.trim(),
        email: email.toLowerCase().trim(),
        especialidade: esp,
      });
      setNome("");
      setEmail("");
      setEsp("");
    }
  };

  const handleExport = async () => {
    const [pacientes, atendimentos, acoes] = await Promise.all([
      db.pacientes.toArray(),
      db.atendimentos.toArray(),
      db.acoes_coletivas?.toArray(),
    ]);
    const payload = {
      metadata: {
        exportadoEm: new Date().toISOString(),
        expedicaoId: expedicao?.id || "BKP",
        tipo: "BACKUP_MESTRE_COORDENACAO",
      },
      dados: {
        configuracao: configuracaoAtual,
        voluntarios: equipe,
        pacientes,
        atendimentos,
        acoes_coletivas: acoes || [],
      },
    };
    const a = document.createElement("a");
    a.href =
      "data:text/json;charset=utf-8," +
      encodeURIComponent(JSON.stringify(payload, null, 2));
    a.download = `pacis_MESTRE_${expedicao?.id || "BKP"}_${new Date().toISOString().split("T")[0]}.json`;
    a.click();
  };

  const confirmarFormatacao = async () => {
    if (confirmText === "CONFIRMAR") {
      await Promise.all([
        db.pacientes.clear(),
        db.atendimentos.clear(),
        db.rascunhos.clear(),
        db.voluntarios.clear(),
        db.configuracao.clear(),
        db.acoes_coletivas?.clear(),
      ]);
      window.location.reload();
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
      <div className="lg:col-span-8 space-y-6">
        <section className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <header className="px-8 py-6 border-b border-slate-100 bg-slate-50/50">
            <h3 className="text-lg font-black text-slate-800 flex items-center gap-2">
              <UserPlus className="w-5 h-5 text-blue-600" /> Gestão de Acesso
            </h3>
            <p className="text-xs font-medium text-slate-500 mt-1">
              Apenas os listados abaixo conseguirão acessar o dispositivo.
            </p>
          </header>
          <div className="p-6 md:p-8">
            <form
              onSubmit={handleAdd}
              className="flex flex-wrap items-center gap-4 mb-8 bg-slate-50 p-4 rounded-xl border border-slate-200"
            >
              <input
                type="text"
                value={nome}
                onChange={(e) => setNome(e.target.value)}
                placeholder="Nome"
                required
                className="flex-1 min-w-[200px] px-4 py-2 text-sm rounded-lg border border-slate-300 outline-none focus:border-blue-500"
              />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="E-mail"
                required
                className="flex-1 min-w-[200px] px-4 py-2 text-sm rounded-lg border border-slate-300 outline-none focus:border-blue-500"
              />
              <select
                value={esp}
                onChange={(e) => setEsp(e.target.value as Especialidade)}
                required
                className="flex-1 min-w-[160px] px-4 py-2 text-sm rounded-lg border border-slate-300 bg-white focus:border-blue-500"
              >
                <option value="">Especialidade...</option>
                <option value="Assistência Social">Assistência Social</option>
                <option value="Enfermagem">Enfermagem</option>
                <option value="Medicina">Medicina</option>
                <option value="Odontologia">Odontologia</option>
                <option value="Nutrição">Nutrição</option>
                <option value="Psicologia">Psicologia</option>
                <option value="Farmácia">Farmácia</option>
              </select>
              <button
                type="submit"
                className="px-6 py-2.5 bg-blue-600 text-white text-xs font-bold uppercase rounded-lg hover:bg-blue-700"
              >
                Conceder
              </button>
            </form>
            <div className="overflow-x-auto border border-slate-200 rounded-xl">
              <table className="w-full text-left">
                <thead className="bg-slate-50 border-b border-slate-200">
                  <tr>
                    <th className="px-6 py-3 text-[10px] font-bold text-slate-500 uppercase">
                      Profissional
                    </th>
                    <th className="px-6 py-3 text-[10px] font-bold text-slate-500 uppercase">
                      E-mail
                    </th>
                    <th className="px-6 py-3 text-[10px] font-bold text-slate-500 uppercase text-right">
                      Ação
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {equipe.map((vol) => (
                    <tr key={vol.email} className="hover:bg-slate-50">
                      <td className="px-6 py-4">
                        <p className="text-sm font-bold text-slate-800">
                          {vol.nome}
                        </p>
                        <p className="text-[10px] font-bold text-blue-600 uppercase">
                          {vol.especialidade}
                        </p>
                      </td>
                      <td className="px-6 py-4 text-sm font-medium text-slate-500">
                        {vol.email}
                      </td>
                      <td className="px-6 py-4 text-right">
                        <button
                          onClick={() =>
                            setModalAcesso({ isOpen: true, email: vol.email })
                          }
                          className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>
      </div>
      <div className="lg:col-span-4 space-y-6">
        <section className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <header className="px-8 py-6 border-b border-slate-100 bg-slate-50/50">
            <h3 className="text-base font-black text-slate-800 flex items-center gap-2">
              <Globe2 className="w-5 h-5 text-blue-600" /> Expedição Ativa
            </h3>
          </header>
          <div className="p-8">
            <div className="bg-slate-50 rounded-xl p-5 border border-slate-200 mb-8">
              <p className="text-[10px] font-bold text-slate-500 uppercase">
                Código da Expedição
              </p>
              <p className="text-2xl font-black text-slate-800 uppercase">
                {expedicao?.id || "---"}
              </p>
            </div>
            <div className="border-t border-red-100 pt-8">
              <h4 className="text-xs font-black text-red-600 uppercase flex items-center gap-1.5 mb-4">
                <AlertTriangle className="w-4 h-4" /> Zona de Perigo
              </h4>
              <button
                onClick={handleExport}
                className="w-full flex items-center justify-center gap-2 py-3 bg-blue-50 text-blue-700 hover:bg-blue-600 hover:text-white border border-blue-200 text-[11px] font-bold uppercase rounded-xl mb-4 transition-colors"
              >
                <DownloadCloud className="w-4 h-4" /> Exportar Backup Mestre
              </button>
              <p className="text-[11px] text-slate-500 mb-4">
                Exporte o backup acima antes de encerrar a expedição e formatar
                os dispositivos.
              </p>
              <button
                onClick={() => setModalFormat(true)}
                className="w-full py-3 bg-red-50 text-red-600 hover:bg-red-600 hover:text-white border border-red-200 text-[11px] font-bold uppercase rounded-xl transition-colors"
              >
                Formatar Dispositivo
              </button>
            </div>
          </div>
        </section>
      </div>

      {/* Modal de Remover Acesso */}
      <ResponsiveModal
        isOpen={modalAcesso.isOpen}
        onClose={() => setModalAcesso({ isOpen: false, email: null })}
        title="Remover Acesso"
        description={`Tem certeza que deseja revogar o acesso do e-mail ${modalAcesso.email}? Este voluntário não conseguirá mais logar neste dispositivo.`}
        icon={<UserCheck className="w-5 h-5" />}
        variant="warning"
        footer={
          <>
            <button
              type="button"
              onClick={() => setModalAcesso({ isOpen: false, email: null })}
              className="w-full sm:w-auto px-6 py-3 rounded-xl font-bold text-xs uppercase tracking-widest text-slate-600 bg-white border border-slate-200 hover:bg-slate-50 transition-colors"
            >
              Cancelar
            </button>
            <button
              type="button"
              onClick={async () => {
                if (modalAcesso.email) {
                  await db.voluntarios.delete(modalAcesso.email);
                  setModalAcesso({ isOpen: false, email: null });
                }
              }}
              className="w-full sm:w-auto px-6 py-3 rounded-xl font-bold text-xs uppercase tracking-widest text-white bg-amber-600 shadow-lg shadow-amber-200 hover:bg-amber-700 transition-colors"
            >
              Sim, Remover
            </button>
          </>
        }
      />

      {/* Modal de Formatação do Dispositivo com Trava (Input) */}
      <ResponsiveModal
        isOpen={modalFormat}
        onClose={() => {
          setModalFormat(false);
          setConfirmText("");
        }}
        title="Formatação do Dispositivo"
        description="ATENÇÃO: Você já exportou o Backup Mestre? Todos os pacientes, atendimentos e equipe serão apagados deste dispositivo permanentemente."
        icon={<AlertTriangle className="w-5 h-5" />}
        variant="danger"
        footer={
          <>
            <button
              type="button"
              onClick={() => {
                setModalFormat(false);
                setConfirmText("");
              }}
              className="w-full sm:w-auto px-6 py-3 rounded-xl font-bold text-xs uppercase tracking-widest text-slate-600 bg-white border border-slate-200 hover:bg-slate-50 transition-colors"
            >
              Cancelar
            </button>
            <button
              type="button"
              onClick={confirmarFormatacao}
              disabled={confirmText !== "CONFIRMAR"}
              className={`w-full sm:w-auto px-6 py-3 rounded-xl font-bold text-xs uppercase tracking-widest transition-all ${
                confirmText === "CONFIRMAR"
                  ? "bg-red-600 text-white shadow-lg shadow-red-200 hover:bg-red-700"
                  : "bg-slate-200 text-slate-400 cursor-not-allowed"
              }`}
            >
              Formatar Tudo
            </button>
          </>
        }
      >
        <div className="mt-2">
          <label className="block text-[10px] font-bold text-red-600/70 uppercase tracking-widest mb-2 ml-1">
            Digite CONFIRMAR para prosseguir:
          </label>
          <input
            type="text"
            value={confirmText}
            onChange={(e) => setConfirmText(e.target.value.toUpperCase())}
            placeholder="CONFIRMAR"
            className="w-full px-4 py-3 bg-red-50/50 border border-red-200 rounded-xl text-sm font-bold text-red-700 outline-none focus:ring-2 focus:ring-red-500 transition-all placeholder:text-red-300"
          />
        </div>
      </ResponsiveModal>
    </div>
  );
};

// ==========================================
// 5. COMPONENTE PRINCIPAL ORQUESTRADOR
// ==========================================
export function AdminDashboard({ onLogout }: AdminDashboardProps) {
  const [adminTab, setAdminTab] = useState<
    "analytics" | "palestras" | "import" | "broadcast" | "settings"
  >("analytics");

  return (
    <div className="flex flex-col min-h-screen w-full bg-[#f8fafc] font-sans text-slate-900 relative">
      <nav className="flex items-center justify-between px-6 lg:px-10 py-3 bg-white border-b border-slate-200 sticky top-0 z-50 shadow-sm overflow-x-auto">
        <div className="flex items-center gap-3 shrink-0">
          <img
            src="/logo-aph.svg"
            alt="APH"
            className="w-10 h-10 drop-shadow-sm"
          />
          <div className="hidden lg:block">
            <h1 className="text-base font-black tracking-tight text-slate-800 uppercase leading-none">
              Estação de Comando
            </h1>
            <p className="text-[9px] text-orange-500 font-bold uppercase tracking-widest mt-0.5">
              Promoção Humana
            </p>
          </div>
        </div>

        <div className="flex items-center gap-6 lg:gap-8 shrink-0">
          <button
            onClick={() => setAdminTab("analytics")}
            className={`h-full flex items-center gap-2 text-[11px] lg:text-xs font-bold uppercase tracking-widest transition-all border-b-2 py-3 lg:py-0 ${adminTab === "analytics" ? "text-blue-600 border-blue-600" : "text-slate-400 border-transparent hover:text-slate-700"}`}
          >
            <BarChart3 className="w-4 h-4" /> Visão Geral
          </button>
          <button
            onClick={() => setAdminTab("palestras")}
            className={`h-full flex items-center gap-2 text-[11px] lg:text-xs font-bold uppercase tracking-widest transition-all border-b-2 py-3 lg:py-0 ${adminTab === "palestras" ? "text-blue-600 border-blue-600" : "text-slate-400 border-transparent hover:text-slate-700"}`}
          >
            <Presentation className="w-4 h-4" /> Palestras
          </button>
          <button
            onClick={() => setAdminTab("import")}
            className={`h-full flex items-center gap-2 text-[11px] lg:text-xs font-bold uppercase tracking-widest transition-all border-b-2 py-3 lg:py-0 ${adminTab === "import" ? "text-blue-600 border-blue-600" : "text-slate-400 border-transparent hover:text-slate-700"}`}
          >
            <Database className="w-4 h-4" /> Base de Dados
          </button>
          <button
            onClick={() => setAdminTab("broadcast")}
            className={`h-full flex items-center gap-2 text-[11px] lg:text-xs font-bold uppercase tracking-widest transition-all border-b-2 py-3 lg:py-0 ${adminTab === "broadcast" ? "text-blue-600 border-blue-600" : "text-slate-400 border-transparent hover:text-slate-700"}`}
          >
            <Bell className="w-4 h-4" /> Alertas
          </button>
          <button
            onClick={() => setAdminTab("settings")}
            className={`h-full flex items-center gap-2 text-[11px] lg:text-xs font-bold uppercase tracking-widest transition-all border-b-2 py-3 lg:py-0 ${adminTab === "settings" ? "text-blue-600 border-blue-600" : "text-slate-400 border-transparent hover:text-slate-700"}`}
          >
            <Settings className="w-4 h-4" /> Equipe & Setup
          </button>
        </div>

        <button
          onClick={onLogout}
          className="flex items-center gap-2 px-4 py-2 text-[11px] lg:text-xs font-bold text-slate-500 hover:text-red-600 bg-slate-50 hover:bg-red-50 rounded-lg transition-all border border-slate-200 shrink-0"
        >
          <LogOut className="w-4 h-4" /> Sair
        </button>
      </nav>

      <main className="flex-1 p-4 md:p-8 overflow-y-auto">
        <div className="max-w-7xl mx-auto w-full animate-in fade-in slide-in-from-bottom-4">
          {adminTab === "palestras" && (
            <div className="max-w-4xl mx-auto">
              <AcoesColetivas />
            </div>
          )}
          {adminTab === "analytics" && <AnalyticsTab />}
          {adminTab === "import" && <ImportTab />}
          {adminTab === "settings" && <SettingsTab />}
          {adminTab === "broadcast" && (
            <div className="max-w-3xl mx-auto">
              <section className="bg-white rounded-2xl p-8 border border-slate-200 shadow-sm flex flex-col opacity-50 pointer-events-none">
                <div className="flex justify-between items-start mb-6">
                  <h3 className="text-base font-black text-slate-800 uppercase tracking-widest flex items-center gap-2">
                    <Megaphone className="w-5 h-5 text-amber-500" /> Transmissão
                    de Alertas
                  </h3>
                  <span className="px-2.5 py-1 bg-slate-100 text-slate-500 text-[9px] font-bold uppercase tracking-widest rounded-md border border-slate-200">
                    Em Breve
                  </span>
                </div>
                <textarea
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl p-5 text-sm font-medium text-slate-800 resize-none h-32"
                  disabled
                ></textarea>
              </section>
            </div>
          )}
        </div>
      </main>

      {/* Suporte FAB */}
      <a
        href="https://wa.me/5585989179397?text=Ol%C3%A1%20Rodrigo%20Peixoto%2C%20preciso%20de%20suporte%20t%C3%A9cnico%20na%20Esta%C3%A7%C3%A3o%20de%20Comando%20do%20Pacis%20OS."
        target="_blank"
        rel="noopener noreferrer"
        className="fixed bottom-6 right-6 md:bottom-8 md:right-8 bg-emerald-500 text-white p-4 rounded-full shadow-xl shadow-emerald-500/30 hover:bg-emerald-600 hover:-translate-y-1 transition-all flex items-center justify-center group z-50"
      >
        <MessageCircle className="w-6 h-6" />
        <span className="max-w-0 overflow-hidden whitespace-nowrap group-hover:max-w-[200px] group-hover:ml-3 transition-all duration-300 ease-in-out font-bold text-sm">
          Suporte CTO
        </span>
      </a>
    </div>
  );
}
