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
| `18-bonus-documentos` | 800 × 1000 px | Mockup do bônus: Documentos (fundo transparente) |
| `19-oferta-completa` | 1200 × 800 px | Mockup só do ebook (fundo transparente) |

A seção de depoimentos (10 a 13) fica escondida e aparece quando existir a imagem `10-depoimento-1`. Coloque em ordem, sem pular números. Use só prints reais.

## Antes de publicar

- **Link de pagamento:** já está em `checkout`, no começo do `script.js`. Para trocar, mude ali.
- **Rodapé:** inclua CNPJ ou CPF e um contato de atendimento.
- **Conteúdo:** a página promete 18 módulos, 64 capítulos, exercícios, consulta rápida e o bônus Documentos do Atendimento. O ebook precisa entregar tudo isso.

## Animação 3D (Three.js)

O Three.js 0.188.0 está pronto na pasta `3d`, mas a página ainda não usa nenhuma cena. Enquanto não houver uma, o visitante não baixa nada a mais.

1. Copie `3d/cenas/exemplo.js` com um nome novo, por exemplo `chave.js`, e monte a cena ali.
2. No `index.html`, crie o lugar da cena com a imagem de reserva dentro: `<div data-cena="chave" style="aspect-ratio:1"><img src="img/reserva.webp" alt="..."></div>`.

- **Arquivos:** `3d/palco.js` cuida de tamanho, luz, pausa fora da tela e imagem de reserva. `3d/three.min.js` é a biblioteca, com o `GLTFLoader` (modelos `.glb`) e o `RoomEnvironment` (luz de estúdio) incluídos.
- **Para ver no computador:** o 3D não abre com dois cliques no `index.html`. Use um servidor local, por exemplo `npx serve`.
- **Para atualizar a biblioteca:** o pacote oficial não traz versão compactada. Instale `three` e `esbuild`, crie um arquivo que exporte `three`, `GLTFLoader` e `RoomEnvironment` e gere com `npx esbuild entrada.js --bundle --minify --format=esm --target=es2020 --outfile=3d/three.min.js`.

## Onde mudar

- **Textos e preço:** `index.html` (o preço aparece em mais de um lugar, procure por `14`). Mude também `preco`, no começo do `script.js`, que é o valor enviado ao Pixel.
- **Cores:** começo do `style.css`.
- **Faixas de preço dos serviços:** vêm de uma reportagem da [Catraca Livre, de março de 2026](https://catracalivre.com.br/noticias/quanto-custa-contratar-um-chaveiro-em-marco-de-2026/).
