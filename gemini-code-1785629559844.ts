import { useMemo } from "react";
import {
  ArrowRight,
  CheckCircle2,
  Clock,
  Minus,
  RotateCcw,
  Trophy,
  XCircle,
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

import { ResultStat } from "./ui";
import { fmtTime, type Resultado } from "@/lib/sentinela";

export function SimuladoResultado({
  resultado,
  onNovoSimulado,
  onPainel,
}: {
  resultado: Resultado;
  onNovoSimulado: () => void;
  onPainel: () => void;
}) {
  const pct = Math.round((resultado.acertos / Math.max(1, resultado.total)) * 100);
  const erros = resultado.respostas.filter(
    (r, i) => r != null && String(r) !== String(resultado.perguntas[i]?.gabarito),
  ).length;
  const brancos = resultado.respostas.filter((r) => r == null).length;

  const porMateria = useMemo(() => {
    const grupos: Record<string, { materia: string; acertos: number; total: number }> = {};
    resultado.perguntas.forEach((p, i) => {
      grupos[p.materia] = grupos[p.materia] || { materia: p.materia, acertos: 0, total: 0 };
      grupos[p.materia]!.total++;
      if (String(resultado.respostas[i]) === String(p.gabarito)) grupos[p.materia]!.acertos++;
    });
    return Object.values(grupos).map((g) => ({
      materia: g.materia,
      taxa: Math.round((g.acertos / g.total) * 100),
    }));
  }, [resultado]);

  const circ = 2 * Math.PI * 54;

  return (
    <div className="p-5 lg:p-8 max-w-5xl mx-auto">
      <div className="flex items-center gap-2 mb-1">
        <Trophy size={18} className="text-amber-500" />
        <p className="text-amber-500 font-display text-xs tracking-[0.3em]">
          RESULTADO DO SIMULADO
        </p>
      </div>
      <h1 className="font-display text-2xl lg:text-3xl text-zinc-50 mb-8">{resultado.banca}</h1>

      <div className="grid lg:grid-cols-5 gap-6 mb-8">
        <div className="lg:col-span-2 bg-zinc-950 border border-zinc-800 rounded-xl p-6 flex flex-col items-center justify-center">
          <div className="relative w-40 h-40">
            <svg viewBox="0 0 120 120" className="w-full h-full -rotate-90">
              <circle cx="60" cy="60" r="54" fill="none" stroke="#27272a" strokeWidth="10" />
              <circle
                cx="60"
                cy="60"
                r="54"
                fill="none"
                stroke="#c9a24b"
                strokeWidth="10"
                strokeLinecap="round"
                strokeDasharray={circ}
                strokeDashoffset={circ - (circ * pct) / 100}
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="font-display text-3xl text-zinc-50">{pct}%</span>
              <span className="text-[11px] text-zinc-500">aproveitamento</span>
            </div>
          </div>
          <p className="text-zinc-400 text-sm mt-4 font-brand-mono">
            {resultado.acertos} de {resultado.total} corretas
          </p>
        </div>

        <div className="lg:col-span-3 grid grid-cols-3 gap-4">
          <ResultStat
            icon={CheckCircle2}
            color="text-emerald-400"
            label="Acertos"
            value={resultado.acertos}
          />
          <ResultStat icon={XCircle} color="text-red-400" label="Erros" value={erros} />
          <ResultStat icon={Minus} color="text-zinc-500" label="Em branco" value={brancos} />
          <div className="col-span-3 bg-zinc-950 border border-zinc-800 rounded-xl p-4 flex items-center gap-3">
            <Clock size={18} className="text-amber-500" />
            <div>
              <p className="text-zinc-200 font-brand-mono text-lg">
                {fmtTime(resultado.tempoUsado)}
              </p>
              <p className="text-xs text-zinc-500">tempo utilizado na prova</p>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-zinc-950 border border-zinc-800 rounded-xl p-5 mb-8">
        <h2 className="font-display tracking-widest text-sm text-zinc-200 mb-4">
          DESEMPENHO POR MATÉRIA
        </h2>
        <ResponsiveContainer width="100%" height={220}>
          <BarChart data={porMateria}>
            <CartesianGrid strokeDasharray="3 3" stroke="#27272a" vertical={false} />
            <XAxis
              dataKey="materia"
              tick={{ fill: "#a1a1aa", fontSize: 10 }}
              axisLine={{ stroke: "#3f3f46" }}
              interval={0}
              angle={-15}
              textAnchor="end"
              height={60}
            />
            <YAxis
              domain={[0, 100]}
              tick={{ fill: "#71717a", fontSize: 11 }}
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
            <Bar dataKey="taxa" radius={[4, 4, 0, 0]}>
              {porMateria.map((_, i) => (
                <Cell key={i} fill="#c9a24b" />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      <h2 className="font-display tracking-widest text-sm text-zinc-200 mb-4">
        GABARITO COMENTADO
      </h2>
      <div className="space-y-3 mb-8">
        {resultado.perguntas.map((p, i) => {
          const r = resultado.respostas[i];
          const acertou = String(r) === String(p.gabarito);
          return (
            <div key={i} className="bg-zinc-950 border border-zinc-800 rounded-xl p-4">
              <div className="flex items-start gap-3">
                {r == null ? (
                  <Minus className="text-zinc-600 shrink-0 mt-0.5" size={18} />
                ) : acertou ? (
                  <CheckCircle2 className="text-emerald-500 shrink-0 mt-0.5" size={18} />
                ) : (
                  <XCircle className="text-red-500 shrink-0 mt-0.5" size={18} />
                )}
                <div className="flex-1">
                  <p className="text-sm text-zinc-300 mb-1">{p.enunciado}</p>
                  <p className="text-xs text-zinc-500">
                    Gabarito:{" "}
                    <span className="text-amber-400">
                      {p.tipo === "certo_errado"
                        ? p.gabarito
                        : String.fromCharCode(65 + Number(p.gabarito)) +
                          " — " +
                          (p.opcoes?.[Number(p.gabarito)] ?? "")}
                    </span>
                  </p>
                  <p className="text-xs text-zinc-500 mt-1 leading-relaxed">{p.explicacao}</p>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="flex flex-col sm:flex-row gap-3">
        <button
          onClick={onNovoSimulado}
          className="flex-1 flex items-center justify-center gap-2 bg-amber-500 hover:bg-amber-400 text-black font-semibold py-3 rounded-xl"
        >
          <RotateCcw size={16} /> Novo simulado
        </button>
        <button
          onClick={onPainel}
          className="flex-1 flex items-center justify-center gap-2 border border-zinc-800 text-zinc-300 hover:border-zinc-700 py-3 rounded-xl"
        >
          Voltar ao painel <ArrowRight size={16} />
        </button>
      </div>
    </div>
  );
}