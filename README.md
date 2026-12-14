# Site da TecServ Caldeiraria & Usinagem

Primeiro escopo do site institucional (Barra Mansa/RJ), para o cliente aprovar. Estático: HTML, CSS
e JavaScript, sem framework. Mesma base dos sites da PAM, Ferban e Pastri.

```bash
npm run dev       # http://localhost:4187 (arquivos como estão)
npm run preview   # gera a dist/ e abre em http://localhost:4188
npm i --no-save sharp && npm run imagens   # refaz assets/img/ a partir de fotos-origem/
```

## Publicar na Vercel

- **Framework Preset**: `Other` | **Build Command**: `npm run build` | **Output Directory**: `dist`
- **SITE_URL** = o domínio definitivo. Sem ele, o build usa o endereço do projeto na Vercel.

## A hero

Segue `fotos-origem/prototipo-hero.jpg`. Diagonal (`--diag-top` 57,5% / `--diag-bottom` 43%) e
faixa menta medidas no esboço. A foto é de banco de imagens, com o verde-petróleo da marca aplicado
pelo `gerar-imagens.cjs` (`tom`).

## Onde mudar

- WhatsApp: `assets/js/main.js` (`var WHATSAPP`), os links `wa.me` e o `application/ld+json` do `index.html`.
- FAQ: no `<details>` visível **e** no `FAQPage` do `application/ld+json` (o build avisa se diferirem).
- As seções do CSS são numeradas e o `build.js` depende disso (`SECOES_CRITICAS`).

## O que falta o cliente mandar ou confirmar

- **WhatsApp**: o site usa o (24) 99295-0090, que está no esboço. O telefone informado é o
  (24) 3328-2779, usado para ligação. Confirmar qual número atende no WhatsApp.
- **Endereço completo**: hoje aparece só Barra Mansa/RJ. Também faltam e-mail e horário de atendimento.
- **Fotos reais**: todas as fotos são de banco de imagens (ver `fotos-origem/CREDITOS.txt`). O
  portfólio avisa que as imagens são ilustrativas.
- **Textos**: a lista de serviços, "Quem somos", diferenciais e perguntas frequentes foram escritos a
  partir do nome da empresa e do texto de apresentação. O cliente deve revisar.
- **Domínio**: o endereço de exemplo é `https://www.tecservcaldeiraria.com.br`.
