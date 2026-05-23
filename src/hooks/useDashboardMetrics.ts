import { useMemo } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '../db/database';

export function useDashboardMetrics(tabAtiva: 'crianca' | 'adulto') {
    const atendimentos = useLiveQuery(() => db.atendimentos.toArray()) || [];

    return useMemo(() => {
        const atendimentosFiltrados = atendimentos.filter(a => a.publicoAlvo === tabAtiva);
        const totalAmostra = new Set(atendimentosFiltrados.map(a => a.pacienteId)).size;

        // Agregador universal para todos os indicadores
        const counts: Record<string, Record<string, number>> = {};

        // Função inteligente que conta arrays ou strings únicas, ignorando nulos e "Nenhum"
        const increment = (key: string, value: any) => {
            if (!value || value === 'Nenhum' || value === 'Nenhuma') return;
            if (!counts[key]) counts[key] = {};

            if (Array.isArray(value)) {
                value.forEach(v => {
                    if (v !== 'Nenhum' && v !== 'Nenhuma' && v !== 'Outro') {
                        counts[key][v] = (counts[key][v] || 0) + 1;
                    }
                });
            } else {
                counts[key][value] = (counts[key][value] || 0) + 1;
            }
        };

        // Varredura de alta performance (1 loop apenas)
        atendimentosFiltrados.forEach(atendimento => {
            const p = atendimento.payload || {};
            const esp = atendimento.especialidade;

            if (esp === 'Assistência Social') {
                increment('moradia', p.as_tipo_moradia);
                increment('faltaComida', p.as_falta_comida);
                increment('beneficio', p.as_beneficio);
                increment('aguaFonte', p.as_agua_fonte);

                if (tabAtiva === 'crianca') {
                    increment('pessoasResidencia', p.as_qtd_pessoas);
                    increment('aguaTratada', p.as_agua_tratada);
                    increment('escola', p.as_escola);
                } else {
                    increment('projetoSocial', p.as_participa_projeto);
                    increment('saneamento', p.as_banheiro);
                    increment('economica', p.as_sit_economica);
                    increment('trabalho', p.as_sit_trabalho);
                    increment('vulnerabilidades', p.as_vulnerabilidades);
                }
            }

            if (esp === 'Enfermagem') {
                if (tabAtiva === 'crianca') increment('vacina', p.enf_sit_vacinal);
                if (tabAtiva === 'adulto') increment('pregressa', p.enf_hist_pregressa);
            }

            if (esp === 'Medicina') {
                increment('hipoteses', p.med_hipotese);
                increment('medicacoes', p.med_conduta_meds);
            }

            if (esp === 'Odontologia' && tabAtiva === 'crianca') {
                increment('fluor', p.odo_aplicacao_fluor);
            }

            if (esp === 'Nutrição' && tabAtiva === 'crianca') {
                increment('nutricao', p.nutri_avaliacao);
                increment('antropometria', p.nutri_ped_peso_idade);
            }
        });

        // Formata o dicionário em um Array amigável para o Recharts, já ordenado.
        const format = (key: string, limit?: number) => {
            const data = Object.entries(counts[key] || {}).map(([name, value]) => ({ name, value }));
            data.sort((a, b) => b.value - a.value);
            return limit ? data.slice(0, limit) : data;
        };

        return {
            totalAmostra,
            data: {
                moradia: format('moradia'),
                faltaComida: format('faltaComida'),
                beneficio: format('beneficio'),
                aguaFonte: format('aguaFonte'),
                hipoteses: format('hipoteses', 5),
                medicacoes: format('medicacoes', 5),
                // Específicos Criança
                pessoasResidencia: format('pessoasResidencia'),
                aguaTratada: format('aguaTratada'),
                escola: format('escola'),
                vacina: format('vacina'),
                fluor: format('fluor'),
                nutricao: format('nutricao'),
                antropometria: format('antropometria'),
                // Específicos Adulto
                projetoSocial: format('projetoSocial'),
                saneamento: format('saneamento'),
                economica: format('economica'),
                trabalho: format('trabalho'),
                vulnerabilidades: format('vulnerabilidades', 5),
                pregressa: format('pregressa', 5),
            }
        };
    }, [atendimentos, tabAtiva]);
}