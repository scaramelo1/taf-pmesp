import { Stack } from 'expo-router';

import { cabecalhoQmo } from '../../../tema';

export default function HistoricoLayout() {
  return (
    <Stack screenOptions={cabecalhoQmo}>
      <Stack.Screen name="index" options={{ title: 'Histórico' }} />
      <Stack.Screen name="[id]" options={{ title: 'Treino' }} />
    </Stack>
  );
}
