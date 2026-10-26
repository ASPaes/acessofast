import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  AlertTriangle,
  CalendarDays,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  KeyRound,
  Loader2,
  LogOut,
  MessageCircle,
  TrendingUp,
  XCircle,
} from "lucide-react";

import { Header } from "@/components/site/Header";
import { Footer } from "@/components/site/Footer";
import { Otto } from "@/components/otto/otto";
import { CampoSenha } from "@/components/site/CampoSenha";
import {
  PRAZO_APROVACAO,
  SUPORTE_EMAIL,
  buscarPainel,
  definirSenha,
  lerSessao,
  linkDeIndicacao,
  mascararTelefone,
  mensagemDeErro,
  sair,
  senhaForte,
  type PainelRevendedor,
} from "@/lib/revendedor";

// Área do revendedor. Das vendas mostra só a quantidade, como o Ryan pediu: nada de
// empresa, valor ou clique. A sessão é a chave guardada no navegador (lib/revendedor).
export const Route = createFileRoute("/revendedor/painel")({
  validateSearch: (s: Record<string, unknown>): { novo?: 1 } =>
    s.novo === 1 || s.novo === "1" ? { novo: 1 } : {},
  head: () => ({
    meta: [{ title: "Minha área — Revendedor Acessofast" }, { name: "robots", content: "noindex" }],
  }),
  component: AreaDoRevendedor,
});

const PAINEL_KEY = "revendedor-painel";

function nomeDoMes(competencia: string) {
  const s = new Date(`${competencia}T12:00:00`).toLocaleDateString("pt-BR", {
    month: "long",
    year: "numeric",
  });
  return s.charAt(0).toUpperCase() + s.slice(1);
}

const vendas = (n: number) => (n === 1 ? "venda" : "vendas");

function AreaDoRevendedor() {
  const navigate = useNavigate();
  const { novo } = Route.useSearch();
  // undefined = ainda não leu o navegador; null = sem sessão.
  const [chave, setChave] = useState<string | null | undefined>(undefined);

  useEffect(() => {
    const atual = lerSessao();
    if (!atual) void navigate({ to: "/revendedor", replace: true });
    setChave(atual);
  }, [navigate]);

  const painel = useQuery({
    queryKey: [PAINEL_KEY, chave],
    enabled: !!chave,
    queryFn: () => buscarPainel(chave!),
  });

  const p = painel.data;

  return (
    <div className="min-h-screen text-text">
      <Header />
      <main className="mx-auto max-w-4xl px-6 pt-32 pb-24">
        {!chave || painel.isPending ? (
          <div className="flex justify-center py-24">
            <Loader2 className="h-6 w-6 animate-spin text-text-muted" />
          </div>
        ) : painel.isError ? (
          <Aviso>Não foi possível carregar a sua área agora. Tente de novo em instantes.</Aviso>
        ) : !p ? (
          <AcessoMudou />
        ) : (
          <Conteudo p={p} chave={chave} novo={novo === 1} />
        )}
      </main>
      <Footer />
    </div>
  );
}

function Aviso({ children }: { children: React.ReactNode }) {
  return (
    <div className="rounded-card border border-border bg-surface p-8 text-center text-text-muted shadow-soft">
      {children}
    </div>
  );
}

// A chave guardada não abre mais nada: a equipe gerou um acesso novo.
function AcessoMudou() {
  useEffect(() => {
    sair();
  }, []);
  return (
    <Aviso>
      <p className="text-lg font-semibold text-text">Seu acesso mudou.</p>
      <p className="mt-2">Entre de novo com o seu WhatsApp e a sua senha.</p>
      <a
        href="/revendedor"
        className="mt-6 inline-flex h-11 items-center rounded-btn bg-primary px-6 text-sm font-semibold text-primary-foreground hover:bg-primary-hover"
      >
        Entrar
      </a>
    </Aviso>
  );
}

function Conteudo({ p, chave, novo }: { p: PainelRevendedor; chave: string; novo: boolean }) {
  const navigate = useNavigate();
  const link = linkDeIndicacao(p.codigo);
  const primeiroNome = p.nome.trim().split(/\s+/)[0];
  // Aprovado (ativo ou pausado): já tem link e vendas para mostrar.
  const aprovado = p.situacao === "ativo" || p.situacao === "inativo";

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex items-center gap-4">
          <Otto
            estado={p.situacao === "pendente" ? "aguardando" : novo ? "concluido" : "ola"}
            className="w-16"
          />
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.14em] text-primary">
              Área do revendedor
            </p>
            <h1 className="mt-1 text-3xl font-extrabold tracking-tight text-text sm:text-4xl">
              Olá, {primeiroNome}
            </h1>
          </div>
        </div>
        <button
          type="button"
          onClick={() => {
            sair();
            void navigate({ to: "/revendedor" });
          }}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-text-muted hover:text-text"
        >
          <LogOut className="h-4 w-4" />
          Sair
        </button>
      </div>

      {p.situacao === "pendente" && (
        <section className="rounded-card border border-[#e8b34a]/30 bg-[#e8b34a]/10 p-6 sm:p-8">
          <div className="flex items-start gap-4">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#e8b34a]/15 text-[#e8b34a]">
              {novo ? <CheckCircle2 className="h-6 w-6" /> : <Clock className="h-6 w-6" />}
            </div>
            <div>
              <h2 className="text-xl font-semibold text-text">
                {novo ? "Cadastro recebido!" : "Seu cadastro está em análise"}
              </h2>
              <p className="mt-2 text-[15px] leading-relaxed text-text-muted">
                Nossa equipe confere os cadastros, e a aprovação sai em {PRAZO_APROVACAO}. Assim que
                aprovarmos, o seu link aparece aqui e já pode ser divulgado.
              </p>
              <p className="mt-2 text-[15px] leading-relaxed text-text-muted">
                Para voltar depois, entre em acessofast.com.br/revendedor com o seu WhatsApp e a sua
                senha.
              </p>
            </div>
          </div>
        </section>
      )}

      {p.situacao === "recusado" && (
        <section className="rounded-card border border-border bg-surface p-6 shadow-soft sm:p-8">
          <div className="flex items-start gap-4">
            <XCircle className="mt-0.5 h-6 w-6 shrink-0 text-danger" />
            <div>
              <h2 className="text-xl font-semibold text-text">Seu cadastro não foi aprovado</h2>
              <p className="mt-2 text-[15px] leading-relaxed text-text-muted">
                Se quiser entender o motivo, escreva para{" "}
                <a
                  href={`mailto:${SUPORTE_EMAIL}`}
                  className="font-medium text-primary hover:underline"
                >
                  {SUPORTE_EMAIL}
                </a>
                .
              </p>
            </div>
          </div>
        </section>
      )}

      {p.situacao === "inativo" && (
        <div className="flex items-start gap-3 rounded-card border border-[#e8b34a]/30 bg-[#e8b34a]/10 p-4 text-sm text-text">
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-[#e8b34a]" />
          <p>
            Seu link está pausado e não marca indicações novas. Para entender o motivo, escreva para{" "}
            {SUPORTE_EMAIL}.
          </p>
        </div>
      )}

      {!p.tem_senha && <CriarSenha chave={chave} />}

      {aprovado && (
        <>
          <CartaoDoLink link={link} />

          <div className="grid gap-4 sm:grid-cols-2">
            <Numero titulo="Vendas neste mês" valor={p.vendas_mes} icone={TrendingUp} destaque />
            <Numero titulo="Vendas no total" valor={p.vendas_total} icone={CalendarDays} />
          </div>

          <section className="rounded-card border border-border bg-surface p-6 shadow-soft">
            <h2 className="text-lg font-semibold text-text">Suas vendas por mês</h2>
            {p.meses.length === 0 ? (
              <p className="mt-2 text-[15px] text-text-muted">
                Ainda sem vendas. Elas aparecem aqui assim que a primeira empresa que abriu o seu
                link pagar o plano.
              </p>
            ) : (
              <ul className="mt-4 divide-y divide-border">
                {p.meses.map((m) => (
                  <li key={m.mes} className="flex items-center justify-between py-3 text-[15px]">
                    <span className="text-text">{nomeDoMes(m.mes)}</span>
                    <span className="font-semibold tabular-nums text-text">
                      {m.vendas}{" "}
                      <span className="font-normal text-text-muted">{vendas(m.vendas)}</span>
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </>
      )}

      <div className="grid gap-4 md:grid-cols-2">
        <section className="rounded-card border border-border bg-surface p-6 shadow-soft">
          <h2 className="text-lg font-semibold text-text">Como funciona</h2>
          <ul className="mt-3 space-y-2 text-[15px] leading-relaxed text-text-muted">
            <li>
              Conta como venda a empresa que abriu o seu link, contratou e pagou o primeiro plano.
            </li>
            <li>Cada empresa conta uma vez. Mensalidades seguintes não somam de novo.</li>
            <li>As vendas do mês são pagas por Pix até o dia 30.</li>
          </ul>
        </section>
        <section className="rounded-card border border-border bg-surface p-6 shadow-soft">
          <h2 className="text-lg font-semibold text-text">Seus dados</h2>
          <dl className="mt-3 space-y-2 text-[15px]">
            <div className="flex justify-between gap-4">
              <dt className="text-text-muted">WhatsApp</dt>
              <dd className="text-right text-text">
                {p.telefone ? mascararTelefone(p.telefone) : "—"}
              </dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-text-muted">Chave Pix</dt>
              <dd className="break-all text-right text-text">{p.pix ?? "—"}</dd>
            </div>
          </dl>
          <p className="mt-4 text-sm text-text-muted">
            Para mudar algum dado, escreva para{" "}
            <a
              href={`mailto:${SUPORTE_EMAIL}`}
              className="font-medium text-primary hover:underline"
            >
              {SUPORTE_EMAIL}
            </a>
            .
          </p>
        </section>
      </div>
    </div>
  );
}

function CartaoDoLink({ link }: { link: string }) {
  const [copiado, setCopiado] = useState(false);
  const mensagem = `Conheça o AcessoFast, acesso remoto e suporte de TI com preço previsível: ${link}`;

  return (
    <section className="rounded-card border border-primary/30 bg-primary/5 p-6 shadow-soft sm:p-8">
      <p className="text-sm font-semibold text-text">Seu link de indicação</p>
      <p className="mt-2 break-all font-mono text-lg font-semibold text-primary sm:text-xl">
        {link}
      </p>
      <p className="mt-2 text-sm text-text-muted">
        Quem abrir este link e contratar o AcessoFast conta como venda sua, mesmo que pague semanas
        depois.
      </p>
      <div className="mt-5 flex flex-wrap gap-3">
        <button
          type="button"
          onClick={async () => {
            try {
              await navigator.clipboard.writeText(link);
              setCopiado(true);
              setTimeout(() => setCopiado(false), 2000);
            } catch {
              // Sem acesso à área de transferência: o link está à vista para copiar à mão.
            }
          }}
          className="inline-flex h-11 items-center gap-2 rounded-btn bg-primary px-5 text-sm font-semibold text-primary-foreground shadow-soft transition-all hover:bg-primary-hover"
        >
          {copiado ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
          {copiado ? "Copiado" : "Copiar link"}
        </button>
        <a
          href={`https://wa.me/?text=${encodeURIComponent(mensagem)}`}
          target="_blank"
          rel="noreferrer"
          className="inline-flex h-11 items-center gap-2 rounded-btn border border-border bg-surface px-5 text-sm font-semibold text-text transition-all hover:bg-surface-2"
        >
          <MessageCircle className="h-4 w-4" />
          Enviar no WhatsApp
        </a>
      </div>
    </section>
  );
}

function Numero({
  titulo,
  valor,
  icone: Icone,
  destaque,
}: {
  titulo: string;
  valor: number;
  icone: typeof TrendingUp;
  destaque?: boolean;
}) {
  return (
    <div className="rounded-card border border-border bg-surface p-6 shadow-soft">
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium text-text-muted">{titulo}</p>
        <Icone className={`h-5 w-5 ${destaque ? "text-primary" : "text-text-muted"}`} />
      </div>
      <p className="mt-3 text-5xl font-extrabold tabular-nums tracking-tight text-text">{valor}</p>
      <p className="mt-1 text-sm text-text-muted">{vendas(valor)}</p>
    </div>
  );
}

// Primeiro acesso (cadastrado pela equipe) ou acesso novo depois de esquecer a senha.
function CriarSenha({ chave }: { chave: string }) {
  const queryClient = useQueryClient();
  const [senha, setSenha] = useState("");
  const [falha, setFalha] = useState<string | null>(null);
  const [salvando, setSalvando] = useState(false);

  const salvar = async () => {
    setFalha(null);
    if (!senhaForte(senha)) {
      setFalha(mensagemDeErro("senha_fraca"));
      return;
    }
    setSalvando(true);
    try {
      const erro = await definirSenha(chave, senha);
      if (erro) {
        setFalha(mensagemDeErro(erro));
        setSalvando(false);
        return;
      }
      await queryClient.invalidateQueries({ queryKey: [PAINEL_KEY] });
    } catch {
      setFalha(mensagemDeErro(null));
      setSalvando(false);
    }
  };

  return (
    <section className="rounded-card border border-[#e8b34a]/30 bg-[#e8b34a]/10 p-6">
      <div className="flex items-start gap-3">
        <KeyRound className="mt-0.5 h-5 w-5 shrink-0 text-[#e8b34a]" />
        <div className="flex-1">
          <h2 className="font-semibold text-text">Crie sua senha</h2>
          <p className="mt-1 text-sm text-text-muted">
            Com ela você volta aqui quando quiser, em acessofast.com.br/revendedor, usando o seu
            WhatsApp.
          </p>
          <form
            className="mt-4 space-y-3"
            onSubmit={(e) => {
              e.preventDefault();
              void salvar();
            }}
          >
            <CampoSenha
              value={senha}
              onChange={setSenha}
              className="h-11 w-full rounded-btn border border-border bg-surface px-3.5 text-[15px] text-text outline-none focus:border-primary focus:ring-4 focus:ring-primary/10"
            />
            <button
              type="submit"
              disabled={salvando}
              className="inline-flex h-11 items-center gap-2 rounded-btn bg-primary px-5 text-sm font-semibold text-primary-foreground hover:bg-primary-hover disabled:opacity-70"
            >
              {salvando && <Loader2 className="h-4 w-4 animate-spin" />}
              Salvar senha
            </button>
          </form>
          {falha && <p className="mt-2 text-sm text-danger">{falha}</p>}
        </div>
      </div>
    </section>
  );
}
