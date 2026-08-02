-- PERFIS
CREATE TABLE public.perfis (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  nome TEXT NOT NULL DEFAULT 'Candidato(a)',
  cargo_alvo TEXT,
  xp INTEGER NOT NULL DEFAULT 0,
  nivel INTEGER NOT NULL DEFAULT 1,
  streak INTEGER NOT NULL DEFAULT 0,
  ultimo_estudo DATE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.perfis TO authenticated;
GRANT ALL ON public.perfis TO service_role;
ALTER TABLE public.perfis ENABLE ROW LEVEL SECURITY;
CREATE POLICY "perfis visiveis para logados" ON public.perfis FOR SELECT TO authenticated USING (true);
CREATE POLICY "usuario cria proprio perfil" ON public.perfis FOR INSERT TO authenticated WITH CHECK (auth.uid() = id);
CREATE POLICY "usuario edita proprio perfil" ON public.perfis FOR UPDATE TO authenticated USING (auth.uid() = id) WITH CHECK (auth.uid() = id);

CREATE OR REPLACE FUNCTION public.criar_perfil_novo_usuario()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.perfis (id, nome)
  VALUES (NEW.id, COALESCE(NEW.raw_user_meta_data->>'nome', split_part(NEW.email, '@', 1)))
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$$;

CREATE TRIGGER on_auth_user_created
AFTER INSERT ON auth.users
FOR EACH ROW EXECUTE FUNCTION public.criar_perfil_novo_usuario();

-- QUESTOES
CREATE TABLE public.questoes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  banca TEXT NOT NULL,
  materia TEXT NOT NULL,
  nivel TEXT NOT NULL DEFAULT 'Médio',
  tipo TEXT NOT NULL DEFAULT 'multipla_escolha',
  enunciado TEXT NOT NULL,
  opcoes JSONB,
  gabarito TEXT NOT NULL,
  explicacao TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT ON public.questoes TO authenticated;
GRANT ALL ON public.questoes TO service_role;
ALTER TABLE public.questoes ENABLE ROW LEVEL SECURITY;
CREATE POLICY "questoes visiveis para logados" ON public.questoes FOR SELECT TO authenticated USING (true);

-- SIMULADOS
CREATE TABLE public.simulados (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  usuario_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  banca TEXT NOT NULL,
  total_questoes INTEGER NOT NULL DEFAULT 0,
  acertos INTEGER NOT NULL DEFAULT 0,
  erros INTEGER NOT NULL DEFAULT 0,
  brancos INTEGER NOT NULL DEFAULT 0,
  tempo_usado_segundos INTEGER NOT NULL DEFAULT 0,
  duracao_configurada_segundos INTEGER NOT NULL DEFAULT 0,
  finalizado_em TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.simulados TO authenticated;
GRANT ALL ON public.simulados TO service_role;
ALTER TABLE public.simulados ENABLE ROW LEVEL SECURITY;
CREATE POLICY "usuario gerencia proprios simulados" ON public.simulados FOR ALL TO authenticated USING (auth.uid() = usuario_id) WITH CHECK (auth.uid() = usuario_id);

-- RESPOSTAS SIMULADO
CREATE TABLE public.respostas_simulado (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  simulado_id UUID NOT NULL REFERENCES public.simulados(id) ON DELETE CASCADE,
  questao_id UUID REFERENCES public.questoes(id) ON DELETE SET NULL,
  resposta_dada TEXT,
  correta BOOLEAN NOT NULL DEFAULT false,
  ordem INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.respostas_simulado TO authenticated;
GRANT ALL ON public.respostas_simulado TO service_role;
ALTER TABLE public.respostas_simulado ENABLE ROW LEVEL SECURITY;
CREATE POLICY "usuario gerencia proprias respostas" ON public.respostas_simulado FOR ALL TO authenticated
  USING (EXISTS (SELECT 1 FROM public.simulados s WHERE s.id = simulado_id AND s.usuario_id = auth.uid()))
  WITH CHECK (EXISTS (SELECT 1 FROM public.simulados s WHERE s.id = simulado_id AND s.usuario_id = auth.uid()));

-- TAREFAS ESTUDO
CREATE TABLE public.tarefas_estudo (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  usuario_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  dia_semana TEXT NOT NULL,
  materia TEXT NOT NULL,
  descricao TEXT,
  concluida BOOLEAN NOT NULL DEFAULT false,
  semana_referencia DATE NOT NULL DEFAULT CURRENT_DATE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.tarefas_estudo TO authenticated;
GRANT ALL ON public.tarefas_estudo TO service_role;
ALTER TABLE public.tarefas_estudo ENABLE ROW LEVEL SECURITY;
CREATE POLICY "usuario gerencia proprias tarefas" ON public.tarefas_estudo FOR ALL TO authenticated USING (auth.uid() = usuario_id) WITH CHECK (auth.uid() = usuario_id);

-- QUESTOES DE EXEMPLO
INSERT INTO public.questoes (banca, materia, nivel, tipo, enunciado, opcoes, gabarito, explicacao) VALUES
('Polícia Federal', 'Direito Constitucional', 'Médio', 'certo_errado', 'Os direitos e garantias fundamentais previstos na Constituição Federal de 1988 alcançam apenas os brasileiros natos.', NULL, 'errado', 'O art. 5º da CF/88 assegura direitos a brasileiros e estrangeiros residentes no País, não apenas a natos.'),
('Polícia Federal', 'Direito Penal', 'Difícil', 'multipla_escolha', 'Sobre o crime de peculato, é correto afirmar que:', '["É crime praticado por particular contra a administração","Exige a qualidade de funcionário público do agente","Só admite a forma culposa","Não admite tentativa"]', '1', 'O peculato é crime funcional, previsto no art. 312 do CP, exigindo a condição de funcionário público.'),
('Polícia Federal', 'Português', 'Fácil', 'multipla_escolha', 'Assinale a alternativa em que a regência verbal está correta:', '["Assisti o filme ontem","Obedeço aos regulamentos","Prefiro estudar do que trabalhar","Cheguei na delegacia às oito"]', '1', 'O verbo obedecer é transitivo indireto e exige a preposição "a": obedecer aos regulamentos.'),
('Banco do Brasil', 'Conhecimentos Bancários', 'Médio', 'multipla_escolha', 'O CDB (Certificado de Depósito Bancário) é um título:', '["De renda variável emitido por empresas","De captação de recursos emitido por bancos","Emitido exclusivamente pelo Tesouro Nacional","De crédito imobiliário isento de IR"]', '1', 'O CDB é um título de renda fixa emitido por bancos para captação de recursos.'),
('Banco do Brasil', 'Matemática Financeira', 'Médio', 'multipla_escolha', 'Um capital de R$ 1.000,00 aplicado a juros simples de 2% ao mês por 5 meses gera juros de:', '["R$ 80,00","R$ 100,00","R$ 104,00","R$ 120,00"]', '1', 'J = C x i x t = 1000 x 0,02 x 5 = R$ 100,00.'),
('Banco do Brasil', 'Atualidades', 'Fácil', 'certo_errado', 'O Banco Central do Brasil é responsável pela definição da meta de inflação no País.', NULL, 'errado', 'A meta de inflação é definida pelo CMN; o Banco Central atua para cumpri-la.'),
('Petrobras', 'Raciocínio Lógico', 'Médio', 'multipla_escolha', 'Se todo engenheiro é técnico e alguns técnicos são gestores, conclui-se necessariamente que:', '["Todo gestor é engenheiro","Alguns engenheiros são gestores","Todo engenheiro é técnico","Nenhum técnico é engenheiro"]', '2', 'A única conclusão necessária é a própria premissa: todo engenheiro é técnico.'),
('Petrobras', 'Informática', 'Fácil', 'certo_errado', 'Em segurança da informação, o princípio da integridade garante que a informação não seja alterada de forma indevida.', NULL, 'certo', 'Integridade trata da exatidão e completude da informação, evitando alterações não autorizadas.'),
('Petrobras', 'Direito Administrativo', 'Médio', 'multipla_escolha', 'A licitação na modalidade pregão é destinada à aquisição de:', '["Obras de grande porte","Bens e serviços comuns","Serviços técnicos especializados de natureza singular","Concessões de serviço público"]', '1', 'O pregão é utilizado para aquisição de bens e serviços comuns, conforme a legislação de licitações.');

REVOKE ALL ON FUNCTION public.criar_perfil_novo_usuario() FROM PUBLIC, anon, authenticated;