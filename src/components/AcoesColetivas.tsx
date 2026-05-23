import React, { useState } from 'react';
import { db } from '../db/database';
import { usePacisStore } from '../store';
import { Users, CheckCircle2, BookOpen, Megaphone } from 'lucide-react';

export const AcoesColetivas: React.FC = () => {
    const { expedicaoAtiva, profissionalAtivo } = usePacisStore();
    const [tema, setTema] = useState('');
    const [publico, setPublico] = useState('');
    const [quantidade, setQuantidade] = useState('');
    const [observacoes, setObservacoes] = useState('');
    const [sucesso, setSucesso] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!expedicaoAtiva || !profissionalAtivo) {
            alert("Erro: Contexto da expedição não encontrado.");
            return;
        }

        const novaAcao = {
            id: crypto.randomUUID(),
            expedicaoId: expedicaoAtiva.id,
            profissionalId: profissionalAtivo.id,
            tema,
            publico,
            quantidadeParticipantes: parseInt(quantidade, 10),
            observacoes,
            dataRegistro: Date.now(),
            statusSync: 'PENDENTE' as const
        };

        try {
            await db.table('acoes_coletivas').put(novaAcao);

            // Feedback visual de sucesso
            setSucesso(true);
            setTema('');
            setPublico('');
            setQuantidade('');
            setObservacoes('');

            setTimeout(() => setSucesso(false), 3000);
        } catch (error) {
            alert("Erro ao salvar a ação coletiva.");
        }
    };

    return (
        <div className="max-w-2xl mx-auto mt-10 animate-in fade-in slide-in-from-bottom-4">
            <section className="bg-white rounded-2xl border border-slate-200 shadow-xl shadow-slate-200/50 overflow-hidden">
                <header className="px-8 py-6 border-b border-slate-100 bg-slate-50/50 flex items-center gap-4">
                    <div className="w-12 h-12 bg-indigo-100 text-indigo-600 rounded-xl flex items-center justify-center shadow-inner">
                        <Megaphone className="w-6 h-6" />
                    </div>
                    <div>
                        <h2 className="text-xl font-black tracking-tight text-slate-800">Ação Preventiva</h2>
                        <p className="text-xs text-slate-500 font-medium mt-1">Registro de palestras e oficinas comunitárias.</p>
                    </div>
                </header>

                <form onSubmit={handleSubmit} className="p-8 space-y-6">
                    {sucesso && (
                        <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-xl flex items-center gap-3 animate-in fade-in zoom-in-95">
                            <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                            <p className="text-sm font-bold text-emerald-800">Ação registrada com sucesso!</p>
                        </div>
                    )}

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="md:col-span-2">
                            <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-2 ml-1">Tema da Ação *</label>
                            <select value={tema} onChange={e => setTema(e.target.value)} required className="w-full px-5 py-3.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-bold text-indigo-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white transition-all appearance-none">
                                <option value="">Selecione o tema...</option>
                                <option value="Higiene Pessoal e Bucal">Higiene Pessoal e Bucal</option>
                                <option value="Nutrição e Aleitamento">Nutrição e Aleitamento</option>
                                <option value="Evangelização Infantil">Evangelização Infantil</option>
                                <option value="Prevenção de Doenças Endêmicas">Prevenção de Doenças Endêmicas</option>
                                <option value="Saneamento Básico">Saneamento Básico</option>
                                <option value="Outros">Outros</option>
                            </select>
                        </div>

                        <div>
                            <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-2 ml-1">Público-Alvo *</label>
                            <select value={publico} onChange={e => setPublico(e.target.value)} required className="w-full px-5 py-3.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white transition-all appearance-none">
                                <option value="">Selecione...</option>
                                <option value="Crianças">Crianças</option>
                                <option value="Adultos">Adultos</option>
                                <option value="Famílias (Misto)">Famílias (Misto)</option>
                            </select>
                        </div>

                        <div>
                            <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-2 ml-1">Nº de Participantes *</label>
                            <input type="number" min="1" value={quantidade} onChange={e => setQuantidade(e.target.value)} required className="w-full px-5 py-3.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white transition-all" placeholder="Ex: 25" />
                        </div>

                        <div className="md:col-span-2">
                            <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-2 ml-1">Observações Adicionais</label>
                            <textarea value={observacoes} onChange={e => setObservacoes(e.target.value)} rows={3} className="w-full px-5 py-3.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white transition-all resize-y" placeholder="Anotações sobre engajamento, dúvidas frequentes ou demandas locais..." />
                        </div>
                    </div>

                    <div className="pt-4 flex justify-end">
                        <button type="submit" className="flex items-center gap-2 px-8 py-3.5 bg-indigo-600 text-white text-[11px] font-bold rounded-xl uppercase tracking-widest shadow-lg shadow-indigo-200 hover:bg-indigo-700 hover:-translate-y-0.5 transition-all">
                            <CheckCircle2 className="w-4 h-4" /> Registrar Ação
                        </button>
                    </div>
                </form>
            </section>
        </div>
    );
};