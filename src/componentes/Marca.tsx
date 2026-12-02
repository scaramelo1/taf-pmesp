import { StyleSheet, Text, View } from 'react-native';

import { cores } from '../tema';

/** Quadrado azul com o "Q" e a faixa dourada, igual ao icone do QMO. */
export function LogoQ({ tamanho = 36 }: { tamanho?: number }) {
  return (
    <View style={[estilos.logo, { width: tamanho, height: tamanho, borderRadius: tamanho * 0.22 }]}>
      <Text style={[estilos.letra, { fontSize: tamanho * 0.6, lineHeight: tamanho * 0.78 }]}>Q</Text>
      <View style={[estilos.faixa, { height: Math.max(2, tamanho * 0.07), bottom: tamanho * 0.1 }]} />
    </View>
  );
}

/** Marca do topo: logo + "QMO" + "TAF" (como o menu lateral do site). */
export function Marca({ subtitulo = 'Treino do TAF' }: { subtitulo?: string }) {
  return (
    <View style={estilos.marca}>
      <LogoQ tamanho={34} />
      <View>
        <Text style={estilos.nome}>
          QMO <Text style={estilos.taf}>TAF</Text>
        </Text>
        <Text style={estilos.sub}>{subtitulo}</Text>
      </View>
    </View>
  );
}

const estilos = StyleSheet.create({
  logo: { backgroundColor: cores.primariaEscura, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  letra: { color: '#fff', fontWeight: '900' },
  faixa: { position: 'absolute', left: '22%', right: '22%', backgroundColor: cores.ouro },
  marca: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  nome: { color: '#fff', fontSize: 17, fontWeight: '900', letterSpacing: 3 },
  taf: { color: cores.ouro },
  sub: { color: cores.ouro, fontSize: 9, fontWeight: '800', letterSpacing: 2, textTransform: 'uppercase' },
});
