import React, { useState, useEffect } from "react";
import { FormEngine } from "./components/FormEngine";
import { SyncQueue } from "./components/SyncQueue";
import { AdminDashboard } from "./components/AdminDashboard";
import type { Especialidade, PublicoAlvo, Expedicao } from "./types";
import { usePacisStore } from "./store";
import { useLiveQuery } from "dexie-react-hooks";
import { db } from "./db/database";
import { supabase } from "./lib/supabase";
import { InstallPrompt } from "./components/InstallPrompt";
import { ResponsiveModal } from "./components/ui/ResponsiveModal";
import {
  UserCircle,
  Activity,
  LogOut,
  Stethoscope,
  Edit3,
  AlertTriangle,
  Search,
  Plus,
  History,
  ArrowLeft,
  Calendar,
  MapPin,
  Clock,
  UserPlus,
  Lock,
  CheckCircle2,
} from "lucide-react";

export const calcularIdade = (dataNascimento: string): number => {
  if (!dataNascimento) return 0;
  const nascimento = new Date(dataNascimento);
  const hoje = new Date();
  if (nascimento > hoje) return 0;
  let idade = hoje.getFullYear() - nascimento.getFullYear();
  const diferencaMes = hoje.getMonth() - nascimento.getMonth();
  if (
    diferencaMes < 0 ||
    (diferencaMes === 0 && hoje.getDate() < nascimento.getDate())
  ) {
    idade--;
  }
  return Math.max(0, idade);
};

export const calcularPublicoAlvo = (idade: number): PublicoAlvo => {
  return idade < 13 ? "crianca" : "adulto";
};

export const gerarIdDeterministico = (
  nomeCompleto: string,
  dataNascimento: string,
): string => {
  const nomeLimpo = nomeCompleto
    .trim()
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9 ]/g, "");
  const partesNome = nomeLimpo.split(" ");
  const primeiroNome = partesNome[0] || "";
  const ultimoNome =
    partesNome.length > 1 ? partesNome[partesNome.length - 1] : "";
  const slugNome = ultimoNome ? `${primeiroNome}-${ultimoNome}` : primeiroNome;
  const slugData = dataNascimento.replace(/\D/g, "");
  return `${slugNome}-${slugData}`;
};

export default function App() {
  const [activeTab, setActiveTab] = useState<"form" | "queue">("form");
  const [isCarregando, setIsCarregando] = useState(true);
  const [bloqueioRascunho, setBloqueioRascunho] = useState(false);
  const [editMode, setEditMode] = useState(false);

  // Estados de Modais
  const [modalDescartar, setModalDescartar] = useState(false);
  const [modalAdmin, setModalAdmin] = useState(false);
  const [adminSenha, setAdminSenha] = useState("");
  const [modalTrocarMissao, setModalTrocarMissao] = useState(false);

  // NOVO: Estado da Modal de Avisos Genéricos
  const [modalAviso, setModalAviso] = useState<{
    isOpen: boolean;
    title: string;
    message: string;
    variant: "default" | "warning" | "danger";
    icon: React.ReactNode | null;
  }>({ isOpen: false, title: "", message: "", variant: "default", icon: null });

  // Estados de Login e Setup
  const [loginEmail, setLoginEmail] = useState("");
  const [isAdminAuth, setIsAdminAuth] = useState(false);
  const [listaExpedicoes, setListaExpedicoes] = useState<Expedicao[]>([]);
  const [missaoSelecionada, setMissaoSelecionada] = useState("");
  const [isProvisioning, setIsProvisioning] = useState(false);

  // Estados da NOVA BUSCA DE PACIENTES
  const [buscaNome, setBuscaNome] = useState("");
  const [isCriandoNovo, setIsCriandoNovo] = useState(false);
  const [pacienteSelecionadoId, setPacienteSelecionadoId] = useState<
    string | null
  >(null);

  // Queries Locais para Busca
  const pacientesDb = useLiveQuery(() => db.pacientes.toArray()) || [];
  const atendimentosDb = useLiveQuery(() => db.atendimentos.toArray()) || [];

  const pacientesFiltrados =
    buscaNome.length > 2
      ? pacientesDb.filter((p) =>
          p.nome.toLowerCase().includes(buscaNome.toLowerCase()),
        )
      : [];

  const pacienteSelecionado = pacienteSelecionadoId
    ? pacientesDb.find((p) => p.id === pacienteSelecionadoId)
    : null;
  const historicoPaciente = pacienteSelecionado
    ? atendimentosDb
        .filter((a) => a.pacienteId === pacienteSelecionadoId)
        .sort((a, b) => b.dataAtendimento - a.dataAtendimento)
    : [];

  const {
    expedicaoAtiva,
    profissionalAtivo,
    carregarConfiguracaoLocal,
    loginComEmail,
    logoutProfissional,
    receberDaNuvem,
    transmitirParaNuvem,
    rascunhoId,
    nome,
    dataNascimento,
    sexo,
    servico = "",
    localidade = "",
    publicoAlvo,
    iniciarAtendimento,
    atualizarDadosBasicos,
    atualizarFormData,
    finalizarAtendimento,
    descartarRascunho,
    carregarRascunhoAtivo,
  } = usePacisStore();

  const [tempNome, setTempNome] = useState(nome);
  const [tempDataNascimento, setTempDataNascimento] = useState(dataNascimento);
  const [tempSexo, setTempSexo] = useState(sexo);
  const [tempServico, setTempServico] = useState(servico);
  const [tempLocalidade, setTempLocalidade] = useState(localidade);

  const pendenciasCount =
    useLiveQuery(
      () => db.atendimentos.where("statusSync").equals("PENDENTE").count(),
      [],
    ) || 0;
  const isDadosBaseAlterados =
    tempNome !== nome ||
    tempDataNascimento !== dataNascimento ||
    tempSexo !== sexo ||
    tempServico !== servico ||
    tempLocalidade !== localidade;

  // Helper para disparar a modal de aviso
  const mostrarAviso = (
    title: string,
    message: string,
    variant: "default" | "warning" | "danger",
    icon: React.ReactNode,
  ) => {
    setModalAviso({ isOpen: true, title, message, variant, icon });
  };

  useEffect(() => {
    const init = async () => {
      await carregarConfiguracaoLocal();
      const temRascunho = await carregarRascunhoAtivo();
      if (temRascunho) setBloqueioRascunho(true);
      setIsCarregando(false);
    };
    init();
  }, [carregarConfiguracaoLocal, carregarRascunhoAtivo]);

  // Recebimento automático: baixa pacientes/atendimentos da nuvem ao abrir o
  // app com internet e sempre que a conexão for restabelecida. Silencioso —
  // a lista reage sozinha via useLiveQuery.
  useEffect(() => {
    if (isCarregando || !expedicaoAtiva) return;

    const sincronizarDescida = async () => {
      if (!navigator.onLine) return;
      try {
        await receberDaNuvem();
      } catch (err) {
        console.error("Falha no recebimento automático da nuvem:", err);
      }
    };

    sincronizarDescida();
    window.addEventListener("online", sincronizarDescida);
    return () => window.removeEventListener("online", sincronizarDescida);
  }, [isCarregando, expedicaoAtiva, receberDaNuvem]);

  // Envio automático: sobe as pendências para a nuvem quando há registros
  // aguardando envio e existe conexão (ao abrir, ao finalizar um atendimento
  // e quando a internet volta). Silencioso — não trava a tela.
  useEffect(() => {
    if (isCarregando || !expedicaoAtiva || pendenciasCount === 0) return;

    const sincronizarSubida = async () => {
      if (!navigator.onLine) return;
      try {
        await transmitirParaNuvem();
      } catch (err) {
        console.error("Falha no envio automático para a nuvem:", err);
      }
    };

    sincronizarSubida();
    window.addEventListener("online", sincronizarSubida);
    return () => window.removeEventListener("online", sincronizarSubida);
  }, [isCarregando, expedicaoAtiva, pendenciasCount, transmitirParaNuvem]);

  useEffect(() => {
    if (rascunhoId) {
      setTempNome(nome);
      setTempDataNascimento(dataNascimento);
      setTempSexo(sexo);
      setTempServico(servico);
      setTempLocalidade(localidade);
    }
  }, [rascunhoId, nome, dataNascimento, sexo, servico, localidade]);

  // Limpa os estados de busca se mudar de aba
  useEffect(() => {
    if (activeTab === "queue") {
      setBuscaNome("");
      setPacienteSelecionadoId(null);
      setIsCriandoNovo(false);
    }
  }, [activeTab]);

  useEffect(() => {
    const buscarMissoes = async () => {
      try {
        const { data, error } = await supabase
          .from("expedicoes")
          .select("id, nome")
          .order("criado_em", { ascending: false });
        if (data) setListaExpedicoes(data);
      } catch (err) {
        console.error("Falha de conexão com Supabase.");
      }
    };
    if (!expedicaoAtiva && !isCarregando) buscarMissoes();
  }, [expedicaoAtiva, isCarregando]);

  const handlePullSetup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!missaoSelecionada) return;
    setIsProvisioning(true);
    try {
      const { data: volData, error: volError } = await supabase
        .from("voluntarios")
        .select("*")
        .eq("expedicao_id", missaoSelecionada);
      if (volError) throw volError;
      const missaoInfo = listaExpedicoes.find(
        (ex) => ex.id === missaoSelecionada,
      );
      await db.configuracao.put({
        id: missaoSelecionada,
        nome: missaoInfo?.nome || missaoSelecionada,
      });
      if (volData && volData.length > 0) {
        await db.voluntarios.bulkPut(
          volData.map((v) => ({
            id: v.id,
            nome: v.nome,
            email: v.email,
            especialidade: v.especialidade as Especialidade,
          })),
        );
      }

      // Pull dos pacientes já cadastrados na expedição (regra: todos veem todos)
      const { data: pacData, error: pacError } = await supabase
        .from("pacientes")
        .select("id, expedicao_id, nome, data_nascimento, sexo, criado_em")
        .eq("expedicao_id", missaoSelecionada);
      if (pacError) throw pacError;
      if (pacData && pacData.length > 0) {
        await db.pacientes.bulkPut(
          pacData.map((p) => ({
            id: p.id,
            expedicaoId: p.expedicao_id,
            nome: p.nome,
            dataNascimento: p.data_nascimento ?? "",
            sexo: p.sexo ?? "",
            servico: "",
            localidade: "",
            criadoEm: p.criado_em != null ? Number(p.criado_em) : undefined,
          })),
        );
      }

      // Pull dos atendimentos já finalizados (histórico compartilhado)
      const { data: atData, error: atError } = await supabase
        .from("atendimentos")
        .select("*")
        .eq("expedicao_id", missaoSelecionada);
      if (atError) throw atError;
      if (atData && atData.length > 0) {
        await db.atendimentos.bulkPut(
          atData.map((a) => ({
            id: a.id,
            expedicaoId: a.expedicao_id,
            pacienteId: a.paciente_id,
            especialidade: a.especialidade as Especialidade,
            publicoAlvo: a.publico_alvo as PublicoAlvo,
            dataAtendimento:
              a.data_atendimento != null
                ? Number(a.data_atendimento)
                : Date.now(),
            statusSync: "SINCRONIZADO" as const,
            payload: a.payload ?? {},
            profissionalId: a.profissional_id ?? undefined,
            profissionalNome: a.profissional_nome ?? undefined,
          })),
        );
      }

      await carregarConfiguracaoLocal();
      mostrarAviso(
        "Provisionamento Concluído",
        `Dispositivo preparado com sucesso para a expedição ${missaoInfo?.nome || missaoSelecionada}.`,
        "default",
        <CheckCircle2 className="w-5 h-5" />,
      );
    } catch (error: any) {
      mostrarAviso(
        "Erro no Provisionamento",
        `Ocorreu um erro: ${error.message}`,
        "danger",
        <AlertTriangle className="w-5 h-5" />,
      );
    } finally {
      setIsProvisioning(false);
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (loginEmail) {
      const sucesso = await loginComEmail(loginEmail);
      if (!sucesso) {
        mostrarAviso(
          "Acesso Negado",
          "O e-mail informado não está autorizado a acessar este dispositivo. Verifique com a coordenação.",
          "danger",
          <AlertTriangle className="w-5 h-5" />,
        );
      }
    }
  };

  const handleLogout = () => {
    if (rascunhoId) {
      mostrarAviso(
        "Ação Bloqueada",
        "Você precisa finalizar o atendimento atual ou descartá-lo antes de sair do sistema.",
        "warning",
        <AlertTriangle className="w-5 h-5" />,
      );
      return;
    }
    setLoginEmail("");
    logoutProfissional();
  };

  const handleIniciarTriagemNovo = async () => {
    if (
      !tempNome ||
      !tempDataNascimento ||
      !tempSexo ||
      !tempServico ||
      !tempLocalidade
    ) {
      mostrarAviso(
        "Dados Incompletos",
        "Por favor, preencha todos os campos obrigatórios da base de dados do paciente.",
        "warning",
        <AlertTriangle className="w-5 h-5" />,
      );
      return;
    }
    const idPaciente = gerarIdDeterministico(tempNome, tempDataNascimento);
    const payload = {
      id: idPaciente,
      nome: tempNome,
      dataNascimento: tempDataNascimento,
      sexo: tempSexo,
      servico: tempServico,
      localidade: tempLocalidade,
      publicoAlvo: calcularPublicoAlvo(calcularIdade(tempDataNascimento)),
    };

    if (rascunhoId) {
      await atualizarDadosBasicos(payload);
      setEditMode(false);
    } else {
      await iniciarAtendimento(payload);
    }
    setBloqueioRascunho(false);
  };

  const handleIniciarEvolucaoExistente = async () => {
    if (!pacienteSelecionado) return;
    const payload = {
      id: pacienteSelecionado.id,
      nome: pacienteSelecionado.nome,
      dataNascimento: pacienteSelecionado.dataNascimento,
      sexo: pacienteSelecionado.sexo,
      servico: pacienteSelecionado.servico,
      localidade: pacienteSelecionado.localidade,
      publicoAlvo: calcularPublicoAlvo(
        calcularIdade(pacienteSelecionado.dataNascimento),
      ),
    };
    await iniciarAtendimento(payload);
    setBloqueioRascunho(false);
  };

  const handleFormSubmit = async (data: Record<string, any>) => {
    try {
      await atualizarFormData(data);
      await finalizarAtendimento();
      setTempNome("");
      setTempDataNascimento("");
      setTempSexo("");
      setTempServico("");
      setTempLocalidade("");
      setEditMode(false);
      setActiveTab("queue");
    } catch (e) {
      mostrarAviso(
        "Erro de Salvamento",
        "Ocorreu um erro interno ao tentar salvar o atendimento.",
        "danger",
        <AlertTriangle className="w-5 h-5" />,
      );
    }
  };

  const confirmarDescarte = async () => {
    await descartarRascunho();
    setTempNome("");
    setTempDataNascimento("");
    setTempSexo("");
    setTempServico("");
    setTempLocalidade("");
    setBloqueioRascunho(false);
    setEditMode(false);
    setModalDescartar(false);
  };

  const confirmarLoginAdmin = () => {
    if (adminSenha === "shalom2026") {
      setIsAdminAuth(true);
      setModalAdmin(false);
      setAdminSenha("");
    } else {
      mostrarAviso(
        "Acesso Negado",
        "A senha da coordenação está incorreta.",
        "danger",
        <AlertTriangle className="w-5 h-5" />,
      );
    }
  };

  const confirmarTrocaMissao = async () => {
    await db.configuracao.clear();
    await db.voluntarios.clear();
    window.location.reload();
  };

  if (isCarregando)
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 text-slate-400 font-bold uppercase tracking-widest text-xs animate-pulse">
        Iniciando Prontuário APH...
      </div>
    );

  if (!expedicaoAtiva) {
    return (
      <div
        className="min-h-screen bg-[#fcfcfc] flex flex-col items-center justify-center p-4 relative"
        style={{
          backgroundImage:
            "linear-gradient(to right, #f1f5f9 1px, transparent 1px), linear-gradient(to bottom, #f1f5f9 1px, transparent 1px)",
          backgroundSize: "3rem 3rem",
        }}
      >
        <div className="absolute inset-0 bg-linear-to-b from-transparent to-[#fcfcfc]/80 pointer-events-none"></div>
        <div className="w-full max-w-md bg-white rounded-4xl p-10 shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-slate-100 relative z-10 animate-in fade-in zoom-in-95 duration-500">
          <div className="text-center mb-8">
            <img
              src="/logo-aph.svg"
              alt="Promoção Humana Shalom"
              className="w-20 h-20 mx-auto mb-4 drop-shadow-sm"
            />
            <h1 className="text-xl font-black text-slate-900 tracking-tight uppercase">
              Prontuário APH
            </h1>
            <p className="text-sm text-slate-500 mt-2">Setup de Ambiente</p>
          </div>
          <form onSubmit={handlePullSetup}>
            <div className="space-y-5">
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">
                  Expedição Oficial
                </label>
                <select
                  value={missaoSelecionada}
                  onChange={(e) => setMissaoSelecionada(e.target.value)}
                  required
                  disabled={isProvisioning || listaExpedicoes.length === 0}
                  className="w-full px-4 py-3.5 bg-white border border-slate-200 rounded-2xl text-sm font-medium text-slate-900 focus:ring-1 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all appearance-none disabled:opacity-50 disabled:bg-slate-50"
                >
                  <option value="">
                    {listaExpedicoes.length === 0
                      ? "Buscando missões..."
                      : "Selecione a expedição"}
                  </option>
                  {listaExpedicoes.map((exp) => (
                    <option key={exp.id} value={exp.id}>
                      {exp.id} - {exp.nome}
                    </option>
                  ))}
                </select>
              </div>
              <button
                type="submit"
                disabled={isProvisioning || !missaoSelecionada}
                className={`w-full py-4 text-white text-sm font-bold rounded-full transition-all mt-4 flex justify-center ${isProvisioning || !missaoSelecionada ? "bg-slate-300 cursor-not-allowed" : "bg-blue-600 hover:bg-blue-700 shadow-md shadow-blue-200"}`}
              >
                {isProvisioning
                  ? "Baixando Dados..."
                  : "Provisionar Dispositivo"}
              </button>
            </div>
          </form>
        </div>

        {/* Modal Genérica de Avisos */}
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
      </div>
    );
  }

  if (!profissionalAtivo && !isAdminAuth) {
    return (
      <div
        className="min-h-screen bg-[#fcfcfc] flex flex-col items-center justify-center p-4 relative"
        style={{
          backgroundImage:
            "linear-gradient(to right, #f1f5f9 1px, transparent 1px), linear-gradient(to bottom, #f1f5f9 1px, transparent 1px)",
          backgroundSize: "3rem 3rem",
        }}
      >
        <div className="absolute inset-0 bg-linear-to-b from-transparent to-[#fcfcfc]/80 pointer-events-none"></div>
        <div className="w-full max-w-md bg-white rounded-4xl p-10 shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-slate-100 relative z-10 animate-in fade-in zoom-in-95 duration-500">
          <div className="text-center mb-8">
            <img
              src="/logo-aph.svg"
              alt="Promoção Humana Shalom"
              className="w-20 h-20 mx-auto mb-4 drop-shadow-sm"
            />
            <h1 className="text-xl font-black text-slate-900 tracking-tight uppercase">
              Prontuário APH
            </h1>
            <p className="text-sm text-slate-500 mt-2">
              Acesso ao prontuário da expedição{" "}
              <strong className="text-slate-800">{expedicaoAtiva.id}</strong>
            </p>
          </div>
          <form onSubmit={handleLogin}>
            <div className="space-y-5">
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">
                  Email
                </label>
                <input
                  type="email"
                  value={loginEmail}
                  onChange={(e) => setLoginEmail(e.target.value)}
                  required
                  placeholder="Insira seu e-mail"
                  className="w-full px-4 py-3.5 bg-white border border-slate-200 rounded-2xl text-sm font-medium focus:ring-1 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all placeholder:text-slate-400"
                />
              </div>
              <button
                type="submit"
                className="w-full py-4 bg-blue-600 text-white text-sm font-bold rounded-full hover:bg-blue-700 transition-all mt-4 shadow-md shadow-blue-200"
              >
                Entrar no Sistema
              </button>
            </div>
          </form>

          <div className="mt-8 pt-6 border-t border-slate-100 text-center flex flex-col gap-3">
            <p className="text-xs font-medium text-slate-500">
              Acesso de Coordenação?{" "}
              <button
                type="button"
                onClick={() => setModalAdmin(true)}
                className="font-bold text-blue-600 hover:text-blue-700 hover:underline transition-all"
              >
                Clique aqui
              </button>
            </p>
            <p className="text-xs font-medium text-slate-500">
              Selecionou a expedição errada?{" "}
              <button
                type="button"
                onClick={() => setModalTrocarMissao(true)}
                className="font-bold text-red-500 hover:text-red-600 hover:underline transition-all"
              >
                Configurar novamente
              </button>
            </p>
          </div>
        </div>

        {/* Modal Genérica de Avisos */}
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

        {/* Modal de Admin */}
        <ResponsiveModal
          isOpen={modalAdmin}
          onClose={() => {
            setModalAdmin(false);
            setAdminSenha("");
          }}
          title="Acesso da Coordenação"
          description="Insira a senha mestra para acessar a Estação de Comando da expedição."
          icon={<Lock className="w-5 h-5" />}
          footer={
            <>
              <button
                type="button"
                onClick={() => {
                  setModalAdmin(false);
                  setAdminSenha("");
                }}
                className="w-full sm:w-auto px-6 py-3 rounded-xl font-bold text-xs uppercase tracking-widest text-slate-600 bg-white border border-slate-200 hover:bg-slate-50 transition-colors"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={confirmarLoginAdmin}
                className="w-full sm:w-auto px-6 py-3 rounded-xl font-bold text-xs uppercase tracking-widest text-white bg-blue-600 shadow-lg shadow-blue-200 hover:bg-blue-700 transition-colors"
              >
                Autenticar
              </button>
            </>
          }
        >
          <div className="mt-4">
            <input
              type="password"
              value={adminSenha}
              onChange={(e) => setAdminSenha(e.target.value)}
              placeholder="Senha de acesso..."
              className="w-full px-4 py-3.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium focus:bg-white focus:ring-2 focus:ring-blue-500 outline-none transition-all"
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  confirmarLoginAdmin();
                }
              }}
            />
          </div>
        </ResponsiveModal>

        {/* NOVA MODAL: Confirmação de Troca de Expedição */}
        <ResponsiveModal
          isOpen={modalTrocarMissao}
          onClose={() => setModalTrocarMissao(false)}
          title="Alterar Expedição"
          description={`Você está configurado atualmente na expedição ${expedicaoAtiva.id}. Tem certeza que deseja descartar esta configuração? Isso apagará a lista atual de voluntários autorizados neste dispositivo.`}
          icon={<AlertTriangle className="w-5 h-5" />}
          variant="danger"
          footer={
            <>
              <button
                type="button"
                onClick={() => setModalTrocarMissao(false)}
                className="w-full sm:w-auto px-6 py-3 rounded-xl font-bold text-xs uppercase tracking-widest text-slate-600 bg-white border border-slate-200 hover:bg-slate-50 transition-colors"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={confirmarTrocaMissao}
                className="w-full sm:w-auto px-6 py-3 rounded-xl font-bold text-xs uppercase tracking-widest text-white bg-red-600 shadow-lg shadow-red-200 hover:bg-red-700 transition-colors"
              >
                Sim, Trocar Expedição
              </button>
            </>
          }
        />
      </div>
    );
  }

  if (isAdminAuth)
    return <AdminDashboard onLogout={() => setIsAdminAuth(false)} />;

  const renderBaseForm = (isSidebarContext = false) => (
    <div
      className={`space-y-6 w-full min-w-0 ${isSidebarContext ? "" : "p-8"}`}
    >
      <div className="flex items-center gap-3 p-4 bg-blue-50/50 border border-blue-100 rounded-xl mb-6 w-full min-w-0">
        <Stethoscope className="w-5 h-5 text-blue-600 shrink-0" />
        <div className="min-w-0">
          <p className="text-[9px] font-bold text-blue-500 uppercase tracking-widest truncate">
            Especialidade
          </p>
          <p className="text-sm font-black text-blue-900 truncate">
            {profissionalAtivo?.especialidade}
          </p>
        </div>
      </div>
      <div className="w-full min-w-0">
        <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-2 ml-1">
          Nome Completo do Paciente *
        </label>
        <input
          type="text"
          value={tempNome}
          onChange={(e) => setTempNome(e.target.value)}
          required
          placeholder="Ex: João Cardoso da Silva"
          className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium text-slate-800 focus:bg-white focus:ring-2 focus:ring-blue-500 outline-none transition-all"
        />
      </div>
      <div
        className={`w-full min-w-0 ${
          isSidebarContext
            ? "grid grid-cols-2 gap-4"
            : "grid grid-cols-1 md:grid-cols-2 gap-6"
        }`}
      >
        <div className="min-w-0">
          <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-2 ml-1">
            Nascimento *
          </label>
          <input
            type="date"
            value={tempDataNascimento}
            onChange={(e) => setTempDataNascimento(e.target.value)}
            required
            className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium focus:bg-white focus:ring-2 focus:ring-blue-500 outline-none transition-all"
          />
        </div>
        <div className="min-w-0">
          <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-2 ml-1">
            Sexo *
          </label>
          <select
            value={tempSexo}
            onChange={(e) => setTempSexo(e.target.value)}
            required
            className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm appearance-none outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="">Selecionar...</option>
            <option value="Feminino">Feminino</option>
            <option value="Masculino">Masculino</option>
          </select>
        </div>
      </div>
      <div
        className={`w-full min-w-0 ${
          isSidebarContext
            ? "flex flex-col gap-4"
            : "grid grid-cols-1 md:grid-cols-2 gap-6"
        }`}
      >
        <div className="min-w-0">
          <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-2 ml-1">
            Vínculo Institucional *
          </label>
          <select
            value={tempServico}
            onChange={(e) => setTempServico(e.target.value)}
            required
            className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm appearance-none outline-none focus:ring-2 focus:ring-blue-500 font-medium text-slate-800"
          >
            <option value="">Selecionar programa...</option>
            <option value="Espaço de Paz">Espaço de Paz</option>
            <option value="Amigo dos Pobres">Amigo dos Pobres</option>
            <option value="Nenhum">Nenhum (Comunidade Aberta)</option>
          </select>
        </div>
        <div className="min-w-0">
          <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-2 ml-1">
            Localidade / Aldeia *
          </label>
          <input
            type="text"
            value={tempLocalidade}
            onChange={(e) => setTempLocalidade(e.target.value)}
            required
            placeholder="Ex: Aldeia Central"
            className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium focus:bg-white focus:ring-2 focus:ring-blue-500 outline-none transition-all"
          />
        </div>
      </div>

      {tempDataNascimento && (
        <div className="w-full min-w-0 px-5 py-3.5 bg-blue-50 border border-blue-100 rounded-xl flex items-center justify-between animate-in fade-in slide-in-from-top-2 mt-4">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-8 h-8 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center shrink-0">
              <Activity className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <p className="text-[10px] font-bold text-blue-500 uppercase tracking-widest truncate">
                Perfil Identificado
              </p>
              <p className="text-sm font-black text-blue-900 truncate">
                {calcularIdade(tempDataNascimento)} anos
              </p>
            </div>
          </div>
          <span className="bg-white text-blue-700 border border-blue-200 text-[10px] font-bold px-3 py-1.5 rounded-lg uppercase tracking-widest shadow-sm shrink-0">
            {calcularPublicoAlvo(calcularIdade(tempDataNascimento)) ===
            "crianca"
              ? "Pediatria"
              : "Adulto"}
          </span>
        </div>
      )}

      <div
        className={`pt-4 flex w-full min-w-0 ${isSidebarContext ? "flex-col gap-3" : "justify-end"}`}
      >
        {isSidebarContext && (
          <button
            onClick={() => setEditMode(false)}
            className="px-6 py-3 text-[11px] font-bold text-slate-500 hover:bg-slate-100 rounded-xl uppercase transition-all tracking-widest w-full min-w-0"
          >
            Cancelar
          </button>
        )}
        <button
          onClick={handleIniciarTriagemNovo}
          disabled={rascunhoId ? !isDadosBaseAlterados : false}
          className={`px-8 py-3.5 text-[11px] font-bold rounded-xl uppercase tracking-widest transition-all shadow-lg w-full sm:w-auto min-w-0 truncate ${!rascunhoId || isDadosBaseAlterados ? "bg-blue-600 text-white shadow-blue-200 hover:bg-blue-700 hover:-translate-y-0.5" : "bg-slate-100 text-slate-400 cursor-not-allowed"}`}
        >
          {rascunhoId
            ? isDadosBaseAlterados
              ? "Salvar Alterações"
              : "Dados Salvos"
            : "Iniciar Atendimento"}
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex flex-col min-h-screen w-full max-w-[100vw] overflow-x-hidden bg-[#f8fafc] font-sans text-slate-900">
      <nav className="flex items-center justify-between px-6 lg:px-10 py-3 bg-white border-b border-slate-200 sticky top-0 z-50 shadow-sm w-full">
        <div className="flex items-center gap-3">
          <img src="/logo-aph.svg" alt="APH" className="w-10 h-10" />
          <div className="hidden md:block">
            <h1 className="text-base font-black uppercase leading-none tracking-tight text-slate-800">
              Prontuário APH
            </h1>
            <p className="text-[9px] text-slate-400 font-bold uppercase tracking-widest mt-0.5">
              {expedicaoAtiva?.nome}
            </p>
          </div>
        </div>
        <div className="hidden md:flex items-center gap-8 absolute left-1/2 -translate-x-1/2 h-full">
          <button
            onClick={() => setActiveTab("form")}
            className={`h-full flex items-center text-xs font-bold uppercase tracking-widest border-b-2 mt-0.5 transition-all ${activeTab === "form" ? "text-blue-600 border-blue-600" : "text-slate-400 border-transparent hover:text-slate-600"}`}
          >
            Triagem
          </button>
          <button
            onClick={() => setActiveTab("queue")}
            className={`h-full flex items-center gap-2 text-xs font-bold uppercase tracking-widest border-b-2 mt-0.5 transition-all ${activeTab === "queue" ? "text-blue-600 border-blue-600" : "text-slate-400 border-transparent hover:text-slate-600"}`}
          >
            Painel{" "}
            {pendenciasCount > 0 && (
              <span
                className={`px-1.5 py-0.5 rounded text-[9px] ${activeTab === "queue" ? "bg-blue-100 text-blue-700" : "bg-slate-200 text-slate-600"}`}
              >
                {pendenciasCount}
              </span>
            )}
          </button>
        </div>
        <div className="flex items-center gap-4">
          <div className="hidden sm:flex flex-col text-right">
            <span className="text-[11px] font-bold leading-none text-slate-800">
              {profissionalAtivo?.nome}
            </span>
            <span className="text-[9px] font-bold text-blue-600 uppercase tracking-widest mt-1">
              {profissionalAtivo?.especialidade}
            </span>
          </div>
          <div className="w-9 h-9 bg-blue-50 text-blue-600 rounded-full flex items-center justify-center font-bold text-sm border border-blue-100">
            {profissionalAtivo?.nome.charAt(0).toUpperCase()}
          </div>
          <button
            onClick={handleLogout}
            className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-full transition-all"
            title="Sair"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </nav>

      <div className="md:hidden flex border-b border-slate-200 bg-white w-full">
        <button
          onClick={() => setActiveTab("form")}
          className={`flex-1 py-3 text-[10px] font-bold uppercase tracking-widest border-b-2 ${activeTab === "form" ? "text-blue-600 border-blue-600 bg-blue-50/30" : "text-slate-400 border-transparent"}`}
        >
          Triagem
        </button>
        <button
          onClick={() => setActiveTab("queue")}
          className={`flex-1 py-3 text-[10px] font-bold uppercase tracking-widest border-b-2 ${activeTab === "queue" ? "text-blue-600 border-blue-600 bg-blue-50/30" : "text-slate-400 border-transparent"}`}
        >
          Painel
        </button>
      </div>

      {/* Corta-fogo App 1: w-full min-w-0 e overflow-x-hidden no container principal */}
      <main className="flex-1 p-4 md:p-8 w-full min-w-0 overflow-x-hidden">
        {/* Modal Genérica de Avisos (Nível de Aplicação Principal) */}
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

        {activeTab === "form" && !rascunhoId && (
          <div className="max-w-4xl mx-auto animate-in fade-in slide-in-from-bottom-4 w-full min-w-0">
            {!pacienteSelecionadoId && !isCriandoNovo && (
              <div className="space-y-6 w-full min-w-0">
                <div className="bg-white p-6 sm:p-10 rounded-3xl border border-slate-200 shadow-sm relative overflow-hidden w-full min-w-0">
                  <div className="absolute top-0 right-0 -mr-8 -mt-8 w-48 h-48 bg-blue-50 rounded-full blur-3xl pointer-events-none"></div>

                  <div className="relative z-10 max-w-2xl mx-auto text-center w-full min-w-0">
                    <h2 className="text-xl sm:text-2xl font-black text-slate-800 tracking-tight mb-3">
                      Quem você vai atender agora?
                    </h2>
                    <p className="text-sm text-slate-500 font-medium mb-8">
                      Busque por um paciente existente ou inicie um novo
                      cadastro.
                    </p>

                    <div className="relative w-full min-w-0">
                      <Search className="w-6 h-6 absolute left-5 top-4 text-slate-400" />
                      <input
                        type="text"
                        value={buscaNome}
                        onChange={(e) => setBuscaNome(e.target.value)}
                        placeholder="Digite o nome completo..."
                        className="w-full pl-14 pr-6 py-4 bg-slate-50 border border-slate-200 rounded-2xl text-base font-bold focus:bg-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all text-slate-800 shadow-inner"
                      />
                    </div>
                  </div>
                </div>

                {buscaNome.length <= 2 && (
                  <div className="grid grid-cols-1 md:grid-cols-12 gap-6 animate-in fade-in zoom-in-95 w-full min-w-0">
                    <div className="md:col-span-5 w-full min-w-0">
                      <div
                        onClick={() => {
                          setIsCriandoNovo(true);
                          setTempNome("");
                        }}
                        className="h-full bg-blue-600 p-6 sm:p-8 rounded-3xl text-white shadow-lg shadow-blue-900/20 cursor-pointer hover:-translate-y-1 transition-all group relative overflow-hidden flex flex-col justify-between border border-blue-500 w-full min-w-0"
                      >
                        <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full blur-2xl -mr-10 -mt-10 transition-transform group-hover:scale-110"></div>
                        <div className="relative z-10 w-full min-w-0">
                          <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center backdrop-blur-sm mb-6 border border-white/20">
                            <UserPlus className="w-6 h-6 text-white" />
                          </div>
                          <h3 className="text-xl font-black tracking-tight mb-2 truncate">
                            Novo Cadastro
                          </h3>
                          <p className="text-sm text-blue-100 font-medium leading-relaxed">
                            O paciente ainda não possui registro? Inicie a
                            triagem clínica do zero.
                          </p>
                        </div>
                        <div className="relative z-10 mt-8 flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-blue-200 group-hover:text-white transition-colors">
                          Iniciar agora &rarr;
                        </div>
                      </div>
                    </div>

                    <div className="md:col-span-7 bg-white rounded-3xl border border-slate-200 shadow-sm p-6 sm:p-8 flex flex-col w-full min-w-0">
                      <div className="flex items-center gap-3 mb-6 border-b border-slate-50 pb-4">
                        <Clock className="w-5 h-5 text-blue-600 shrink-0" />
                        <h3 className="text-xs font-black text-slate-500 uppercase tracking-widest truncate">
                          Últimos acessos neste dispositivo
                        </h3>
                      </div>

                      <div className="flex-1 flex flex-col justify-center w-full min-w-0">
                        {(() => {
                          const pacientesRecentesIds = Array.from(
                            new Set(
                              atendimentosDb
                                .sort(
                                  (a, b) =>
                                    b.dataAtendimento - a.dataAtendimento,
                                )
                                .map((a) => a.pacienteId),
                            ),
                          ).slice(0, 4);
                          const pacientesRecentes = pacientesRecentesIds
                            .map((id) => pacientesDb.find((p) => p.id === id))
                            .filter(Boolean);

                          if (pacientesRecentes.length === 0) {
                            return (
                              <div className="text-center text-slate-400 text-sm font-medium py-8 border border-dashed border-slate-200 rounded-2xl bg-slate-50">
                                Nenhum histórico recente.
                              </div>
                            );
                          }

                          return (
                            <ul className="divide-y divide-slate-100 w-full min-w-0">
                              {pacientesRecentes.map((p) => (
                                <li
                                  key={p!.id}
                                  className="py-3 px-2 flex items-center justify-between hover:bg-slate-50 rounded-xl cursor-pointer transition-colors group w-full min-w-0"
                                  onClick={() =>
                                    setPacienteSelecionadoId(p!.id)
                                  }
                                >
                                  <div className="flex items-center gap-4 min-w-0">
                                    <div className="w-10 h-10 bg-blue-50 text-blue-600 rounded-full flex items-center justify-center font-black text-sm border border-blue-100 group-hover:bg-blue-600 group-hover:text-white transition-colors shrink-0">
                                      {p!.nome.charAt(0)}
                                    </div>
                                    <div className="min-w-0">
                                      <p className="text-sm font-bold text-slate-800 capitalize truncate">
                                        {p!.nome}
                                      </p>
                                      <p className="text-[10px] font-bold text-slate-400 mt-0.5 uppercase tracking-widest truncate">
                                        {calcularIdade(p!.dataNascimento)} anos
                                        • {p!.servico}
                                      </p>
                                    </div>
                                  </div>
                                  <span className="text-slate-300 group-hover:text-blue-600 transition-colors shrink-0 ml-2">
                                    &rarr;
                                  </span>
                                </li>
                              ))}
                            </ul>
                          );
                        })()}
                      </div>
                    </div>
                  </div>
                )}

                {buscaNome.length > 2 && (
                  <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden animate-in fade-in slide-in-from-top-4 w-full min-w-0">
                    <div className="p-4 bg-slate-50/50 border-b border-slate-100 flex justify-between items-center w-full min-w-0">
                      <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest ml-2 truncate">
                        Resultados Encontrados ({pacientesFiltrados.length})
                      </p>
                      <button
                        onClick={() => {
                          setIsCriandoNovo(true);
                          setTempNome(buscaNome);
                        }}
                        className="flex items-center gap-1.5 px-3 py-1.5 bg-blue-50 text-blue-600 rounded-lg text-[10px] font-bold uppercase tracking-widest hover:bg-blue-100 border border-blue-100 transition-colors shrink-0"
                      >
                        <Plus className="w-3.5 h-3.5" /> Novo
                      </button>
                    </div>
                    {pacientesFiltrados.length === 0 ? (
                      <div className="p-12 text-center w-full min-w-0">
                        <UserCircle className="w-12 h-12 text-slate-300 mx-auto mb-4" />
                        <p className="text-sm font-medium text-slate-500 mb-6">
                          Nenhum paciente encontrado com este nome na base de
                          dados do dispositivo.
                        </p>
                        <button
                          onClick={() => {
                            setIsCriandoNovo(true);
                            setTempNome(buscaNome);
                          }}
                          className="px-6 py-3 bg-blue-600 text-white rounded-xl text-xs font-bold uppercase tracking-widest shadow-md hover:bg-blue-700 transition-all w-full sm:w-auto"
                        >
                          Cadastrar Paciente Agora
                        </button>
                      </div>
                    ) : (
                      <ul className="divide-y divide-slate-100 max-h-[400px] overflow-y-auto w-full min-w-0">
                        {pacientesFiltrados.map((p) => (
                          <li
                            key={p.id}
                            className="p-4 flex flex-col sm:flex-row sm:items-center justify-between hover:bg-slate-50 cursor-pointer transition-colors group w-full min-w-0 gap-3"
                            onClick={() => setPacienteSelecionadoId(p.id)}
                          >
                            <div className="flex items-center gap-4 min-w-0">
                              <div className="w-10 h-10 bg-slate-100 rounded-full flex items-center justify-center font-bold text-slate-600 group-hover:bg-blue-100 group-hover:text-blue-600 transition-colors shrink-0">
                                {p.nome.charAt(0)}
                              </div>
                              <div className="min-w-0">
                                <p className="text-sm font-bold text-slate-800 capitalize truncate">
                                  {p.nome}
                                </p>
                                <p className="text-[10px] font-bold text-slate-400 mt-0.5 truncate">
                                  {calcularIdade(p.dataNascimento)} anos •{" "}
                                  {p.servico}
                                </p>
                              </div>
                            </div>
                            <button className="px-4 py-2 text-[10px] font-bold text-blue-600 bg-blue-50 border border-blue-100 rounded-lg uppercase tracking-widest group-hover:bg-blue-600 group-hover:text-white transition-colors w-full sm:w-auto shrink-0">
                              Abrir Prontuário
                            </button>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                )}
              </div>
            )}

            {pacienteSelecionado && (
              <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden flex flex-col md:flex-row w-full min-w-0">
                <div className="w-full md:w-1/3 bg-slate-50 border-r border-slate-200 p-6 sm:p-8 flex flex-col min-w-0">
                  <button
                    onClick={() => setPacienteSelecionadoId(null)}
                    className="flex items-center gap-2 text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-8 hover:text-blue-600 transition-colors w-fit"
                  >
                    <ArrowLeft className="w-4 h-4" /> Voltar à Busca
                  </button>
                  <div className="w-20 h-20 bg-white border-2 border-slate-200 rounded-full flex items-center justify-center font-black text-2xl text-slate-400 mb-4 shadow-sm shrink-0">
                    {pacienteSelecionado.nome.charAt(0).toUpperCase()}
                  </div>
                  <h2 className="text-xl font-black text-slate-800 leading-tight capitalize mb-1 truncate">
                    {pacienteSelecionado.nome}
                  </h2>
                  <p className="text-sm font-medium text-slate-500 mb-8 truncate">
                    {calcularIdade(pacienteSelecionado.dataNascimento)} anos •{" "}
                    {pacienteSelecionado.sexo}
                  </p>
                  <div className="space-y-4 mb-8 flex-1 min-w-0">
                    <div className="flex items-center gap-3 text-sm text-slate-600 font-medium min-w-0">
                      <Calendar className="w-4 h-4 text-slate-400 shrink-0" />{" "}
                      <span className="truncate">
                        {new Date(
                          pacienteSelecionado.dataNascimento,
                        ).toLocaleDateString()}
                      </span>
                    </div>
                    <div className="flex items-center gap-3 text-sm text-slate-600 font-medium min-w-0">
                      <MapPin className="w-4 h-4 text-slate-400 shrink-0" />{" "}
                      <span className="truncate">
                        {pacienteSelecionado.localidade}
                      </span>
                    </div>
                    <div className="flex items-center gap-3 text-sm text-slate-600 font-medium min-w-0">
                      <Stethoscope className="w-4 h-4 text-slate-400 shrink-0" />{" "}
                      <span className="truncate">
                        {pacienteSelecionado.servico}
                      </span>
                    </div>
                  </div>
                  <button
                    onClick={handleIniciarEvolucaoExistente}
                    className="w-full py-4 bg-blue-600 text-white font-bold text-xs uppercase tracking-widest rounded-xl hover:bg-blue-700 hover:-translate-y-0.5 shadow-lg shadow-blue-200 transition-all flex justify-center gap-2 items-center shrink-0"
                  >
                    <Plus className="w-4 h-4" /> Nova Evolução
                  </button>
                </div>

                <div className="w-full md:w-2/3 p-6 sm:p-8 bg-white min-w-0">
                  <h3 className="text-sm font-black text-slate-800 uppercase tracking-widest mb-8 flex items-center gap-2 truncate">
                    <History className="w-5 h-5 text-blue-600 shrink-0" />{" "}
                    Histórico Clínico
                  </h3>
                  {historicoPaciente.length === 0 ? (
                    <div className="p-8 text-center text-slate-400 font-medium border border-dashed border-slate-200 rounded-2xl bg-slate-50 w-full min-w-0">
                      Nenhuma evolução registrada para este paciente.
                    </div>
                  ) : (
                    <div className="space-y-6 relative before:absolute before:inset-0 before:ml-5 before:-translate-x-px md:before:mx-auto md:before:translate-x-0 before:h-full before:w-0.5 before:bg-linear-to-b before:from-transparent before:via-slate-200 before:to-transparent w-full min-w-0">
                      {historicoPaciente.map((atend) => (
                        <div
                          key={atend.id}
                          className="relative flex items-center justify-between md:justify-normal md:odd:flex-row-reverse group is-active w-full min-w-0"
                        >
                          <div className="flex items-center justify-center w-10 h-10 rounded-full border-4 border-white bg-blue-50 text-blue-600 shadow shrink-0 md:order-1 md:group-odd:-translate-x-1/2 md:group-even:translate-x-1/2 z-10">
                            <Activity className="w-4 h-4" />
                          </div>
                          <div className="w-[calc(100%-4rem)] md:w-[calc(50%-2.5rem)] p-4 rounded-2xl border border-slate-100 bg-white shadow-sm hover:border-blue-200 transition-colors min-w-0">
                            <div className="flex items-center justify-between mb-2 gap-2">
                              <span className="text-[9px] font-bold text-blue-600 uppercase tracking-widest bg-blue-50 px-2 py-0.5 rounded truncate">
                                {atend.especialidade}
                              </span>
                              <span className="text-[10px] font-bold text-slate-400 shrink-0">
                                {new Date(
                                  atend.dataAtendimento,
                                ).toLocaleDateString()}
                              </span>
                            </div>
                            <p className="text-xs font-medium text-slate-600 flex items-center gap-1.5 mt-2 truncate">
                              <UserCircle className="w-3 h-3 text-slate-400 shrink-0" />{" "}
                              Dr(a). {atend.profissionalNome}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}

            {isCriandoNovo && !pacienteSelecionado && (
              <div className="bg-white rounded-3xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-slate-100 overflow-hidden w-full min-w-0">
                <div className="bg-blue-600 px-6 sm:px-8 py-6 text-white flex items-center justify-between w-full min-w-0">
                  <div className="flex items-center gap-4 min-w-0">
                    <div className="w-12 h-12 bg-white/20 rounded-full flex items-center justify-center backdrop-blur-sm shrink-0">
                      <UserCircle className="w-6 h-6 text-white" />
                    </div>
                    <div className="min-w-0">
                      <h2 className="text-lg sm:text-xl font-black tracking-tight uppercase truncate">
                        Novo Cadastro
                      </h2>
                      <p className="text-[10px] sm:text-[11px] text-blue-200 font-bold uppercase tracking-widest mt-1 truncate">
                        Preencha os dados base
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={() => {
                      setIsCriandoNovo(false);
                      setBuscaNome("");
                    }}
                    className="text-white/70 hover:text-white text-xs font-bold uppercase tracking-widest shrink-0 ml-2"
                  >
                    Cancelar
                  </button>
                </div>
                {renderBaseForm()}
              </div>
            )}
          </div>
        )}

        {activeTab === "form" && rascunhoId && bloqueioRascunho && (
          <div className="max-w-md mx-auto mt-20 text-center animate-in fade-in zoom-in-95 w-full min-w-0">
            <div className="w-16 h-16 bg-amber-100 text-amber-600 rounded-full flex items-center justify-center mx-auto mb-6 shadow-inner">
              <Activity className="w-8 h-8" />
            </div>
            <h2 className="text-xl font-black text-slate-800 mb-2 tracking-tight px-4">
              Atendimento em Andamento
            </h2>
            <p className="text-slate-500 text-sm mb-8 font-medium px-4">
              Você possui um prontuário na sua mesa que não foi finalizado.
              Deseja retomar a triagem de onde parou ou descartar os dados?
            </p>
            <div className="flex items-center justify-center gap-4 flex-col sm:flex-row px-4 w-full">
              <button
                onClick={() => setModalDescartar(true)}
                className="w-full sm:w-auto px-6 py-3.5 bg-white text-red-600 border border-red-200 font-bold text-[11px] uppercase tracking-widest rounded-xl hover:bg-red-50 hover:border-red-300 transition-all"
              >
                Descartar
              </button>
              <button
                onClick={() => setBloqueioRascunho(false)}
                className="w-full sm:w-auto px-6 py-3.5 bg-blue-600 text-white font-bold text-[11px] uppercase tracking-widest rounded-xl hover:bg-blue-700 shadow-lg shadow-blue-200 hover:-translate-y-0.5 transition-all"
              >
                Retomar Prontuário
              </button>
            </div>
          </div>
        )}

        {/* Corta-fogo App 2: max-w-7xl, w-full e min-w-0 no contêiner principal da triagem */}
        {activeTab === "form" && rascunhoId && !bloqueioRascunho && (
          <div className="max-w-7xl mx-auto w-full min-w-0">
            {!publicoAlvo || !profissionalAtivo ? (
              <div className="p-8 text-center text-red-600 bg-red-50 border border-red-200 rounded-xl font-medium text-sm animate-in fade-in zoom-in-95 w-full min-w-0">
                <AlertTriangle className="w-8 h-8 mx-auto mb-3 text-red-500" />
                Inconsistência de dados detectada (Memória corrompida). Por
                favor, clique em "Descartar" e inicie um novo atendimento.
                <div className="mt-4">
                  <button
                    onClick={() => setModalDescartar(true)}
                    className="px-4 py-2 bg-red-600 text-white rounded-lg font-bold text-xs uppercase tracking-widest hover:bg-red-700 w-full sm:w-auto"
                  >
                    Descartar Prontuário Travado
                  </button>
                </div>
              </div>
            ) : (
              // Corta-fogo App 3: w-full e min-w-0 no GRID principal
              <div className="grid lg:grid-cols-12 gap-6 sm:gap-8 items-start w-full min-w-0">
                <aside className="lg:col-span-4 lg:sticky lg:top-28 animate-in slide-in-from-left-8 w-full min-w-0">
                  <div className="bg-linear-to-br from-blue-600 to-blue-800 rounded-3xl p-6 sm:p-8 text-white shadow-xl shadow-blue-900/20 relative overflow-hidden w-full box-border">
                    <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full blur-2xl -mr-10 -mt-10 pointer-events-none"></div>
                    {!editMode ? (
                      <div className="relative z-10 w-full min-w-0">
                        <div className="flex items-center gap-4 mb-6 min-w-0">
                          <div className="w-14 h-14 bg-white/20 rounded-full flex items-center justify-center text-xl font-black shadow-inner border border-white/30 backdrop-blur-sm shrink-0">
                            {nome.charAt(0).toUpperCase()}
                          </div>
                          <div className="min-w-0">
                            <h2 className="text-lg font-bold tracking-tight capitalize truncate">
                              {nome}
                            </h2>
                            <p className="text-[10px] font-medium text-blue-200 uppercase tracking-widest mt-1 truncate">
                              ID: #{rascunhoId.split("-")[0]}
                            </p>
                          </div>
                        </div>
                        <div className="space-y-4 mb-8 w-full min-w-0">
                          <div className="w-full min-w-0">
                            <p className="text-[9px] font-bold text-blue-300 uppercase tracking-widest mb-1 truncate">
                              Idade e Perfil
                            </p>
                            <p className="text-sm font-semibold flex items-center gap-2 truncate">
                              {calcularIdade(dataNascimento)} anos{" "}
                              <span className="w-1 h-1 bg-blue-400 rounded-full shrink-0"></span>{" "}
                              {publicoAlvo === "crianca"
                                ? "Pediatria"
                                : "Adulto"}
                            </p>
                          </div>
                        </div>
                        <button
                          onClick={() => setEditMode(true)}
                          className="w-full flex items-center justify-center gap-2 px-6 py-3 bg-white/10 hover:bg-white/20 text-white text-[11px] font-bold rounded-xl uppercase tracking-widest border border-white/20 transition-all backdrop-blur-sm truncate"
                        >
                          <Edit3 className="w-3.5 h-3.5 shrink-0" /> Editar
                          Dados Base
                        </button>
                      </div>
                    ) : (
                      <div className="relative z-10 bg-white text-slate-800 -m-6 sm:-m-8 p-6 rounded-3xl shadow-2xl w-[calc(100%+3rem)] sm:w-[calc(100%+4rem)] box-border">
                        <h3 className="text-sm font-black mb-4 flex items-center gap-2 uppercase tracking-widest truncate">
                          <UserCircle className="w-4 h-4 text-blue-600 shrink-0" />{" "}
                          Editar Perfil
                        </h3>
                        {renderBaseForm(true)}
                      </div>
                    )}
                  </div>
                </aside>
                {/* Corta-fogo App 4: w-full e min-w-0 no MAIN que segura o FormEngine */}
                <main className="lg:col-span-8 animate-in slide-in-from-right-8 w-full min-w-0 flex flex-col">
                  <FormEngine
                    key={`${publicoAlvo}-${profissionalAtivo.especialidade}`}
                    specialty={profissionalAtivo.especialidade}
                    targetAudience={
                      publicoAlvo === "crianca" ? "child" : "adult"
                    }
                    onSubmit={handleFormSubmit}
                  />
                </main>
              </div>
            )}
          </div>
        )}

        {activeTab === "queue" && (
          <div className="max-w-7xl mx-auto animate-in fade-in slide-in-from-bottom-4 w-full min-w-0">
            <SyncQueue onEditStarted={() => setActiveTab("form")} />
          </div>
        )}

        <InstallPrompt />

        <ResponsiveModal
          isOpen={modalDescartar}
          onClose={() => setModalDescartar(false)}
          title="Descartar Rascunho"
          description="Tem certeza que deseja descartar este rascunho de atendimento? Todos os dados clínicos preenchidos na sessão atual serão perdidos."
          icon={<AlertTriangle className="w-5 h-5" />}
          variant="danger"
          footer={
            <>
              <button
                type="button"
                onClick={() => setModalDescartar(false)}
                className="w-full sm:w-auto px-6 py-3 rounded-xl font-bold text-xs uppercase tracking-widest text-slate-600 bg-white border border-slate-200 hover:bg-slate-50 transition-colors"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={confirmarDescarte}
                className="w-full sm:w-auto px-6 py-3 rounded-xl font-bold text-xs uppercase tracking-widest text-white bg-red-600 shadow-lg shadow-red-200 hover:bg-red-700 transition-colors"
              >
                Sim, Descartar
              </button>
            </>
          }
        />
      </main>
    </div>
  );
}
