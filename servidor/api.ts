import { createHash, randomBytes, randomUUID } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { createServer } from 'node:http';
import type { IncomingMessage, Server, ServerResponse } from 'node:http';
import { gzipSync } from 'node:zlib';

import { validarCopia } from '../src/dominio/sincronia.ts';
import type { BancoSqlite, Conta } from './banco.ts';
import { LoginGoogle, paginaDeRetorno } from './google.ts';
import { AcessoAdmin, paginaAdmin, paginaAdminDesligado, paginaEntrarAdmin, resumirAdmin } from './admin.ts';
import type { ConfigAdmin } from './admin.ts';
import { paginaApagarConta, paginaAtualizar, paginaInicial, paginaPrivacidade } from './paginas.ts';
import { precisaAtualizar, versaoValida } from '../src/dominio/versao.ts';
import type { ConfigGoogle, UsuarioGoogle } from './google.ts';
import { LigacaoQmo } from './qmo.ts';
import type { ConfigQmo } from './qmo.ts';

/** Uns 10 mil treinos cabem com folga. */
const TAMANHO_MAXIMO_CORPO = 5_000_000;

class ErroHttp extends Error {
  status: number;

  constructor(status: number, mensagem: string) {
    super(mensagem);
    this.status = status;
  }
}

const ICONE = readFileSync(new URL('../assets/icon.png', import.meta.url));

/** Páginas públicas exigidas pelo Google e pelo Google Play. */
const PAGINAS: Record<string, () => string> = {
  '/': paginaInicial,
  '/privacidade': paginaPrivacidade,
  '/apagar-conta': paginaApagarConta,
};

const hashDoToken = (token: string) => createHash('sha256').update(token).digest('hex');

async function lerCorpo(req: IncomingMessage): Promise<Record<string, unknown>> {
  const partes: Buffer[] = [];
  let tamanho = 0;
  for await (const parte of req) {
    tamanho += (parte as Buffer).length;
    if (tamanho > TAMANHO_MAXIMO_CORPO) throw new ErroHttp(413, 'Requisição grande demais');
    partes.push(parte as Buffer);
  }
  if (tamanho === 0) return {};
  try {
    const corpo: unknown = JSON.parse(Buffer.concat(partes).toString('utf8'));
    if (typeof corpo === 'object' && corpo !== null) return corpo as Record<string, unknown>;
  } catch {
    // Cai no erro abaixo.
  }
  throw new ErroHttp(400, 'JSON inválido');
}

function responder(req: IncomingMessage, res: ServerResponse, status: number, corpo: unknown) {
  const texto = Buffer.from(JSON.stringify(corpo));
  const comprimir = texto.length > 1024 && String(req.headers['accept-encoding'] ?? '').includes('gzip');
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
    ...(comprimir ? { 'Content-Encoding': 'gzip' } : {}),
  });
  res.end(comprimir ? gzipSync(texto) : texto);
}

export interface OpcoesApi {
  relogio?: () => number;
  google?: ConfigGoogle;
  admin?: ConfigAdmin;
  /** Versão do APK publicado na página de download, para o app avisar quando há uma nova. */
  versao?: { lerAtual: () => string | null; link: string };
  /** Só nos testes: entra sem passar pelo Google. */
  loginDeTeste?: boolean;
  /** Site do QMO: mesma pessoa pelo e-mail do Google. */
  qmo?: ConfigQmo;
}

export function criarApi(banco: BancoSqlite, opcoes: OpcoesApi = {}): Server {
  const { relogio = Date.now, google, loginDeTeste = false } = opcoes;
  const login = google ? new LoginGoogle(google, relogio) : null;
  const { admin } = opcoes;
  const qmo = opcoes.qmo ? new LigacaoQmo(opcoes.qmo) : null;
  const acessoAdmin = admin?.senha ? new AcessoAdmin(admin.senha, relogio) : null;
  const emailsAdmin = new Set((admin?.emails ?? []).map((e) => e.trim().toLowerCase()).filter(Boolean));
  const ehAdmin = (conta: Conta) => !!conta.email && emailsAdmin.has(conta.email.toLowerCase());
  // O cookie só vai para as páginas do admin, no caminho público (atrás do Apache).
  const caminhoAdmin = `${google ? new URL(google.urlPublica).pathname.replace(/\/$/, '') : ''}/admin`;

  function cookieAdmin(req: IncomingMessage) {
    const achado = String(req.headers.cookie ?? '').split(/;\s*/).find((c) => c.startsWith('rtadmin='));
    return achado ? achado.slice('rtadmin='.length) : null;
  }

  const ipDe = (req: IncomingMessage) => String(req.headers['x-real-ip'] ?? req.socket.remoteAddress ?? '');

  function enviarHtml(res: ServerResponse, status: number, corpo: string, extras: Record<string, string> = {}) {
    res.writeHead(status, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store', ...extras });
    res.end(corpo);
  }

  function resumoAtual() {
    const agora = relogio();
    return { agora, resumo: resumirAdmin(banco.contasParaAdmin(), agora), downloads: admin?.lerDownloads?.() ?? null };
  }

  async function lerFormulario(req: IncomingMessage) {
    const partes: Buffer[] = [];
    let tamanho = 0;
    for await (const parte of req) {
      tamanho += (parte as Buffer).length;
      if (tamanho > 10_000) throw new ErroHttp(413, 'Requisição grande demais');
      partes.push(parte as Buffer);
    }
    return new URLSearchParams(Buffer.concat(partes).toString('utf8'));
  }

  function tokenDe(req: IncomingMessage) {
    const [tipo, token] = String(req.headers.authorization ?? '').split(' ');
    return tipo === 'Bearer' && token ? token : null;
  }

  function autenticar(req: IncomingMessage): Conta {
    const token = tokenDe(req);
    const conta = token ? banco.contaPorToken(hashDoToken(token)) : null;
    if (!conta) throw new ErroHttp(401, 'Sessão expirada; entre de novo');
    banco.registrarAcesso(conta.id, relogio());
    return conta;
  }

  const dadosDaConta = (conta: Conta) => ({
    nome: conta.nome,
    nomeCompleto: conta.nomeCompleto ?? conta.nome,
    email: conta.email,
    foto: conta.foto,
    conta: conta.id,
    admin: ehAdmin(conta),
  });

  function abrirSessao(usuario: UsuarioGoogle) {
    const google = { nome: usuario.nome, nomeCompleto: usuario.nomeCompleto, email: usuario.email, foto: usuario.foto };
    let conta = banco.contaPorGoogle(usuario.sub);
    if (!conta) {
      conta = { id: randomUUID(), ...google };
      banco.criarConta(conta.id, usuario.sub, google);
    } else {
      banco.atualizarGoogle(conta.id, google);
      conta = { ...conta, ...google };
    }
    const token = randomBytes(32).toString('base64url');
    banco.criarSessao(conta.id, hashDoToken(token));
    return { token, ...dadosDaConta(conta) };
  }

  async function atender(req: IncomingMessage, res: ServerResponse) {
    const { pathname, searchParams: params } = new URL(req.url ?? '/', 'http://localhost');
    const rota = `${req.method} ${pathname}`;
    const ok = (corpo: unknown, status = 200) => responder(req, res, status, corpo);

    if (rota === 'GET /saude') return ok({ ok: true });

    if (rota === 'GET /versao') {
      const atual = opcoes.versao?.lerAtual() ?? null;
      return ok({ versao: versaoValida(atual) ? atual : null, link: opcoes.versao?.link ?? null });
    }

    const html = req.method === 'GET' ? PAGINAS[pathname] : undefined;
    if (html) {
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'public, max-age=3600' });
      res.end(html());
      return undefined;
    }

    if (rota === 'GET /icone.png') {
      res.writeHead(200, { 'Content-Type': 'image/png', 'Cache-Control': 'public, max-age=86400' });
      res.end(ICONE);
      return undefined;
    }

    if (rota === 'GET /auth/google/inicio') {
      if (!login) throw new ErroHttp(503, 'Login com Google indisponível');
      // Antes da 1.2.0 o app não mandava a versão: quem não manda é de uma versão antiga.
      const atual = opcoes.versao?.lerAtual() ?? null;
      if (opcoes.versao && params.get('continuar') !== '1' && precisaAtualizar(params.get('versao') ?? '1.1.0', atual)) {
        const continuar = new URLSearchParams(params);
        continuar.set('continuar', '1');
        return enviarHtml(res, 200, paginaAtualizar(atual as string, opcoes.versao.link, `inicio?${continuar.toString()}`));
      }
      const destino = login.iniciar(params.get('retorno'), params.get('desafio'));
      if (!destino) throw new ErroHttp(400, 'Pedido de login inválido');
      res.writeHead(302, { Location: destino, 'Cache-Control': 'no-store' });
      res.end();
      return undefined;
    }

    if (rota === 'GET /auth/google/retorno') {
      if (!login) throw new ErroHttp(503, 'Login com Google indisponível');
      const destino = await login.concluir(params.get('code'), params.get('state'));
      if (!destino && login.jaConcluido(params.get('state'))) {
        res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' });
        res.end(paginaDeRetorno('', 'Login concluído. Pode fechar esta página e voltar ao QMO TAF.'));
        return undefined;
      }
      if (!destino) {
        res.writeHead(400, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' });
        res.end(paginaDeRetorno('', 'O login demorou demais. Volte ao QMO TAF e toque em Entrar com Google de novo.'));
        return undefined;
      }
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' });
      res.end(paginaDeRetorno(destino));
      return undefined;
    }

    if (rota === 'POST /auth/google/aguardar') {
      if (!login) throw new ErroHttp(503, 'Login com Google indisponível');
      const { verificador } = await lerCorpo(req);
      if (typeof verificador !== 'string' || verificador.length < 43 || verificador.length > 128) {
        throw new ErroHttp(400, 'Pedido de login inválido');
      }
      const usuario = await login.aguardar(verificador);
      return ok(usuario ? abrirSessao(usuario) : { pendente: true });
    }

    if (rota === 'POST /auth/teste' && loginDeTeste) {
      const { sub, nome, email, foto } = await lerCorpo(req);
      return ok(abrirSessao({
        sub: String(sub),
        nome: String(nome),
        nomeCompleto: String(nome),
        email: typeof email === 'string' ? email : null,
        foto: typeof foto === 'string' ? foto : null,
      }));
    }

    // Página de admin no site: senha + cookie.
    if (rota === 'GET /admin') {
      if (!acessoAdmin) return enviarHtml(res, 503, paginaAdminDesligado());
      if (!acessoAdmin.valido(cookieAdmin(req))) return enviarHtml(res, 200, paginaEntrarAdmin());
      const { agora, resumo, downloads } = resumoAtual();
      return enviarHtml(res, 200, paginaAdmin(resumo, agora, downloads));
    }

    if (rota === 'POST /admin/entrar') {
      if (!acessoAdmin) return enviarHtml(res, 503, paginaAdminDesligado());
      const ip = ipDe(req);
      if (acessoAdmin.bloqueado(ip)) return enviarHtml(res, 429, paginaEntrarAdmin('Muitas tentativas. Espere 15 minutos.'));
      const sessao = acessoAdmin.entrar(ip, (await lerFormulario(req)).get('senha') ?? '');
      if (!sessao) return enviarHtml(res, 401, paginaEntrarAdmin('Senha errada.'));
      res.writeHead(303, {
        Location: '../admin',
        'Cache-Control': 'no-store',
        'Set-Cookie': `rtadmin=${sessao}; Path=${caminhoAdmin}; HttpOnly; Secure; SameSite=Strict; Max-Age=43200`,
      });
      res.end();
      return undefined;
    }

    if (rota === 'POST /admin/sair') {
      acessoAdmin?.sair(cookieAdmin(req));
      res.writeHead(303, {
        Location: '../admin',
        'Cache-Control': 'no-store',
        'Set-Cookie': `rtadmin=; Path=${caminhoAdmin}; HttpOnly; Secure; SameSite=Strict; Max-Age=0`,
      });
      res.end();
      return undefined;
    }

    const conta = autenticar(req);

    if (rota === 'GET /eu') return ok(dadosDaConta(conta));

    // Painel do admin dentro do app: só para os e-mails de ADMIN_EMAILS.
    if (rota === 'GET /admin/resumo') {
      if (!ehAdmin(conta)) throw new ErroHttp(403, 'Só o admin vê este painel');
      const { agora, resumo, downloads } = resumoAtual();
      return ok({ agora, downloads, ...resumo });
    }

    if (rota === 'POST /sair') {
      banco.apagarSessao(hashDoToken(tokenDe(req) as string));
      return ok({ ok: true });
    }

    if (rota === 'DELETE /conta') {
      banco.apagarConta(conta.id);
      return ok({ ok: true });
    }

    if (rota === 'GET /dados') {
      const { versao, dados } = banco.lerBackup(conta.id);
      return ok({ versao, dados: dados ? (JSON.parse(dados) as unknown) : null });
    }

    if (rota === 'PUT /dados') {
      const { versaoBase, dados } = await lerCorpo(req);
      if (!Number.isInteger(versaoBase)) throw new ErroHttp(400, 'Informe a versão');
      const copia = validarCopia(dados);
      if (!copia) throw new ErroHttp(400, 'Dados fora do formato');
      const versao = banco.gravarBackup(conta.id, versaoBase as number, JSON.stringify(copia));
      if (versao === null) throw new ErroHttp(409, 'O backup mudou em outro aparelho');
      // Treino novo já aparece no QMO; se o site falhar, o próximo backup manda de novo.
      if (qmo && conta.email) {
        qmo.enviarTreinos(conta.email, copia).catch((e: Error) => console.warn('QMO: treinos não enviados:', e.message));
      }
      return ok({ versao });
    }

    if (rota === 'GET /qmo') {
      if (!qmo || !conta.email) return ok({ vinculado: false });
      try {
        return ok(await qmo.perfil(conta.email));
      } catch (e) {
        console.warn('QMO: perfil não lido:', (e as Error).message);
        throw new ErroHttp(502, 'O site do QMO não respondeu. Tente de novo daqui a pouco.');
      }
    }

    throw new ErroHttp(404, 'Rota não encontrada');
  }

  return createServer((req, res) => {
    atender(req, res).catch((erro: unknown) => {
      if (res.headersSent) {
        res.destroy();
        return;
      }
      if (erro instanceof ErroHttp) {
        responder(req, res, erro.status, { erro: erro.message });
        return;
      }
      console.error(erro);
      responder(req, res, 500, { erro: 'Erro interno' });
    });
  });
}
