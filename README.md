# Shalom Prontuário Remoto: PWA de Atendimento de Saúde em Áreas Remotas

O Shalom Prontuário Remoto é uma aplicação web progressiva (PWA) projetada sob o paradigma **Local-First**. O objetivo do sistema é permitir que profissionais da saúde (Assistência Social, Enfermagem, Medicina, Odontologia, Nutrição e Psicologia) realizem registros clínicos completos durante expedições em áreas remotas, sem qualquer dependência de conexão com a internet.

## Autoria e Engenharia

Este projeto foi arquitetado e desenvolvido por **Rodrigo Peixoto**.
Atuando na interseção entre design estratégico e engenharia de software (Design Engineering), a solução prioriza a resiliência de dados em campo, a baixa carga cognitiva para os profissionais de saúde e a escalabilidade através de um motor de formulários dinâmico.

## Arquitetura Técnica

A aplicação foi construída para operar primariamente offline, acumulando os atendimentos no armazenamento do próprio dispositivo e sincronizando com o servidor central apenas quando uma rede confiável for detectada.

### Stack Tecnológico

- **Framework:** React 19 configurado via Vite.
- **Linguagem:** TypeScript para tipagem estrita e segurança em tempo de compilação.
- **Estilização:** Tailwind CSS v4.
- **Persistência Local:** Dexie.js atuando como wrapper reativo para o IndexedDB do navegador.
- **Backend as a Service:** Supabase (PostgreSQL, Autenticação e APIs REST).
- **Gerenciamento de Estado:** Zustand para controle global e salvamento automático (auto-save) de rascunhos.
- **Controle de Formulários:** React Hook Form integrado a um renderizador de JSON Schema.
- **PWA:** vite-plugin-pwa para geração de Service Workers e manifestos web.

### Princípios de Design e Funcionalidades Core

- **Motor de Regras Clínicas:** As interfaces de coleta são geradas dinamicamente com base na especialidade selecionada, evitando o carregamento de componentes desnecessários na memória do dispositivo móvel.
- **Fila de Sincronização (Outbox Pattern):** Os atendimentos concluídos são empacotados em payloads JSON e isolados em uma fila de espera segura no banco local.
- **Ciclo de Vida do Turno:** Controle estrito de sessão para evitar vazamento de dados de pacientes entre diferentes profissionais que compartilham o mesmo dispositivo.
- **Zero-State Inteligente:** Motor de busca local (autocomplete) integrado à criação de novos pacientes para reduzir o atrito na entrada de dados.

---

## Executando o Projeto Localmente

**Pré-requisitos:** Node.js (versão 18 ou superior) instalado no ambiente.

1. Instale as dependências do projeto:
   npm install
