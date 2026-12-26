# Profissão Chaveiro · página de vendas

Página estática (HTML, CSS e JavaScript). Para ver, abra o `index.html` no navegador.

## Como colocar as imagens

1. Salve a imagem na pasta `img` com o nome exato da tabela.
2. Use `.webp`, `.png` ou `.jpg`.
3. Atualize a página. A imagem entra no lugar do espaço reservado.

| Nome do arquivo | Tamanho | O que mostrar |
|---|---|---|
| `01-hero` | 1200 × 1080 px | Mockup do ebook no celular, no tablet e no computador (fundo transparente) |
| `02-pagina-fechadura` | 800 × 1130 px | Página do ebook: como funciona uma fechadura |
| `03-pagina-chave-carro` | 800 × 1130 px | Página do ebook: tipos de chave de carro |
| `04-pagina-precos` | 800 × 1130 px | Página do ebook: como montar a tabela de preços |
| `05-pagina-clientes` | 800 × 1130 px | Página do ebook: primeiros clientes |
| `06-carro` | 800 × 1200 px | Foto: guia aberto no celular, com o carro parado |
| `07-bancada` | 800 × 1200 px | Foto: treinando com um cilindro na bancada, com o guia na mesa |
| `08-porta` | 800 × 1200 px | Foto: guia aberto no celular, na porta do cliente |
| `09-computador-noite` | 800 × 1200 px | Foto: lendo o guia no computador, à noite |
| `10-depoimento-1` | 900 × 1600 px | Print real de depoimento (1) |
| `11-depoimento-2` | 900 × 1600 px | Print real de depoimento (2) |
| `12-depoimento-3` | 900 × 1600 px | Print real de depoimento (3) |
| `13-depoimento-4` | 900 × 1600 px | Print real de depoimento (4) |
| `14-chaveiro-confiante` | 1400 × 933 px | Foto: chaveiro confiante ao lado do carro de serviço |
| `15-modulos-celular` | 1024 × 1536 px | Imagem dos 18 módulos, em pé, para o celular (só `.webp`) |
| `15-modulos` | 1536 × 1024 px | A mesma imagem, deitada, para computador e tablet (só `.webp`) |
| `18-bonus-documentos` | 800 × 1000 px | Mockup do bônus: Documentos (fundo transparente) |
| `19-oferta-completa` | 1200 × 800 px | Mockup só do ebook (fundo transparente) |
| `20-chave-3d` | 640 × 640 px | Imagem parada da chave 3D, usada como reserva |

A seção de depoimentos (10 a 13) fica escondida e aparece quando existir a imagem `10-depoimento-1`. Coloque em ordem, sem pular números. Use só prints reais.

## Antes de publicar

- **Link de pagamento:** já está em `checkout`, no começo do `script.js`. Para trocar, mude ali.
- **Rodapé:** inclua CNPJ ou CPF e um contato de atendimento.
- **Conteúdo:** a página promete 18 módulos, 64 capítulos, exercícios, consulta rápida e o bônus Documentos do Atendimento. O ebook precisa entregar tudo isso.

## Animação 3D (Three.js)

A chave que gira entre o topo e a seção "Veja por dentro" é feita em 3D. Ela gira devagar o tempo todo e acelera quando a pessoa desce a página.

| O que mudar | Onde |
|---|---|
| Velocidade normal, velocidade máxima, força da aceleração e inclinação | começo do `3d/cenas/chave.js` |
| Tamanho da chave | `--chave`, no `style.css` (computador, tablet e celular) |
| Cor do metal | `color`, no `3d/cenas/chave.js` |
| Formato da chave | `3d/fonte/chave_cad.py` (Python com a biblioteca `cadquery`), que gera o `3d/modelos/chave.glb` |

- **Imagem de reserva:** `img/20-chave-3d.webp` aparece enquanto o 3D carrega e em aparelhos que não abrem 3D ou não têm placa de vídeo. Se mudar a cor ou o formato, troque essa imagem também.
- **Peso:** o 3D só é baixado depois que a página inteira carregou, e pausa quando a chave sai da tela.
- **Para ver no computador:** o 3D não abre com dois cliques no `index.html`. Use um servidor local, por exemplo `npx serve`.
- **Outra cena:** crie `3d/cenas/nome.js` a partir do `exemplo.js` e coloque no HTML um elemento com `data-cena="nome"` e uma imagem de reserva dentro.
- **Biblioteca:** `3d/three.min.js` é o Three.js 0.188.0 só com as peças usadas. A lista está em `3d/fonte/three-enxuto.js`. Se uma cena nova precisar de outra peça, inclua ali e gere de novo com `npx esbuild 3d/fonte/three-enxuto.js --bundle --minify --format=esm --target=es2020 --outfile=3d/three.min.js` (precisa ter `three` e `esbuild` instalados).

## Onde mudar

- **Textos e preço:** `index.html` (o preço aparece em mais de um lugar, procure por `14`). Mude também `preco`, no começo do `script.js`, que é o valor enviado ao Pixel.
- **Cores:** começo do `style.css`.
- **Faixas de preço dos serviços:** vêm de uma reportagem da [Catraca Livre, de março de 2026](https://catracalivre.com.br/noticias/quanto-custa-contratar-um-chaveiro-em-marco-de-2026/).
