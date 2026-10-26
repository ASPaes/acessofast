import { supabase } from "@/integrations/supabase/client";

/**
 * Área do revendedor (acessofast.com.br/revendedor).
 *
 * Não usa o login do painel: o revendedor entra com WhatsApp e senha, e o banco
 * devolve uma chave que vira a sessão, guardada neste navegador. Quem foi
 * cadastrado pela equipe, ou esqueceu a senha, recebe o link de acesso
 * (/revendedor/acesso/<chave>) e cria a senha lá dentro.
 *
 * Das vendas ele vê só a quantidade (regra do Ryan, 26/10/2026). Quem se cadastra
 * pelo site espera a aprovação da equipe, em até 1 dia útil, e só então o link
 * passa a valer.
 */

export const PRAZO_APROVACAO = "até 1 dia útil";

const CHAVE_SESSAO = "af_revendedor";
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export const SUPORTE_EMAIL = "suporte@acessofast.com.br";

export function lerSessao(): string | null {
  try {
    const chave = localStorage.getItem(CHAVE_SESSAO);
    return chave && UUID_RE.test(chave) ? chave : null;
  } catch {
    return null;
  }
}

export function gravarSessao(chave: string) {
  try {
    localStorage.setItem(CHAVE_SESSAO, chave);
  } catch {
    // Navegação privada com armazenamento bloqueado: a área abre só nesta visita.
  }
}

export function sair() {
  try {
    localStorage.removeItem(CHAVE_SESSAO);
  } catch {
    // Nada guardado para apagar.
  }
}

export const chaveValida = (chave: string) => UUID_RE.test(chave);

export const linkDeIndicacao = (codigo: string) => `https://acessofast.com.br/r/${codigo}`;

/** Só os dígitos viram (49) 99999-0000 enquanto a pessoa digita. */
export function mascararTelefone(valor: string) {
  const d = valor.replace(/\D/g, "").slice(0, 11);
  if (d.length <= 2) return d.length ? `(${d}` : "";
  if (d.length <= 6) return `(${d.slice(0, 2)}) ${d.slice(2)}`;
  const meio = d.length === 11 ? 7 : 6;
  return `(${d.slice(0, 2)}) ${d.slice(2, meio)}-${d.slice(meio)}`;
}

/**
 * Regra da senha da área (Ryan, 26/10/2026), a mesma que o banco confere em
 * private.revendedor_senha_forte. Espaço não conta como caractere especial.
 */
export const REQUISITOS_SENHA: { rotulo: string; ok: (senha: string) => boolean }[] = [
  { rotulo: "8 caracteres ou mais", ok: (s) => [...s].length >= 8 },
  { rotulo: "Uma letra maiúscula", ok: (s) => /\p{Lu}/u.test(s) },
  { rotulo: "Uma letra minúscula", ok: (s) => /\p{Ll}/u.test(s) },
  { rotulo: "Um caractere especial (! @ # $ …)", ok: (s) => /[^\p{L}\p{N}\s]/u.test(s) },
];

// 72 é o limite do bcrypt, que guarda a senha no banco.
export const senhaForte = (senha: string) =>
  [...senha].length <= 72 && REQUISITOS_SENHA.every((r) => r.ok(senha));

const MENSAGENS: Record<string, string> = {
  muitas_tentativas: "Muitas tentativas seguidas. Aguarde alguns minutos e tente de novo.",
  nome_invalido: "Informe seu nome.",
  telefone_invalido: "WhatsApp inválido. Informe com DDD.",
  pix_invalido: "Informe sua chave Pix.",
  senha_fraca:
    "A senha precisa ter 8 caracteres ou mais, com letra maiúscula, letra minúscula e um caractere especial.",
  aceite_obrigatorio: "É preciso aceitar as regras para se cadastrar.",
  telefone_ja_cadastrado: "Este WhatsApp já tem cadastro. Entre com a sua senha.",
  dados_incorretos: "WhatsApp ou senha incorretos.",
  sem_senha: `Você ainda não criou sua senha. Use o link de acesso que a equipe enviou, ou escreva para ${SUPORTE_EMAIL}.`,
  nao_permitido: "Este link de acesso não vale mais. Entre com WhatsApp e senha.",
};

export const mensagemDeErro = (erro: string | null | undefined) =>
  (erro && MENSAGENS[erro]) || "Não foi possível concluir agora. Tente de novo em instantes.";

export async function cadastrar(dados: {
  nome: string;
  telefone: string;
  pix: string;
  senha: string;
  aceite: boolean;
}) {
  const { data, error } = await supabase.rpc("revendedor_cadastrar", {
    p_nome: dados.nome,
    p_telefone: dados.telefone,
    p_pix: dados.pix,
    p_senha: dados.senha,
    p_aceite: dados.aceite,
  });
  if (error) throw new Error(error.message);
  return (Array.isArray(data) ? data[0] : data) ?? null;
}

export async function entrar(telefone: string, senha: string) {
  const { data, error } = await supabase.rpc("revendedor_entrar", {
    p_telefone: telefone,
    p_senha: senha,
  });
  if (error) throw new Error(error.message);
  return (Array.isArray(data) ? data[0] : data) ?? null;
}

export async function definirSenha(chave: string, senha: string) {
  const { data, error } = await supabase.rpc("revendedor_definir_senha", {
    p_chave: chave,
    p_senha: senha,
  });
  if (error) throw new Error(error.message);
  return data as string | null;
}

export type PainelRevendedor = {
  nome: string;
  codigo: string;
  ativo: boolean;
  tem_senha: boolean;
  /** pendente (cadastro do site esperando a equipe) | recusado | ativo | inativo */
  situacao: string;
  telefone: string | null;
  pix: string | null;
  vendas_total: number;
  vendas_mes: number;
  meses: { mes: string; vendas: number }[];
};

export async function buscarPainel(chave: string): Promise<PainelRevendedor | null> {
  const { data, error } = await supabase.rpc("revendedor_painel", { p_chave: chave });
  if (error) throw new Error(error.message);
  return ((Array.isArray(data) ? data[0] : data) ?? null) as PainelRevendedor | null;
}
