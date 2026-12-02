import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import type { CopiaDados, TreinoCopia } from '../../src/dominio/sincronia.ts';
import { LigacaoQmo, resumirParaQmo } from '../qmo.ts';

const treino = (uid: string, data: string, edital = 'candidato-2026'): TreinoCopia => ({
  uid, data, edital, sexo: 'M', cargo: 'soldado', idade: 22, observacao: '', criadoEm: `${data}T10:00:00Z`,
  resultados: [
    { exercicio: 'barra', valor: 1, tentativa: 1 },
    { exercicio: 'barra', valor: 5, tentativa: 2 },
    { exercicio: 'corrida2400', valor: 765, tentativa: 1 },
  ],
});

const copia = (modo: 'candidato' | 'efetivo'): CopiaDados => ({
  perfil: { nome: 'Ana', sexo: 'M', cargo: 'soldado', modo, dataNascimento: null, dataProva: '2027-03-01', atualizadoEm: '2026-12-01T00:00:00Z' },
  treinos: [treino('aaaaaaaa1', '2026-11-01'), treino('aaaaaaaa2', '2026-11-20'), treino('aaaaaaaa3', '2026-11-25', 'taf3-masc')],
  excluidos: [],
});

describe('ligação com o QMO', () => {
  it('resume só os treinos de candidato, do mais novo ao mais velho, com o reteste valendo', () => {
    const r = resumirParaQmo(copia('candidato'));
    assert.deepEqual(r.treinos.map((t) => t.uid), ['aaaaaaaa2', 'aaaaaaaa1']);
    assert.equal(r.data_prova, '2027-03-01');
    const barra = r.treinos[0].exercicios.find((e) => e.id === 'barra');
    assert.equal(barra?.valor_cru, 5);
    assert.equal(barra?.apto, true);
    assert.match(barra?.detalhe ?? '', /reteste/);
    assert.equal(r.treinos[0].exercicios.find((e) => e.id === 'corrida2400')?.valor_cru, 765);
  });

  it('manda a senha e o e-mail; policial não manda nada', async () => {
    const pedidos: { url: string; segredo: string; corpo: Record<string, unknown> }[] = [];
    const buscar = (async (url: string, op: RequestInit) => {
      pedidos.push({ url, segredo: (op.headers as Record<string, string>)['X-Segredo'], corpo: JSON.parse(String(op.body)) });
      return new Response(JSON.stringify({ vinculado: true, cargo: 'soldado' }), { status: 200 });
    }) as typeof fetch;
    const qmo = new LigacaoQmo({ url: 'https://qmo.test/api_taf_app.php', segredo: 's3', buscar });

    assert.equal(await qmo.enviarTreinos('ana@x.test', copia('efetivo')), false);
    assert.equal(pedidos.length, 0);
    assert.equal(await qmo.enviarTreinos('ana@x.test', copia('candidato')), true);
    assert.equal(pedidos[0].segredo, 's3');
    assert.equal(pedidos[0].corpo.acao, 'treinos');
    assert.equal(pedidos[0].corpo.email, 'ana@x.test');
    assert.equal((await qmo.perfil('ana@x.test')).cargo, 'soldado');
  });
});
