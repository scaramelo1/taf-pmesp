import type { ReactNode } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View, type TextInputProps, type ViewStyle } from 'react-native';

import type { Tendencia } from '../dominio/avaliacao';
import { cores, espaco, raio } from '../tema';

export function Cartao({ children, style }: { children: ReactNode; style?: ViewStyle }) {
  return <View style={[estilos.cartao, style]}>{children}</View>;
}

export function Titulo({ children }: { children: ReactNode }) {
  return <Text style={estilos.titulo}>{children}</Text>;
}

export function TextoSuave({ children }: { children: ReactNode }) {
  return <Text style={estilos.suave}>{children}</Text>;
}

export function Rotulo({ children }: { children: ReactNode }) {
  return <Text style={estilos.rotulo}>{children}</Text>;
}

export function Erro({ children }: { children: ReactNode }) {
  return <Text style={estilos.erro}>{children}</Text>;
}

type CampoProps = TextInputProps & { rotulo?: string; erro?: string };

export function Campo({ rotulo, erro, style, ...props }: CampoProps) {
  return (
    <View style={{ gap: 4 }}>
      {rotulo && <Rotulo>{rotulo}</Rotulo>}
      <TextInput
        placeholderTextColor={cores.textoSuave}
        style={[estilos.campo, erro ? { borderColor: cores.inapto } : null, style]}
        {...props}
      />
      {erro && <Erro>{erro}</Erro>}
    </View>
  );
}

interface Opcao<T extends string> {
  valor: T;
  rotulo: string;
}

export function Segmentado<T extends string>({
  opcoes,
  valor,
  onChange,
}: {
  opcoes: Opcao<T>[];
  valor: T;
  onChange: (v: T) => void;
}) {
  return (
    <View style={estilos.segmentado}>
      {opcoes.map((o) => {
        const ativo = o.valor === valor;
        return (
          <Pressable
            key={o.valor}
            onPress={() => onChange(o.valor)}
            accessibilityRole="button"
            accessibilityState={{ selected: ativo }}
            style={[estilos.segmento, ativo && estilos.segmentoAtivo]}
          >
            <Text style={[estilos.segmentoTexto, ativo && estilos.segmentoTextoAtivo]}>{o.rotulo}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

export function Botao({
  titulo,
  onPress,
  variante = 'primario',
  desabilitado,
}: {
  titulo: string;
  onPress: () => void;
  variante?: 'primario' | 'secundario' | 'perigo';
  desabilitado?: boolean;
}) {
  const primario = variante === 'primario';
  const corTexto = variante === 'perigo' ? cores.inapto : cores.primaria;
  return (
    <Pressable
      onPress={onPress}
      disabled={desabilitado}
      accessibilityRole="button"
      style={({ pressed }) => [
        estilos.botao,
        primario
          ? estilos.botaoPrimario
          : [estilos.botaoSecundario, variante === 'perigo' && { borderColor: '#FECACA', backgroundColor: '#FEF2F2' }],
        (pressed || desabilitado) && { opacity: desabilitado ? 0.4 : 0.8 },
      ]}
    >
      <Text style={[estilos.botaoTexto, !primario && { color: corTexto }]}>{titulo}</Text>
    </Pressable>
  );
}

export function Selo({ apto }: { apto: boolean }) {
  return (
    <View style={[estilos.selo, { backgroundColor: apto ? cores.apto : cores.inapto }]}>
      <Text style={estilos.seloTexto}>{apto ? 'APTO' : 'INAPTO'}</Text>
    </View>
  );
}

/** Pontos do teste; `naoConta` para teste fora da soma (natação do TAF-3). */
export function SeloPontos({ pontos, suficiente, naoConta }: { pontos: number; suficiente: boolean; naoConta?: boolean }) {
  const cor = naoConta ? cores.textoSuave : suficiente ? cores.apto : cores.inapto;
  return (
    <View style={[estilos.selo, { backgroundColor: cor }]}>
      <Text style={estilos.seloTexto}>{naoConta ? 'NÃO CONTA' : `${pontos} PTS`}</Text>
    </View>
  );
}

const SETAS: Record<Tendencia, { simbolo: string; cor: string; rotulo: string }> = {
  melhorou: { simbolo: '▲', cor: cores.apto, rotulo: 'melhorou' },
  piorou: { simbolo: '▼', cor: cores.inapto, rotulo: 'piorou' },
  manteve: { simbolo: '=', cor: cores.textoSuave, rotulo: 'manteve' },
};

/** ▲ melhorou, ▼ piorou, = manteve; `texto` vem ao lado da seta (ex.: "+12 pts"). */
export function SetaTendencia({ tendencia, texto }: { tendencia: Tendencia | null; texto?: string }) {
  if (!tendencia) return null;
  const s = SETAS[tendencia];
  return (
    <Text style={[estilos.seta, { color: s.cor }]} accessibilityLabel={texto ? `${s.rotulo}, ${texto}` : s.rotulo}>
      {s.simbolo}
      {texto ? ` ${texto}` : ''}
    </Text>
  );
}

/** Texto pequeno à direita de um campo de exercício. */
export function Detalhe({ children }: { children: ReactNode }) {
  return <Text style={estilos.detalhe}>{children}</Text>;
}

export const estilos = StyleSheet.create({
  tela: { flex: 1, backgroundColor: cores.fundo },
  conteudo: { padding: espaco.m, gap: espaco.m, paddingBottom: espaco.g * 2 },
  cartao: {
    backgroundColor: cores.cartao,
    borderRadius: raio.cartao,
    padding: espaco.m,
    borderWidth: 1,
    borderColor: cores.borda,
    gap: espaco.p,
    shadowColor: '#0F172A',
    shadowOpacity: 0.05,
    shadowRadius: 3,
    shadowOffset: { width: 0, height: 1 },
    elevation: 1,
  },
  titulo: { fontSize: 18, fontWeight: '900', color: cores.titulo },
  suave: { fontSize: 13, color: cores.textoSuave },
  rotulo: { fontSize: 11, fontWeight: '800', color: cores.textoSuave, textTransform: 'uppercase', letterSpacing: 1.2 },
  erro: { fontSize: 12, color: cores.inapto, fontWeight: '600' },
  campo: {
    borderWidth: 1,
    borderColor: cores.borda,
    borderRadius: raio.campo,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 16,
    color: cores.texto,
    backgroundColor: '#F8FAFC',
  },
  segmentado: {
    flexDirection: 'row',
    backgroundColor: cores.fundo,
    borderRadius: raio.campo,
    padding: 4,
    gap: 4,
  },
  segmento: { flex: 1, paddingVertical: 9, alignItems: 'center', borderRadius: 9 },
  segmentoAtivo: { backgroundColor: cores.primaria },
  segmentoTexto: { fontSize: 14, color: cores.textoSuave, fontWeight: '700' },
  segmentoTextoAtivo: { color: '#fff' },
  botao: { borderRadius: raio.campo, paddingVertical: 14, alignItems: 'center' },
  botaoPrimario: {
    backgroundColor: cores.primaria,
    shadowColor: cores.primaria,
    shadowOpacity: 0.3,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 3 },
    elevation: 3,
  },
  botaoSecundario: { borderWidth: 1, borderColor: cores.borda, backgroundColor: cores.cartao, paddingVertical: 11 },
  botaoTexto: { color: '#fff', fontSize: 15, fontWeight: '800' },
  selo: { borderRadius: raio.selo, paddingHorizontal: 10, paddingVertical: 3 },
  seloTexto: { color: '#fff', fontSize: 11, fontWeight: '900', letterSpacing: 0.5 },
  seta: { fontSize: 13, fontWeight: '800' },
  detalhe: { fontSize: 13, color: cores.textoSuave, textAlign: 'right' },
});
