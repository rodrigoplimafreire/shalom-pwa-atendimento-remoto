import React, { useState } from "react";
import { useDashboardMetrics } from "../hooks/useDashboardMetrics";
import {
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from "recharts";
import { BarChart3 } from "lucide-react";

// Paleta de cores vibrantes para os gráficos
const COLORS = [
  "#1d4ed8",
  "#15803d",
  "#eab308",
  "#b91c1c",
  "#7e22ce",
  "#0891b2",
  "#4f46e5",
];

// Componente Wrapper para deixar o layout dos gráficos uniforme
const ChartCard = ({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) => (
  <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex flex-col items-center">
    <h3 className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-4 w-full text-left border-b border-slate-50 pb-3">
      {title}
    </h3>
    <div className="w-full h-48">{children}</div>
  </div>
);

export function DashboardDeSaude() {
  const [tabAtiva, setTabAtiva] = useState<"crianca" | "adulto">("crianca");
  const { totalAmostra, data } = useDashboardMetrics(tabAtiva);

  return (
    <div className="w-full mt-2">
      {/* CABEÇALHO ALINHADO COM O RESTO DO ADMIN */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
        <div>
          <h2 className="text-xl font-black text-slate-800 tracking-tight flex items-center gap-2">
            <BarChart3 className="w-6 h-6 text-blue-600" />
            Análise Epidemiológica
          </h2>
          <p className="text-sm text-slate-500 font-medium mt-1">
            Gráficos gerados a partir de{" "}
            <strong className="text-slate-700">
              {totalAmostra} prontuários
            </strong>{" "}
            consolidados.
          </p>
        </div>

        {/* CONTROLES DE PÚBLICO ALVO */}
        <div className="flex bg-slate-200/50 p-1 rounded-xl w-full md:w-auto shrink-0">
          <button
            onClick={() => setTabAtiva("crianca")}
            className={`flex-1 md:px-8 py-2 rounded-lg text-xs font-bold uppercase tracking-widest transition-all ${
              tabAtiva === "crianca"
                ? "bg-white text-blue-600 shadow-sm border border-slate-200/50"
                : "text-slate-500 hover:text-slate-700"
            }`}
          >
            Criança
          </button>
          <button
            onClick={() => setTabAtiva("adulto")}
            className={`flex-1 md:px-8 py-2 rounded-lg text-xs font-bold uppercase tracking-widest transition-all ${
              tabAtiva === "adulto"
                ? "bg-white text-blue-600 shadow-sm border border-slate-200/50"
                : "text-slate-500 hover:text-slate-700"
            }`}
          >
            Adulto
          </button>
        </div>
      </div>

      {/* GRADE DE GRÁFICOS (RESPONSIVA) */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {/* ==========================================
            GRÁFICOS COMUNS (AS, MED)
        ========================================== */}
        <ChartCard title="Tipo de Moradia">
          <ResponsiveContainer>
            <BarChart
              data={data.moradia}
              margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
            >
              <CartesianGrid
                strokeDasharray="3 3"
                vertical={false}
                stroke="#f1f5f9"
              />
              <XAxis dataKey="name" tick={{ fontSize: 9, fill: "#64748b" }} />
              <YAxis tick={{ fontSize: 9, fill: "#64748b" }} />
              <Tooltip
                cursor={{ fill: "#f8fafc" }}
                contentStyle={{ borderRadius: "8px", fontSize: "12px" }}
              />
              <Bar
                dataKey="value"
                fill="#1d4ed8"
                radius={[4, 4, 0, 0]}
                maxBarSize={40}
              />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Falta Comida em Casa?">
          <ResponsiveContainer>
            <PieChart>
              <Pie
                data={data.faltaComida}
                dataKey="value"
                innerRadius={40}
                outerRadius={65}
                paddingAngle={2}
              >
                {data.faltaComida.map((_, index) => (
                  <Cell key={index} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip
                contentStyle={{ borderRadius: "8px", fontSize: "12px" }}
              />
            </PieChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Fonte principal de Água">
          <ResponsiveContainer>
            <BarChart
              data={data.aguaFonte}
              layout="vertical"
              margin={{ top: 0, right: 10, left: 30, bottom: 0 }}
            >
              <XAxis type="number" hide />
              <YAxis
                dataKey="name"
                type="category"
                width={80}
                tick={{ fontSize: 9, fill: "#64748b" }}
              />
              <Tooltip
                cursor={{ fill: "#f8fafc" }}
                contentStyle={{ borderRadius: "8px", fontSize: "12px" }}
              />
              <Bar
                dataKey="value"
                fill="#0ea5e9"
                radius={[0, 4, 4, 0]}
                barSize={24}
              />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        {/* ==========================================
            CONDICIONAIS: CRIANÇA
        ========================================== */}
        {tabAtiva === "crianca" && (
          <>
            <ChartCard title="Situação Vacinal">
              <ResponsiveContainer>
                <PieChart>
                  <Pie data={data.vacina} dataKey="value" outerRadius={65}>
                    {data.vacina.map((_, i) => (
                      <Cell key={i} fill={COLORS[i % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{ borderRadius: "8px", fontSize: "12px" }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </ChartCard>

            <ChartCard title="Frequenta Escola/Creche?">
              <ResponsiveContainer>
                <BarChart
                  data={data.escola}
                  margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
                >
                  <CartesianGrid
                    strokeDasharray="3 3"
                    vertical={false}
                    stroke="#f1f5f9"
                  />
                  <XAxis
                    dataKey="name"
                    tick={{ fontSize: 9, fill: "#64748b" }}
                  />
                  <YAxis tick={{ fontSize: 9, fill: "#64748b" }} />
                  <Tooltip
                    cursor={{ fill: "#f8fafc" }}
                    contentStyle={{ borderRadius: "8px", fontSize: "12px" }}
                  />
                  <Bar
                    dataKey="value"
                    fill="#8b5cf6"
                    radius={[4, 4, 0, 0]}
                    maxBarSize={40}
                  />
                </BarChart>
              </ResponsiveContainer>
            </ChartCard>

            <ChartCard title="Aplicação de Flúor (Odonto)">
              <ResponsiveContainer>
                <PieChart>
                  <Pie
                    data={data.fluor}
                    dataKey="value"
                    innerRadius={40}
                    outerRadius={65}
                    paddingAngle={2}
                  >
                    {data.fluor.map((_, i) => (
                      <Cell key={i} fill={COLORS[(i + 2) % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{ borderRadius: "8px", fontSize: "12px" }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </ChartCard>

            <ChartCard title="Avaliação Nutricional">
              <ResponsiveContainer>
                <BarChart
                  data={data.nutricao}
                  layout="vertical"
                  margin={{ top: 0, right: 10, left: 50, bottom: 0 }}
                >
                  <XAxis type="number" hide />
                  <YAxis
                    dataKey="name"
                    type="category"
                    width={80}
                    tick={{ fontSize: 9, fill: "#64748b" }}
                  />
                  <Tooltip
                    cursor={{ fill: "#f8fafc" }}
                    contentStyle={{ borderRadius: "8px", fontSize: "12px" }}
                  />
                  <Bar
                    dataKey="value"
                    fill="#10b981"
                    radius={[0, 4, 4, 0]}
                    barSize={20}
                  />
                </BarChart>
              </ResponsiveContainer>
            </ChartCard>

            <ChartCard title="Peso por Idade (Antropometria)">
              <ResponsiveContainer>
                <BarChart
                  data={data.antropometria}
                  margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
                >
                  <CartesianGrid
                    strokeDasharray="3 3"
                    vertical={false}
                    stroke="#f1f5f9"
                  />
                  <XAxis
                    dataKey="name"
                    tick={{ fontSize: 9, fill: "#64748b" }}
                  />
                  <YAxis tick={{ fontSize: 9, fill: "#64748b" }} />
                  <Tooltip
                    cursor={{ fill: "#f8fafc" }}
                    contentStyle={{ borderRadius: "8px", fontSize: "12px" }}
                  />
                  <Bar
                    dataKey="value"
                    fill="#f59e0b"
                    radius={[4, 4, 0, 0]}
                    maxBarSize={40}
                  />
                </BarChart>
              </ResponsiveContainer>
            </ChartCard>
          </>
        )}

        {/* ==========================================
            CONDICIONAIS: ADULTO
        ========================================== */}
        {tabAtiva === "adulto" && (
          <>
            <ChartCard title="Situação de Trabalho">
              <ResponsiveContainer>
                <BarChart
                  data={data.trabalho}
                  margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
                >
                  <CartesianGrid
                    strokeDasharray="3 3"
                    vertical={false}
                    stroke="#f1f5f9"
                  />
                  <XAxis
                    dataKey="name"
                    tick={{ fontSize: 9, fill: "#64748b" }}
                  />
                  <YAxis tick={{ fontSize: 9, fill: "#64748b" }} />
                  <Tooltip
                    cursor={{ fill: "#f8fafc" }}
                    contentStyle={{ borderRadius: "8px", fontSize: "12px" }}
                  />
                  <Bar
                    dataKey="value"
                    fill="#4f46e5"
                    radius={[4, 4, 0, 0]}
                    maxBarSize={40}
                  />
                </BarChart>
              </ResponsiveContainer>
            </ChartCard>

            <ChartCard title="Situação Econômica">
              <ResponsiveContainer>
                <BarChart
                  data={data.economica}
                  margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
                >
                  <CartesianGrid
                    strokeDasharray="3 3"
                    vertical={false}
                    stroke="#f1f5f9"
                  />
                  <XAxis
                    dataKey="name"
                    tick={{ fontSize: 9, fill: "#64748b" }}
                  />
                  <YAxis tick={{ fontSize: 9, fill: "#64748b" }} />
                  <Tooltip
                    cursor={{ fill: "#f8fafc" }}
                    contentStyle={{ borderRadius: "8px", fontSize: "12px" }}
                  />
                  <Bar
                    dataKey="value"
                    fill="#059669"
                    radius={[4, 4, 0, 0]}
                    maxBarSize={40}
                  />
                </BarChart>
              </ResponsiveContainer>
            </ChartCard>

            <ChartCard title="Saneamento Básico">
              <ResponsiveContainer>
                <PieChart>
                  <Pie
                    data={data.saneamento}
                    dataKey="value"
                    innerRadius={40}
                    outerRadius={65}
                    paddingAngle={2}
                  >
                    {data.saneamento.map((_, i) => (
                      <Cell key={i} fill={COLORS[(i + 3) % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{ borderRadius: "8px", fontSize: "12px" }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </ChartCard>

            <ChartCard title="História Clínica Pregressa">
              <ResponsiveContainer>
                <BarChart
                  data={data.pregressa}
                  layout="vertical"
                  margin={{ top: 0, right: 10, left: 50, bottom: 0 }}
                >
                  <XAxis type="number" hide />
                  <YAxis
                    dataKey="name"
                    type="category"
                    width={90}
                    tick={{ fontSize: 9, fill: "#64748b" }}
                  />
                  <Tooltip
                    cursor={{ fill: "#f8fafc" }}
                    contentStyle={{ borderRadius: "8px", fontSize: "12px" }}
                  />
                  <Bar
                    dataKey="value"
                    fill="#ec4899"
                    radius={[0, 4, 4, 0]}
                    barSize={20}
                  />
                </BarChart>
              </ResponsiveContainer>
            </ChartCard>

            <ChartCard title="Vulnerabilidades Sociais (Top 5)">
              <ResponsiveContainer>
                <BarChart
                  data={data.vulnerabilidades}
                  layout="vertical"
                  margin={{ top: 0, right: 10, left: 50, bottom: 0 }}
                >
                  <XAxis type="number" hide />
                  <YAxis
                    dataKey="name"
                    type="category"
                    width={90}
                    tick={{ fontSize: 9, fill: "#64748b" }}
                  />
                  <Tooltip
                    cursor={{ fill: "#f8fafc" }}
                    contentStyle={{ borderRadius: "8px", fontSize: "12px" }}
                  />
                  <Bar
                    dataKey="value"
                    fill="#dc2626"
                    radius={[0, 4, 4, 0]}
                    barSize={20}
                  />
                </BarChart>
              </ResponsiveContainer>
            </ChartCard>
          </>
        )}

        {/* ==========================================
            CLÍNICA E FARMÁCIA (AMBOS: GRÁFICOS HORIZONTAIS)
        ========================================== */}
        <ChartCard title="Principais Hipóteses Diagnósticas (Top 5)">
          <ResponsiveContainer>
            <BarChart
              data={data.hipoteses}
              layout="vertical"
              margin={{ top: 0, right: 10, left: 50, bottom: 0 }}
            >
              <XAxis type="number" hide />
              <YAxis
                dataKey="name"
                type="category"
                width={90}
                tick={{ fontSize: 9, fill: "#64748b" }}
              />
              <Tooltip
                cursor={{ fill: "#f8fafc" }}
                contentStyle={{ borderRadius: "8px", fontSize: "12px" }}
              />
              <Bar
                dataKey="value"
                fill="#15803d"
                radius={[0, 4, 4, 0]}
                barSize={20}
              />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Medicamentos Mais Prescritos (Top 5)">
          <ResponsiveContainer>
            <BarChart
              data={data.medicacoes}
              layout="vertical"
              margin={{ top: 0, right: 10, left: 50, bottom: 0 }}
            >
              <XAxis type="number" hide />
              <YAxis
                dataKey="name"
                type="category"
                width={90}
                tick={{ fontSize: 9, fill: "#64748b" }}
              />
              <Tooltip
                cursor={{ fill: "#f8fafc" }}
                contentStyle={{ borderRadius: "8px", fontSize: "12px" }}
              />
              <Bar
                dataKey="value"
                fill="#7e22ce"
                radius={[0, 4, 4, 0]}
                barSize={20}
              />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        {/* INJEÇÃO DO NOVO GRÁFICO DE FARMÁCIA */}
        <ChartCard title="Classes Terapêuticas Dispensadas - Farmácia (Top 5)">
          <ResponsiveContainer>
            <BarChart
              data={data.classesDispensadas}
              layout="vertical"
              margin={{ top: 0, right: 10, left: 50, bottom: 0 }}
            >
              <XAxis type="number" hide />
              <YAxis
                dataKey="name"
                type="category"
                width={90}
                tick={{ fontSize: 9, fill: "#64748b" }}
              />
              <Tooltip
                cursor={{ fill: "#f8fafc" }}
                contentStyle={{ borderRadius: "8px", fontSize: "12px" }}
              />
              <Bar
                dataKey="value"
                fill="#ea580c"
                radius={[0, 4, 4, 0]}
                barSize={20}
              />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>
      </div>
    </div>
  );
}
