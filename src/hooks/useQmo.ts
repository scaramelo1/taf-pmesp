import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';

import type { DadosQmo } from '../api/cliente';
import { useConta } from './useConta';

// Guarda a última resposta por 2 minutos (por conta) para não chamar o site a cada troca de aba.
let cache: { conta: string; em: number; dados: DadosQmo } | null = null;

/** Dados do QMO da mesma pessoa (mesmo e-mail do Google); recarrega quando a tela ganha foco. */
export function useQmo() {
  const { lerQmo, nome, google } = useConta();
  const conta = google?.email ?? nome ?? '';
  const valido = cache && cache.conta === conta ? cache : null;
  const [dados, setDados] = useState<DadosQmo | null>(valido?.dados ?? null);

  const recarregar = useCallback(
    async (forcar = false) => {
      const atual = cache && cache.conta === conta ? cache : null;
      if (!forcar && atual && Date.now() - atual.em < 120_000) {
        setDados(atual.dados);
        return atual.dados;
      }
      const novo = await lerQmo();
      if (novo) cache = { conta, em: Date.now(), dados: novo };
      setDados(novo ?? atual?.dados ?? null);
      return novo;
    },
    [lerQmo, conta],
  );

  useFocusEffect(
    useCallback(() => {
      if (nome !== null) void recarregar();
    }, [recarregar, nome]),
  );

  return { qmo: dados?.vinculado ? dados : null, recarregar };
}
