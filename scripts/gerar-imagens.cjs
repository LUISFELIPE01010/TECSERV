#!/usr/bin/env node
/* gerar-imagens.cjs — cria assets/img/ a partir de fotos-origem/.
     npm i --no-save sharp
     npm run imagens
   Para trocar uma foto: salve a nova em fotos-origem/ com o mesmo nome e rode.
   De onde veio cada imagem: fotos-origem/CREDITOS.txt */
const fs = require('fs');
const path = require('path');
const sharp = require('sharp');

const RAIZ = path.resolve(__dirname, '..');
const ORIGEM = path.join(RAIZ, 'fotos-origem');
const DESTINO = path.join(RAIZ, 'assets/img');
const ESCURO = '#0b2f35';
const QUALIDADE = { webp: 80, avif: 52 };
const G = [380, 560, 760];

/* foco: 0 corta pelo topo, 1 pela base | recorte: [esq, topo, larg, alt] em px
   tom: 0 a 1, quanto do verde-petroleo da marca entra na foto
   escurecer: 0 a 1, para fotos que ficam por tras de texto */
const FOTOS = {
  'hero-usinagem':   { de: 'hero-fresa.jpg', proporcao: 2, larguras: [640, 900, 1200, 1600, 2000], foco: 0.36, tom: 0.5 },
  'hero-celular':    { de: 'hero-fresa.jpg', proporcao: 16 / 10, larguras: [480, 800, 1200], foco: 0.4, tom: 0.5 },
  // textura do painel escuro da esquerda (no esboco ha maquinas apagadas por tras do texto)
  'hero-fundo':      { de: 'faixa-processo.jpg', proporcao: 1.6, larguras: [900], tom: 1, escurecer: 0.72, desfoque: 6 },

  'card-caldeiraria': { de: 'card-caldeiraria.jpg', proporcao: 1.65, larguras: [420, 640, 900], tom: 0.25 },
  'card-usinagem':    { de: 'card-usinagem.jpg',    proporcao: 1.65, larguras: [420, 640, 900], tom: 0.25, foco: 0.45 },
  'card-pecas':       { de: 'card-pecas.jpg',       proporcao: 1.65, larguras: [420, 640, 900], tom: 0.25 },
  'card-manutencao':  { de: 'card-manutencao.jpg',  proporcao: 1.65, larguras: [420, 640, 900], tom: 0.25 },

  'sobre-oficina':   { de: 'sobre-oficina.jpg',  proporcao: 16 / 10, larguras: [560, 900, 1200, 1600] },
  'faixa-processo':  { de: 'faixa-processo.jpg', proporcao: 2.2, larguras: [800, 1200, 1600], tom: 0.6 },

  'port-solda-1':     { de: 'port-solda-1.jpg',     proporcao: 4 / 3, larguras: G },
  'port-fresamento':  { de: 'port-fresamento.jpg',  proporcao: 4 / 3, larguras: G },
  'port-torno-1':     { de: 'port-torno-1.jpg',     proporcao: 4 / 3, larguras: G },
  'port-estrutura':   { de: 'port-estrutura.jpg',   proporcao: 4 / 3, larguras: G },
  'port-torno-cnc':   { de: 'port-torno-cnc.jpg',   proporcao: 4 / 3, larguras: G },
  'port-solda-2':     { de: 'port-solda-2.jpg',     proporcao: 4 / 3, larguras: G },
  'port-torno-2':     { de: 'port-torno-2.jpg',     proporcao: 4 / 3, larguras: G },
  'port-solda-3':     { de: 'port-solda-3.jpg',     proporcao: 4 / 3, larguras: G },
};

fs.mkdirSync(DESTINO, { recursive: true });
const gerados = [];
const gravar = async (img, arq) => { await img.toFile(path.join(DESTINO, arq)); gerados.push(path.join(DESTINO, arq)); };

/* mapa de tons: sombras verde-petroleo, meios-tons teal, luzes quase brancas */
async function tingir(buf, forca, escurecer = 0) {
  const T = [[0, 3, 22, 26], [0.32, 14, 62, 66], [0.62, 96, 150, 150], [0.84, 205, 232, 230], [1, 246, 253, 252]];
  const { data, info } = await sharp(buf).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  for (let i = 0; i < data.length; i += 3) {
    const l = (0.2126 * data[i] + 0.7152 * data[i + 1] + 0.0722 * data[i + 2]) / 255;
    let k = 1; while (k < T.length - 1 && l > T[k][0]) k++;
    const a = T[k - 1], b = T[k], t = (l - a[0]) / (b[0] - a[0]);
    for (let c = 0; c < 3; c++) {
      const v = (a[c + 1] + (b[c + 1] - a[c + 1]) * t) * forca + (data[i + c] * 0.35 + l * 255 * 0.65) * (1 - forca);
      data[i + c] = Math.round(v * (1 - escurecer) + [11, 47, 53][c] * escurecer);
    }
  }
  return sharp(data, { raw: { width: info.width, height: info.height, channels: 3 } }).png().toBuffer();
}

async function salvar(nome, cfg) {
  let entrada = await sharp(path.join(ORIGEM, cfg.de)).rotate().removeAlpha().png().toBuffer();
  if (cfg.recorte) {
    const [left, top, width, height] = cfg.recorte;
    entrada = await sharp(entrada).extract({ left, top, width, height }).png().toBuffer();
  }
  if (typeof cfg.foco === 'number') {
    const m = await sharp(entrada).metadata();
    let w = m.width, h = Math.round(w / cfg.proporcao);
    if (h > m.height) { h = m.height; w = Math.round(h * cfg.proporcao); }
    const top = Math.max(0, Math.min(m.height - h, Math.round(m.height * cfg.foco - h / 2)));
    entrada = await sharp(entrada).extract({ left: Math.round((m.width - w) / 2), top, width: w, height: h }).png().toBuffer();
  }
  for (const w of cfg.larguras) {
    let img = sharp(entrada).resize({ width: w, height: Math.round(w / cfg.proporcao), fit: 'cover', kernel: 'lanczos3' });
    if (cfg.desfoque) img = img.blur(cfg.desfoque);
    let buf = await img.png().toBuffer();
    if (cfg.tom || cfg.escurecer) buf = await tingir(buf, cfg.tom || 0, cfg.escurecer || 0);
    for (const [f, quality] of Object.entries(QUALIDADE)) await gravar(sharp(buf)[f]({ quality }), `${nome}-${w}.${f}`);
  }
}

/* logo: verde-petroleo sobre BRANCO. A opacidade de cada pixel e o quanto ele
   e mais escuro que o branco (o verde fica 100% opaco). O texto branco de
   "CALDEIRARIA & USINAGEM" vira transparente: aparece a cor do fundo. */
async function fazerLogo() {
  const { data, info } = await sharp(path.join(ORIGEM, 'logo-tecserv.webp')).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  const { width: W, height: H, channels: C } = info;
  const lum = (o) => 0.2126 * data[o] + 0.7152 * data[o + 1] + 0.0722 * data[o + 2];
  const LUM_COR = 58;
  let x0 = W, y0 = H, x1 = 0, y1 = 0;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    if (lum((y * W + x) * C) < 200) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  }
  const lw = x1 - x0 + 1, lh = y1 - y0 + 1;
  const cor = Buffer.alloc(lw * lh * 4), branco = Buffer.alloc(lw * lh * 4);
  for (let y = 0; y < lh; y++) for (let x = 0; x < lw; x++) {
    const i = ((y + y0) * W + (x + x0)) * C, o = (y * lw + x) * 4;
    let a = (255 - lum(i)) / (255 - LUM_COR);
    a = Math.max(0, Math.min(1, (a - 0.05) / 0.95));
    const A = Math.round(a * 255);
    cor[o] = 0x01; cor[o + 1] = 0x45; cor[o + 2] = 0x49; cor[o + 3] = A;
    branco[o] = 255; branco[o + 1] = 255; branco[o + 2] = 255; branco[o + 3] = A;
  }
  const pngCor = await sharp(cor, { raw: { width: lw, height: lh, channels: 4 } }).png().toBuffer();
  const pngBranco = await sharp(branco, { raw: { width: lw, height: lh, channels: 4 } }).png().toBuffer();
  console.log('logo: ' + lw + 'x' + lh);
  for (const [s, png] of [['', pngCor], ['-branco', pngBranco]]) {
    for (const w of [240, 360, 520]) await gravar(sharp(png).resize({ width: w }).webp({ quality: 92, alphaQuality: 100 }), `logo-tecserv${s}-${w}.webp`);
  }
  await gravar(sharp(pngCor).resize({ width: 800 }).png({ compressionLevel: 9 }), 'logo-tecserv.png');
  // favicon: so o simbolo (o "T" duplo) em branco sobre verde-petroleo. O
  // simbolo e o "T" de TecServ se encostam: fica so o que esta a esquerda de
  // 27% da largura ou na faixa de cima (a barra do simbolo)
  const sb = Buffer.from(branco);
  for (let y = 0; y < lh; y++) for (let x = 0; x < lw; x++) if (x > lw * 0.27 && y > lh * 0.2) sb[(y * lw + x) * 4 + 3] = 0;
  const simbolo = await sharp(sb, { raw: { width: lw, height: lh, channels: 4 } }).extract({ left: 0, top: 0, width: Math.round(lw * 0.36), height: lh }).png().toBuffer()
    .then((b) => sharp(b).trim({ threshold: 1 }).png().toBuffer());
  for (const [arq, lado] of [['favicon-32.png', 32], ['favicon-64.png', 64], ['apple-touch-icon.png', 180]]) {
    const m = Math.round(lado * 0.12);
    const marca = await sharp(simbolo).resize({ width: lado - m * 2, height: lado - m * 2, fit: 'inside' }).toBuffer();
    const mm = await sharp(marca).metadata();
    await gravar(sharp({ create: { width: lado, height: lado, channels: 4, background: ESCURO } })
      .composite([{ input: marca, left: Math.round((lado - mm.width) / 2), top: Math.round((lado - mm.height) / 2) }]).png(), arq);
  }
  return pngBranco;
}

async function fazerOg(logoBranco) {
  const W = 1200, H = 630;
  const foto = await tingir(await sharp(path.join(ORIGEM, 'hero-fresa.jpg')).resize({ width: 700, height: H, fit: 'cover' }).png().toBuffer(), 0.5);
  const svg = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">
    <path d="M0 0 H640 L520 ${H} H0 Z" fill="${ESCURO}"/><path d="M640 0 H668 L548 ${H} H520 Z" fill="#3fc9bc"/>
    <g font-family="Arial,Helvetica,sans-serif">
    <rect x="64" y="256" width="60" height="5" fill="#21d6c3"/><text x="138" y="266" font-size="24" fill="#fff">TecServ</text>
    <text x="62" y="350" font-size="48" font-weight="800" fill="#fff">Soluções em</text>
    <text x="62" y="416" font-size="48" font-weight="800" fill="#4fe3d4">usinagem industrial.</text>
    <text x="64" y="478" font-size="24" fill="#d5e6e6">Caldeiraria, usinagem e manutenção</text>
    <text x="64" y="512" font-size="24" fill="#d5e6e6">Barra Mansa/RJ</text></g></svg>`);
  const marca = await sharp(logoBranco).resize({ width: 330 }).toBuffer();
  await gravar(sharp({ create: { width: W, height: H, channels: 3, background: ESCURO } })
    .composite([{ input: foto, left: 500, top: 0 }, { input: svg }, { input: marca, left: 62, top: 62 }]).jpeg({ quality: 86, mozjpeg: true }), 'og-tecserv.jpg');
}

(async () => {
  const logoBranco = await fazerLogo();
  for (const [n, c] of Object.entries(FOTOS)) await salvar(n, c);
  await fazerOg(logoBranco);
  console.log(gerados.length + ' arquivos, ' + (gerados.reduce((t, g) => t + fs.statSync(g).size, 0) / 1024).toFixed(0) + ' kB');
})();
