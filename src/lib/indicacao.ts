import { supabase } from "@/integrations/supabase/client";

/**
 * Link de revendedor: acessofast.com.br/r/<codigo>.
 *
 * Quem abre o link fica marcado neste navegador, sem prazo: quem contratar
 * meses depois ainda conta para o revendedor (regra do Ryan, 26/10/2026). Vale o
 * último link aberto. O código vai junto no cadastro e no checkout
 * (PlanCheckoutDialog), e o banco liga a empresa ao revendedor.
 *
 * O cupom não muda: o link não dá desconto, só registra quem indicou.
 */

const CHAVE_INDICACAO = "af_indicacao";
const CHAVE_VISITANTE = "af_visitante";

// Mesmo formato que o banco aceita (ck_revendedores_codigo).
const CODIGO_RE = /^[a-z0-9][a-z0-9-]{1,30}[a-z0-9]$/;

// Robô que roda JavaScript (o do Google, por exemplo) não é clique de gente.
const ROBO_RE = /bot|crawler|spider|preview|headless|lighthouse/i;

function ler(chave: string): string | null {
  try {
    return localStorage.getItem(chave);
  } catch {
    return null;
  }
}

function gravar(chave: string, valor: string) {
  try {
    localStorage.setItem(chave, valor);
  } catch {
    // Navegação privada com armazenamento bloqueado: segue sem indicação.
  }
}

/** Código do revendedor que trouxe este navegador, se houver. */
export function lerIndicacao(): string | undefined {
  const codigo = ler(CHAVE_INDICACAO);
  return codigo && CODIGO_RE.test(codigo) ? codigo : undefined;
}

/**
 * Id aleatório deste navegador. Só serve para o banco contar um clique por
 * pessoa por dia; não identifica ninguém.
 */
function visitante(): string {
  let id = ler(CHAVE_VISITANTE);
  if (!id) {
    id = crypto.randomUUID();
    gravar(CHAVE_VISITANTE, id);
  }
  return id;
}

/** Conta o clique e guarda o código, se ele for de um revendedor ativo. */
export async function capturarIndicacao(codigoBruto: string) {
  const codigo = codigoBruto.trim().toLowerCase();
  if (!CODIGO_RE.test(codigo) || ROBO_RE.test(navigator.userAgent)) return;
  try {
    const { data, error } = await supabase.rpc("registrar_clique_revendedor", {
      p_codigo: codigo,
      p_visitante: visitante(),
    });
    // Link digitado errado não atribui nada a ninguém.
    if (!error && data === true) gravar(CHAVE_INDICACAO, codigo);
  } catch {
    // Sem rede: a pessoa segue para o site sem indicação.
  }
}
