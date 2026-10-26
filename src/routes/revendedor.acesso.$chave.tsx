import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect } from "react";
import { chaveValida, gravarSessao } from "@/lib/revendedor";

// Link de acesso que a equipe manda ao revendedor (primeiro acesso ou senha
// esquecida): guarda a sessão e abre a área, que pede a senha se ainda não houver.
export const Route = createFileRoute("/revendedor/acesso/$chave")({
  head: () => ({
    meta: [{ name: "robots", content: "noindex" }],
  }),
  component: LinkDeAcesso,
});

function LinkDeAcesso() {
  const { chave } = Route.useParams();
  const navigate = useNavigate();

  useEffect(() => {
    if (chaveValida(chave)) gravarSessao(chave);
    void navigate({ to: chaveValida(chave) ? "/revendedor/painel" : "/revendedor", replace: true });
  }, [chave, navigate]);

  return <div className="min-h-screen bg-background" />;
}
