// @vitest-environment node
import { PGlite } from '@electric-sql/pglite';
import { readFileSync, readdirSync } from 'node:fs';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';

let db: PGlite;
const manager = '00000000-0000-0000-0000-0000000000a2';
const seller = '00000000-0000-0000-0000-0000000000b2';
const outsider = '00000000-0000-0000-0000-0000000000c2';
const as = async (id: string) => db.exec(`reset role; select set_config('request.jwt.claim.sub','${id}',false); set role authenticated;`);
const rows = async (sql: string) => (await db.query<Record<string, unknown>>(sql)).rows;

beforeAll(async () => {
  db = new PGlite();
  await db.exec(`create role anon; create role authenticated; create role service_role;
    create schema auth;
    create table auth.users (id uuid primary key, email text, raw_user_meta_data jsonb default '{}');
    create function auth.uid() returns uuid language sql stable as $$select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid$$;
    grant usage on schema public,auth to anon,authenticated,service_role;`);
  for (const f of readdirSync('supabase/migrations').sort()) await db.exec(readFileSync(`supabase/migrations/${f}`, 'utf8'));
  // Proposta exercitada em banco isolado: NÃO modifica o Lovable Cloud.
  await db.exec(readFileSync('docs/security/selected-access.sql', 'utf8'));
  await db.exec(`insert into auth.users (id,email) values
    ('${manager}','gestor@anfitriaosigma.com.br'),('${seller}','seller@anfitriaosigma.com.br'),('${outsider}','outsider@anfitriaosigma.com.br');
    update public.user_roles set role='gestor' where user_id='${manager}';
    insert into public.area_access(user_id,area,status) values ('${seller}','metas','approved');
    insert into public.sales(seller_id,client_name,client_doc,sale_date,pay_method,total_value)
      values ('${seller}','Cliente Teste','12345678901','2026-10-01','pix',100);
    insert into public.cm_sellers(user_id,name,seniority_id,start_date,effective_from)
      select '${seller}','Vendedor Teste',id,'2026-01-01','2026-01-01' from public.cm_seniorities limit 1;
    insert into public.cm_sales(seller_id,product_id,cobranca_id,cliente,month)
      select s.id,c.product_id,c.id,'Cliente Teste','2026-10-01' from public.cm_sellers s
        cross join public.cm_cobrancas c where s.user_id='${seller}' limit 1;`);
});
afterAll(async () => { await db?.close(); });

describe('SQL selecionado: proteções de acesso propostas', () => {
  it('não revela duplicidade de outro vendedor a usuário sem acesso', async () => {
    await as(outsider);
    expect(await rows(`select public.check_duplicate('12345678901',100,'2026-10-01') id`)).toEqual([{ id: null }]);
    await as(seller);
    expect((await rows(`select public.check_duplicate('12345678901',100,'2026-10-01') id`))[0].id).not.toBeNull();
    await db.exec(`reset role; insert into public.area_access(user_id,area,status) values ('${outsider}','metas','approved');`);
    await as(outsider);
    expect(await rows(`select public.check_duplicate('12345678901',100,'2026-10-01') id`)).toEqual([{ id: null }]);
    await db.exec(`reset role; delete from public.area_access where user_id='${outsider}';`);
  });
  it('usuário autenticado não dispara a validação automática', async () => {
    await as(seller);
    await expect(db.query('select public.run_validation()')).rejects.toThrow(/permission denied/);
  });
  it('catálogo exige acesso aprovado e continua disponível ao vendedor autorizado', async () => {
    await as(outsider);
    await expect(db.query('select public.cm_products_options()')).rejects.toThrow(/sem acesso/);
    await as(seller);
    const result = await rows('select public.cm_products_options() as catalog');
    expect((result[0].catalog as { products: unknown[] }).products.length).toBeGreaterThan(0);
  });
  it('prévia de salários exige gestor', async () => {
    await as(seller);
    await expect(db.query(`select public.cm_preview('2026-10-01',null)`)).rejects.toThrow(/sem permissão/);
    await as(manager);
    expect(await rows(`select public.cm_preview('2026-10-01',null) as preview`)).toHaveLength(1);
  });
  it('vendas, calculadora e simulação exigem acesso vigente e seguem abertas ao vendedor aprovado', async () => {
    await as(seller);
    expect(await rows(`select public.cm_sales_list(null,'2026-10-01',false) r`)).toHaveLength(1);
    expect(await rows(`select public.cm_calc('2026-10-01',null) r`)).toHaveLength(1);
    expect(await rows(`select public.cm_calc_sim('2026-10-01',null,'{}') r`)).toHaveLength(1);
    await as(manager);
    expect(await rows(`select public.cm_sales_list(null,'2026-10-01',true) r`)).toHaveLength(1);
    await db.exec(`reset role; update public.area_access set status='denied' where user_id='${seller}';`);
    await as(seller);
    await expect(db.query(`select public.cm_sales_list(null,'2026-10-01',false)`)).rejects.toThrow(/sem acesso/);
    await expect(db.query(`select public.cm_calc('2026-10-01',null)`)).rejects.toThrow(/sem acesso/);
    await expect(db.query(`select public.cm_calc_sim('2026-10-01',null,'{}')`)).rejects.toThrow(/sem acesso/);
    await db.exec(`reset role; update public.area_access set status='approved' where user_id='${seller}';`);
  });
  it('gestor inativo perde a leitura da equipe mesmo mantendo papel e acesso aprovado', async () => {
    await as(manager);
    expect(await rows('select id from public.cm_sales')).toHaveLength(1);
    await db.exec(`reset role; insert into public.area_access(user_id,area,status) values ('${manager}','metas','approved');
      update public.profiles set active=false where id='${manager}';`);
    await as(manager);
    expect(await rows(`select public.is_manager() manager,public.is_admin() admin,public.has_area('metas') area`)).toEqual([{ manager: false, admin: false, area: false }]);
    expect(await rows('select id from public.cm_sales')).toEqual([]);
  });
});
