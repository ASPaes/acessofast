import { createFileRoute } from "@tanstack/react-router";
import { Header } from "@/components/site/Header";
import { Footer } from "@/components/site/Footer";
import { Otto } from "@/components/otto/otto";
import { MessageCircle } from "lucide-react";

// Convite do grupo do AcessoFast no WhatsApp. O painel mostra o mesmo link na
// volta da compra de créditos (src/components/convite-grupo-whatsapp.tsx do
// repo do painel). Trocou o link? Troque nos dois.
const LINK_GRUPO_WHATSAPP = "https://chat.whatsapp.com/CrFBEtSZ5t9HOHzpTpbRYA";

export const Route = createFileRoute("/obrigado")({
  component: ObrigadoPage,
  head: () => ({
    meta: [
      { title: "Pagamento confirmado — Acessofast" },
      {
        name: "description",
        content:
          "Pagamento confirmado. Em instantes você recebe um e-mail com o link para definir sua senha e acessar o painel do Acessofast.",
      },
      { name: "robots", content: "noindex" },
    ],
  }),
});

function ObrigadoPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <main className="flex flex-1 items-center justify-center px-6 py-24">
        <section className="mx-auto w-full max-w-xl rounded-card border border-border bg-surface p-8 text-center shadow-soft sm:p-12">
          <Otto estado="concluido" className="mx-auto w-28" />

          <h1 className="mt-6 text-3xl font-extrabold tracking-tight text-text sm:text-4xl">
            Pagamento confirmado!
          </h1>

          <p className="mx-auto mt-4 max-w-md text-pretty text-lg leading-relaxed text-text">
            Estamos preparando sua conta. Em instantes você receberá um e-mail com o link para
            definir sua senha e acessar o painel.
          </p>

          <p className="mx-auto mt-5 max-w-md text-sm leading-relaxed text-text-muted">
            Não recebeu em alguns minutos? Verifique sua caixa de spam. O e-mail é enviado para o
            endereço usado na compra.
          </p>

          <div className="mt-8 rounded-card border border-border bg-surface-2 p-6">
            <p className="text-base font-semibold text-text">
              Entre no grupo do AcessoFast no WhatsApp
            </p>
            <p className="mx-auto mt-2 max-w-sm text-sm leading-relaxed text-text-muted">
              Um clique no botão e você entra direto no nosso grupo.
            </p>
            <a
              href={LINK_GRUPO_WHATSAPP}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-5 inline-flex h-12 items-center justify-center gap-2 rounded-btn bg-primary px-6 text-[15px] font-semibold text-primary-foreground shadow-soft transition-all hover:-translate-y-[1px] hover:bg-primary-hover"
            >
              <MessageCircle className="h-5 w-5" aria-hidden />
              Entrar no grupo
            </a>
          </div>

          <div className="mt-8 border-t border-border pt-6">
            <a
              href="https://app.acessofast.com.br"
              className="text-sm font-medium text-primary transition-colors hover:text-primary-hover"
            >
              Já definiu sua senha? Entrar no painel
            </a>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
