-- CORREÇÕES SELECIONADAS DE ACESSO. NÃO APLICADO AUTOMATICAMENTE.
-- Execute no editor SQL do Lovable Cloud em uma única transação.
-- Não altera valores, vendas, regras de cálculo ou registros históricos.
BEGIN;

-- Contas inativas não conservam privilégios de gestão/administração nem acesso aprovado.
CREATE OR REPLACE FUNCTION public.is_manager()
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public
AS $$
  SELECT EXISTS (SELECT 1 FROM public.user_roles r JOIN public.profiles p ON p.id = r.user_id
    WHERE r.user_id = auth.uid() AND p.active AND r.role IN ('gestor','admin'));
$$;
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public
AS $$
  SELECT EXISTS (SELECT 1 FROM public.user_roles r JOIN public.profiles p ON p.id = r.user_id
    WHERE r.user_id = auth.uid() AND p.active AND r.role = 'admin');
$$;
CREATE OR REPLACE FUNCTION public.has_area(a text)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public
AS $$
  SELECT EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND active)
    AND (public.is_manager() OR EXISTS (SELECT 1 FROM public.area_access
      WHERE user_id = auth.uid() AND area = a AND status = 'approved'));
$$;

-- A consulta de duplicidade só devolve vendas que o solicitante pode consultar.
-- A RPC de registro usa este mesmo helper, portanto não revela dup_of de terceiros.
CREATE OR REPLACE FUNCTION public.check_duplicate(p_doc text, p_total numeric, p_date date)
RETURNS uuid LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public
AS $$
  SELECT id FROM public.sales
  WHERE public.has_area('metas') AND (seller_id = auth.uid() OR public.is_manager())
    AND client_doc = public.digits(p_doc) AND public.digits(p_doc) <> ''
    AND total_value = p_total AND status <> 'cancelled'
    AND public.month_start(sale_date) = public.month_start(p_date)
  ORDER BY id LIMIT 1;
$$;

-- Validação automática é tarefa interna, não uma RPC acessível a usuários.
-- O proprietário e service_role continuam executando a rotina de agendamento.
REVOKE EXECUTE ON FUNCTION public.run_validation() FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.run_validation() TO service_role;

-- Prévia do time mantém o contrato e o cálculo; apenas exige gestão ativa.
CREATE OR REPLACE FUNCTION public.cm_preview(p_month date, p_rules jsonb)
RETURNS jsonb LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public
AS $$
BEGIN
  PERFORM public.cm_assert_manager();
  RETURN public.cm_distribution(p_month, p_rules);
END;
$$;

-- Catálogo comercial conserva todos os campos e opções padrão de produtos sem caixa.
CREATE OR REPLACE FUNCTION public.cm_products_options()
RETURNS jsonb LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public
AS $$
BEGIN
  IF NOT public.has_area('metas') THEN
    RAISE EXCEPTION 'sem acesso à área Metas e Vendas';
  END IF;
  RETURN jsonb_build_object(
    'empresas', coalesce((select jsonb_agg(jsonb_build_object('id', id, 'name', name, 'linha', linha, 'peso', peso) order by sort) from public.cm_empresas), '[]'::jsonb),
    'products', coalesce((select jsonb_agg(jsonb_build_object('id', p.id, 'name', p.name, 'empresa_id', p.empresa_id, 'empresa', e.name, 'gera_caixa', p.gera_caixa, 'active', p.active,
      'cobrancas', (select coalesce(jsonb_agg(jsonb_build_object('id', c.id, 'kind', c.kind, 'label', case c.kind when 'integral' then 'Pagamento Integral' else 'Recorrência Mensal' end,
                      'bruto', c.bruto, 'liquido', public.cm_cobranca_liquido(c.id)) order by c.kind), '[]'::jsonb) from public.cm_cobrancas c where c.product_id = p.id),
      'formas', (select case when not p.gera_caixa and not exists (select 1 from public.cm_product_formas z where z.product_id = p.id) then '[{"forma":"cartao","parcela":false,"max":1,"taxa":0},{"forma":"pix","parcela":false,"max":1,"taxa":0},{"forma":"boleto","parcela":false,"max":1,"taxa":0}]'::jsonb else coalesce(jsonb_agg(jsonb_build_object('forma', f.forma, 'parcela', f.parcela, 'max', f.max_parcelas, 'taxa', f.taxa)
                    order by case f.forma when 'cartao' then 1 when 'pix' then 2 else 3 end), '[]'::jsonb) end from public.cm_product_formas f where f.product_id = p.id)
    ) order by p.sort) from public.cm_products p join public.cm_empresas e on e.id = p.empresa_id where p.active or public.is_manager()), '[]'::jsonb));
END;
$$;

-- Helpers e RPCs acima precisam estar disponíveis às policies/usuários autenticados,
-- mas nunca a visitantes. As verificações permanecem dentro das próprias funções.
REVOKE EXECUTE ON FUNCTION public.is_manager(), public.is_admin(), public.has_area(text),
  public.check_duplicate(text,numeric,date), public.cm_preview(date,jsonb), public.cm_products_options()
  FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.is_manager(), public.is_admin(), public.has_area(text),
  public.check_duplicate(text,numeric,date), public.cm_preview(date,jsonb), public.cm_products_options()
  TO authenticated, service_role;

-- Fotos de perfil: o bucket continua público (as fotos abrem pelo link direto, que não
-- depende desta regra). A regra antiga deixava qualquer pessoa LISTAR todos os arquivos;
-- agora cada colaborador só enxerga a própria pasta, o suficiente para trocar a foto.
DROP POLICY IF EXISTS "avatars_read" ON storage.objects;
CREATE POLICY "avatars_read" ON storage.objects FOR SELECT TO authenticated
  USING (bucket_id = 'avatars' AND (storage.foldername(name))[1] = (select auth.uid())::text);
COMMIT;
