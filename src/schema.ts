import type { FormFieldSchema } from './types';

export const formSchema: FormFieldSchema[] = [
  // ==========================================
  // 2. ASSISTÊNCIA SOCIAL
  // ==========================================
  { id: 'as_participa_projeto', label: 'Participa do projeto/programa social?', type: 'radio', options: ['Sim', 'Não'], required: true, specialty: 'Assistência Social', targetAudience: 'adult' },
  { id: 'as_endereco', label: 'Endereço / Referência', type: 'text', required: true, specialty: 'Assistência Social', targetAudience: 'both' },
  { id: 'as_bairro', label: 'Bairro / Comunidade', type: 'text', required: true, specialty: 'Assistência Social', targetAudience: 'both' },
  { id: 'as_cidade', label: 'Cidade', type: 'text', required: true, specialty: 'Assistência Social', targetAudience: 'both' },

  { id: 'as_tipo_moradia', label: 'Tipo de moradia', type: 'select', options: ['Alvenaria', 'Madeira', 'Taipa', 'Improvisada', 'Abrigo', 'Situação de rua', 'Outro'], required: true, specialty: 'Assistência Social', targetAudience: 'both' },
  { id: 'as_situacao_moradia', label: 'Situação da moradia', type: 'select', options: ['Própria', 'Alugada', 'Cedida', 'Ocupação', 'Situação de rua', 'Não informado'], required: true, specialty: 'Assistência Social', targetAudience: 'both' },
  { id: 'as_qtd_pessoas', label: 'Quantidade de pessoas na residência', type: 'select', options: ['Mora sozinho', '1 a 2', '3 a 4', '5 a 6', '7 ou mais'], required: true, specialty: 'Assistência Social', targetAudience: 'both' },
  { id: 'as_qtd_comodos', label: 'Quantidade de cômodos', type: 'select', options: ['1', '2', '3', '4', '5 ou mais'], required: true, specialty: 'Assistência Social', targetAudience: 'both' },

  { id: 'as_irmaos', label: 'Possui irmãos?', type: 'select', options: ['Não', 'Sim, 1', 'Sim, 2', 'Sim, 3 ou mais'], required: true, specialty: 'Assistência Social', targetAudience: 'child' },
  { id: 'as_escola', label: 'Frequenta escola/creche?', type: 'select', options: ['Sim', 'Não', 'Aguardando vaga', 'Não se aplica'], required: true, specialty: 'Assistência Social', targetAudience: 'child' },

  { id: 'as_agua_fonte', label: 'Fonte principal da água', type: 'select', options: ['Rede pública', 'Poço', 'Cisterna', 'Rio/Igarapé', 'Água mineral', 'Outra'], required: true, specialty: 'Assistência Social', targetAudience: 'both' },
  { id: 'as_agua_tratada', label: 'Água consumida é tratada/filtrada?', type: 'radio', options: ['Sim', 'Não', 'Às vezes'], required: true, specialty: 'Assistência Social', targetAudience: 'both' },
  { id: 'as_banheiro', label: 'Existe banheiro/saneamento na residência?', type: 'radio', options: ['Sim, interno', 'Sim, externo', 'Não', 'Parcial'], required: true, specialty: 'Assistência Social', targetAudience: 'both' },
  { id: 'as_esgoto', label: 'Destino do esgoto', type: 'select', options: ['Rede pública', 'Fossa', 'Céu aberto', 'Outro'], required: true, specialty: 'Assistência Social', targetAudience: 'both' },

  { id: 'as_sit_trabalho', label: 'Situação de trabalho', type: 'select', options: ['Formal', 'Informal', 'Autônomo', 'Desempregado', 'Afastado', 'Aposentado'], required: true, specialty: 'Assistência Social', targetAudience: 'adult' },
  { id: 'as_sit_economica', label: 'Situação econômica', type: 'select', options: ['Sem renda', 'Até 1 salário mínimo', '1 a 2 salários', 'Mais de 2 salários'], required: true, specialty: 'Assistência Social', targetAudience: 'adult' },
  { id: 'as_beneficio', label: 'Família recebe benefício social?', type: 'radio', options: ['Sim', 'Não', 'Não sabe'], required: true, specialty: 'Assistência Social', targetAudience: 'both' },
  { id: 'as_falta_comida', label: 'Em algum momento falta comida em casa?', type: 'select', options: ['Nunca', 'Às vezes', 'Frequentemente', 'Sempre'], required: true, specialty: 'Assistência Social', targetAudience: 'both' },

  { id: 'as_vulnerabilidades', label: 'Vulnerabilidades sociais identificadas', type: 'checkbox', options: ['Violência doméstica', 'Dependência química familiar', 'Vulnerabilidade financeira', 'Situação de rua', 'Abandono', 'Negligência', 'Nenhuma evidente', 'Outro'], required: false, specialty: 'Assistência Social', targetAudience: 'adult' },
  { id: 'as_necessita_acompanhamento', label: 'Necessita acompanhamento social?', type: 'radio', options: ['Sim', 'Não', 'Reavaliar'], required: true, specialty: 'Assistência Social', targetAudience: 'adult' },
  { id: 'as_observacoes', label: 'Observações sociais', type: 'textarea', required: false, specialty: 'Assistência Social', targetAudience: 'both' },

  // ==========================================
  // 3. ENFERMAGEM
  // ==========================================
  { id: 'enf_sinais_vitais', label: 'Sinais Vitais (Temp, PA, FC, FR, SpO2, Peso, Altura, IMC/PC)', type: 'textarea', required: true, specialty: 'Enfermagem', targetAudience: 'both' },

  { id: 'enf_avaliacao_geral', label: 'Impressão / Avaliação Geral', type: 'checkbox', options: ['Bom estado geral', 'Regular estado geral', 'Mau estado geral', 'Ativa/Responsiva', 'Orientado', 'Sonolento/Hipoativa', 'Irritada', 'Desidratado', 'Hipocorado', 'Febril', 'Desnutrida'], required: true, specialty: 'Enfermagem', targetAudience: 'both' },
  { id: 'enf_higiene', label: 'Aspecto de higiene', type: 'radio', options: ['Adequado', 'Parcialmente adequado', 'Inadequado'], required: true, specialty: 'Enfermagem', targetAudience: 'child' },
  { id: 'enf_desenvolvimento', label: 'Desenvolvimento compatível com idade?', type: 'radio', options: ['Sim', 'Suspeita de atraso', 'Não avaliado'], required: true, specialty: 'Enfermagem', targetAudience: 'child' },

  { id: 'enf_parto', label: 'Tipo de parto', type: 'radio', options: ['Normal', 'Cesárea', 'Fórceps'], required: false, specialty: 'Enfermagem', targetAudience: 'child' },
  { id: 'enf_prematuridade', label: 'Prematuridade?', type: 'radio', options: ['Sim', 'Não'], required: false, specialty: 'Enfermagem', targetAudience: 'child' },
  { id: 'enf_peso_nasc', label: 'Peso ao nascer', type: 'radio', options: ['< 2500g', '2500 a 4000g', '> 4000g'], required: false, specialty: 'Enfermagem', targetAudience: 'child' },
  { id: 'enf_internacao_neonatal', label: 'Internação neonatal', type: 'radio', options: ['Não', 'Berçário', 'UTI neonatal'], required: false, specialty: 'Enfermagem', targetAudience: 'child' },

  { id: 'enf_cartao_vacina', label: 'Cartão vacinal apresentado?', type: 'radio', options: ['Sim', 'Não'], required: true, specialty: 'Enfermagem', targetAudience: 'child' },
  { id: 'enf_sit_vacinal', label: 'Situação vacinal', type: 'radio', options: ['Completa', 'Incompleta', 'Atrasada', 'Não avaliada'], required: true, specialty: 'Enfermagem', targetAudience: 'child' },

  { id: 'enf_hist_pregressa', label: 'História clínica pregressa / Doenças prévias', type: 'checkbox', options: ['Nenhuma', 'Hipertensão', 'Diabetes', 'Asma', 'Bronquite', 'Pneumonia', 'Convulsão', 'Cardiopatia', 'AVC', 'Doença renal', 'Tuberculose', 'HIV', 'Hanseníase', 'Cirurgias', 'Internações'], required: true, specialty: 'Enfermagem', targetAudience: 'both' },
  { id: 'enf_uso_medicamento', label: 'Uso contínuo de medicamentos?', type: 'radio', options: ['Sim', 'Não'], required: true, specialty: 'Enfermagem', targetAudience: 'both' },
  { id: 'enf_alergias', label: 'Alergias identificadas', type: 'checkbox', options: ['Não possui', 'Medicamentosa', 'Alimentar', 'Ambiental'], required: true, specialty: 'Enfermagem', targetAudience: 'both' },

  { id: 'enf_queixas_resp', label: 'Queixas respiratórias', type: 'checkbox', options: ['Nenhuma', 'Tosse', 'Coriza', 'Chiado', 'Dispneia / Falta de ar', 'Dor torácica', 'Respiração rápida'], required: true, specialty: 'Enfermagem', targetAudience: 'both' },

  { id: 'enf_hidratacao_liq', label: 'Principal ingestão líquida', type: 'checkbox', options: ['Água', 'Suco natural', 'Suco artificial', 'Refrigerante', 'Leite', 'Chá', 'Outro'], required: true, specialty: 'Enfermagem', targetAudience: 'both' },
  { id: 'enf_hidratacao_dif', label: 'Dificuldade para ingerir líquidos', type: 'radio', options: ['Não', 'Leve', 'Moderada', 'Grave', 'Sim (Geral)'], required: true, specialty: 'Enfermagem', targetAudience: 'both' },
  { id: 'enf_hidratacao_aspecto', label: 'Aspecto da hidratação', type: 'radio', options: ['Adequada', 'Leve desidratação', 'Moderada', 'Grave'], required: true, specialty: 'Enfermagem', targetAudience: 'child' },

  { id: 'enf_alim_qtd', label: 'Quantidade de refeições/dia', type: 'radio', options: ['1 a 2', '3', '4', '5 ou mais'], required: true, specialty: 'Enfermagem', targetAudience: 'adult' },
  { id: 'enf_alim_atual', label: 'Padrão da alimentação atual', type: 'radio', options: ['Adequada', 'Pouco variada', 'Ultraprocessados frequentes', 'Baixa ingestão / aceitação', 'Insuficiente'], required: true, specialty: 'Enfermagem', targetAudience: 'both' },
  { id: 'enf_aleitamento', label: 'Aleitamento (Crianças menores)', type: 'radio', options: ['Exclusivo', 'Misto', 'Artificial', 'Não se aplica'], required: true, specialty: 'Enfermagem', targetAudience: 'child' },

  { id: 'enf_elim_urinaria', label: 'Eliminação Urinária', type: 'checkbox', options: ['Normal', 'Reduzida', 'Aumentada', 'Ardência', 'Sangramento'], required: true, specialty: 'Enfermagem', targetAudience: 'both' },
  { id: 'enf_elim_intestinal', label: 'Eliminação Intestinal', type: 'checkbox', options: ['Normal', 'Diarreia', 'Constipação', 'Sangue nas fezes'], required: true, specialty: 'Enfermagem', targetAudience: 'both' },

  { id: 'enf_sono', label: 'Rotina de sono', type: 'radio', options: ['Adequada', 'Insônia', 'Sono agitado / fragmentado', 'Dorme pouco', 'Desperta várias vezes', 'Troca dia/noite', 'Sonolência excessiva'], required: true, specialty: 'Enfermagem', targetAudience: 'both' },
  { id: 'enf_sinais_alerta', label: 'Sinais de alerta imediatos', type: 'checkbox', options: ['Nenhum', 'Dor torácica', 'Saturação baixa', 'Dispneia / Dificuldade respiratória', 'Alteração neurológica / Convulsão', 'Febre persistente', 'Desidratação', 'Sonolência extrema'], required: true, specialty: 'Enfermagem', targetAudience: 'both' },

  // ==========================================
  // 4. MEDICINA
  // ==========================================
  { id: 'med_qp', label: 'Queixa Principal (QP)', type: 'textarea', required: true, specialty: 'Medicina', targetAudience: 'both' },
  { id: 'med_hda', label: 'História da Doença Atual (HDA)', type: 'textarea', required: true, specialty: 'Medicina', targetAudience: 'both' },

  { id: 'med_rev_sintomas_gerais', label: 'Revisão: Sintomas Gerais', type: 'checkbox', options: ['Febre', 'Perda de peso', 'Fadiga', 'Sudorese noturna', 'Fraqueza', 'Nenhum'], required: false, specialty: 'Medicina', targetAudience: 'adult' },
  { id: 'med_rev_cardio', label: 'Revisão: Cardiovascular', type: 'checkbox', options: ['Dor torácica', 'Palpitações', 'Edema', 'Dispneia', 'Tontura', 'Síncope', 'Nenhum'], required: false, specialty: 'Medicina', targetAudience: 'adult' },
  { id: 'med_rev_resp', label: 'Revisão: Respiratório', type: 'checkbox', options: ['Tosse seca', 'Tosse produtiva', 'Dispneia', 'Chiado', 'Hemoptise', 'Coriza', 'Nenhum'], required: false, specialty: 'Medicina', targetAudience: 'adult' },
  { id: 'med_rev_gastro', label: 'Revisão: Gastrointestinal', type: 'checkbox', options: ['Dor abdominal', 'Náuseas', 'Vômitos', 'Diarreia', 'Constipação', 'Azia', 'Refluxo', 'Sangue nas fezes', 'Nenhum'], required: false, specialty: 'Medicina', targetAudience: 'adult' },
  { id: 'med_rev_urina', label: 'Revisão: Urinário', type: 'checkbox', options: ['Disúria', 'Hematúria', 'Polaciúria', 'Incontinência', 'Dor lombar', 'Nenhum'], required: false, specialty: 'Medicina', targetAudience: 'adult' },
  { id: 'med_rev_neuro', label: 'Revisão: Neurológico', type: 'checkbox', options: ['Cefaleia', 'Convulsão', 'Tontura', 'Fraqueza', 'Dormência', 'Nenhum'], required: false, specialty: 'Medicina', targetAudience: 'adult' },
  { id: 'med_rev_osteo', label: 'Revisão: Osteomuscular', type: 'checkbox', options: ['Dor articular', 'Dor muscular', 'Trauma', 'Limitação funcional', 'Nenhum'], required: false, specialty: 'Medicina', targetAudience: 'adult' },

  { id: 'med_ectoscopia', label: 'Exame Físico: Ectoscopia', type: 'checkbox', options: ['Bom estado geral', 'Regular estado geral', 'Mau estado / Grave', 'Corado', 'Hipocorado', 'Ictérico', 'Cianótico', 'Desidratado', 'Eupneico', 'Taquidispneico'], required: true, specialty: 'Medicina', targetAudience: 'both' },
  { id: 'med_exfis_cardio', label: 'Exame Físico: Cardiovascular', type: 'checkbox', options: ['Bulhas normais', 'Taquicardia', 'Bradicardia', 'Sopros', 'Perfusão lentificada / alterada', 'Edema'], required: true, specialty: 'Medicina', targetAudience: 'both' },
  { id: 'med_exfis_resp', label: 'Exame Físico: Respiratório', type: 'checkbox', options: ['MV presente', 'MV diminuído', 'Sibilos', 'Roncos', 'Estertores', 'Tiragem', 'Dispneia'], required: true, specialty: 'Medicina', targetAudience: 'both' },
  { id: 'med_exfis_abd', label: 'Exame Físico: Abdominal', type: 'checkbox', options: ['Flácido', 'Distendido', 'Doloroso', 'Hepatomegalia', 'Esplenomegalia', 'Ascite', 'Massa palpável', 'RHA alterados'], required: true, specialty: 'Medicina', targetAudience: 'both' },
  { id: 'med_exfis_neuro', label: 'Exame Físico: Neurológico', type: 'checkbox', options: ['Consciente', 'Responsivo / Orientado', 'Sonolento / Confuso', 'Convulsão', 'Rigidez de nuca', 'Déficit motor'], required: true, specialty: 'Medicina', targetAudience: 'both' },
  { id: 'med_exfis_pele_ext', label: 'Exame Físico: Pele e Extremidades', type: 'checkbox', options: ['Sem alterações', 'Palidez', 'Icterícia', 'Edema', 'Lesões / Feridas', 'Deformidades', 'Dor à mobilização', 'Micose', 'Escabiose', 'Dermatite', 'Varizes'], required: true, specialty: 'Medicina', targetAudience: 'both' },

  { id: 'med_mulher_gestante', label: 'Saúde da Mulher: Gestante?', type: 'radio', options: ['Sim', 'Não', 'Não se aplica'], required: true, specialty: 'Medicina', targetAudience: 'adult' },
  { id: 'med_mulher_lactante', label: 'Saúde da Mulher: Lactante?', type: 'radio', options: ['Sim', 'Não', 'Não se aplica'], required: true, specialty: 'Medicina', targetAudience: 'adult' },
  { id: 'med_mulher_gestacoes', label: 'Número de gestações', type: 'text', required: false, specialty: 'Medicina', targetAudience: 'adult' },
  { id: 'med_mulher_parto', label: 'Tipo de parto', type: 'radio', options: ['Normal', 'Cesárea', 'Fórceps', 'Não se aplica'], required: false, specialty: 'Medicina', targetAudience: 'adult' },
  { id: 'med_mulher_patologias', label: 'Patologias na gestação', type: 'checkbox', options: ['Nenhuma', 'Hipertensão', 'Diabetes gestacional', 'Pré-eclâmpsia', 'Infecção urinária'], required: false, specialty: 'Medicina', targetAudience: 'adult' },

  { id: 'med_hipotese', label: 'Hipótese Diagnóstica', type: 'checkbox', options: ['HAS', 'Diabetes', 'Infecção viral', 'Infecção bacteriana', 'Pneumonia', 'DPOC', 'Asma', 'Gastroenterite', 'Gastrite', 'Parasitoses', 'Alergia', 'Dermatite', 'Infecção urinária', 'Desnutrição', 'Ansiedade', 'Depressão', 'Outro'], required: true, specialty: 'Medicina', targetAudience: 'both' },
  { id: 'med_hipotese_outro', label: 'Outro diagnóstico (CID)', type: 'text', required: false, specialty: 'Medicina', targetAudience: 'both' },

  { id: 'med_exames', label: 'Exames Complementares Solicitados', type: 'checkbox', options: ['Nenhum', 'Hemograma', 'PCR', 'Urina', 'Fezes', 'Glicemia', 'Perfil lipídico', 'ECG', 'RX', 'USG', 'Teste rápido', 'Outro'], required: true, specialty: 'Medicina', targetAudience: 'both' },

  { id: 'med_conduta_meds', label: 'Conduta: Medicações Prescritas', type: 'checkbox', options: ['Nenhuma', 'Analgésicos', 'Antitérmicos', 'Anti-inflamatórios', 'Antibióticos', 'Anti-hipertensivos', 'Hipoglicemiantes / Insulina', 'Antialérgicos', 'Corticoides', 'Broncodilatadores', 'Antitussígenos / Expectorantes', 'Antieméticos', 'Vermífugos', 'Ferro / Sulfato ferroso', 'Vitaminas', 'Antifúngicos', 'Hidratantes', 'Solução de reidratação oral', 'Nebulização', 'Curativos', 'Outro'], required: true, specialty: 'Medicina', targetAudience: 'both' },
  { id: 'med_conduta_orientacoes', label: 'Conduta: Orientações', type: 'checkbox', options: ['Alimentação saudável', 'Hidratação', 'Higiene', 'Lavagem nasal', 'Controle pressão', 'Controle glicemia', 'Atividade física', 'Sinais de alerta', 'Retorno se piora', 'Outro'], required: true, specialty: 'Medicina', targetAudience: 'both' },
  { id: 'med_encaminhamentos', label: 'Encaminhamentos', type: 'checkbox', options: ['Nenhum', 'UBS', 'Especialista / Cardiologia / Pneumologia / Endocrinologia', 'Emergência', 'Internação', 'Psicologia', 'Nutrição', 'Odontologia', 'Assistência social'], required: true, specialty: 'Medicina', targetAudience: 'both' },

  // ==========================================
  // 5. ODONTOLOGIA
  // ==========================================
  { id: 'odo_escovacao', label: 'Escovação diária', type: 'select', options: ['1x/dia', '2x/dia', 'Irregular', 'Não escova'], required: true, specialty: 'Odontologia', targetAudience: 'both' },
  { id: 'odo_fluor_casa', label: 'Uso de creme dental com flúor em casa?', type: 'radio', options: ['Sim', 'Não'], required: true, specialty: 'Odontologia', targetAudience: 'child' },
  { id: 'odo_auxilio', label: 'Responsável auxilia na escovação?', type: 'radio', options: ['Sim', 'Não'], required: true, specialty: 'Odontologia', targetAudience: 'child' },

  { id: 'odo_caries', label: 'Presença de cáries evidentes?', type: 'radio', options: ['Sim', 'Não'], required: true, specialty: 'Odontologia', targetAudience: 'both' },
  { id: 'odo_dentes_carie', label: 'Dentes com Cárie (C) - Numeração', type: 'text', required: false, specialty: 'Odontologia', targetAudience: 'both' },
  { id: 'odo_dentes_extracao', label: 'Dentes Extraídos/Perdidos (E) - Numeração', type: 'text', required: false, specialty: 'Odontologia', targetAudience: 'both' },

  { id: 'odo_achados', label: 'Achados odontológicos', type: 'checkbox', options: ['Nenhum', 'Tártaro', 'Gengivite', 'Sangramento', 'Dor', 'Abscesso', 'Mau hálito', 'Bruxismo', 'Lesão oral', 'Outro'], required: true, specialty: 'Odontologia', targetAudience: 'both' },
  { id: 'odo_aplicacao_fluor', label: 'Aplicação de flúor clínica', type: 'radio', options: ['Sim', 'Não', 'Contraindicado'], required: true, specialty: 'Odontologia', targetAudience: 'both' },
  { id: 'odo_tipo_fluor', label: 'Tipo de flúor aplicado', type: 'radio', options: ['Gel', 'Verniz', 'Solução', 'Não se aplica'], required: false, specialty: 'Odontologia', targetAudience: 'both' },

  { id: 'odo_protese', label: 'Uso / Necessidade de prótese', type: 'select', options: ['Não usa', 'Usa Parcial', 'Usa Total', 'Necessita prótese'], required: true, specialty: 'Odontologia', targetAudience: 'adult' },
  { id: 'odo_encaminhamento', label: 'Encaminhamento odontológico', type: 'checkbox', options: ['Nenhum', 'UBS', 'Odontopediatra', 'Urgência', 'Ortodontia'], required: true, specialty: 'Odontologia', targetAudience: 'both' },

  // ==========================================
  // 6. NUTRIÇÃO
  // ==========================================
  { id: 'nutri_avaliacao', label: 'Avaliação nutricional base', type: 'select', options: ['Adequada', 'Risco leve', 'Risco nutricional / Moderado', 'Grave', 'Desnutrição', 'Sobrepeso', 'Obesidade'], required: true, specialty: 'Nutrição', targetAudience: 'both' },
  { id: 'nutri_peso', label: 'Peso atual (kg)', type: 'number', required: true, specialty: 'Nutrição', targetAudience: 'both' },
  { id: 'nutri_altura', label: 'Altura (cm)', type: 'number', required: true, specialty: 'Nutrição', targetAudience: 'both' },
  { id: 'nutri_imc', label: 'IMC calculado', type: 'text', required: false, specialty: 'Nutrição', targetAudience: 'both' },

  { id: 'nutri_ped_peso_idade', label: 'Peso por idade (5-19 anos)', type: 'select', options: ['Muito baixo peso', 'Baixo peso', 'Adequado', 'Sobrepeso', 'Obesidade', 'Obesidade grave', 'Não se aplica'], required: true, specialty: 'Nutrição', targetAudience: 'child' },
  { id: 'nutri_ped_altura_idade', label: 'Altura por idade', type: 'radio', options: ['Muito baixa', 'Baixa', 'Adequada', 'Não se aplica'], required: true, specialty: 'Nutrição', targetAudience: 'child' },
  { id: 'nutri_ped_imc_idade', label: 'IMC por idade', type: 'radio', options: ['Magreza', 'Eutrofia', 'Sobrepeso', 'Obesidade', 'Não se aplica'], required: true, specialty: 'Nutrição', targetAudience: 'child' },

  { id: 'nutri_refeicoes', label: 'Refeições/dia', type: 'select', options: ['1 a 2', '3', '4', '5 ou mais'], required: true, specialty: 'Nutrição', targetAudience: 'both' },
  { id: 'nutri_padrao_alim', label: 'Padrão da dieta', type: 'select', options: ['Adequada', 'Restritiva', 'Hipercalórica', 'Baixa ingestão'], required: true, specialty: 'Nutrição', targetAudience: 'adult' },

  { id: 'nutri_freq_frutas', label: 'Consumo de frutas e verduras', type: 'select', options: ['Diário', 'Raro', 'Não consome'], required: true, specialty: 'Nutrição', targetAudience: 'both' },
  { id: 'nutri_freq_ultra', label: 'Consumo de ultraprocessados / refrigerantes', type: 'select', options: ['Nunca', 'Semanal', 'Diário'], required: true, specialty: 'Nutrição', targetAudience: 'both' },
  { id: 'nutri_freq_alcool', label: 'Consumo de álcool', type: 'select', options: ['Nunca', 'Semanal', 'Diário'], required: true, specialty: 'Nutrição', targetAudience: 'adult' },
  { id: 'nutri_seletividade', label: 'Seletividade alimentar', type: 'radio', options: ['Não possui', 'Leve', 'Moderada', 'Grave'], required: true, specialty: 'Nutrição', targetAudience: 'child' },

  { id: 'nutri_sinais_clinicos', label: 'Sinais clínicos nutricionais', type: 'checkbox', options: ['Nenhum', 'Palidez', 'Emagrecimento', 'Edema', 'Baixa estatura', 'Pele ressecada', 'Distensão abdominal', 'Obesidade abdominal', 'Fraqueza', 'Outro'], required: true, specialty: 'Nutrição', targetAudience: 'both' },
  { id: 'nutri_conduta', label: 'Conduta nutricional', type: 'checkbox', options: ['Orientação alimentar', 'Plano alimentar', 'Suplementação', 'Encaminhamento', 'Retorno'], required: true, specialty: 'Nutrição', targetAudience: 'both' },

  // ==========================================
  // 7. PSICOLOGIA
  // ==========================================
  { id: 'psi_humor_comportamento', label: 'Humor / Comportamento observado', type: 'checkbox', options: ['Calmo', 'Ansioso', 'Agitado', 'Irritado', 'Triste', 'Agressivo', 'Amedrontado', 'Sonolento'], required: true, specialty: 'Psicologia', targetAudience: 'both' },
  { id: 'psi_queixas', label: 'Queixas emocionais', type: 'checkbox', options: ['Nenhuma evidente', 'Ansiedade', 'Depressão', 'Estresse', 'Insônia', 'Luto', 'Violência', 'Dependência química'], required: true, specialty: 'Psicologia', targetAudience: 'adult' },

  { id: 'psi_sono', label: 'Padrão de Sono', type: 'radio', options: ['Adequado', 'Insônia', 'Sono agitado', 'Pesadelos'], required: true, specialty: 'Psicologia', targetAudience: 'both' },
  { id: 'psi_interacao_apoio', label: 'Interação e Rede de apoio familiar', type: 'radio', options: ['Adequada', 'Pouca interação / Parcial', 'Conflituosa', 'Ausente'], required: true, specialty: 'Psicologia', targetAudience: 'both' },
  { id: 'psi_violencia', label: 'Suspeita de violência ou negligência?', type: 'radio', options: ['Não', 'Sim', 'Suspeita'], required: true, specialty: 'Psicologia', targetAudience: 'both' },

  { id: 'psi_necessita_acomp', label: 'Necessita acompanhamento psicológico?', type: 'radio', options: ['Sim', 'Não', 'Reavaliar'], required: true, specialty: 'Psicologia', targetAudience: 'adult' },
  { id: 'psi_observacoes', label: 'Observações psicológicas e Evolução', type: 'textarea', required: true, specialty: 'Psicologia', targetAudience: 'both' },

  // ==========================================
  // 8. FINALIZAÇÃO DO ATENDIMENTO (Metadata)
  // ==========================================
  { id: 'fin_risco', label: 'Classificação final de risco', type: 'select', options: ['Baixo', 'Moderado', 'Alto', 'Emergência'], required: true, specialty: 'Medicina', targetAudience: 'both' },
  { id: 'fin_risco_enf', label: 'Classificação final de risco', type: 'select', options: ['Baixo', 'Moderado', 'Alto', 'Emergência'], required: true, specialty: 'Enfermagem', targetAudience: 'both' },

  { id: 'fin_acomp_multi', label: 'Necessita acompanhamento multiprofissional contínuo?', type: 'checkbox', options: ['Não', 'Curto prazo', 'Longo prazo', 'Medicina', 'Enfermagem', 'Psicologia', 'Nutrição', 'Odontologia', 'Assistência social'], required: true, specialty: 'Medicina', targetAudience: 'both' },
  { id: 'fin_obs_finais', label: 'Observações finais / Resumo da conduta', type: 'textarea', required: false, specialty: 'Medicina', targetAudience: 'both' }
];