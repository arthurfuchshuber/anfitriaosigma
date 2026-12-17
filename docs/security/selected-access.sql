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

-- Listagem de vendas, calculadora e simulação: corpo idêntico ao atual do banco,
-- com uma única linha nova no início exigindo acesso vigente à área Metas e Vendas.
-- Gestores/admins ativos e vendedores com acesso aprovado continuam passando.

CREATE OR REPLACE FUNCTION public.cm_sales_list(p_seller uuid DEFAULT NULL::uuid, p_month date DEFAULT NULL::date, p_todos boolean DEFAULT false)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare cur date := public.month_start(public.cm_today()); m date := coalesce(public.month_start(p_month), cur); todos boolean; sid uuid; r jsonb; rows jsonb := '[]'::jsonb;
  vali numeric := 0; prazo numeric := 0; aguard numeric := 0; conf numeric := 0; meta numeric := 0; x record; pts jsonb; v numeric; one jsonb;
begin
  IF NOT public.has_area('metas') THEN RAISE EXCEPTION 'sem acesso à área Metas e Vendas'; END IF;
  perform public.cm_run_daily();
  if public.is_manager() then
    sid := coalesce(p_seller, public.cm_my_seller());
    todos := coalesce(p_todos, false) or sid is null;
  else
    sid := public.cm_my_seller(); todos := false;
    if sid is null then return jsonb_build_object('month', m, 'sem_vendedor', true); end if;
  end if;
  if todos then
    for x in select (j ->> 'id')::uuid as id from jsonb_array_elements(public.cm_distribution(m) -> 'sellers') j loop
      r := public.cm_seller_month(x.id, m);
      vali := vali + (r ->> 'validadas')::numeric; prazo := prazo + (r ->> 'em_prazo')::numeric; aguard := aguard + (r ->> 'aguardando')::numeric;
      conf := conf + (r ->> 'confirmado')::numeric; meta := meta + (r ->> 'meta')::numeric;
    end loop;
    r := jsonb_build_object('meta', meta, 'confirmado', conf, 'validadas', vali, 'em_prazo', prazo, 'aguardando', aguard,
      'atingimento', case when meta > 0 then round(conf / meta, 4) end, 'congelamento', public.cm_freeze_at(m));
  else
    r := public.cm_seller_month(sid, m);
  end if;
  for x in select sa.id, sa.status, sa.cliente, sa.first_payment_at, sa.registered_at, pr.name as produto, sl.name as vendedor, c.kind, pr.gera_caixa
           from public.cm_sales sa join public.cm_products pr on pr.id = sa.product_id join public.cm_sellers sl on sl.id = sa.seller_id join public.cm_cobrancas c on c.id = sa.cobranca_id
           where (todos or sa.seller_id = sid) and (sa.month = m or (sa.status = 'aguardando_pagamento' and sa.month = m))
           order by case sa.status when 'validada' then 1 when 'em_prazo' then 2 when 'aguardando_pagamento' then 3 else 4 end, coalesce(sa.first_payment_at, sa.registered_at), sa.created_at loop
    pts := public.cm_sale_points(x.id);
    v := case when x.status in ('em_prazo', 'validada') then (pts ->> 'confirmado')::numeric else (pts ->> 'total')::numeric end;
    rows := rows || jsonb_build_object('id', x.id, 'produto', x.produto || case when x.kind = 'recorrencia' and x.produto like 'Marketing%' then ' · Recorrência' else '' end,
      'cliente', x.cliente, 'vendedor', x.vendedor, 'data', coalesce(x.first_payment_at, x.registered_at), 'pontos', v, 'status', x.status);
  end loop;
  return jsonb_build_object('month', m, 'todos', todos, 'seller', case when todos then null else jsonb_build_object('id', sid, 'name', (select name from public.cm_sellers where id = sid)) end,
    'sellers', (select coalesce(jsonb_agg(jsonb_build_object('id', x2.id, 'name', x2.name) order by x2.name), '[]'::jsonb) from public.cm_sellers x2
                where (public.is_manager() and (x2.active or x2.end_date >= m)) or x2.id = public.cm_my_seller()),
    'hero', r, 'rows', rows);
end $function$;

CREATE OR REPLACE FUNCTION public.cm_calc(p_month date DEFAULT NULL::date, p_seller uuid DEFAULT NULL::uuid)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare cur date := public.month_start(public.cm_today()); m date := coalesce(public.month_start(p_month), cur); sid uuid; r jsonb; d jsonb; rules jsonb := public.cm_rules(m);
  me jsonb; meta numeric; real numeric; falta numeric; produtos jsonb := '[]'::jsonb; e jsonb; need numeric; needs numeric := 0; rec record; emp_real numeric; cob uuid; ppv numeric;
  months jsonb := '[]'::jsonb; x date; st text; scale numeric; peso numeric; s public.cm_sellers; q numeric;
begin
  IF NOT public.has_area('metas') THEN RAISE EXCEPTION 'sem acesso à área Metas e Vendas'; END IF;
  perform public.cm_run_daily();
  sid := case when public.is_manager() then coalesce(p_seller, public.cm_my_seller(), (select id from public.cm_sellers sx where public.cm_seller_in_month(sx, m) order by name limit 1)) else public.cm_my_seller() end;
  if sid is null then return jsonb_build_object('month', m, 'status', public.cm_month_status(m), 'sem_vendedor', true, 'sellers', '[]'::jsonb, 'months', '[]'::jsonb); end if;
  select * into s from public.cm_sellers where id = sid;
  r := public.cm_seller_month(sid, m); d := public.cm_distribution(m);
  meta := (r ->> 'meta')::numeric; real := (r ->> 'confirmado')::numeric; falta := greatest(meta - real, 0);
  for e in select * from jsonb_array_elements(d -> 'empresas') loop
    select coalesce(sum((public.cm_sale_points(sa.id) ->> 'confirmado')::numeric), 0) into emp_real from public.cm_sales sa
      join public.cm_products pr on pr.id = sa.product_id where sa.seller_id = sid and sa.month = m and sa.status in ('em_prazo', 'validada') and pr.empresa_id = (e ->> 'id')::uuid;
    need := greatest(meta * (e ->> 'peso')::numeric - emp_real, 0); needs := needs + need;
    e := e || jsonb_build_object('need', need); produtos := produtos || e;
  end loop;
  scale := case when needs > 0 then falta / needs else 0 end;
  return jsonb_build_object('month', m, 'status', public.cm_month_status(m),
    'months', (select coalesce(jsonb_agg(jsonb_build_object('month', mm, 'status', public.cm_month_status(mm)) order by mm), '[]'::jsonb) from (
        select distinct x2 as mm from (select cur as x2 union select month from public.cm_months union select month from public.cm_freezes) q where x2 >= (cur - interval '2 month') and x2 <= (cur + interval '3 month')) z),
    'sellers', (select coalesce(jsonb_agg(jsonb_build_object('id', x2.id, 'name', x2.name) order by x2.name), '[]'::jsonb) from public.cm_sellers x2
                where (public.is_manager() and public.cm_seller_in_month(x2, m)) or x2.id = public.cm_my_seller()),
    'seller', jsonb_build_object('id', sid, 'name', s.name), 'meta', meta, 'realizado', real, 'falta', falta, 'gatilho', r -> 'gatilho', 'gatilho_pts', r -> 'gatilho_pts',
    'salario', r -> 'salario', 'regua', rules -> 'regua',
    'peso_total', (select coalesce(sum((pj ->> 'peso')::numeric), 0) from jsonb_array_elements(produtos) pj),
    'produtos', (select coalesce(jsonb_agg(jsonb_build_object('cobranca_id', c.id, 'produto', pr.name, 'tipo', public.cm_cob_label(c.kind, pr.gera_caixa), 'peso', (pe ->> 'peso')::numeric,
         'pts', public.cm_cobranca_liquido(c.id, rules -> 'valores'),
         'qtd', case when c.id = (select c2.id from public.cm_cobrancas c2 join public.cm_products p2 on p2.id = c2.product_id where p2.empresa_id = pr.empresa_id and p2.active order by p2.sort, case c2.kind when 'integral' then 1 else 2 end limit 1)
                     and public.cm_cobranca_liquido(c.id, rules -> 'valores') > 0 then ceil((pe ->> 'need')::numeric * scale / public.cm_cobranca_liquido(c.id, rules -> 'valores') * 100) / 100 else 0 end)
         order by pr.sort, c.kind), '[]'::jsonb)
       from public.cm_cobrancas c join public.cm_products pr on pr.id = c.product_id
       join jsonb_array_elements(produtos) pe on (pe ->> 'id')::uuid = pr.empresa_id where pr.active));
end $function$;

CREATE OR REPLACE FUNCTION public.cm_calc_sim(p_month date DEFAULT NULL::date, p_seller uuid DEFAULT NULL::uuid, p_qtds jsonb DEFAULT '{}'::jsonb)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare cur date := public.month_start(public.cm_today()); m date := coalesce(public.month_start(p_month), cur); sid uuid; r jsonb; rules jsonb := public.cm_rules(m);
  extra numeric := 0; pts numeric; ating numeric; fator numeric; bonus numeric; k text; v numeric;
begin
  IF NOT public.has_area('metas') THEN RAISE EXCEPTION 'sem acesso à área Metas e Vendas'; END IF;
  sid := case when public.is_manager() then coalesce(p_seller, public.cm_my_seller(), (select id from public.cm_sellers x where public.cm_seller_in_month(x, m) order by name limit 1)) else public.cm_my_seller() end;
  if sid is null then return jsonb_build_object('month', m, 'sem_vendedor', true); end if;
  r := public.cm_seller_month(sid, m);
  for k, v in select key, value::numeric from jsonb_each_text(coalesce(p_qtds, '{}'::jsonb)) loop
    extra := extra + greatest(v, 0) * coalesce(public.cm_cobranca_liquido(k::uuid, rules -> 'valores'), 0);
  end loop;
  pts := (r ->> 'confirmado')::numeric + extra;
  ating := case when (r ->> 'meta')::numeric > 0 then round(pts / (r ->> 'meta')::numeric, 4) else 0 end;
  fator := public.cm_fator(ating, (r ->> 'gatilho')::numeric, rules);
  bonus := round((r ->> 'salario')::numeric * ating * fator, 2);
  return jsonb_build_object('month', m, 'pontos', round(pts), 'atingimento', ating, 'fator', fator, 'bonus', bonus, 'abaixo_gatilho', ating < (r ->> 'gatilho')::numeric);
end $function$;

-- Helpers e RPCs acima precisam estar disponíveis às policies/usuários autenticados,
-- mas nunca a visitantes. As verificações permanecem dentro das próprias funções.
REVOKE EXECUTE ON FUNCTION public.is_manager(), public.is_admin(), public.has_area(text),
  public.check_duplicate(text,numeric,date), public.cm_preview(date,jsonb), public.cm_products_options(),
  public.cm_sales_list(uuid,date,boolean), public.cm_calc(date,uuid), public.cm_calc_sim(date,uuid,jsonb)
  FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.is_manager(), public.is_admin(), public.has_area(text),
  public.check_duplicate(text,numeric,date), public.cm_preview(date,jsonb), public.cm_products_options(),
  public.cm_sales_list(uuid,date,boolean), public.cm_calc(date,uuid), public.cm_calc_sim(date,uuid,jsonb)
  TO authenticated, service_role;

-- Avatares: nenhuma alteração de policy neste script, por decisão do usuário.
-- O apontamento permanece pendente de auditoria operacional; não foi corrigido
-- nem classificado como falso positivo. Não alterar a visibilidade do bucket aqui.
COMMIT;
