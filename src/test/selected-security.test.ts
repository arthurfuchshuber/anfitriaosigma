import { afterEach, describe, expect, it, vi } from "vitest";
import { auditActorName } from "../../supabase/functions/log-event/actor-name";

const { download, createSignedUrl } = vi.hoisted(() => ({ download: vi.fn(), createSignedUrl: vi.fn() }));
vi.mock("@/integrations/supabase/client", () => ({
  supabase: { storage: { from: () => ({ download, createSignedUrl }) } },
}));
import { openComprovante } from "@/components/comercial/vendas/comprovante";

afterEach(() => { vi.restoreAllMocks(); vi.unstubAllGlobals(); vi.useRealTimers(); vi.clearAllMocks(); });

describe("comprovantes sem links portadores", () => {
  it("consulta o acesso atual e abre somente uma cópia local", async () => {
    vi.useFakeTimers();
    const blob = new Blob(["comprovante"], { type: "application/pdf" });
    download.mockResolvedValue({ data: blob, error: null });
    const createObjectURL = vi.fn(() => "blob:local-copy");
    const revokeObjectURL = vi.fn();
    vi.stubGlobal("URL", { createObjectURL, revokeObjectURL });
    const open = vi.spyOn(window, "open").mockReturnValue(null);
    await openComprovante("user/receipt.pdf");
    expect(download).toHaveBeenCalledWith("user/receipt.pdf");
    expect(createSignedUrl).not.toHaveBeenCalled();
    expect(createObjectURL).toHaveBeenCalledWith(blob);
    expect(open).toHaveBeenCalledWith("blob:local-copy", "_blank", "noopener,noreferrer");
    await vi.advanceTimersByTimeAsync(60_000);
    expect(revokeObjectURL).toHaveBeenCalledWith("blob:local-copy");
  });
  it("não abre comprovantes quando o acesso foi negado", async () => {
    download.mockResolvedValue({ data: null, error: { message: "internal details" } });
    const open = vi.spyOn(window, "open").mockReturnValue(null);
    await expect(openComprovante("user/receipt.pdf")).rejects.toThrow("Não foi possível abrir o comprovante");
    expect(open).not.toHaveBeenCalled();
    expect(createSignedUrl).not.toHaveBeenCalled();
  });
});

describe("identificação no histórico de login", () => {
  it("usa nomes sem recorrer ao e-mail", () => {
    expect(auditActorName({ nickname: "Ana", full_name: "Ana Souza" })).toBe("Ana");
    expect(auditActorName({ nickname: "", full_name: "Ana Souza" })).toBe("Ana Souza");
    expect(auditActorName(null)).toBe("Colaborador");
  });
  it("não copia e-mails digitados nos campos de nome", () => {
    expect(auditActorName({ nickname: "ana@example.com", full_name: "Ana Souza" })).toBe("Ana Souza");
    expect(auditActorName({ nickname: "ana@example.com", full_name: "ana@example.com" })).toBe("Colaborador");
  });
});