import { create } from "zustand";
import { db } from "./db/database";
import { supabase } from "./lib/supabase";
import type {
  Especialidade,
  PublicoAlvo,
  Expedicao,
  Voluntario,
} from "./types";

const generateUUID = () => {
  if (typeof crypto !== "undefined" && crypto.randomUUID) {
    return crypto.randomUUID();
  }
  return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, function (c) {
    const r = (Math.random() * 16) | 0,
      v = c == "x" ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
};

interface PacisState {
  // GOVERNANÇA
  expedicaoAtiva: Expedicao | null;
  profissionalAtivo: Voluntario | null;

  carregarConfiguracaoLocal: () => Promise<void>;
  loginComEmail: (email: string) => Promise<boolean>;
  logoutProfissional: () => void;
  receberDaNuvem: () => Promise<{
    novosPacientes: number;
    novosAtendimentos: number;
  }>;
  transmitirParaNuvem: () => Promise<{ enviados: number }>;

  // ESTADO DO ATENDIMENTO
  rascunhoId: string | null;
  pacienteId: string | null;
  nome: string;
  dataNascimento: string;
  sexo: string;
  servico: string;
  localidade: string;
  publicoAlvo: PublicoAlvo | "";
  especialidade: Especialidade | "";
  formData: Record<string, any>;

  iniciarAtendimento: (dadosBasicos: {
    id?: string;
    nome: string;
    dataNascimento: string;
    sexo: string;
    servico: string;
    localidade: string;
    publicoAlvo: PublicoAlvo;
  }) => Promise<void>;
  atualizarDadosBasicos: (dadosBasicos: {
    id?: string;
    nome: string;
    dataNascimento: string;
    sexo: string;
    servico: string;
    localidade: string;
    publicoAlvo: PublicoAlvo;
  }) => Promise<void>;
  atualizarFormData: (dadosParciais: Record<string, any>) => Promise<void>;
  finalizarAtendimento: () => Promise<void>;
  descartarRascunho: () => Promise<void>;
  carregarRascunhoAtivo: () => Promise<boolean>;
  editarAtendimento: (id: string) => Promise<void>;
}

export const usePacisStore = create<PacisState>((set, get) => ({
  expedicaoAtiva: null,
  profissionalAtivo: null,

  // Lê o IndexedDB para ver se o dispositivo já foi configurado para uma expedição
  carregarConfiguracaoLocal: async () => {
    const config = await db.configuracao.toArray();
    if (config.length > 0) {
      set({ expedicaoAtiva: config[0] });
    }
  },

  // O Login agora é uma validação no banco de dados local
  loginComEmail: async (emailDigitado: string) => {
    const emailNormalizado = emailDigitado.trim().toLowerCase();
    const voluntarioEncontrado = await db.voluntarios.get(emailNormalizado);

    if (voluntarioEncontrado) {
      set({ profissionalAtivo: voluntarioEncontrado });
      return true;
    }
    return false; // E-mail não autorizado
  },

  logoutProfissional: () => set({ profissionalAtivo: null }),

  // Pull (descida) de pacientes e atendimentos do Servidor Central para o
  // dispositivo local. Merge conservador: não sobrescreve dados locais.
  receberDaNuvem: async () => {
    const { expedicaoAtiva } = get();
    let expedicaoId = expedicaoAtiva?.id;
    if (!expedicaoId) {
      const config = await db.configuracao.toArray();
      if (config.length === 0)
        throw new Error("Dispositivo sem expedição configurada");
      expedicaoId = config[0].id;
    }

    // 1) PACIENTES — insere apenas os ausentes (preserva servico/localidade locais)
    const { data: pacientesRemotos, error: pacError } = await supabase
      .from("pacientes")
      .select("id, expedicao_id, nome, data_nascimento, sexo, criado_em")
      .eq("expedicao_id", expedicaoId);
    if (pacError) throw pacError;

    let novosPacientes = 0;
    if (pacientesRemotos && pacientesRemotos.length > 0) {
      const locais = await db.pacientes.toArray();
      const idsLocais = new Set(locais.map((p) => p.id));
      const aInserir = pacientesRemotos
        .filter((p) => !idsLocais.has(p.id))
        .map((p) => ({
          id: p.id,
          expedicaoId: p.expedicao_id,
          nome: p.nome,
          dataNascimento: p.data_nascimento ?? "",
          sexo: p.sexo ?? "",
          servico: "",
          localidade: "",
          criadoEm: p.criado_em != null ? Number(p.criado_em) : undefined,
        }));
      if (aInserir.length > 0) await db.pacientes.bulkPut(aInserir);
      novosPacientes = aInserir.length;
    }

    // 2) ATENDIMENTOS — preserva edições locais ainda PENDENTES
    const { data: atendimentosRemotos, error: atError } = await supabase
      .from("atendimentos")
      .select("*")
      .eq("expedicao_id", expedicaoId);
    if (atError) throw atError;

    let novosAtendimentos = 0;
    if (atendimentosRemotos && atendimentosRemotos.length > 0) {
      const locais = await db.atendimentos.toArray();
      const mapaLocal = new Map(locais.map((a) => [a.id, a]));
      const aInserir = atendimentosRemotos
        .filter((a) => {
          const local = mapaLocal.get(a.id);
          return !local || local.statusSync !== "PENDENTE";
        })
        .map((a) => ({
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
        }));
      if (aInserir.length > 0) await db.atendimentos.bulkPut(aInserir);
      novosAtendimentos = aInserir.length;
    }

    return { novosPacientes, novosAtendimentos };
  },

  // Push (subida) de toda a base local para o Servidor Central. Idempotente
  // (upsert por id); marca os atendimentos enviados como SINCRONIZADO.
  transmitirParaNuvem: async () => {
    const configuracao = await db.configuracao.toArray();
    const voluntarios = await db.voluntarios.toArray();
    const pacientes = await db.pacientes.toArray();
    const todosAtendimentos = await db.atendimentos.toArray();

    if (configuracao.length > 0) {
      const { error } = await supabase
        .from("expedicoes")
        .upsert({ id: configuracao[0].id, nome: configuracao[0].nome });
      if (error) throw error;
    }

    if (voluntarios.length > 0) {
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

    let enviados = 0;
    if (todosAtendimentos.length > 0) {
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

      enviados = todosAtendimentos.filter(
        (a) => a.statusSync === "PENDENTE",
      ).length;

      await Promise.all(
        todosAtendimentos.map((a) =>
          db.atendimentos.update(a.id, { statusSync: "SINCRONIZADO" }),
        ),
      );
    }

    return { enviados };
  },

  rascunhoId: null,
  pacienteId: null,
  nome: "",
  dataNascimento: "",
  sexo: "",
  servico: "",
  localidade: "",
  publicoAlvo: "",
  especialidade: "",
  formData: {},

  iniciarAtendimento: async (dadosBasicos) => {
    const { profissionalAtivo, expedicaoAtiva } = get();
    if (!profissionalAtivo) throw new Error("Profissional não autenticado");
    if (!expedicaoAtiva)
      throw new Error("Dispositivo sem expedição configurada");

    // Recebe o ID determinístico do frontend ou gera fallback
    const pacienteId = dadosBasicos.id || generateUUID();
    const rascunhoId = generateUUID();

    set({
      ...dadosBasicos,
      pacienteId,
      rascunhoId,
      especialidade: profissionalAtivo.especialidade,
      formData: {},
    });

    await db.pacientes.put({
      id: pacienteId,
      expedicaoId: expedicaoAtiva.id, // <-- Carimbo de Madagascar/Calcutá
      nome: dadosBasicos.nome,
      dataNascimento: dadosBasicos.dataNascimento,
      sexo: dadosBasicos.sexo,
      servico: dadosBasicos.servico,
      localidade: dadosBasicos.localidade,
      criadoEm: Date.now(),
    });

    await db.rascunhos.put({
      id: rascunhoId,
      expedicaoId: expedicaoAtiva.id,
      pacienteId,
      especialidade: profissionalAtivo.especialidade,
      publicoAlvo: dadosBasicos.publicoAlvo,
      ultimaModificacao: Date.now(),
      dadosParciais: {},
    });
  },

  atualizarDadosBasicos: async (novosDados) => {
    const { rascunhoId, pacienteId, profissionalAtivo } = get();
    if (!rascunhoId || !pacienteId || !profissionalAtivo) return;

    set({ ...novosDados });

    await db.pacientes.update(pacienteId, {
      nome: novosDados.nome,
      dataNascimento: novosDados.dataNascimento,
      sexo: novosDados.sexo,
      servico: novosDados.servico,
      localidade: novosDados.localidade,
    });

    await db.rascunhos.update(rascunhoId, {
      publicoAlvo: novosDados.publicoAlvo,
      ultimaModificacao: Date.now(),
    });
  },

  editarAtendimento: async (atendimentoId) => {
    const atendimento = await db.atendimentos.get(atendimentoId);
    if (!atendimento) return;

    const paciente = await db.pacientes.get(atendimento.pacienteId);
    if (!paciente) return;

    set({
      rascunhoId: atendimento.id,
      pacienteId: atendimento.pacienteId,
      nome: paciente.nome,
      dataNascimento: paciente.dataNascimento,
      sexo: paciente.sexo,
      servico: paciente.servico || "",
      localidade: paciente.localidade || "",
      publicoAlvo: atendimento.publicoAlvo,
      especialidade: atendimento.especialidade,
      formData: atendimento.payload,
    });
  },

  atualizarFormData: async (dadosParciais) => {
    const { rascunhoId, formData } = get();
    if (!rascunhoId) return;

    const novoFormData = { ...formData, ...dadosParciais };
    set({ formData: novoFormData });

    await db.rascunhos.update(rascunhoId, {
      dadosParciais: novoFormData,
      ultimaModificacao: Date.now(),
    });
  },

  finalizarAtendimento: async () => {
    const state = get();
    if (
      !state.pacienteId ||
      !state.especialidade ||
      !state.publicoAlvo ||
      !state.profissionalAtivo ||
      !state.expedicaoAtiva
    ) {
      throw new Error("Dados obrigatórios ausentes");
    }

    const atendimentoId = state.rascunhoId || generateUUID();
    await db.atendimentos.put({
      id: atendimentoId,
      expedicaoId: state.expedicaoAtiva.id, // <-- Carimbo
      pacienteId: state.pacienteId,
      especialidade: state.especialidade,
      publicoAlvo: state.publicoAlvo,
      dataAtendimento: Date.now(),
      statusSync: "PENDENTE",
      payload: state.formData,
      profissionalId: state.profissionalAtivo.id,
      profissionalNome: state.profissionalAtivo.nome,
    });

    if (state.rascunhoId) {
      await db.rascunhos.delete(state.rascunhoId);
    }

    set({
      rascunhoId: null,
      pacienteId: null,
      nome: "",
      dataNascimento: "",
      sexo: "",
      servico: "",
      localidade: "",
      publicoAlvo: "",
      especialidade: "",
      formData: {},
    });
  },

  descartarRascunho: async () => {
    const { rascunhoId } = get();
    if (rascunhoId) {
      await db.rascunhos.delete(rascunhoId);
    }
    set({
      rascunhoId: null,
      pacienteId: null,
      nome: "",
      dataNascimento: "",
      sexo: "",
      servico: "",
      localidade: "",
      publicoAlvo: "",
      especialidade: "",
      formData: {},
    });
  },

  carregarRascunhoAtivo: async () => {
    const rascunho = await db.rascunhos
      .orderBy("ultimaModificacao")
      .reverse()
      .first();
    if (rascunho) {
      const paciente = await db.pacientes.get(rascunho.pacienteId);
      if (paciente) {
        set({
          rascunhoId: rascunho.id,
          pacienteId: rascunho.pacienteId,
          nome: paciente.nome,
          dataNascimento: paciente.dataNascimento,
          sexo: paciente.sexo,
          servico: paciente.servico || "",
          localidade: paciente.localidade || "",
          publicoAlvo: rascunho.publicoAlvo,
          especialidade: rascunho.especialidade,
          formData: rascunho.dadosParciais,
        });
        return true;
      }
    }
    return false;
  },
}));
