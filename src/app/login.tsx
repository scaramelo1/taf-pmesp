import Ionicons from '@expo/vector-icons/Ionicons';
import { useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';

import { LogoQ } from '../componentes/Marca';
import { useConta } from '../hooks/useConta';
import { cores, espaco } from '../tema';

export default function Login() {
  const { entrarComGoogle } = useConta();
  const [entrando, setEntrando] = useState(false);
  const [erro, setErro] = useState<string | null>(null);

  const entrar = async () => {
    setEntrando(true);
    setErro(null);
    try {
      await entrarComGoogle();
    } catch (falha) {
      setErro((falha as Error).message);
    } finally {
      setEntrando(false);
    }
  };

  return (
    <View style={estilos.tela}>
      <View style={estilos.faixaTopo} />
      <View style={{ alignItems: 'center', gap: 14 }}>
        <LogoQ tamanho={96} />
        <View style={{ alignItems: 'center' }}>
          <Text style={estilos.marca}>
            QMO <Text style={{ color: cores.ouro }}>TAF</Text>
          </Text>
          <Text style={estilos.sub}>Treino do teste físico</Text>
        </View>
      </View>

      <View style={estilos.cartao}>
        <Text style={estilos.titulo}>Bem-vindo ao QMO TAF</Text>
        <Text style={estilos.texto}>
          Entre com sua conta Google para guardar seus treinos com segurança. Se trocar de celular, é só entrar de
          novo que tudo volta.
        </Text>

        <Pressable
          accessibilityRole="button"
          accessibilityState={{ disabled: entrando }}
          disabled={entrando}
          onPress={entrar}
          style={({ pressed }) => [estilos.botao, (pressed || entrando) && { opacity: 0.8 }]}
        >
          {entrando ? <ActivityIndicator color="#fff" /> : <Ionicons name="logo-google" size={20} color="#fff" />}
          <Text style={estilos.botaoTexto}>{entrando ? 'Entrando...' : 'Entrar com Google'}</Text>
        </Pressable>

        {erro && <Text style={estilos.erro}>{erro}</Text>}
      </View>

      <Text style={estilos.privacidade}>
        Do Google usamos seu nome, e-mail e foto só para identificar sua conta. Não pegamos contatos nem outros dados.
      </Text>
      <View style={estilos.faixaBaixo} />
    </View>
  );
}

const estilos = StyleSheet.create({
  tela: { flex: 1, justifyContent: 'center', padding: espaco.g, gap: espaco.g, backgroundColor: cores.noite },
  faixaTopo: { position: 'absolute', top: 0, left: 0, right: 0, height: 6, backgroundColor: cores.ouro },
  faixaBaixo: { position: 'absolute', bottom: 0, left: 0, right: 0, height: 6, backgroundColor: cores.ouro },
  marca: { color: '#fff', fontSize: 34, fontWeight: '900', letterSpacing: 6 },
  sub: { color: cores.ouro, fontSize: 11, fontWeight: '800', letterSpacing: 3, textTransform: 'uppercase' },
  cartao: {
    backgroundColor: '#0F1729',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
    borderRadius: 20,
    padding: espaco.g,
    gap: espaco.m,
  },
  titulo: { color: '#FFFFFF', fontSize: 22, fontWeight: '900', textAlign: 'center' },
  texto: { color: '#CBD5E1', fontSize: 15, lineHeight: 22, textAlign: 'center' },
  botao: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    backgroundColor: cores.primaria,
    borderRadius: 12,
    paddingVertical: 15,
  },
  botaoTexto: { color: '#fff', fontSize: 15, fontWeight: '800' },
  erro: { color: '#FCA5A5', fontSize: 14, textAlign: 'center' },
  privacidade: { color: cores.textoClaro, fontSize: 12, lineHeight: 18, textAlign: 'center' },
});
