-- CORREÇÕES SELECIONADAS (2ª parte). NÃO APLICADO AUTOMATICAMENTE.
-- Execute no editor SQL do Lovable Cloud. Não altera vendas, valores nem regras do Comercial v2.
BEGIN;

-- 1) Fotos de perfil: hoje qualquer pessoa pode LISTAR todos os arquivos do bucket.
--    A exibição das fotos usa o endereço público do bucket e não depende desta regra.
--    A leitura via API fica restrita à pasta do próprio usuário, o que mantém o envio
--    e a troca da própria foto (o envio precisa ler o arquivo recém-gravado).
DROP POLICY IF EXISTS "avatars_read" ON storage.objects;
CREATE POLICY "avatars_read" ON storage.objects FOR SELECT TO authenticated
  USING (bucket_id = 'avatars' AND (storage.foldername(name))[1] = (select auth.uid())::text);

-- 2) Registro de vendas do sistema ANTIGO: nenhuma tela o chama mais (o Comercial v2 usa
--    cm_register_sale) e as tabelas antigas estão vazias. Fecha a porta que ainda permitia
--    lançar vendas com quantidades livres, validadas automaticamente.
REVOKE EXECUTE ON FUNCTION public.register_sale(text, text, date, jsonb, text, integer, boolean, text)
  FROM PUBLIC, anon, authenticated;

COMMIT;

-- REVERSÃO (se algo deixar de funcionar):
-- BEGIN;
-- DROP POLICY IF EXISTS "avatars_read" ON storage.objects;
-- CREATE POLICY "avatars_read" ON storage.objects FOR SELECT USING (bucket_id = 'avatars');
-- GRANT EXECUTE ON FUNCTION public.register_sale(text, text, date, jsonb, text, integer, boolean, text) TO authenticated;
-- COMMIT;
