import { useEffect, useMemo, useState } from "react";
import { Play, Shield } from "lucide-react";

import type { ExamConfig, Questao } from "@/lib/sentinela";

export function SimuladoSetup({
  questoes,
  onIniciar,
}: {
  questoes: Questao[];
  onIniciar: (cfg: ExamConfig) => void;
}) {
  const bancas = useMemo(() => [...new Set(questoes.map((q) => q.banca))], [questoes]);
  const materias = useMemo(() => [...new Set(questoes.map((q) => q.materia))], [questoes]);
  const [banca, setBanca] = useState(bancas[0] || "");
  const [materiasSel, setMateriasSel] = useState<string[]>(materias);
  const [qtd, setQtd] = useState(10);
  const [minutos, setMinutos] = useState(60);

  useEffect(() => {
    if (!banca && bancas[0]) setBanca(bancas[0]);
  }, [bancas, banca]);
  useEffect(() => {
    if (materiasSel.length === 0 && materias.length) setMateriasSel(materias);
  }, [materias, materiasSel.length]);

  const toggleMateria = (m: string) =>
    setMateriasSel((s) => (s.includes(m) ? s.filter((x) => x !== m) : [...s, m]));
  const disponiveis = questoes.filter((q) => q.banca === banca && materiasSel.includes(q.materia));

  const iniciar = () => {
    let pool =
      disponiveis.length > 0
        ? disponiveis
        : questoes.filter((q) => materiasSel.includes(q.materia));
    if (pool.length === 0) pool = questoes;
    if (pool.length === 0) return;
    const perguntas: Questao[] = [];
    for (let i = 0; i < qtd; i++) perguntas.push(pool[i % pool.length]!);
    onIniciar({ banca, perguntas, duracaoSegundos: minutos * 60 });
  };

  if (questoes.length === 0) {
    return (
      <div className="p-8 max-w-2xl mx-auto text-center text-zinc-500 text-sm">
        Nenhuma questão cadastrada no banco ainda.
      </div>
    );
  }

  return (
    <div className="p-5 lg:p-8 max-w-4xl mx-auto">
      <p className="text-amber-500 font-display text-xs tracking-[0.3em]">MODO SIMULADO OFICIAL</p>
      <h1 className="font-display text-2xl lg:text-3xl text-zinc-50 mt-1">Configure sua prova</h1>
      <p className="text-zinc-500 text-sm mt-2 mb-8">
        Ambiente cronometrado, sem distrações — idêntico ao dia da prova.
      </p>

      <div className="mb-8">
        <h2 className="font-display tracking-widest text-xs text-zinc-400 mb-3">
          BANCA ORGANIZADORA
        </h2>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          {bancas.map((b) => (
            <button
              key={b}
              onClick={() => setBanca(b)}
              className={`p-4 rounded-xl border text-left ${
                banca === b
                  ? "border-amber-500 bg-amber-500/10"
                  : "border-zinc-800 bg-zinc-950 hover:border-zinc-700"
              }`}
            >
              <Shield size={18} className={banca === b ? "text-amber-400" : "text-zinc-600"} />
              <p
                className={`text-sm font-medium mt-2 ${
                  banca === b ? "text-amber-300" : "text-zinc-300"
                }`}
              >
                {b}
              </p>
            </button>
          ))}
        </div>
      </div>

      <div className="mb-8">
        <h2 className="font-display tracking-widest text-xs text-zinc-400 mb-3">MATÉRIAS</h2>
        <div className="flex flex-wrap gap-2">
          {materias.map((m) => (
            <button
              key={m}
              onClick={() => toggleMateria(m)}
              className={`px-3 py-1.5 rounded-full text-xs border ${
                materiasSel.includes(m)
                  ? "bg-amber-500 border-amber-500 text-black font-medium"
                  : "border-zinc-800 text-zinc-400 hover:border-zinc-700"
              }`}
            >
              {m}
            </button>
          ))}
        </div>
      </div>

      <div className="grid sm:grid-cols-2 gap-6 mb-10">
        <div>
          <h2 className="font-display tracking-widest text-xs text-zinc-400 mb-3">
            QUANTIDADE DE QUESTÕES
          </h2>
          <div className="flex gap-2">
            {[10, 20, 30].map((n) => (
              <button
                key={n}
                onClick={() => setQtd(n)}
                className={`flex-1 py-2.5 rounded-lg text-sm border ${
                  qtd === n
                    ? "bg-amber-500 border-amber-500 text-black font-semibold"
                    : "border-zinc-800 text-zinc-300 hover:border-zinc-700"
                }`}
              >
                {n}
              </button>
            ))}
          </div>
        </div>
        <div>
          <h2 className="font-display tracking-widest text-xs text-zinc-400 mb-3">TEMPO DE PROVA</h2>
          <div className="flex gap-2">
            {[30, 60, 120].map((n) => (
              <button
                key={n}
                onClick={() => setMinutos(n)}
                className={`flex-1 py-2.5 rounded-lg text-sm border ${
                  minutos === n
                    ? "bg-amber-500 border-amber-500 text-black font-semibold"
                    : "border-zinc-800 text-zinc-300 hover:border-zinc-700"
                }`}
              >
                {n} min
              </button>
            ))}
          </div>
        </div>
      </div>

      <button
        onClick={iniciar}
        disabled={materiasSel.length === 0}
        className="w-full flex items-center justify-center gap-2 bg-amber-500 hover:bg-amber-400 disabled:opacity-40 text-black font-semibold py-3.5 rounded-xl"
      >
        <Play size={18} /> Iniciar simulado oficial · {qtd} questões · {minutos} min
      </button>
    </div>
  );
}