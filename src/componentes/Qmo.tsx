// Partes da ligação com o site do QMO (mesma pessoa pelo e-mail do Google).
import { useState, type ReactNode } from 'react';
import { Linking, Pressable, StyleSheet, Text, View } from 'react-native';

import type { DadosQmo } from '../api/cliente';
import type { Perfil } from '../db/repositorio';
import { formatarData, hojeISO } from '../dominio/datas';
import { cores, espaco } from '../tema';
import { LogoQ } from './Marca';
import { Botao, Cartao, TextoSuave } from './ui';

type TreinoProfessor = NonNullable<DadosQmo['treino_professor']>;

/** Perfil de candidato montado com o que o QMO sabe; o que o QMO não tem fica como estava. */
export function perfilDoQmo(qmo: DadosQmo, atual: Perfil | null, nomePadrao: string): Perfil {
  const dataTaf = qmo.data_taf && qmo.data_taf >= hojeISO() ? qmo.data_taf : null;
  return {
    nome: atual?.nome || nomePadrao,
    modo: 'candidato',
    sexo: qmo.sexo ?? atual?.sexo ?? 'M',
    cargo: qmo.cargo ?? atual?.cargo ?? 'soldado',
    dataNascimento: qmo.nascimento ?? atual?.dataNascimento ?? null,
    dataProva: dataTaf ?? atual?.dataProva ?? null,
  };
}

/** O que vem do QMO, em uma linha: "Soldado PM - TAF em 10/03/2027". */
export function resumoQmo(qmo: DadosQmo): string {
  const partes = [qmo.objetivo ?? 'Concurso não escolhido'];
  if (qmo.data_taf) partes.push(`TAF ${qmo.data_taf_fonte === 'mural' ? 'a partir de' : 'em'} ${formatarData(qmo.data_taf)}`);
  return partes.join(' - ');
}

/** Cartão escuro com a marca do QMO, usado nos avisos da ligação com o site. */
export function CartaoQmo({ titulo, children }: { titulo: string; children: ReactNode }) {
  return (
    <Cartao style={estilos.escuro}>
      <View style={estilos.topo}>
        <LogoQ tamanho={32} />
        <View style={{ flex: 1 }}>
          <Text style={estilos.selo}>QMO</Text>
          <Text style={estilos.tituloEscuro}>{titulo}</Text>
        </View>
      </View>
      {children}
    </Cartao>
  );
}

export const TextoEscuro = ({ children }: { children: ReactNode }) => (
  <Text style={estilos.textoEscuro}>{children}</Text>
);

/** Treino que o professor do QMO publicou (plano VIP + TAF). */
export function CartaoTreinoProfessor({ treino, link }: { treino: TreinoProfessor; link?: string }) {
  const [aberto, setAberto] = useState(false);
  const sessoes = aberto ? treino.sessoes : treino.sessoes.slice(0, 2);
  return (
    <Cartao>
      <Text style={estilos.rotuloAzul}>Treino do professor</Text>
      <Text style={estilos.titulo}>{treino.titulo}</Text>
      <TextoSuave>
        {treino.professor ? `Prof. ${treino.professor} - ` : ''}publicado em {formatarData(treino.publicado_em)}
        {treino.reavaliar_em ? ` - reavaliar em ${formatarData(treino.reavaliar_em)}` : ''}
      </TextoSuave>
      {aberto && treino.avaliacao ? <Text style={estilos.avaliacao}>{treino.avaliacao}</Text> : null}
      {sessoes.map((s, i) => (
        <View key={i} style={estilos.sessao}>
          <Text style={estilos.dia}>{s.dia}</Text>
          {s.titulo ? <Text style={estilos.sessaoTitulo}>{s.titulo}</Text> : null}
          {s.descricao ? <Text style={estilos.descricao}>{s.descricao}</Text> : null}
        </View>
      ))}
      <Pressable onPress={() => setAberto((a) => !a)} accessibilityRole="button">
        <Text style={estilos.link}>{aberto ? 'Mostrar menos' : 'Ver o treino completo e a avaliação'}</Text>
      </Pressable>
      {link ? <Botao titulo="Abrir no site do QMO" variante="secundario" onPress={() => void Linking.openURL(link)} /> : null}
    </Cartao>
  );
}

const estilos = StyleSheet.create({
  escuro: { backgroundColor: cores.escuro, borderColor: cores.escuro },
  topo: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  selo: { color: cores.ouro, fontSize: 10, fontWeight: '900', letterSpacing: 2 },
  tituloEscuro: { color: '#fff', fontSize: 16, fontWeight: '900' },
  textoEscuro: { color: '#CBD5E1', fontSize: 13, lineHeight: 19 },
  rotuloAzul: { fontSize: 11, fontWeight: '900', color: cores.primaria, textTransform: 'uppercase', letterSpacing: 1.2 },
  titulo: { fontSize: 18, fontWeight: '900', color: cores.titulo },
  avaliacao: { fontSize: 14, lineHeight: 20, color: cores.texto, backgroundColor: cores.fundoDestaque, borderRadius: 12, padding: 12 },
  sessao: { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: cores.borda, paddingTop: espaco.p, gap: 2 },
  dia: { fontSize: 13, fontWeight: '900', color: cores.primaria },
  sessaoTitulo: { fontSize: 15, fontWeight: '800', color: cores.titulo },
  descricao: { fontSize: 14, lineHeight: 20, color: cores.texto },
  link: { color: cores.primaria, fontWeight: '800', marginTop: 4 },
});
