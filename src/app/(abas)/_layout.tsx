import Ionicons from '@expo/vector-icons/Ionicons';
import { Tabs } from 'expo-router';
import type { ComponentProps } from 'react';

import { Marca } from '../../componentes/Marca';
import { cabecalhoQmo, cores } from '../../tema';

type NomeIcone = ComponentProps<typeof Ionicons>['name'];

// A tab bar sempre passa a cor como string; o tipo ColorValue do RN inclui null.
const icone =
  (nome: NomeIcone) =>
  ({ color, size }: { color: unknown; size: number }) => <Ionicons name={nome} color={color as string} size={size} />;

export default function AbasLayout() {
  return (
    <Tabs
      screenOptions={{
        ...cabecalhoQmo,
        tabBarActiveTintColor: cores.primaria,
        tabBarInactiveTintColor: cores.textoClaro,
        tabBarLabelStyle: { fontSize: 11, fontWeight: '700' },
        tabBarStyle: { backgroundColor: cores.cartao, borderTopColor: cores.borda },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{ title: 'Início', headerTitle: () => <Marca />, tabBarIcon: icone('home') }}
      />
      <Tabs.Screen name="novo-treino" options={{ title: 'Novo treino', tabBarIcon: icone('add-circle') }} />
      <Tabs.Screen
        name="historico"
        options={{ title: 'Histórico', headerShown: false, tabBarIcon: icone('list') }}
      />
      <Tabs.Screen name="desempenho" options={{ title: 'Desempenho', tabBarIcon: icone('stats-chart') }} />
      <Tabs.Screen name="perfil" options={{ title: 'Perfil', tabBarIcon: icone('person') }} />
    </Tabs>
  );
}
