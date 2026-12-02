<?php
require __DIR__ . '/contador.php';
// O botão aparece sozinho quando qmo-taf.apk é colocado nesta pasta.
$apk = __DIR__ . '/qmo-taf.apk';
$temApk = is_file($apk);
$tamanho = $temApk ? number_format(filesize($apk) / 1048576, 0, ',', '.') . ' MB' : '';
$data = $temApk ? date('d/m/Y', filemtime($apk)) : '';
$downloads = lerDownloads();
?>
<!doctype html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex, nofollow">
<meta name="theme-color" content="#060A14">
<title>QMO TAF: baixar para Android</title>
<meta name="description" content="Baixe o QMO TAF para Android e acompanhe seus treinos do TAF da PMESP.">
<link rel="icon" href="icone.png">
<style>
  :root {
    --fundo: #060A14; --cartao: #0F1729; --texto: #F8FAFC; --suave: #94A3B8;
    --borda: #1E293B; --destaque: #FACC15; --sobre: #FFFFFF; --azul: #2563EB;
  }
  * { box-sizing: border-box; }
  body {
    margin: 0; background: var(--fundo); color: var(--texto); line-height: 1.5;
    border-top: 6px solid var(--destaque);
    background-image: linear-gradient(#0d1426 1px, transparent 1px), linear-gradient(90deg, #0d1426 1px, transparent 1px);
    background-size: 40px 40px;
    font-family: system-ui, -apple-system, "Segoe UI", Roboto, sans-serif;
  }
  main { max-width: 480px; margin: 0 auto; padding: 40px 16px 32px; }
  .topo { text-align: center; }
  .topo img { width: 96px; height: 96px; border-radius: 22px; display: block; margin: 0 auto 16px; }
  h1 { font-size: 34px; line-height: 1.1; margin: 0 0 4px; font-weight: 900; letter-spacing: 4px; }
  h1 span { color: var(--destaque); }
  .sub { color: var(--destaque) !important; font-size: 12px; font-weight: 800; letter-spacing: 3px; text-transform: uppercase; margin: 0 0 14px !important; }
  .topo p { color: var(--suave); margin: 0 0 24px; }
  .botao {
    display: block; padding: 16px; border-radius: 12px; text-align: center; text-decoration: none;
    background: var(--azul); color: var(--sobre); font-size: 18px; font-weight: 800;
    box-shadow: 0 10px 25px -8px rgba(37, 99, 235, .6);
  }
  .botao:focus-visible { outline: 3px solid var(--texto); outline-offset: 2px; }
  .contador { text-align: center; margin: 14px 0 0; color: var(--suave); font-size: 15px; }
  .contador strong { color: var(--destaque); font-size: 22px; }
  .aguarde { padding: 16px; border: 1px solid var(--borda); border-radius: 12px; text-align: center; color: var(--suave); }
  .info { color: var(--suave); font-size: 14px; text-align: center; margin: 10px 0 0; }
  .aviso { display: none; background: var(--cartao); border-left: 4px solid var(--destaque); border-radius: 8px; padding: 12px 14px; margin: 0 0 16px; text-align: left; }
  h2 { font-size: 13px; margin: 36px 0 14px; font-weight: 900; text-transform: uppercase; letter-spacing: 3px; color: var(--suave); }
  ol { list-style: none; margin: 0; padding: 0; counter-reset: passo; }
  ol li {
    counter-increment: passo; position: relative; min-height: 32px; padding-left: 44px; margin-bottom: 14px;
  }
  ol li::before {
    content: counter(passo); position: absolute; left: 0; top: 0; width: 32px; height: 32px; border-radius: 50%;
    background: var(--azul); border: 0; color: var(--sobre);
    display: flex; align-items: center; justify-content: center; font-weight: 900;
  }
  ul { margin: 0; padding-left: 20px; }
  ul li { margin-bottom: 8px; }
  .qmo { display: block; background: var(--cartao); border: 1px solid var(--borda); border-radius: 16px; padding: 16px; margin-top: 28px; color: var(--texto); text-decoration: none; border-left: 4px solid var(--azul); }
  .qmo strong { color: var(--destaque); }
  .qmo span { display: block; color: var(--suave); font-size: 14px; margin-top: 4px; }
  .nota { background: var(--cartao); border-radius: 12px; padding: 14px 16px; margin-top: 36px; font-size: 15px; color: var(--suave); }
  .nota strong { color: var(--texto); }
  footer { text-align: center; color: var(--suave); font-size: 13px; margin-top: 28px; }
  footer a { color: var(--suave); }
</style>
</head>
<body>
<main>
  <section class="topo">
    <img src="icone.png" alt="" width="96" height="96">
    <h1>QMO <span>TAF</span></h1>
    <p class="sub">Treino do teste físico</p>
    <p>Registre seus treinos do TAF da PMESP, veja se está apto e acompanhe sua evolução até a prova.</p>
    <div class="aviso" id="iphone">Por enquanto o app existe só para Android. Abra esta página em um celular Android para baixar.</div>
<?php if ($temApk): ?>
    <a class="botao" href="baixar.php">Baixar para Android</a>
    <p class="contador"><strong><?= number_format($downloads, 0, ',', '.') ?></strong> <?= $downloads === 1 ? 'download' : 'downloads' ?></p>
    <p class="info"><?= $tamanho ?> · atualizado em <?= $data ?></p>
<?php else: ?>
    <div class="aguarde">O download estará disponível em breve.</div>
<?php endif; ?>
  </section>

  <h2>Como instalar</h2>
  <ol>
    <li>Toque em <strong>Baixar para Android</strong> e aguarde o download terminar.</li>
    <li>Abra o arquivo <strong>qmo-taf.apk</strong> nas notificações ou na pasta Downloads.</li>
    <li>Se o Android pedir, permita instalar apps desta fonte.</li>
    <li>Toque em <strong>Instalar</strong>, abra o app e entre com sua conta Google.</li>
  </ol>

  <h2>O que tem no app</h2>
  <ul>
    <li>Modo candidato: apto ou inapto pelos índices mínimos do concurso</li>
    <li>Modo policial: pontos pela tabela do TAF-3, por sexo e faixa etária</li>
    <li>Histórico, gráficos de evolução, recordes e ponto fraco</li>
    <li>Contagem regressiva para a prova</li>
    <li>Backup na conta Google: trocou de celular, seus treinos voltam</li>
  </ul>

  <a class="qmo" href="https://qmo.com.br/soldado-2027.php?origem=app-taf">
    <strong>E a prova escrita?</strong> Treine questões no QMO &rarr;
    <span>Questões das provas anteriores da VUNESP, simulado no formato do edital e redação corrigida.</span>
  </a>

  <div class="nota">
    <strong>Versão de testes, fora das lojas.</strong> O Android pode mostrar um aviso de app desconhecido,
    porque ele ainda não está na Play Store. Baixe somente por esta página.
    Para atualizar, baixe de novo e instale por cima: seus treinos continuam.
  </div>

  <footer>
    App não oficial; não substitui a avaliação da Polícia Militar.<br>
    <a href="privacidade">Política de Privacidade</a> · <a href="https://qmo.com.br/">qmo.com.br</a>
  </footer>
</main>
<script>
  if (/iPhone|iPad|iPod/.test(navigator.userAgent)) document.getElementById('iphone').style.display = 'block';
</script>
</body>
</html>
