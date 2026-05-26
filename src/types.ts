// src/types.ts

// ==========================================
// DOMÍNIO DO BANCO DE DADOS (DEXIE)
// ==========================================
export type StatusSincronizacao =
  | "PENDENTE"
  | "SINCRONIZANDO"
  | "ERRO"
  | "SINCRONIZADO";
export type Especialidade =
  | "Assistência Social"
  | "Enfermagem"
  | "Medicina"
  | "Odontologia"
  | "Nutrição"
  | "Psicologia"
  | "Farmácia";
export type PublicoAlvo = "adulto" | "crianca";

// NOVAS ENTIDADES DE GOVERNANÇA
export interface Expedicao {
  id: string; // Ex: MAD-2026
  nome: string; // Ex: Expedição Madagascar 2026
}

export interface Voluntario {
  id: string;
  nome: string;
  email: string;
  especialidade: Especialidade;
}

export interface PacienteBase {
  id: string;
  expedicaoId: string;
  nome: string;
  dataNascimento: string;
  sexo: string;
  servico: string;
  localidade: string;
  criadoEm?: number;
}

export interface Atendimento {
  id: string;
  expedicaoId: string; // <-- Trava de Isolamento
  pacienteId: string;
  especialidade: Especialidade;
  publicoAlvo: PublicoAlvo;
  dataAtendimento: number;
  statusSync: StatusSincronizacao;
  payload: Record<string, any>;
  profissionalId?: string;
  profissionalNome?: string;
}

export interface Rascunho {
  id: string;
  expedicaoId: string; // <-- Trava de Isolamento
  pacienteId: string;
  especialidade: Especialidade;
  publicoAlvo: PublicoAlvo;
  ultimaModificacao: number;
  dadosParciais: Record<string, any>;
  payload?: Record<string, any>;
}

// ==========================================
// DOMÍNIO DA INTERFACE (MOTOR DE FORMULÁRIOS)
// ==========================================
export type TargetAudience = "adult" | "child" | "both";
export type FieldType =
  | "text"
  | "number"
  | "textarea"
  | "select"
  | "radio"
  | "checkbox";

export interface FormFieldSchema {
  id: string;
  label: string;
  type: FieldType;
  options?: string[];
  required: boolean;
  specialty: Especialidade;
  targetAudience: TargetAudience;
}
