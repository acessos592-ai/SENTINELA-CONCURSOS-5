import { useEffect, useState } from "react";
import { CheckCircle2, Loader2 } from "lucide-react";

import { supabase } from "@/integrations/supabase/client";
import {
  CRONOGRAMA_PADRAO,
  DIAS,
  inicioDaSemana,
  type Tarefa,
} from "@/lib/sentinela";

export function PlanoEstudos({ userId }: { userId: string }) {
  const [tarefas, setTarefas] = useState<Tarefa[]>([]);
  const [carregando, setCarregando] = useState(true);

  useEffect(() => {
    const semana = inicioDaSemana();
    (async () => {
      const { data } = await supabase
        .from("tarefas_estudo")
        .select("*")
        .eq("usuario_id", userId)
        .eq("semana_referencia", semana);
      if (data && data.length > 0) {
        setTarefas(data as Tarefa[]);
      } else {
        const novas = Object.entries(CRONOGRAMA_PADRAO).flatMap(([dia, itens]) =>
          itens.map((it) => ({
            usuario_id: userId,
            dia_semana: dia,
            materia: it.materia,
            descricao: it.descricao,
            semana_referencia: semana,
          })),
        );
        const { data: inseridas } = await supabase
          .from("tarefas_estudo")
          .insert(novas)
          .select();
        setTarefas((inseridas as Tarefa[]) || []);
      }
      setCarregando(false);
    })();
  }, [userId]);

  const toggle = async (tarefa: Tarefa) => {
    const novoValor = !tarefa.concluida;
    setTarefas((ts) => ts.map((t) => (t.id === tarefa.id ? { ...t, concluida: novoValor } : t)));
    await supabase.from("tarefas_estudo").update({ concluida: novoValor }).eq("id", tarefa.id);
  };

  if (carregando)
    return (
      <div className="p-8 flex justify-center">
        <Loader2 className="animate-spin text-amber-500" size={24} />
      </div>
    );

  const totalFeitas = tarefas.filter((t) => t.concluida).length;

  return (
    <div className="p-5 lg:p-8 max-w-5xl mx-auto">
      <p className="text-amber-500 font-display text-xs tracking-[0.3em]">ROTINA DE APROVAÇÃO</p>
      <h1 className="font-display text-2xl lg:text-3xl text-zinc-50 mt-1">
        Plano de Estudos da Semana
      </h1>
      <p className="text-zinc-500 text-sm mt-2 mb-2">
        Suas tarefas ficam salvas — o progresso é o mesmo em qualquer aparelho.
      </p>

      <div className="w-full h-2 bg-zinc-900 rounded-full overflow-hidden mb-8 max-w-sm">
        <div
          className="h-full bg-gradient-to-r from-amber-700 via-amber-400 to-amber-200"
          style={{ width: `${tarefas.length ? (totalFeitas / tarefas.length) * 100 : 0}%` }}
        />
      </div>

      <div className="grid md:grid-cols-2 gap-4">
        {DIAS.map((dia) => (
          <div key={dia} className="bg-zinc-950 border border-zinc-800 rounded-xl p-5">
            <h2 className="font-display tracking-widest text-sm text-zinc-200 mb-3">
              {dia.toUpperCase()}
            </h2>
            <div className="space-y-2">
              {tarefas
                .filter((t) => t.dia_semana === dia)
                .map((t) => (
                  <button
                    key={t.id}
                    onClick={() => toggle(t)}
                    className={`w-full flex items-center gap-3 text-left p-3 rounded-lg border ${
                      t.concluida
                        ? "border-emerald-700/50 bg-emerald-900/10"
                        : "border-zinc-800 hover:border-zinc-700"
                    }`}
                  >
                    <span
                      className={`w-5 h-5 rounded border flex items-center justify-center shrink-0 ${
                        t.concluida ? "bg-emerald-500 border-emerald-500" : "border-zinc-700"
                      }`}
                    >
                      {t.concluida && <CheckCircle2 size={14} className="text-black" />}
                    </span>
                    <div>
                      <p
                        className={`text-sm ${
                          t.concluida ? "text-zinc-500 line-through" : "text-zinc-200"
                        }`}
                      >
                        {t.materia}
                      </p>
                      <p className="text-[11px] text-zinc-500">{t.descricao}</p>
                    </div>
                  </button>
                ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}