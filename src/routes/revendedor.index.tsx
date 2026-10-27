import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { ArrowRight, Link2, Loader2, Share2, UserPlus, Wallet } from "lucide-react";

import { Header } from "@/components/site/Header";
import { Footer } from "@/components/site/Footer";
import { Otto } from "@/components/otto/otto";
import { CampoSenha } from "@/components/site/CampoSenha";
import {
  PRAZO_APROVACAO,
  SUPORTE_EMAIL,
  cadastrar,
  entrar,
  gravarSessao,
  lerSessao,
  mascararTelefone,
  mensagemDeErro,
  sair,
  senhaForte,
} from "@/lib/revendedor";

// Programa de revendedores: a pessoa se cadastra sozinha e sai com o link pronto.
// Quem já é revendedor entra aqui mesmo, com WhatsApp e senha. Ver lib/revendedor.
export const Route = createFileRoute("/revendedor/")({
  head: () => ({
    meta: [
      { title: "Seja um revendedor — Acessofast" },
      {
        name: "description",
        content:
          "Indique o AcessoFast com um link só seu e ganhe R$ 50 por empresa que contratar e pagar o primeiro plano. Pagamento por Pix até o dia 30 do mês.",
      },
      { property: "og:title", content: "Seja um revendedor AcessoFast" },
      {
        property: "og:description",
        content: "R$ 50 por empresa que contratar pelo seu link. Cadastro em um minuto.",
      },
    ],
  }),
  component: RevendedorPage,
});

const passos = [
  {
    n: "01",
    icone: UserPlus,
    titulo: "Cadastre-se",
    texto: `Nome, WhatsApp e chave Pix. Leva um minuto, e a nossa equipe aprova em ${PRAZO_APROVACAO}. Aprovado, o seu link aparece na sua área.`,
  },
  {
    n: "02",
    icone: Share2,
    titulo: "Divulgue o seu link",
    texto:
      "Mande para clientes, grupos e redes. Quem abrir o link e contratar fica ligado a você, mesmo que pague semanas depois.",
  },
  {
    n: "03",
    icone: Wallet,
    titulo: "Receba por Pix",
    texto:
      "Cada empresa que pagar o primeiro plano rende R$ 50. As vendas do mês são somadas e pagas até o dia 30.",
  },
];

const inputCls =
  "h-11 w-full rounded-btn border border-border bg-surface px-3.5 text-[15px] text-text outline-none transition-all placeholder:text-text-muted/70 focus:border-primary focus:ring-4 focus:ring-primary/10";

const botaoCls =
  "inline-flex h-12 w-full items-center justify-center gap-2 rounded-btn bg-primary text-[15px] font-semibold text-primary-foreground shadow-soft transition-all hover:bg-primary-hover disabled:opacity-70";

function RevendedorPage() {
  const [aba, setAba] = useState<"cadastro" | "entrar">("cadastro");
  // A sessão vive no navegador: só dá para ler depois de montar.
  const [jaEntrou, setJaEntrou] = useState(false);
  useEffect(() => {
    setJaEntrou(lerSessao() !== null);
  }, []);

  return (
    <div className="min-h-screen text-text">
      <Header />
      <main>
        <section className="relative overflow-hidden pt-28 pb-24 mesh-hero sm:pt-32">
          {/* No celular: título, formulário e só depois o passo a passo, para o cadastro não
              ficar lá embaixo. No desktop o formulário fica à direita, acompanhando a rolagem. */}
          <div className="relative mx-auto grid max-w-6xl gap-10 px-6 lg:grid-cols-[1.1fr_1fr] lg:gap-x-14">
            <div className="lg:col-start-1">
              {/* O Otto flutuante já está na tela; no celular, dois ocupariam espaço demais. */}
              <Otto estado="ola" className="hidden w-20 sm:block" />
              <p className="text-sm font-semibold uppercase tracking-[0.14em] text-primary sm:mt-6">
                Programa de revendedores
              </p>
              <h1 className="mt-3 text-balance text-4xl font-extrabold tracking-tight text-text sm:text-5xl md:leading-[1.08]">
                Indique o AcessoFast e ganhe
                <span className="block text-primary">R$ 50 por venda.</span>
              </h1>
              <p className="mt-5 max-w-xl text-pretty text-lg text-text-muted">
                Você recebe um link só seu. Cada empresa que contratar por ele e pagar o primeiro
                plano rende R$ 50, pagos por Pix até o dia 30 do mês.
              </p>
            </div>

            <div className="lg:col-start-2 lg:row-span-2 lg:row-start-1">
              <div className="lg:sticky lg:top-28">
                <div className="rounded-card border border-border bg-surface p-6 shadow-soft sm:p-8">
                  {jaEntrou ? (
                    <SessaoAberta onSair={() => setJaEntrou(false)} />
                  ) : (
                    <>
                      <div
                        role="tablist"
                        className="grid grid-cols-2 gap-1 rounded-btn border border-border bg-surface-2 p-1"
                      >
                        {/* No celular o rótulo curto cabe numa linha só. */}
                        {(
                          [
                            ["cadastro", "Cadastrar", "Quero ser revendedor"],
                            ["entrar", "Entrar", "Já sou revendedor"],
                          ] as const
                        ).map(([valor, curto, longo]) => (
                          <button
                            key={valor}
                            type="button"
                            role="tab"
                            aria-selected={aba === valor}
                            onClick={() => setAba(valor)}
                            className={`h-10 rounded-btn px-2 text-sm font-semibold transition-colors ${
                              aba === valor
                                ? "bg-surface text-text shadow-soft"
                                : "text-text-muted hover:text-text"
                            }`}
                          >
                            <span className="sm:hidden">{curto}</span>
                            <span className="hidden sm:inline">{longo}</span>
                          </button>
                        ))}
                      </div>
                      <div className="mt-6">
                        {aba === "cadastro" ? <FormCadastro /> : <FormEntrar />}
                      </div>
                    </>
                  )}
                </div>
              </div>
            </div>

            <div className="lg:col-start-1">
              <ol id="regras" className="space-y-4">
                {passos.map((p) => (
                  <li
                    key={p.n}
                    className="flex gap-4 rounded-card border border-border bg-surface/80 p-5 shadow-soft"
                  >
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                      <p.icone className="h-5 w-5" strokeWidth={1.75} />
                    </div>
                    <div>
                      <p className="text-base font-semibold text-text">
                        <span className="mr-2 font-mono text-sm text-accent-blue">{p.n}</span>
                        {p.titulo}
                      </p>
                      <p className="mt-1 text-[15px] leading-relaxed text-text-muted">{p.texto}</p>
                    </div>
                  </li>
                ))}
              </ol>

              <p className="mt-6 text-sm leading-relaxed text-text-muted">
                Conta como venda a empresa que contratou pelo seu link e pagou o primeiro plano, uma
                vez por empresa. Mensalidades seguintes não somam de novo. Você acompanha as suas
                vendas na sua área, com o WhatsApp e a senha do cadastro.
              </p>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}

function SessaoAberta({ onSair }: { onSair: () => void }) {
  return (
    <div className="text-center">
      <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-primary/10 text-primary">
        <Link2 className="h-6 w-6" strokeWidth={1.75} />
      </div>
      <p className="mt-4 text-lg font-semibold text-text">Você já entrou neste navegador.</p>
      <p className="mt-1 text-sm text-text-muted">Seu link e suas vendas estão na sua área.</p>
      <a href="/revendedor/painel" className={`${botaoCls} mt-6`}>
        Abrir minha área
        <ArrowRight className="h-4 w-4" />
      </a>
      <button
        type="button"
        onClick={() => {
          sair();
          onSair();
        }}
        className="mt-3 text-sm font-medium text-text-muted hover:text-text"
      >
        Não sou eu, sair
      </button>
    </div>
  );
}

function Campo({
  label,
  erro,
  dica,
  children,
}: {
  label: string;
  erro?: string;
  dica?: string;
  children: React.ReactNode;
}) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-sm font-medium text-text">{label}</span>
      {children}
      {erro ? (
        <span className="mt-1 block text-sm text-danger">{erro}</span>
      ) : (
        dica && <span className="mt-1 block text-xs text-text-muted">{dica}</span>
      )}
    </label>
  );
}

function FormCadastro() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ nome: "", telefone: "", pix: "", senha: "", aceite: false });
  const [erros, setErros] = useState<Partial<Record<keyof typeof form, string>>>({});
  const [falha, setFalha] = useState<string | null>(null);
  const [enviando, setEnviando] = useState(false);

  const set = <K extends keyof typeof form>(k: K, v: (typeof form)[K]) => {
    setForm((f) => ({ ...f, [k]: v }));
    setErros((e) => ({ ...e, [k]: undefined }));
  };

  const validar = () => {
    const e: typeof erros = {};
    if (form.nome.trim().length < 2) e.nome = "Informe seu nome.";
    const digitos = form.telefone.replace(/\D/g, "").length;
    if (digitos < 10 || digitos > 11) e.telefone = "Informe o WhatsApp com DDD.";
    if (form.pix.trim().length < 3) e.pix = "Informe sua chave Pix.";
    if (!senhaForte(form.senha)) e.senha = "A senha ainda não cumpre todos os requisitos.";
    if (!form.aceite) e.aceite = "É preciso aceitar para se cadastrar.";
    setErros(e);
    return Object.keys(e).length === 0;
  };

  const enviar = async () => {
    setFalha(null);
    if (enviando || !validar()) return;
    setEnviando(true);
    try {
      const r = await cadastrar({
        nome: form.nome.trim(),
        telefone: form.telefone,
        pix: form.pix.trim(),
        senha: form.senha,
        aceite: form.aceite,
      });
      if (!r?.chave) {
        setFalha(mensagemDeErro(r?.erro));
        setEnviando(false);
        return;
      }
      gravarSessao(r.chave);
      void navigate({ to: "/revendedor/painel", search: { novo: 1 } });
    } catch (err) {
      console.error("[revendedor] cadastro falhou:", err);
      setFalha(mensagemDeErro(null));
      setEnviando(false);
    }
  };

  return (
    <form
      className="space-y-4"
      onSubmit={(e) => {
        e.preventDefault();
        void enviar();
      }}
    >
      <Campo label="Nome" erro={erros.nome}>
        <input
          className={inputCls}
          value={form.nome}
          onChange={(e) => set("nome", e.target.value)}
          placeholder="Seu nome ou o da sua empresa"
          autoComplete="name"
          maxLength={120}
        />
      </Campo>
      <Campo label="WhatsApp" erro={erros.telefone} dica="É com ele que você entra na sua área.">
        <input
          type="tel"
          inputMode="numeric"
          className={inputCls}
          value={form.telefone}
          onChange={(e) => set("telefone", mascararTelefone(e.target.value))}
          placeholder="(49) 99999-0000"
          autoComplete="tel"
        />
      </Campo>
      <Campo label="Chave Pix" erro={erros.pix} dica="Onde você recebe as comissões.">
        <input
          className={inputCls}
          value={form.pix}
          onChange={(e) => set("pix", e.target.value)}
          placeholder="CPF, e-mail, telefone ou chave aleatória"
          maxLength={140}
        />
      </Campo>
      <Campo label="Crie uma senha" erro={erros.senha}>
        <CampoSenha className={inputCls} value={form.senha} onChange={(v) => set("senha", v)} />
      </Campo>

      <label className="flex items-start gap-3 pt-1">
        <input
          type="checkbox"
          className="mt-0.5 h-4 w-4 rounded border-border text-primary focus:ring-primary"
          checked={form.aceite}
          onChange={(e) => set("aceite", e.target.checked)}
        />
        <span className="text-sm text-text-muted">
          Li e aceito as{" "}
          <a href="#regras" className="font-medium text-primary hover:underline">
            regras do programa
          </a>{" "}
          e a{" "}
          <a href="/privacidade" className="font-medium text-primary hover:underline">
            Política de Privacidade
          </a>
          .
        </span>
      </label>
      {erros.aceite && <p className="-mt-2 text-sm text-danger">{erros.aceite}</p>}

      {falha && (
        <p className="rounded-btn border border-danger/30 bg-danger/10 px-3 py-2 text-sm text-danger">
          {falha}
        </p>
      )}

      <button type="submit" disabled={enviando} data-otto-feliz className={botaoCls}>
        {enviando && <Loader2 className="h-4 w-4 animate-spin" />}
        {enviando ? "Enviando…" : "Enviar cadastro"}
      </button>
      <p className="text-center text-sm text-text-muted">
        O cadastro passa pela aprovação da nossa equipe, em {PRAZO_APROVACAO}.
      </p>
    </form>
  );
}

function FormEntrar() {
  const navigate = useNavigate();
  const [telefone, setTelefone] = useState("");
  const [senha, setSenha] = useState("");
  const [falha, setFalha] = useState<string | null>(null);
  const [enviando, setEnviando] = useState(false);

  const enviar = async () => {
    setFalha(null);
    if (enviando) return;
    if (telefone.replace(/\D/g, "").length < 10 || !senha) {
      setFalha("Informe o WhatsApp com DDD e a senha.");
      return;
    }
    setEnviando(true);
    try {
      const r = await entrar(telefone, senha);
      if (!r?.chave) {
        setFalha(mensagemDeErro(r?.erro));
        setEnviando(false);
        return;
      }
      gravarSessao(r.chave);
      void navigate({ to: "/revendedor/painel" });
    } catch (err) {
      console.error("[revendedor] login falhou:", err);
      setFalha(mensagemDeErro(null));
      setEnviando(false);
    }
  };

  return (
    <form
      className="space-y-4"
      onSubmit={(e) => {
        e.preventDefault();
        void enviar();
      }}
    >
      <Campo label="WhatsApp">
        <input
          type="tel"
          inputMode="numeric"
          className={inputCls}
          value={telefone}
          onChange={(e) => setTelefone(mascararTelefone(e.target.value))}
          placeholder="(49) 99999-0000"
          autoComplete="tel"
        />
      </Campo>
      <Campo label="Senha">
        <input
          type="password"
          className={inputCls}
          value={senha}
          onChange={(e) => setSenha(e.target.value)}
          autoComplete="current-password"
          maxLength={72}
        />
      </Campo>

      {falha && (
        <p className="rounded-btn border border-danger/30 bg-danger/10 px-3 py-2 text-sm text-danger">
          {falha}
        </p>
      )}

      <button type="submit" disabled={enviando} className={botaoCls}>
        {enviando && <Loader2 className="h-4 w-4 animate-spin" />}
        {enviando ? "Entrando…" : "Entrar"}
      </button>

      <p className="text-center text-sm text-text-muted">
        Esqueceu a senha? Escreva para{" "}
        <a href={`mailto:${SUPORTE_EMAIL}`} className="font-medium text-primary hover:underline">
          {SUPORTE_EMAIL}
        </a>{" "}
        e mandamos um link de acesso novo.
      </p>
    </form>
  );
}
