// Completa o app.json so no build feito no PC (scripts/gerar-apk.ps1):
//  - TAF_VERSION_CODE = numero da versao no Android (precisa ser maior que o do APK anterior para instalar por cima)
//  - plugin assinatura-local: assina com a mesma chave do EAS (credentials.json, fora do git)
// No build do EAS (nuvem) nada muda: sem a variavel e sem credentials.json.
module.exports = ({ config }) => {
  const codigo = Number.parseInt(process.env.TAF_VERSION_CODE ?? '', 10);
  return {
    ...config,
    android: { ...config.android, ...(codigo > 0 ? { versionCode: codigo } : {}) },
    plugins: [...(config.plugins ?? []), './plugins/assinatura-local'],
  };
};
