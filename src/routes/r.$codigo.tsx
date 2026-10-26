import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect } from "react";
import { capturarIndicacao } from "@/lib/indicacao";

// Link de revendedor (acessofast.com.br/r/<codigo>): guarda a indicação e segue
// para a home. A prévia do link no WhatsApp usa os metadados do site, que vêm da
// raiz. Ver src/lib/indicacao.ts.
export const Route = createFileRoute("/r/$codigo")({
  head: () => ({
    meta: [{ name: "robots", content: "noindex" }],
  }),
  component: LinkDeRevendedor,
});

function LinkDeRevendedor() {
  const { codigo } = Route.useParams();
  const navigate = useNavigate();

  useEffect(() => {
    // Sem await: a navegação é dentro do site, então o registro termina mesmo
    // depois da troca de página, e a pessoa não espera por ele.
    void capturarIndicacao(codigo);
    void navigate({ to: "/", replace: true });
  }, [codigo, navigate]);

  return <div className="min-h-screen bg-background" />;
}
