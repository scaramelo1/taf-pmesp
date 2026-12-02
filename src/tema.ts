// Visual do QMO (qmo.com.br): fundo cinza-azulado, cartoes brancos, topo escuro,
// azul nos botoes e amarelo-ouro de destaque. Mesmas cores do Tailwind usado no site.
export const cores = {
  fundo: '#F1F5F9', // slate-100
  cartao: '#FFFFFF',
  texto: '#1E293B', // slate-800
  titulo: '#0F172A', // slate-900
  textoSuave: '#64748B', // slate-500
  textoClaro: '#94A3B8', // slate-400
  borda: '#E2E8F0', // slate-200
  escuro: '#0F172A', // slate-900: topo, menu e cartoes escuros
  noite: '#060A14', // fundo do login (cor do navegador no QMO)
  primaria: '#2563EB', // blue-600: botoes e itens ativos
  primariaEscura: '#1D4ED8', // blue-700: logo "Q"
  destaque: '#2563EB',
  fundoDestaque: '#EFF6FF', // blue-50
  ouro: '#FACC15', // yellow-400
  laranja: '#F97316', // orange-500: ponto fraco
  apto: '#16A34A', // green-600
  inapto: '#DC2626', // red-600
  alerta: '#EAB308', // yellow-500
};

export const espaco = { p: 8, m: 16, g: 24 };

export const raio = { campo: 12, cartao: 16, selo: 999 };

/** Topo escuro com titulo em negrito, usado em todas as telas (como o menu do QMO). */
export const cabecalhoQmo = {
  headerStyle: { backgroundColor: cores.escuro },
  headerTintColor: '#fff',
  headerTitleStyle: { fontWeight: '900' as const },
  headerShadowVisible: false,
};
