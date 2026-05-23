import Dexie, { Table } from 'dexie';
import type { Atendimento, PacienteBase, Rascunho, Voluntario, Expedicao } from '../types';

// Tipagem da nova tabela de Ações Coletivas
// (Se preferir, pode mover esta interface para o seu arquivo types.ts depois)
export interface AcaoColetiva {
    id: string;
    expedicaoId: string;
    profissionalId: string;
    tema: string;
    publico: string;
    quantidadeParticipantes: number;
    observacoes: string;
    dataRegistro: number;
    statusSync: 'PENDENTE' | 'SINCRONIZADO';
}

export class PacisDatabase extends Dexie {
    pacientes!: Table<PacienteBase>;
    atendimentos!: Table<Atendimento>;
    rascunhos!: Table<Rascunho>;
    voluntarios!: Table<Voluntario>;
    configuracao!: Table<Expedicao>;

    // NOVA TABELA
    acoes_coletivas!: Table<AcaoColetiva>;

    constructor() {
        super('PacisDB');

        // Versão 2: Adição de governança, multitenancy e autenticação
        this.version(2).stores({
            pacientes: 'id, expedicaoId, criadoEm',
            atendimentos: 'id, pacienteId, expedicaoId, statusSync, dataAtendimento',
            rascunhos: 'id, pacienteId, expedicaoId, ultimaModificacao',
            voluntarios: 'email, id, especialidade',
            configuracao: 'id'
        });

        // Versão 3: Adição do módulo de Ações Coletivas (Indicador 2)
        this.version(3).stores({
            pacientes: 'id, expedicaoId, criadoEm',
            atendimentos: 'id, pacienteId, expedicaoId, statusSync, dataAtendimento',
            rascunhos: 'id, pacienteId, expedicaoId, ultimaModificacao',
            voluntarios: 'email, id, especialidade',
            configuracao: 'id',
            // Indexamos 'id', 'expedicaoId' e 'statusSync' para buscas rápidas na tela e fila de sincronização
            acoes_coletivas: 'id, expedicaoId, statusSync'
        });
    }
}

export const db = new PacisDatabase();