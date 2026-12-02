// Ligação com o site do QMO (qmo.com.br): a conta do app e a do QMO são a mesma pessoa quando o e-mail
// do Google é igual (e confirmado no QMO). O QMO responde em api_taf_app.php com a senha QMO_SEGREDO.
//  - perfil:  objetivo, sexo, nascimento, data do TAF e o treino do professor, para o app
//  - treinos: a cada backup de quem está no modo Candidato, o resumo dos treinos vai para o site
import { avaliarTreino } from '../src/dominio/avaliacao.ts';
import { descreverDiferenca, formatarValor } from '../src/dominio/formato.ts';
import { ehEfetivo, regrasDoTreino } from '../src/dominio/regras/index.ts';
import type { CopiaDados } from '../src/dominio/sincronia.ts';

export interface ConfigQmo {
  url: string;
  segredo: string;
  /** Nos testes, troca o fetch de verdade. */
  buscar?: typeof fetch;
}

export interface SessaoProfessor {
  dia: string;
  titulo: string;
  descricao: string;
}

export interface PerfilQmo {
  vinculado: boolean;
  nome?: string;
  objetivo?: string | null;
  cargo?: 'soldado' | 'oficial' | null;
  sexo?: 'M' | 'F' | null;
  nascimento?: string | null;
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
    sessoes: SessaoProfessor[];
  } | null;
  link_taf?: string;
}

/** Só os treinos de candidato, do mais novo para o mais velho, já avaliados (apto/inapto) para o site mostrar. */
export function resumirParaQmo(copia: CopiaDados) {
  const perfil = copia.perfil;
  const treinos = copia.treinos
    .filter((t) => !ehEfetivo(t.edital))
    .sort((a, b) => (b.data + b.criadoEm).localeCompare(a.data + a.criadoEm))
    .slice(0, 200)
    .map((t) => {
      const av = avaliarTreino(regrasDoTreino(t), t.resultados);
      return {
        uid: t.uid,
        data: t.data,
        completo: av.completo,
        aptos: av.aptos,
        avaliados: av.avaliados,
        observacao: t.observacao,
        exercicios: av.exercicios.map((e) => ({
          id: e.regra.exercicio,
          nome: e.regra.nome,
          valor: formatarValor(e.regra.unidade, e.final.valor),
          valor_cru: e.final.valor,
          apto: e.apto,
          detalhe: descreverDiferenca(e.regra, e.final.diferenca) + (e.reteste ? ' (no reteste)' : ''),
        })),
      };
    });
  return {
    modo: perfil?.modo ?? 'candidato',
    sexo: perfil?.sexo ?? 'M',
    cargo: perfil?.cargo ?? 'soldado',
    data_prova: perfil?.dataProva ?? null,
    treinos,
  };
}

export class LigacaoQmo {
  private config: ConfigQmo;

  constructor(config: ConfigQmo) {
    this.config = config;
  }

  private async chamar(corpo: Record<string, unknown>): Promise<Record<string, unknown>> {
    const buscar = this.config.buscar ?? fetch;
    const resposta = await buscar(this.config.url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-Segredo': this.config.segredo },
      body: JSON.stringify(corpo),
      signal: AbortSignal.timeout(8000),
    });
    if (!resposta.ok) throw new Error(`QMO respondeu ${resposta.status}`);
    return (await resposta.json()) as Record<string, unknown>;
  }

  async perfil(email: string): Promise<PerfilQmo> {
    return (await this.chamar({ acao: 'perfil', email })) as unknown as PerfilQmo;
  }

  /** Manda os treinos de quem está no modo Candidato. Policial (TAF-3) não vai para o QMO. */
  async enviarTreinos(email: string, copia: CopiaDados): Promise<boolean> {
    if (copia.perfil?.modo === 'efetivo') return false;
    const r = await this.chamar({ acao: 'treinos', email, resumo: resumirParaQmo(copia) });
    return r.vinculado === true;
  }
}
