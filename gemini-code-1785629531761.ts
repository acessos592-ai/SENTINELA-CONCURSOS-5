import { useMemo, useState } from "react";
import { AlertCircle, ChevronDown, Search } from "lucide-react";

import { Select, Tag } from "./ui";
import type { Questao } from "@/lib/sentinela";

export function BancoQuestoes({ questoes }: { questoes: Questao[] }) {
  const bancas = useMemo(() => [...new Set(questoes.map((q) => q.banca))], [questoes]);
  const materias = useMemo(() => [...new Set(questoes.map((q) => q.materia))], [questoes]);
  const niveis = useMemo(() => [...new Set(questoes.map((q) => q.nivel))], [questoes]);

  const [filtroMateria, setFiltroMateria] = useState("Todas");
  const [filtroBanca, setFiltroBanca] = useState("Todas");
  const [filtroNivel, setFiltroNivel] = useState("Todos");
  const [busca, setBusca] = useState("");
  const [aberta, setAberta] = useState<string | null>(null);
  const [respostaSel, setRespostaSel] = useState<Record<string, string | number>>({});

  const filtradas = questoes.filter(
    (q) =>
      (filtroMateria === "Todas" || q.materia === filtroMateria) &&
      (filtroBanca === "Todas" || q.banca === filtroBanca) &&
      (filtroNivel === "Todos" || q.nivel === filtroNivel) &&
      (busca === "" || q.enunciado.toLowerCase().includes(busca.toLowerCase())),
  );

  return (
    <div className="p-5 lg:p-8 max-w-6xl mx-auto">
      <p className="text-amber-500 font-display text-xs tracking-[0.3em]">ESTUDO DIRIGIDO</p>
      <h1 className="font-display text-2xl lg:text-3xl text-zinc-50 mt-1 mb-6">Banco de Questões</h1>

      <div className="flex flex-wrap gap-3 mb-6">
        <div className="flex items-center gap-2 bg-zinc-900 border border-zinc-800 rounded-lg px-3 flex-1 min-w-[200px]">
          <Search size={15} className="text-zinc-500" />
          <input
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
            placeholder="Buscar por enunciado..."
            className="bg-transparent py-2.5 text-sm outline-none w-full placeholder-zinc-600 text-zinc-100"
          />
        </div>
        <Select value={filtroMateria} onChange={setFiltroMateria} options={["Todas", ...materias]} />
        <Select value={filtroBanca} onChange={setFiltroBanca} options={["Todas", ...bancas]} />
        <Select value={filtroNivel} onChange={setFiltroNivel} options={["Todos", ...niveis]} />
      </div>

      <p className="text-xs text-zinc-500 mb-4 font-brand-mono">
        {filtradas.length} questões encontradas
      </p>

      <div className="space-y-3">
        {filtradas.map((q) => (
          <div key={q.id} className="bg-zinc-950 border border-zinc-800 rounded-xl overflow-hidden">
            <button
              onClick={() => setAberta(aberta === q.id ? null : q.id)}
              className="w-full text-left p-4 flex items-start gap-3"
            >
              <div className="flex-1 min-w-0">
                <div className="flex flex-wrap gap-2 mb-2">
                  <Tag>{q.banca}</Tag>
                  <Tag color="sky">{q.materia}</Tag>
                  <Tag color="zinc">{q.nivel}</Tag>
                </div>
                <p className="text-sm text-zinc-200 leading-relaxed">{q.enunciado}</p>
              </div>
              <ChevronDown
                size={16}
                className={`text-zinc-500 shrink-0 transition-transform mt-1 ${
                  aberta === q.id ? "rotate-180" : ""
                }`}
              />
            </button>
            {aberta === q.id && (
              <div className="px-4 pb-4 border-t border-zinc-900 pt-3">
                {q.tipo === "certo_errado" ? (
                  <div className="flex gap-2 mb-3">
                    {["certo", "errado"].map((op) => {
                      const selecionado = respostaSel[q.id] === op;
                      const correta = q.gabarito === op;
                      const mostrarCor = respostaSel[q.id] != null;
                      return (
                        <button
                          key={op}
                          onClick={() => setRespostaSel((r) => ({ ...r, [q.id]: op }))}
                          className={`px-4 py-2 rounded-lg text-sm font-medium border capitalize ${
                            mostrarCor && correta
                              ? "bg-emerald-500/15 border-emerald-500 text-emerald-400"
                              : mostrarCor && selecionado
                                ? "bg-red-500/15 border-red-500 text-red-400"
                                : "bg-zinc-900 border-zinc-800 text-zinc-300 hover:border-zinc-700"
                          }`}
                        >
                          {op}
                        </button>
                      );
                    })}
                  </div>
                ) : (
                  <div className="space-y-2 mb-3">
                    {(q.opcoes || []).map((op, i) => {
                      const selecionado = respostaSel[q.id] === i;
                      const correta = String(q.gabarito) === String(i);
                      const mostrarCor = respostaSel[q.id] != null;
                      return (
                        <button
                          key={i}
                          onClick={() => setRespostaSel((r) => ({ ...r, [q.id]: i }))}
                          className={`w-full text-left px-3 py-2 rounded-lg text-sm border flex items-center gap-2 ${
                            mostrarCor && correta
                              ? "bg-emerald-500/15 border-emerald-500 text-emerald-300"
                              : mostrarCor && selecionado
                                ? "bg-red-500/15 border-red-500 text-red-300"
                                : "bg-zinc-900 border-zinc-800 text-zinc-300 hover:border-zinc-700"
                          }`}
                        >
                          <span className="font-brand-mono text-xs text-zinc-500">
                            {String.fromCharCode(65 + i)}
                          </span>
                          {op}
                        </button>
                      );
                    })}
                  </div>
                )}
                {respostaSel[q.id] != null && (
                  <div className="bg-zinc-900/70 border border-zinc-800 rounded-lg p-3 text-xs text-zinc-400 leading-relaxed flex gap-2">
                    <AlertCircle size={14} className="text-amber-500 shrink-0 mt-0.5" />
                    <span>
                      <span className="text-amber-400 font-medium">Comentário: </span>
                      {q.explicacao}
                    </span>
                  </div>
                )}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}