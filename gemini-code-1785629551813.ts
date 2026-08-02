import { useCallback, useEffect, useRef } from "react";
import {
  Bookmark,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Flag,
  XCircle,
} from "lucide-react";

import { SentinelaLogo } from "./logo";
import { Tag } from "./ui";
import { fmtTime, type ExamConfig, type ExamState, type Resultado } from "@/lib/sentinela";

export function SimuladoExam({
  config,
  state,
  setState,
  onFinalizar,
}: {
  config: ExamConfig;
  state: ExamState;
  setState: React.Dispatch<React.SetStateAction<ExamState | null>>;
  onFinalizar: (r: Resultado) => void;
}) {
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const finalizandoRef = useRef(false);
  const stateRef = useRef(state);
  stateRef.current = state;

  useEffect(() => {
    timerRef.current = setInterval(() => {
      setState((s) => {
        if (!s) return s;
        if (s.tempoRestante <= 1) return { ...s, tempoRestante: 0 };
        return { ...s, tempoRestante: s.tempoRestante - 1 };
      });
    }, 1000);
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [setState]);

  const finalizar = useCallback(() => {
    if (finalizandoRef.current) return;
    finalizandoRef.current = true;
    if (timerRef.current) clearInterval(timerRef.current);
    const s = stateRef.current;
    let acertos = 0;
    s.perguntas.forEach((p, i) => {
      const r = s.respostas[i];
      if (r == null) return;
      if (String(r) === String(p.gabarito)) acertos++;
    });
    const tempoUsado = config.duracaoSegundos - s.tempoRestante;
    onFinalizar({
      perguntas: s.perguntas,
      respostas: s.respostas,
      acertos,
      total: s.perguntas.length,
      tempoUsado,
      banca: config.banca,
    });
  }, [config, onFinalizar]);

  useEffect(() => {
    if (state.tempoRestante === 0 && !finalizandoRef.current) finalizar();
  }, [state.tempoRestante, finalizar]);

  const q = state.perguntas[state.atual]!;
  const tempoCritico = state.tempoRestante < 300;

  const responder = (valor: string | number) =>
    setState((s) => {
      if (!s) return s;
      const respostas = [...s.respostas];
      respostas[s.atual] = valor;
      return { ...s, respostas };
    });
  const marcarRevisao = () =>
    setState((s) => {
      if (!s) return s;
      const marcadas = [...s.marcadas];
      marcadas[s.atual] = !marcadas[s.atual];
      return { ...s, marcadas };
    });
  const irPara = (i: number) => setState((s) => (s ? { ...s, atual: i } : s));

  return (
    <div className="min-h-screen bg-black flex flex-col">
      <div className="border-b border-zinc-800 bg-zinc-950 px-4 lg:px-8 py-3 flex items-center justify-between sticky top-0 z-20">
        <div className="flex items-center gap-3">
          <SentinelaLogo size={26} />
          <div>
            <p className="font-display text-xs tracking-widest text-zinc-200">
              SIMULADO OFICIAL · {config.banca}
            </p>
            <p className="text-[11px] text-zinc-500 font-brand-mono">
              Questão {state.atual + 1} de {state.perguntas.length}
            </p>
          </div>
        </div>
        <div
          className={`flex items-center gap-2 font-brand-mono text-lg px-3 py-1.5 rounded-lg border ${
            tempoCritico
              ? "text-red-400 border-red-500/50 bg-red-500/10"
              : "text-amber-400 border-amber-500/30 bg-amber-500/5"
          }`}
        >
          <Clock size={16} />
          {fmtTime(state.tempoRestante)}
        </div>
      </div>

      <div className="flex-1 grid lg:grid-cols-[1fr_260px]">
        <div className="p-5 lg:p-10 max-w-3xl mx-auto w-full">
          <div className="flex flex-wrap gap-2 mb-4">
            <Tag>{q.banca}</Tag>
            <Tag color="sky">{q.materia}</Tag>
          </div>
          <p className="text-zinc-100 text-base lg:text-lg leading-relaxed mb-8">{q.enunciado}</p>

          {q.tipo === "certo_errado" ? (
            <div className="grid grid-cols-2 gap-3">
              {["certo", "errado"].map((op) => (
                <button
                  key={op}
                  onClick={() => responder(op)}
                  className={`py-5 rounded-xl border text-center font-display tracking-widest text-sm capitalize ${
                    state.respostas[state.atual] === op
                      ? "border-amber-500 bg-amber-500/10 text-amber-300"
                      : "border-zinc-800 text-zinc-400 hover:border-zinc-700"
                  }`}
                >
                  {op === "certo" ? (
                    <CheckCircle2 className="mx-auto mb-2" size={20} />
                  ) : (
                    <XCircle className="mx-auto mb-2" size={20} />
                  )}
                  {op}
                </button>
              ))}
            </div>
          ) : (
            <div className="space-y-3">
              {(q.opcoes || []).map((op, i) => (
                <button
                  key={i}
                  onClick={() => responder(i)}
                  className={`w-full text-left px-4 py-3.5 rounded-xl border flex items-center gap-3 ${
                    state.respostas[state.atual] === i
                      ? "border-amber-500 bg-amber-500/10 text-amber-200"
                      : "border-zinc-800 text-zinc-300 hover:border-zinc-700"
                  }`}
                >
                  <span
                    className={`w-6 h-6 rounded-full border flex items-center justify-center text-xs font-brand-mono shrink-0 ${
                      state.respostas[state.atual] === i
                        ? "border-amber-400 text-amber-300"
                        : "border-zinc-700 text-zinc-500"
                    }`}
                  >
                    {String.fromCharCode(65 + i)}
                  </span>
                  {op}
                </button>
              ))}
            </div>
          )}

          <div className="flex items-center justify-between mt-10">
            <button
              onClick={() => irPara(Math.max(0, state.atual - 1))}
              disabled={state.atual === 0}
              className="flex items-center gap-1 text-sm text-zinc-400 disabled:opacity-30 hover:text-zinc-200"
            >
              <ChevronLeft size={16} /> Anterior
            </button>
            <button
              onClick={marcarRevisao}
              className={`flex items-center gap-1.5 text-xs px-3 py-2 rounded-lg border ${
                state.marcadas[state.atual]
                  ? "border-amber-500 text-amber-400 bg-amber-500/10"
                  : "border-zinc-800 text-zinc-500"
              }`}
            >
              <Bookmark size={14} />{" "}
              {state.marcadas[state.atual] ? "Marcada" : "Marcar p/ revisão"}
            </button>
            {state.atual < state.perguntas.length - 1 ? (
              <button
                onClick={() => irPara(state.atual + 1)}
                className="flex items-center gap-1 text-sm text-zinc-400 hover:text-zinc-200"
              >
                Próxima <ChevronRight size={16} />
              </button>
            ) : (
              <button
                onClick={finalizar}
                className="flex items-center gap-2 bg-amber-500 hover:bg-amber-400 text-black font-semibold px-4 py-2 rounded-lg text-sm"
              >
                <Flag size={15} /> Finalizar prova
              </button>
            )}
          </div>
        </div>

        <div className="border-t lg:border-t-0 lg:border-l border-zinc-800 bg-zinc-950 p-5">
          <h3 className="font-display tracking-widest text-xs text-zinc-400 mb-3">
            FOLHA DE RESPOSTAS
          </h3>
          <div className="grid grid-cols-6 lg:grid-cols-5 gap-2 mb-6">
            {state.perguntas.map((_, i) => {
              const respondida = state.respostas[i] != null;
              const marcada = state.marcadas[i];
              const atual = i === state.atual;
              return (
                <button
                  key={i}
                  onClick={() => irPara(i)}
                  className={`aspect-square rounded-md text-xs font-brand-mono flex items-center justify-center border ${
                    atual
                      ? "border-amber-400 bg-amber-500/20 text-amber-300"
                      : marcada
                        ? "border-amber-600 bg-amber-900/20 text-amber-500"
                        : respondida
                          ? "border-emerald-700 bg-emerald-900/20 text-emerald-400"
                          : "border-zinc-800 text-zinc-500"
                  }`}
                >
                  {i + 1}
                </button>
              );
            })}
          </div>
          <button
            onClick={finalizar}
            className="w-full mt-2 flex items-center justify-center gap-2 border border-red-500/40 text-red-400 hover:bg-red-500/10 font-medium py-2.5 rounded-lg text-sm"
          >
            <Flag size={15} /> Encerrar simulado
          </button>
        </div>
      </div>
    </div>
  );
}