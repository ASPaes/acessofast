import { useEffect, useRef, useState } from "react";

// O protótipo clicável do app do computador, inteiro, no lugar da réplica de
// telas que existia aqui: conectar, sessão, arquivos, abas, menus, marcadores,
// configurações e a barra "Simulador" (pedido de acesso, mensagem do técnico,
// tema). Mora em public/prototipo-desktop, cópia de
// acessofast-desktop/prototipo (a27fd46, o protótipo aprovado, já com o Otto) com duas
// mudanças: noindex no index.html e, no app.js, a janela nunca maximiza (o
// botão fica só no desenho, sem data-a; o duplo clique na barra de abas e a
// sessão aberta não maximizam mais), porque dentro da página ela não tem
// para onde crescer e maximizada só corta os cartões. Mudou o protótipo, copie
// de novo e refaça as duas.
//
// Ele é desenhado para uma tela de 1280x800 e entra reduzido para a largura da
// seção, sem mudar nada nele: clique e rolagem funcionam como lá.

const LARGURA = 1280;
const ALTURA = 800;
/** Largura útil da seção no computador (max-w-6xl menos o respiro), para o primeiro desenho. */
const LARGURA_INICIAL = 1104;

/** Longe da tela, as animações do protótipo param (o atributo vai no <html> dele). */
const PAUSA =
  "[data-fora] *, [data-fora] *::before, [data-fora] *::after { animation-play-state: paused !important; }";

export function PrototipoDesktop() {
  const caixa = useRef<HTMLDivElement>(null);
  const quadro = useRef<HTMLIFrameElement>(null);
  const fora = useRef(true);
  const [escala, setEscala] = useState(LARGURA_INICIAL / LARGURA);
  const [carregar, setCarregar] = useState(false);

  useEffect(() => {
    const el = caixa.current;
    if (!el) return;
    const medir = () => setEscala(el.clientWidth / LARGURA);
    medir();
    const observador = new ResizeObserver(medir);
    observador.observe(el);
    return () => observador.disconnect();
  }, []);

  // O protótipo é uma página inteira que roda na mesma linha de execução do site,
  // e montá-lo trava a tela por uns 100 a 400 ms. Com loading="lazy" isso caía na
  // abertura do site, também para quem nunca chega aqui; esperando só a seção
  // chegar perto, caía no meio da rolagem; esperando só a página parar, caía logo
  // depois de abrir, com a pessoa já olhando. Então ele carrega quando a pessoa
  // para perto da seção: nada está rolando e o Otto flutua sem depender disso.
  useEffect(() => {
    const el = caixa.current;
    if (carregar || !el) return;
    let perto = false;
    let espera = 0;
    const aguardar = () => {
      window.clearTimeout(espera);
      if (perto) espera = window.setTimeout(() => setCarregar(true), 500);
    };
    const observador = new IntersectionObserver(
      ([entrada]) => {
        perto = entrada.isIntersecting;
        aguardar();
      },
      { rootMargin: "100% 0px" },
    );
    observador.observe(el);
    window.addEventListener("scroll", aguardar, { passive: true });
    return () => {
      window.clearTimeout(espera);
      observador.disconnect();
      window.removeEventListener("scroll", aguardar);
    };
  }, [carregar]);

  // Longe da seção, as animações dele ficam paradas: rodando escondidas, elas
  // ocupavam o processador o tempo todo.
  useEffect(() => {
    const el = caixa.current;
    if (!el) return;
    const observador = new IntersectionObserver(
      ([entrada]) => {
        fora.current = !entrada.isIntersecting;
        quadro.current?.contentDocument?.documentElement.toggleAttribute("data-fora", fora.current);
      },
      { rootMargin: "50% 0px" },
    );
    observador.observe(el);
    return () => observador.disconnect();
  }, []);

  function aoCarregar() {
    const doc = quadro.current?.contentDocument;
    if (!doc) return;
    const estilo = doc.createElement("style");
    estilo.textContent = PAUSA;
    doc.head.append(estilo);
    doc.documentElement.toggleAttribute("data-fora", fora.current);
  }

  return (
    <>
      <div
        ref={caixa}
        className="relative w-full overflow-hidden rounded-card border border-border bg-[#060d18] shadow-soft"
        style={{ height: ALTURA * escala }}
      >
        {carregar && (
          <iframe
            ref={quadro}
            src="/prototipo-desktop/index.html"
            title="Protótipo do app AcessoFast para computador"
            onLoad={aoCarregar}
            className="absolute top-0 left-0 origin-top-left border-0"
            style={{ width: LARGURA, height: ALTURA, transform: `scale(${escala})` }}
          />
        )}
      </div>
      <p className="mt-3 text-center text-sm text-text-muted sm:hidden">
        No celular a janela fica pequena: abra no computador para mexer à vontade.
      </p>
    </>
  );
}
