import { useEffect, useMemo, useState } from "react";
import { Loader2, Trophy } from "lucide-react";
import {
  PolarAngleAxis,
  PolarGrid,
  Radar,
  RadarChart,
  ResponsiveContainer,
} from "recharts";

import { supabase } from "@/integrations/supabase/client";
import type { Perfil as PerfilTipo, Questao, Simulado } from "@/lib/sentinela";

type RankingItem = { id: string; nome: string; xp: number; nivel: number };

export function Perfil({
  perfil,
  email,
  historico,
  questoes,
  onSalvarCargo,
}: {
  perfil: PerfilTipo | null;
  email?: string;
  historico: Simulado[];
  questoes: Questao[];
  onSalvarCargo: (cargo: string) => Promise<void>;
}) {
  const [ranking, setRanking] = useState<RankingItem[]>([]);
  const [cargo, setCargo] = useState(perfil?.cargo_alvo ?? "");
  const [salvando, setSalvando] = useState(false);

  useEffect(() => {
    supabase
      .from("perfis")
      .select("id, nome, xp, nivel")
      .order("xp", { ascending: false })
      .limit(10)
      .then(({ data }) => setRanking((data as RankingItem[]) || []));
  }, []);

  const radarData = useMemo(() => {
    const acertosPorMateria: Record<string, { acertos: number; total: number }> = {};
    questoes.forEach((q) => {
      acertosPorMateria[q.materia] = acertosPorMateria[q.materia] || { acertos: 0, total: 0 };
      acertosPorMateria[q.materia]!.total++;
    });
    return Object.entries(acertosPorMateria).map(([materia, v]) => ({
      materia: materia.split(" ")[0],
      valor: v.total,
    }));
  }, [questoes]);

  const salvar = async () => {
    setSalvando(true);
    await onSalvarCargo(cargo);
    setSalvando(false);
  };

  return (
    <div className="p-5 lg:p-8 max-w-4xl mx-auto">
      <p className="text-amber-500 font-display text-xs tracking-[0.3em]">DOSSIÊ DO CANDIDATO</p>
      <h1 className="font-display text-2xl lg:text-3xl text-zinc-50 mt-1 mb-8">Meu Perfil</h1>

      <div className="bg-zinc-950 border border-zinc-800 rounded-xl p-6 flex flex-wrap items-center gap-5 mb-8">
        <div className="w-16 h-16 rounded-full bg-gradient-to-br from-amber-700 to-amber-300 flex items-center justify-center font-display text-xl text-black shrink-0">
          {(perfil?.nome || "C").charAt(0).toUpperCase()}
        </div>
        <div>
          <p className="font-display text-lg text-zinc-50">{perfil?.nome || "Candidato(a)"}</p>
          <p className="text-sm text-zinc-500">{email}</p>
          <p className="text-xs text-amber-500 mt-1">{perfil?.cargo_alvo}</p>
        </div>
        <div className="ml-auto flex gap-6">
          <div className="text-center">
            <p className="font-display text-xl text-zinc-50">{perfil?.nivel ?? 1}</p>
            <p className="text-[11px] text-zinc-500">Nível</p>
          </div>
          <div className="text-center">
            <p className="font-display text-xl text-amber-400">{perfil?.streak ?? 0}</p>
            <p className="text-[11px] text-zinc-500">Ofensiva</p>
          </div>
          <div className="text-center">
            <p className="font-display text-xl text-zinc-50">{historico.length}</p>
            <p className="text-[11px] text-zinc-500">Simulados</p>
          </div>
        </div>
      </div>

      <div className="bg-zinc-950 border border-zinc-800 rounded-xl p-5 mb-8">
        <h2 className="font-display tracking-widest text-sm text-zinc-200 mb-3">CARGO-ALVO</h2>
        <div className="flex flex-wrap gap-3">
          <input
            value={cargo}
            onChange={(e) => setCargo(e.target.value)}
            placeholder="Ex.: Agente da Polícia Federal"
            className="flex-1 min-w-[220px] bg-zinc-900 border border-zinc-800 rounded-lg px-3 py-2.5 text-sm text-zinc-100 placeholder-zinc-600 outline-none focus:border-amber-500/60"
          />
          <button
            onClick={salvar}
            disabled={salvando}
            className="bg-amber-500 hover:bg-amber-400 disabled:opacity-50 text-black font-semibold px-5 rounded-lg text-sm flex items-center gap-2"
          >
            {salvando && <Loader2 className="animate-spin" size={15} />} Salvar
          </button>
        </div>
      </div>

      {radarData.length > 0 && (
        <div className="bg-zinc-950 border border-zinc-800 rounded-xl p-5 mb-8">
          <h2 className="font-display tracking-widest text-sm text-zinc-200 mb-4">
            MAPA DE COMPETÊNCIAS
          </h2>
          <ResponsiveContainer width="100%" height={280}>
            <RadarChart data={radarData}>
              <PolarGrid stroke="#27272a" />
              <PolarAngleAxis dataKey="materia" tick={{ fill: "#a1a1aa", fontSize: 11 }} />
              <Radar dataKey="valor" stroke="#c9a24b" fill="#c9a24b" fillOpacity={0.25} />
            </RadarChart>
          </ResponsiveContainer>
        </div>
      )}

      <div className="bg-zinc-950 border border-zinc-800 rounded-xl p-5">
        <h2 className="font-display tracking-widest text-sm text-zinc-200 mb-4 flex items-center gap-2">
          <Trophy size={15} className="text-amber-500" /> RANKING GERAL
        </h2>
        <div className="space-y-2">
          {ranking.map((r, i) => (
            <div
              key={r.id}
              className={`flex items-center justify-between p-3 rounded-lg ${
                r.id === perfil?.id
                  ? "bg-amber-500/10 border border-amber-500/30"
                  : "border border-zinc-900"
              }`}
            >
              <div className="flex items-center gap-3">
                <span className="font-brand-mono text-sm text-zinc-500 w-5">{i + 1}º</span>
                <span
                  className={`text-sm ${
                    r.id === perfil?.id ? "text-amber-300 font-medium" : "text-zinc-300"
                  }`}
                >
                  {r.nome}
                </span>
              </div>
              <span className="font-brand-mono text-xs text-zinc-500">
                {r.xp} XP · Nível {r.nivel}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}