import { useCallback, useEffect, useMemo, useState } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import {
  BookOpen,
  CalendarCheck,
  LayoutDashboard,
  Loader2,
  LogOut,
  Menu,
  ShieldCheck,
  User as UserIcon,
  X,
} from "lucide-react";

import { BancoQuestoes } from "@/components/sentinela/banco-questoes";
import { Dashboard } from "@/components/sentinela/dashboard";
import { SentinelaLogo } from "@/components/sentinela/logo";
import { Perfil } from "@/components/sentinela/perfil";
import { PlanoEstudos } from "@/components/sentinela/plano-estudos";
import { SimuladoExam } from "@/components/sentinela/simulado-exam";
import { SimuladoResultado } from "@/components/sentinela/simulado-resultado";
import { SimuladoSetup } from "@/components/sentinela/simulado-setup";
import { supabase } from "@/integrations/supabase/client";
import type {
  ExamConfig,
  ExamState,
  Perfil as PerfilTipo,
  Questao,
  Resultado,
  Simulado,
} from "@/lib/sentinela";

export const Route = createFileRoute("/_authenticated/app")({
  head: () => ({
    meta: [
      { title: "Painel de estudos — Sentinela Concursos" },
      {
        name: "description",
        content:
          "Acompanhe seu desempenho, resolva questões comentadas e faça simulados cronometrados.",
      },
      { property: "og:title", content: "Painel de estudos — Sentinela Concursos" },
      { property: "og:description", content: "Seu painel de preparação para concursos públicos." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: AppShell,
});

type Aba = "painel" | "questoes" | "simulado" | "plano" | "perfil";

const NAV: { id: Aba; label: string; icon: typeof LayoutDashboard }[] = [
  { id: "painel", label: "Painel", icon: LayoutDashboard },
  { id: "questoes", label: "Banco de questões", icon: BookOpen },
  { id: "simulado", label: "Simulado", icon: ShieldCheck },
  { id: "plano", label: "Plano de estudos", icon: CalendarCheck },
  { id: "perfil", label: "Meu perfil", icon: UserIcon },
];

function AppShell() {
  const navigate = useNavigate();
  const { user } = Route.useRouteContext();
  const [aba, setAba] = useState<Aba>("painel");
  const [menuAberto, setMenuAberto] = useState(false);
  const [carregando, setCarregando] = useState(true);
  const [perfil, setPerfil] = useState<PerfilTipo | null>(null);
  const [questoes, setQuestoes] = useState<Questao[]>([]);
  const [historico, setHistorico] = useState<Simulado[]>([]);
  const [examConfig, setExamConfig] = useState<ExamConfig | null>(null);
  const [examState, setExamState] = useState<ExamState | null>(null);
  const [resultado, setResultado] = useState<Resultado | null>(null);

  const carregar = useCallback(async () => {
    const [p, q, h] = await Promise.all([
      supabase.from("perfis").select("*").eq("id", user.id).maybeSingle(),
      supabase.from("questoes").select("*"),
      supabase
        .from("simulados")
        .select("*")
        .eq("usuario_id", user.id)
        .order("finalizado_em", { ascending: true }),
    ]);
    setPerfil((p.data as PerfilTipo) ?? null);
    setQuestoes((q.data as Questao[]) ?? []);
    setHistorico((h.data as Simulado[]) ?? []);
    setCarregando(false);
  }, [user.id]);

  useEffect(() => {
    void carregar();
  }, [carregar]);

  const sair = async () => {
    await supabase.auth.signOut();
    navigate({ to: "/", replace: true });
  };

  const iniciarSimulado = (cfg: ExamConfig) => {
    setResultado(null);
    setExamConfig(cfg);
    setExamState({
      perguntas: cfg.perguntas,
      respostas: cfg.perguntas.map(() => null),
      marcadas: cfg.perguntas.map(() => false),
      atual: 0,
      tempoRestante: cfg.duracaoSegundos,
    });
  };

  const finalizarSimulado = async (r: Resultado) => {
    setExamConfig(null);
    setExamState(null);
    setResultado(r);
    const erros = r.respostas.filter(
      (resp, i) => resp != null && String(resp) !== String(r.perguntas[i]?.gabarito),
    ).length;
    const brancos = r.respostas.filter((resp) => resp == null).length;

    const { data: sim } = await supabase
      .from("simulados")
      .insert({
        usuario_id: user.id,
        banca: r.banca,
        total_questoes: r.total,
        acertos: r.acertos,
        erros,
        brancos,
        tempo_usado_segundos: r.tempoUsado,
      })
      .select()
      .maybeSingle();

    if (sim) {
      await supabase.from("respostas_simulado").insert(
        r.perguntas.map((p, i) => ({
          simulado_id: (sim as Simulado).id,
          questao_id: p.id,
          ordem: i + 1,
          resposta_dada: r.respostas[i] == null ? null : String(r.respostas[i]),
          correta: String(r.respostas[i]) === String(p.gabarito),
        })),
      );
    }

    const xpGanho = r.acertos * 10;
    const hoje = new Date().toISOString().slice(0, 10);
    const novoXp = (perfil?.xp ?? 0) + xpGanho;
    await supabase
      .from("perfis")
      .update({
        xp: novoXp,
        nivel: Math.floor(novoXp / 500) + 1,
        streak: perfil?.ultimo_estudo === hoje ? (perfil?.streak ?? 0) : (perfil?.streak ?? 0) + 1,
        ultimo_estudo: hoje,
      })
      .eq("id", user.id);

    void carregar();
  };

  const salvarCargo = async (cargo: string) => {
    await supabase.from("perfis").update({ cargo_alvo: cargo }).eq("id", user.id);
    setPerfil((p) => (p ? { ...p, cargo_alvo: cargo } : p));
  };

  const conteudo = useMemo(() => {
    if (aba === "painel")
      return (
        <Dashboard
          perfil={perfil}
          historico={historico}
          questoes={questoes}
          goSimulado={() => setAba("simulado")}
        />
      );
    if (aba === "questoes") return <BancoQuestoes questoes={questoes} />;
    if (aba === "simulado") {
      if (resultado)
        return (
          <SimuladoResultado
            resultado={resultado}
            onNovoSimulado={() => setResultado(null)}
            onPainel={() => {
              setResultado(null);
              setAba("painel");
            }}
          />
        );
      return <SimuladoSetup questoes={questoes} onIniciar={iniciarSimulado} />;
    }
    if (aba === "plano") return <PlanoEstudos userId={user.id} />;
    return (
      <Perfil
        perfil={perfil}
        email={user.email}
        historico={historico}
        questoes={questoes}
        onSalvarCargo={salvarCargo}
      />
    );
  }, [aba, perfil, historico, questoes, resultado, user.id, user.email]);

  if (examConfig && examState)
    return (
      <SimuladoExam
        config={examConfig}
        state={examState}
        setState={setExamState}
        onFinalizar={finalizarSimulado}
      />
    );

  return (
    <div className="min-h-screen bg-black font-body text-zinc-100 lg:flex">
      <header className="lg:hidden flex items-center justify-between border-b border-zinc-900 px-4 py-3">
        <div className="flex items-center gap-2">
          <SentinelaLogo size={28} />
          <span className="font-display tracking-[0.22em] text-sm">SENTINELA</span>
        </div>
        <button onClick={() => setMenuAberto((v) => !v)} className="text-zinc-400">
          {menuAberto ? <X size={20} /> : <Menu size={20} />}
        </button>
      </header>

      <aside
        className={`${
          menuAberto ? "block" : "hidden"
        } lg:block lg:w-64 shrink-0 border-b lg:border-b-0 lg:border-r border-zinc-900 bg-zinc-950 p-4 lg:min-h-screen`}
      >
        <div className="hidden lg:flex items-center gap-3 mb-8 px-2">
          <SentinelaLogo size={36} />
          <div>
            <p className="font-display tracking-[0.2em] text-sm text-zinc-50">SENTINELA</p>
            <p className="font-display text-[9px] tracking-[0.4em] text-amber-500">CONCURSOS</p>
          </div>
        </div>
        <nav className="space-y-1">
          {NAV.map((item) => (
            <button
              key={item.id}
              onClick={() => {
                setAba(item.id);
                setMenuAberto(false);
              }}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm ${
                aba === item.id
                  ? "bg-amber-500/10 text-amber-400 border border-amber-500/30"
                  : "text-zinc-400 hover:bg-zinc-900"
              }`}
            >
              <item.icon size={17} /> {item.label}
            </button>
          ))}
        </nav>
        <button
          onClick={sair}
          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm text-zinc-500 hover:text-red-400 mt-6"
        >
          <LogOut size={17} /> Sair da conta
        </button>
      </aside>

      <main className="flex-1">
        {carregando ? (
          <div className="flex h-64 items-center justify-center">
            <Loader2 className="animate-spin text-amber-500" size={26} />
          </div>
        ) : (
          conteudo
        )}
      </main>
    </div>
  );
}