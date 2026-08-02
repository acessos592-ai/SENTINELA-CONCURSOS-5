import { useMemo } from "react";
import {
  Award,
  BarChart3,
  Clock,
  Flame,
  ListChecks,
  Play,
  Target,
} from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import { StatCard } from "./ui";
import { fmtTime, type Perfil, type Questao, type Simulado } from "@/lib/sentinela";

export function Dashboard({
  perfil,
  historico,
  questoes,
  goSimulado,
}: {
  perfil: Perfil | null;
  historico: Simulado[];
  questoes: Questao[];
  goSimulado: () => void;
}) {
  const taxaMedia = historico.length
    ? Math.round(
        (historico.reduce((a, h) => a + h.acertos / Math.max(1, h.total_questoes), 0) /
          historico.length) *
          100,
      )
    : 0;
  const questoesResolvidas = historico.reduce((a, h) => a + h.total_questoes, 0);

  const desempenhoMateria = useMemo(() => {
    const grupos: Record<string, { materia: string; total: number }> = {};
    questoes.forEach((q) => {
      grupos[q.materia] = grupos[q.materia] || { materia: q.materia, total: 0 };
      grupos[q.materia]!.total++;
    });
    return Object.values(grupos).map((g) => ({
      materia: g.materia.length > 14 ? g.materia.slice(0, 13) + "…" : g.materia,
      acerto: g.total,
    }));
  }, [questoes]);

  return (
    <div className="p-5 lg:p-8 max-w-6xl mx-auto">
      <div className="flex items-start justify-between mb-8 flex-wrap gap-4">
        <div>
          <p className="text-amber-500 font-display text-xs tracking-[0.3em]">PAINEL DO CANDIDATO</p>
          <h1 className="font-display text-2xl lg:text-3xl text-zinc-50 mt-1">
            Bem-vindo(a) de volta{perfil?.nome ? `, ${perfil.nome.split(" ")[0]}` : ""}.
          </h1>
          <p className="text-zinc-500 text-sm mt-1">
            Foco no cargo:{" "}
            <span className="text-zinc-300">
              {perfil?.cargo_alvo || "defina seu objetivo no Perfil"}
            </span>
          </p>
        </div>
        <button
          onClick={goSimulado}
          className="flex items-center gap-2 bg-amber-500 hover:bg-amber-400 text-black font-semibold px-5 py-3 rounded-lg"
        >
          <Play size={18} /> Iniciar simulado oficial
        </button>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <StatCard
          icon={Flame}
          label="Ofensiva"
          value={`${perfil?.streak ?? 0} dias`}
          accent="text-amber-400"
        />
        <StatCard
          icon={ListChecks}
          label="Questões resolvidas"
          value={questoesResolvidas}
          accent="text-sky-400"
        />
        <StatCard
          icon={Target}
          label="Taxa de acerto"
          value={`${taxaMedia}%`}
          accent="text-emerald-400"
        />
        <StatCard icon={Award} label="Nível" value={perfil?.nivel ?? 1} accent="text-amber-400" />
      </div>

      <div className="grid lg:grid-cols-5 gap-6">
        <div className="lg:col-span-3 bg-zinc-950 border border-zinc-800 rounded-xl p-5">
          <div className="flex items-center gap-2 mb-4">
            <BarChart3 size={16} className="text-amber-500" />
            <h2 className="font-display tracking-widest text-sm text-zinc-200">
              QUESTÕES DISPONÍVEIS POR MATÉRIA
            </h2>
          </div>
          {desempenhoMateria.length === 0 ? (
            <p className="text-sm text-zinc-500 py-10 text-center">
              Nenhuma questão cadastrada ainda.
            </p>
          ) : (
            <ResponsiveContainer width="100%" height={260}>
              <BarChart data={desempenhoMateria} layout="vertical" margin={{ left: 10 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#27272a" horizontal={false} />
                <XAxis
                  type="number"
                  tick={{ fill: "#71717a", fontSize: 11 }}
                  axisLine={{ stroke: "#3f3f46" }}
                />
                <YAxis
                  type="category"
                  dataKey="materia"
                  tick={{ fill: "#a1a1aa", fontSize: 11 }}
                  width={110}
                  axisLine={{ stroke: "#3f3f46" }}
                />
                <Tooltip
                  contentStyle={{
                    background: "#18181b",
                    border: "1px solid #3f3f46",
                    borderRadius: 8,
                    fontSize: 12,
                  }}
                  cursor={{ fill: "#27272a" }}
                />
                <Bar dataKey="acerto" radius={[0, 4, 4, 0]}>
                  {desempenhoMateria.map((_, i) => (
                    <Cell key={i} fill="#c9a24b" />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>

        <div className="lg:col-span-2 bg-zinc-950 border border-zinc-800 rounded-xl p-5">
          <div className="flex items-center gap-2 mb-4">
            <Clock size={16} className="text-amber-500" />
            <h2 className="font-display tracking-widest text-sm text-zinc-200">
              SIMULADOS RECENTES
            </h2>
          </div>
          {historico.length === 0 ? (
            <p className="text-sm text-zinc-500 py-8 text-center">
              Você ainda não fez nenhum simulado.
            </p>
          ) : (
            <div className="space-y-3">
              {historico.slice(0, 6).map((h) => (
                <div
                  key={h.id}
                  className="flex items-center justify-between border-b border-zinc-900 pb-3 last:border-0"
                >
                  <div>
                    <p className="text-sm text-zinc-200">{h.banca}</p>
                    <p className="text-xs text-zinc-500 font-brand-mono">
                      {new Date(h.finalizado_em).toLocaleDateString("pt-BR")} ·{" "}
                      {fmtTime(h.tempo_usado_segundos)}
                    </p>
                  </div>
                  <div
                    className={`font-brand-mono text-sm font-semibold ${
                      h.acertos / Math.max(1, h.total_questoes) >= 0.7
                        ? "text-emerald-400"
                        : "text-amber-400"
                    }`}
                  >
                    {h.acertos}/{h.total_questoes}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}