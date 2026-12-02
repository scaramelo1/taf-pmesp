# Uso: python3 ferramentas/gerar-icones.py assets/   (depois copie assets/icone-site.png para pagina-download/icone.png)
# QMO TAF: Q do QMO virando cronometro (botao em cima), linhas de velocidade e faixa dourada com "TAF"
from PIL import Image, ImageDraw, ImageFont
import sys
A = sys.argv[1]
B = '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'
NOITE, AZUL2, OURO, BRANCO, ESCURO = '#060a14', '#1d4ed8', '#facc15', '#ffffff', '#0f172a'
S = 4  # desenha 4x maior e reduz (bordas lisas)

def desenhar(lado, quadro=True, mono=False, fundo=(0, 0, 0, 0), raio=0.22):
    L = lado * S
    im = Image.new('RGBA', (L, L), fundo)
    d = ImageDraw.Draw(im)
    branco = BRANCO
    ouro = BRANCO if mono else OURO
    if quadro: d.rounded_rectangle([0, 0, L, L], radius=int(L * raio), fill=AZUL2)
    cx, cy = L * 0.54, L * 0.47
    fonte = ImageFont.truetype(B, int(L * 0.56))
    d.text((cx, cy), 'Q', font=fonte, fill=branco, anchor='mm')
    # botao do cronometro
    bw, bh = L * 0.12, L * 0.055
    topo = cy - L * 0.255
    d.rounded_rectangle([cx - bw / 2, topo - bh - L * 0.035, cx + bw / 2, topo - L * 0.035], radius=int(bh * 0.3), fill=branco)
    d.rectangle([cx - L * 0.022, topo - L * 0.04, cx + L * 0.022, topo + L * 0.05], fill=branco)
    # botao lateral inclinado (canto direito)
    bot = Image.new('RGBA', (int(L * 0.09), int(L * 0.05)), (0, 0, 0, 0))
    ImageDraw.Draw(bot).rounded_rectangle([0, 0, bot.width - 1, bot.height - 1], radius=int(L * 0.012), fill=branco)
    bot = bot.rotate(-45, expand=True)
    im.alpha_composite(bot, (int(cx + L * 0.125), int(topo + L * 0.025)))
    # linhas de velocidade a esquerda
    for i, (y, comp) in enumerate([(-0.08, 0.13), (0.0, 0.17), (0.08, 0.11)]):
        x1 = cx - L * 0.27
        e = L * 0.032
        d.rounded_rectangle([x1 - L * comp, cy + L * y - e / 2, x1, cy + L * y + e / 2], radius=int(e / 2) - 2, fill=ouro)
    # faixa com TAF
    fx0, fx1 = L * 0.2, L * 0.8
    fy0, fy1 = L * 0.74, L * 0.88
    d.rounded_rectangle([fx0, fy0, fx1, fy1], radius=int(L * 0.025), fill=ouro)
    if not mono:
        d.text(((fx0 + fx1) / 2, (fy0 + fy1) / 2 + L * 0.004), 'TAF', font=ImageFont.truetype(B, int(L * 0.105)), fill=ESCURO, anchor='mm')
    return im.resize((lado, lado), Image.LANCZOS)

def colar(lado, miolo, **k):
    base = Image.new('RGBA', (lado, lado), (0, 0, 0, 0))
    m = (lado - miolo) // 2
    base.alpha_composite(desenhar(miolo, **k), (m, m))
    return base

desenhar(1024, raio=0).convert('RGB').save(A + 'icon.png')
desenhar(512).save(A + 'icone-site.png')
colar(1024, 800).save(A + 'splash-icon.png')
Image.new('RGB', (512, 512), AZUL2).save(A + 'android-icon-background.png')
colar(512, 340, quadro=False).save(A + 'android-icon-foreground.png')
colar(432, 290, quadro=False, mono=True).save(A + 'android-icon-monochrome.png')
desenhar(48).save(A + 'favicon.png')
print('ok')
