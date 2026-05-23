import { create } from 'zustand';
import { db } from './db/database';
import type { Especialidade, PublicoAlvo, Expedicao, Voluntario } from './types';

const generateUUID = () => {
    if (typeof crypto !== 'undefined' && crypto.randomUUID) {
        return crypto.randomUUID();
    }
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function (c) {
        const r = Math.random() * 16 | 0, v = c == 'x' ? r : (r & 0x3 | 0x8);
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

    // ESTADO DO ATENDIMENTO
    rascunhoId: string | null;
    pacienteId: string | null;
    nome: string;
    dataNascimento: string;
    sexo: string;
    servico: string;
    localidade: string;
    publicoAlvo: PublicoAlvo | '';
    especialidade: Especialidade | '';
    formData: Record<string, any>;

    iniciarAtendimento: (dadosBasicos: { id?: string; nome: string; dataNascimento: string; sexo: string; servico: string; localidade: string; publicoAlvo: PublicoAlvo }) => Promise<void>;
    atualizarDadosBasicos: (dadosBasicos: { id?: string; nome: string; dataNascimento: string; sexo: string; servico: string; localidade: string; publicoAlvo: PublicoAlvo }) => Promise<void>;
    atualizarFormData: (dadosParciais: Record<string, any>) => Promise<void>;
    finalizarAtendimento: () => Promise<void>;
    descartarRascunho: () => Promise<void>;
    carregarRascunhoAtivo: () => Promise<boolean>;
    editarAtendimento: (id: string) => Promise<void>;
}

export const usePacisStore = create<PacisState>((set, get) => ({
    expedicaoAtiva: null,
    profissionalAtivo: null,

    // Lê o IndexedDB para ver se o tablet já foi configurado para uma expedição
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

    rascunhoId: null,
    pacienteId: null,
    nome: '',
    dataNascimento: '',
    sexo: '',
    servico: '',
    localidade: '',
    publicoAlvo: '',
    especialidade: '',
    formData: {},

    iniciarAtendimento: async (dadosBasicos) => {
        const { profissionalAtivo, expedicaoAtiva } = get();
        if (!profissionalAtivo) throw new Error("Profissional não autenticado");
        if (!expedicaoAtiva) throw new Error("Tablet sem expedição configurada");

        // Recebe o ID determinístico do frontend ou gera fallback
        const pacienteId = dadosBasicos.id || generateUUID();
        const rascunhoId = generateUUID();

        set({
            ...dadosBasicos,
            pacienteId,
            rascunhoId,
            especialidade: profissionalAtivo.especialidade,
            formData: {}
        });

        await db.pacientes.put({
            id: pacienteId,
            expedicaoId: expedicaoAtiva.id, // <-- Carimbo de Madagascar/Calcutá
            nome: dadosBasicos.nome,
            dataNascimento: dadosBasicos.dataNascimento,
            sexo: dadosBasicos.sexo,
            servico: dadosBasicos.servico,
            localidade: dadosBasicos.localidade,
            criadoEm: Date.now()
        });

        await db.rascunhos.put({
            id: rascunhoId,
            expedicaoId: expedicaoAtiva.id,
            pacienteId,
            especialidade: profissionalAtivo.especialidade,
            publicoAlvo: dadosBasicos.publicoAlvo,
            ultimaModificacao: Date.now(),
            dadosParciais: {}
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
            localidade: novosDados.localidade
        });

        await db.rascunhos.update(rascunhoId, {
            publicoAlvo: novosDados.publicoAlvo,
            ultimaModificacao: Date.now()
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
            servico: paciente.servico || '',
            localidade: paciente.localidade || '',
            publicoAlvo: atendimento.publicoAlvo,
            especialidade: atendimento.especialidade,
            formData: atendimento.payload
        });
    },

    atualizarFormData: async (dadosParciais) => {
        const { rascunhoId, formData } = get();
        if (!rascunhoId) return;

        const novoFormData = { ...formData, ...dadosParciais };
        set({ formData: novoFormData });

        await db.rascunhos.update(rascunhoId, {
            dadosParciais: novoFormData,
            ultimaModificacao: Date.now()
        });
    },

    finalizarAtendimento: async () => {
        const state = get();
        if (!state.pacienteId || !state.especialidade || !state.publicoAlvo || !state.profissionalAtivo || !state.expedicaoAtiva) {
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
            statusSync: 'PENDENTE',
            payload: state.formData,
            profissionalId: state.profissionalAtivo.id,
            profissionalNome: state.profissionalAtivo.nome
        });

        if (state.rascunhoId) {
            await db.rascunhos.delete(state.rascunhoId);
        }

        set({ rascunhoId: null, pacienteId: null, nome: '', dataNascimento: '', sexo: '', servico: '', localidade: '', publicoAlvo: '', especialidade: '', formData: {} });
    },

    descartarRascunho: async () => {
        const { rascunhoId } = get();
        if (rascunhoId) {
            await db.rascunhos.delete(rascunhoId);
        }
        set({ rascunhoId: null, pacienteId: null, nome: '', dataNascimento: '', sexo: '', servico: '', localidade: '', publicoAlvo: '', especialidade: '', formData: {} });
    },

    carregarRascunhoAtivo: async () => {
        const rascunho = await db.rascunhos.orderBy('ultimaModificacao').reverse().first();
        if (rascunho) {
            const paciente = await db.pacientes.get(rascunho.pacienteId);
            if (paciente) {
                set({
                    rascunhoId: rascunho.id,
                    pacienteId: rascunho.pacienteId,
                    nome: paciente.nome,
                    dataNascimento: paciente.dataNascimento,
                    sexo: paciente.sexo,
                    servico: paciente.servico || '',
                    localidade: paciente.localidade || '',
                    publicoAlvo: rascunho.publicoAlvo,
                    especialidade: rascunho.especialidade,
                    formData: rascunho.dadosParciais
                });
                return true;
            }
        }
        return false;
    }
}));