import { supabase } from "@/integrations/supabase/client";

/** Envia o comprovante ao bucket privado `comprovantes` (pasta = id do usuário, como exige a policy). Devolve o caminho. */
export async function uploadComprovante(file: File, uid: string): Promise<string> {
  const safe = file.name.normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^\w.-]+/g, "_").slice(-80);
  const path = `${uid}/${Date.now()}-${safe}`;
  const { error } = await supabase.storage.from("comprovantes").upload(path, file, { upsert: false, contentType: file.type || undefined });
  if (error) throw new Error(error.message);
  return path;
}
export async function openComprovante(path: string) {
  // Cada abertura consulta a policy com a sessão atual; não emite um link portador.
  const { data, error } = await supabase.storage.from("comprovantes").download(path);
  if (error || !data) throw new Error("Não foi possível abrir o comprovante");
  const url = URL.createObjectURL(data);
  window.open(url, "_blank", "noopener,noreferrer");
  // A cópia já aberta não pode ser retirada do usuário; a URL local não é pública.
  window.setTimeout(() => URL.revokeObjectURL(url), 60_000);
}
export const fileLabel = (path: string) => path.split("/").pop()!.replace(/^\d+-/, "");
