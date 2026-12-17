/** Identificação para auditoria sem copiar endereços de e-mail. */
export function auditActorName(profile: { nickname?: string | null; full_name?: string | null } | null): string {
  for (const value of [profile?.nickname, profile?.full_name]) {
    const name = value?.trim();
    if (name && !name.includes("@")) return name;
  }
  return "Colaborador";
}