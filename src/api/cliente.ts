// Fala com o servidor do QMO TAF (antigo ReadyTAF; o endereço da API continua o mesmo). Sem React Native: os testes do servidor também usam este arquivo.
import type { CopiaDados } from '../dominio/sincronia.ts';

export const URL_API = 'https://fsadesigners.com.br/readytaf-api';

export class ErroApi extends Error {
  status: number;

  constructor(status: number, mensagem: string) {
    super(mensagem);
    this.status = status;
  }
}

/** Sem resposta do servidor não há status: 0 significa falta de internet ou servidor fora do ar. */
async function pedir<T>(base: string, caminho: string, token: string | null, metodo = 'GET', corpo?: unknown): Promise<T> {
  let resposta: Response;
  try {
    resposta = await fetch(base + caminho, {
      method: metodo,
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: corpo === undefined ? undefined : JSON.stringify(corpo),
    });
  } catch {
    throw new ErroApi(0, 'Sem conexão');
  }
  const dados = (await resposta.json().catch(() => ({}))) as { erro?: string };
  if (!resposta.ok) throw new ErroApi(resposta.status, dados.erro ?? 'Erro no servidor');
  return dados as T;
}

/** O que o servidor sabe da conta Google. */
export interface DadosConta {
  /** Primeiro nome. */
  nome: string;
  nomeCompleto: string;
  email: string | null;
  foto: string | null;
  /** Identificador da conta no servidor: mostra se quem entrou é a mesma pessoa de antes. */
  conta: string;
  /** Vê o painel do admin. */
  admin: boolean;
}

export interface Sessao extends DadosConta {
  token: string;
}

export interface LinhaAdmin {
  nome: string;
  email: string | null;
  foto: string | null;
  modo: string | null;
  criadaEm: number;
  ultimoAcesso: number | null;
  treinos: number;
  treinos7: number;
  ultimoTreino: number | null;
  sessoes: number;
}

export interface ResumoAdmin {
  agora: number;
  downloads: number | null;
  contas: number;
  novas7: number;
  novas30: number;
  ativos1: number;
  ativos7: number;
  ativos30: number;
  comTreino: number;
  lancaram7: number;
  treinos: number;
  treinos7: number;
  treinos30: number;
  modos: { candidato: number; efetivo: number; semPerfil: number };
  dias: { dia: string; treinos: number; cadastros: number }[];
  linhas: LinhaAdmin[];
}

/** O que o site do QMO sabe da mesma pessoa (mesmo e-mail do Google). */
export interface DadosQmo {
  vinculado: boolean;
  nome?: string;
  /** "Soldado PM", "Aluno-Oficial PM" ou "CFS". */
  objetivo?: string | null;
  cargo?: 'soldado' | 'oficial' | null;
  sexo?: 'M' | 'F' | null;
  nascimento?: string | null;
  /** Data do TAF: a da ficha do professor ou o início do período oficial (Mural do QMO). */
  data_taf?: string | null;
  data_taf_fonte?: 'ficha' | 'mural' | null;
  vip?: boolean;
  taf_professor?: boolean;
  treino_professor?: {
    titulo: string;
    avaliacao: string;
    semanas: number;
    reavaliar_em: string | null;
    publicado_em: string;
    professor: string | null;
    sessoes: { dia: string; titulo: string; descricao: string }[];
  } | null;
  link_taf?: string;
}

export interface Backup {
  versao: number;
  dados: CopiaDados | null;
}

/** Versão instalada; o servidor mostra o aviso de atualização no login de quem está atrasado. */
let versaoDoApp: string | null = null;
export const definirVersaoDoApp = (versao: string | null | undefined) => {
  versaoDoApp = versao ?? null;
};

export const urlDoLogin = (retorno: string, desafio: string, base = URL_API) =>
  `${base}/auth/google/inicio?retorno=${encodeURIComponent(retorno)}&desafio=${encodeURIComponent(desafio)}`
  + (versaoDoApp ? `&versao=${encodeURIComponent(versaoDoApp)}` : '');

/** Versão do APK publicado na página de download. */
export const lerVersaoPublicada = (base = URL_API) =>
  pedir<{ versao: string | null; link: string | null }>(base, '/versao', null);

/** Espera o login no navegador terminar; o servidor segura cada pedido por até 25 s. */
export const aguardarLoginGoogle = (verificador: string, base = URL_API) =>
  pedir<Sessao | { pendente: true }>(base, '/auth/google/aguardar', null, 'POST', { verificador });

export function criarCliente(token: string, base = URL_API) {
  return {
    eu: () => pedir<DadosConta>(base, '/eu', token),
    resumoAdmin: () => pedir<ResumoAdmin>(base, '/admin/resumo', token),
    sair: () => pedir<{ ok: boolean }>(base, '/sair', token, 'POST'),
    apagarConta: () => pedir<{ ok: boolean }>(base, '/conta', token, 'DELETE'),
    lerBackup: () => pedir<Backup>(base, '/dados', token),
    qmo: () => pedir<DadosQmo>(base, '/qmo', token),
    gravarBackup: (versaoBase: number, dados: CopiaDados) =>
      pedir<{ versao: number }>(base, '/dados', token, 'PUT', { versaoBase, dados }),
  };
}

export type Cliente = ReturnType<typeof criarCliente>;
