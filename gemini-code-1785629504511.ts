export type Questao = {
  id: string;
  banca: string;
  materia: string;
  nivel: string;
  tipo: string;
  enunciado: string;
  opcoes: string[] | null;
  gabarito: string;
  explicacao: string | null;
};

export type Perfil = {
  id: string;
  nome: string;
  cargo_alvo: string | null;
  xp: number;
  nivel: number;
  streak: number;
  ultimo_estudo: string | null;
};

export type Simulado = {
  id: string;
  banca: string;
  total_questoes: number;
  acertos: number;
  erros: number;
  brancos: number;
  tempo_usado_segundos: number;
  finalizado_em: string;
};

export type Tarefa = {
  id: string;
  dia_semana: string;
  materia: string;
  descricao: string | null;
  concluida: boolean;
};

export type ExamConfig = {
  banca: string;
  perguntas: Questao[];
  duracaoSegundos: number;
};

export type ExamState = {
  perguntas: Questao[];
  respostas: (string | number | null)[];
  marcadas: boolean[];
  atual: number;
  tempoRestante: number;
};

export type Resultado = {
  perguntas: Questao[];
  respostas: (string | number | null)[];
  acertos: number;
  total: number;
  tempoUsado: number;
  banca: string;
};

export const fmtTime = (s: number) => {
  const h = Math.floor(s / 3600)
    .toString()
    .padStart(2, "0");
  const m = Math.floor((s % 3600) / 60)
    .toString()
    .padStart(2, "0");
  const sec = Math.floor(s % 60)
    .toString()
    .padStart(2, "0");
  return `${h}:${m}:${sec}`;
};

export const DIAS = ["Segunda", "Terça", "Quarta", "Quinta", "Sexta", "Sábado", "Domingo"];

export const CRONOGRAMA_PADRAO: Record<string, { materia: string; descricao: string }[]> = {
  Segunda: [
    { materia: "Direito Constitucional", descricao: "Teoria + 15 questões" },
    { materia: "Português", descricao: "Revisão de regência" },
  ],
  Terça: [
    { materia: "Direito Penal", descricao: "Teoria + 20 questões" },
    { materia: "Raciocínio Lógico", descricao: "Lista de exercícios" },
  ],
  Quarta: [{ materia: "Simulado parcial", descricao: "30 questões cronometradas" }],
  Quinta: [
    { materia: "Direito Administrativo", descricao: "Teoria + 15 questões" },
    { materia: "Informática", descricao: "Redes e segurança" },
  ],
  Sexta: [{ materia: "Revisão geral", descricao: "Pontos fracos da semana" }],
  Sábado: [{ materia: "Simulado oficial completo", descricao: "Banca da sua prova-alvo" }],
  Domingo: [{ materia: "Descanso ativo", descricao: "Leitura de atualidades" }],
};

export function inicioDaSemana() {
  const d = new Date();
  const dia = d.getDay();
  const diff = d.getDate() - dia + (dia === 0 ? -6 : 1);
  const seg = new Date(d.setDate(diff));
  return seg.toISOString().slice(0, 10);
}

export function traduzErroAuth(msg = "") {
  if (msg.includes("Invalid login credentials")) return "E-mail ou senha incorretos. Se ainda não tem conta, use Cadastrar.";
  if (msg.includes("already registered") || msg.includes("User already registered"))
    return "Este e-mail já está cadastrado.";
  if (msg.includes("Password should be at least"))
    return "A senha precisa ter pelo menos 6 caracteres.";
  if (msg.toLowerCase().includes("weak") || msg.includes("known to be weak"))
    return "Essa senha é muito comum e foi vazada em ataques. Escolha uma senha mais forte (letras, números e símbolos).";
  if (msg.includes("Email not confirmed")) return "Confirme seu e-mail pelo link que enviamos antes de entrar.";
  if (msg.includes("For security purposes") || msg.includes("rate limit"))
    return "Muitas tentativas. Aguarde alguns segundos e tente de novo.";

  return "Não foi possível concluir. Tente novamente.";
}