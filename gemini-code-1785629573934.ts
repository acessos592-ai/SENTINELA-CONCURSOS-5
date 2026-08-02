import { useEffect, useState } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import {
  CheckCircle2,
  ChevronLeft,
  Loader2,
  LogIn,
  Lock,
  Mail,
  User as UserIcon,
  UserPlus,
} from "lucide-react";

import heroAsset from "@/assets/sentinela-hero.jpg.asset.json";
import { SentinelaLogo } from "@/components/sentinela/logo";
import { Field } from "@/components/sentinela/ui";
import { supabase } from "@/integrations/supabase/client";
import { traduzErroAuth } from "@/lib/sentinela";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Sentinela Concursos — Simulados para Polícia, BB e Petrobras" },
      {
        name: "description",
        content:
          "Plataforma de estudos para concursos públicos: simulados cronometrados, banco de questões comentadas e plano de estudos semanal.",
      },
      { property: "og:title", content: "Sentinela Concursos — Simulados para Polícia, BB e Petrobras" },
      {
        property: "og:description",
        content:
          "Plataforma de estudos para concursos públicos: simulados cronometrados, banco de questões comentadas e plano de estudos semanal.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Landing,
});

function Landing() {
  const navigate = useNavigate();
  const [mode, setMode] = useState<"login" | "cadastro">("login");
  const [nome, setNome] = useState("");
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [carregando, setCarregando] = useState(false);
  const [erro, setErro] = useState("");
  const [avisoCadastro, setAvisoCadastro] = useState(false);
  const [recuperar, setRecuperar] = useState(false);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      if (data.session) navigate({ to: "/app", replace: true });
    });
    const { data: listener } = supabase.auth.onAuthStateChange((event, s) => {
      if (s && (event === "SIGNED_IN" || event === "INITIAL_SESSION")) {
        navigate({ to: "/app", replace: true });
      }
    });
    return () => listener.subscription.unsubscribe();
  }, [navigate]);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErro("");
    setCarregando(true);
    try {
      if (mode === "login") {
        const { error } = await supabase.auth.signInWithPassword({ email, password: senha });
        if (error) throw error;
      } else {
        const { error } = await supabase.auth.signUp({
          email,
          password: senha,
          options: { data: { nome }, emailRedirectTo: window.location.origin },
        });
        if (error) throw error;
        setAvisoCadastro(true);
      }
    } catch (err) {
      setErro(traduzErroAuth((err as Error).message));
    } finally {
      setCarregando(false);
    }
  };

  if (avisoCadastro) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center px-4 font-body">
        <div className="text-center max-w-sm">
          <SentinelaLogo size={56} className="mx-auto mb-4" />
          <h1 className="font-display text-xl text-zinc-50 mb-2">Confirme seu e-mail</h1>
          <p className="text-zinc-400 text-sm">
            Enviamos um link de confirmação para{" "}
            <span className="text-amber-400">{email}</span>. Depois de confirmar, volte aqui e faça
            login.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-black font-body text-zinc-100 grid lg:grid-cols-2">
      <div className="relative hidden lg:block">
        <img
          src={heroAsset.url}
          alt="Candidato do Sentinela Concursos com a logo dourada em escudo"
          className="absolute inset-0 h-full w-full object-cover object-top"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-black/40 via-black/10 to-black" />
        <div className="absolute bottom-10 left-10 right-10">
          <p className="font-display text-3xl tracking-[0.18em] text-zinc-50">
            DISCIPLINA · ESTRATÉGIA · FÉ
          </p>
          <p className="text-zinc-400 text-sm mt-2 max-w-md">
            Simulados cronometrados nas bancas de Polícia, Banco do Brasil e Petrobras, com gabarito
            comentado e plano de estudos semanal.
          </p>
        </div>
      </div>

      <div className="flex items-center justify-center px-4 py-14">
        <div className="w-full max-w-sm">
          <div className="flex flex-col items-center mb-8">
            <div className="pulse-ring rounded-full p-1 mb-3">
              <SentinelaLogo size={64} />
            </div>
            <h1 className="font-display text-2xl tracking-[0.2em] text-zinc-50">SENTINELA</h1>
            <p className="font-display text-[11px] tracking-[0.45em] text-amber-500 mt-1">
              CONCURSOS
            </p>
          </div>

          <div className="bg-zinc-950 border border-zinc-800 rounded-xl p-6">
            {recuperar ? (
              <RecuperarSenha onVoltar={() => setRecuperar(false)} />
            ) : (
              <>
                <div className="flex mb-6 rounded-lg bg-zinc-900 border border-zinc-800 p-1">
                  <button
                    onClick={() => setMode("login")}
                    className={`flex-1 py-2 text-sm font-medium rounded-md ${
                      mode === "login" ? "bg-amber-500 text-black" : "text-zinc-400"
                    }`}
                  >
                    Entrar
                  </button>
                  <button
                    onClick={() => setMode("cadastro")}
                    className={`flex-1 py-2 text-sm font-medium rounded-md ${
                      mode === "cadastro" ? "bg-amber-500 text-black" : "text-zinc-400"
                    }`}
                  >
                    Cadastrar
                  </button>
                </div>
                <form className="space-y-4" onSubmit={onSubmit}>
                  {mode === "cadastro" && (
                    <Field
                      icon={UserIcon}
                      placeholder="Nome completo"
                      value={nome}
                      onChange={setNome}
                    />
                  )}
                  <Field
                    icon={Mail}
                    placeholder="E-mail"
                    type="email"
                    value={email}
                    onChange={setEmail}
                  />
                  <Field
                    icon={Lock}
                    placeholder="Senha (mín. 6 caracteres)"
                    type="password"
                    value={senha}
                    onChange={setSenha}
                    minLength={6}
                  />
                  {erro && <p className="text-red-400 text-xs">{erro}</p>}
                  {mode === "login" && (
                    <button
                      type="button"
                      onClick={() => setRecuperar(true)}
                      className="text-xs text-amber-500 -mt-1"
                    >
                      Esqueci minha senha
                    </button>
                  )}
                  <button
                    type="submit"
                    disabled={carregando}
                    className="w-full bg-amber-500 hover:bg-amber-400 disabled:opacity-50 text-black font-semibold py-2.5 rounded-lg flex items-center justify-center gap-2"
                  >
                    {carregando ? (
                      <Loader2 className="animate-spin" size={16} />
                    ) : mode === "login" ? (
                      <LogIn size={18} />
                    ) : (
                      <UserPlus size={18} />
                    )}
                    {mode === "login" ? "Entrar" : "Criar minha conta"}
                  </button>
                </form>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function RecuperarSenha({ onVoltar }: { onVoltar: () => void }) {
  const [email, setEmail] = useState("");
  const [enviado, setEnviado] = useState(false);
  const [erro, setErro] = useState("");

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErro("");
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/redefinir-senha`,
    });
    if (error) setErro("Não foi possível enviar agora. Tente novamente.");
    else setEnviado(true);
  };

  return (
    <div>
      <button onClick={onVoltar} className="flex items-center gap-1 text-zinc-500 text-xs mb-4">
        <ChevronLeft size={14} /> Voltar ao login
      </button>
      {enviado ? (
        <div className="text-center py-4">
          <CheckCircle2 className="mx-auto text-emerald-500 mb-2" size={32} />
          <p className="text-sm text-zinc-300">
            Se este e-mail estiver cadastrado, enviamos um link de redefinição.
          </p>
        </div>
      ) : (
        <form className="space-y-4" onSubmit={onSubmit}>
          <Field icon={Mail} placeholder="E-mail" type="email" value={email} onChange={setEmail} />
          {erro && <p className="text-red-400 text-xs">{erro}</p>}
          <button
            type="submit"
            className="w-full bg-amber-500 hover:bg-amber-400 text-black font-semibold py-2.5 rounded-lg"
          >
            Enviar link de recuperação
          </button>
        </form>
      )}
    </div>
  );
}