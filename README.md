# CampoGIS

PWA de SIG para trabalho de campo **100% offline**, pensado para celular, em modo escuro e com botões grandes para uso com uma mão ou luvas.

> **Versão beta 0.3.** Ainda não validada em campo. Veja [Limitações conhecidas](#limitações-conhecidas) e [Como reportar problemas](#como-reportar-problemas).

Repositório: <https://github.com/fabiomar1nho/campogis>

## O que mudou na 0.3

- **Barra lateral 🗺️ (esquerda):** reúne **Mapas Base (PNG + PGW)**: importação conjunta de `.png` + `.pgw`, opacidade, ordenação e o mapa base Esri.
- **≡ (direita), sem mudança de lugar:** continua sendo o acesso a **Feições e Camadas (KML / KMZ)**.
- **Ordem de sobreposição entre mapas e feições:** a lista "Ordem de sobreposição" aparece nos dois painéis e permite colocar um PNG acima ou abaixo de uma camada KML/KMZ. A ordem é salva no IndexedDB.
- **Sem rótulos de polígonos.** Polígonos continuam clicáveis e abrem o painel de atributos.
- **Rótulos de pontos sem sobreposição**, recalculados a cada zoom e movimento. Rótulos de pontos fora da tela nem são criados, o que ajuda arquivos grandes.
- **👁️ por camada KML/KMZ:** lista os elementos do arquivo (📍 pontos, 🔷 polígonos, 〰️ linhas). Pontos mostram ✅ visitado ou ⏳ pendente e podem ser filtrados. Tocar num item centraliza o mapa, realça a feição e abre o painel, com **☑️ CONFIRMAR VISITA** e **📋 COPIAR DESCRIÇÃO**. O botão "← Lista da camada" volta à lista.
- **Blindagem offline:** veja [Robustez offline](#robustez-offline).

## Recursos

### Mapas Base (PNG + PGW), na barra lateral 🗺️
- Importe o `.png` e o `.pgw` **de uma só vez** no seletor de arquivos do celular. O app pareia pelo nome (`area.png` + `area.pgw`, sem diferenciar maiúsculas). Se faltar um dos dois, aparece um aviso explicando que ambos são necessários.
- O `.pgw` é lido pelas 6 linhas padrão (aceita `\n` ou `\r\n` e espaços extras): tamanho do pixel em X, rotações (devem ser 0), tamanho do pixel em Y (geralmente negativo) e coordenadas do **centro** do pixel superior esquerdo. O limite geográfico usa ajuste de meio pixel nas bordas, a partir das dimensões reais do PNG.
- **UTM → WGS 84:** coordenadas métricas são convertidas com proj4js. Como o `.pgw` não informa a zona, o app pergunta (ex.: `24S`, `22N`) e lembra a última usada.
- O PNG é exibido sem reamostragem, com opacidade de 0 a 100%.
- Salva PNG, `.pgw` e limite calculado no IndexedDB e restaura sem internet.
- **Mapa base Esri** (World Imagery), com cache offline dos tiles visitados e a atribuição **Leaflet | Tiles © Esri**.

### Feições e Camadas (KML / KMZ), no botão ≡
- Importa `.kml` e `.kmz`: pontos, linhas, polígonos e multi-geometrias.
- Rótulos só de **pontos**, pelo `<name>`, com detecção de colisão em pixels: o app tenta direita, esquerda, topo e base, ou oculta o rótulo de menor prioridade. O marcador continua tocável e o nome completo aparece no painel. **Aa** oculta ou mostra todos os rótulos.
- **Seleção individual:** onde há várias feições sobrepostas, aparecem chips com ícone, nome e camada. A feição escolhida é realçada em ciano no mapa.
- Painel inferior com atributos, descrição HTML sanitizada e **📋 COPIAR DESCRIÇÃO**.
- **Confirmar visita:** pontos visitados ganham ✅ ao lado do marcador, data e hora, e ficam salvos no IndexedDB (camada + nome + coordenada). Um toque desfaz.

### Ordem de sobreposição
Cada lista tem ⬆️ / ⬇️ (48 × 48 px) para mover a camada dentro do seu tipo. A seção **Ordem de sobreposição** mostra todas as camadas (mapas e feições) e permite cruzar os tipos. O topo da lista fica por cima no mapa. A ordem é aplicada nos panes do Leaflet e persiste. O mapa base Esri fica sempre abaixo de tudo.

### GPS e direção
- `watchPosition` com alta precisão, círculo de incerteza e botão ◎ (seguir ou mapa livre).
- Em movimento (acima de 0,5 m/s) a seta usa o rumo do GPS. Parado, usa a **bússola** (`deviceorientationabsolute` no Android, `webkitCompassHeading` no iOS), com cone de visão. No iOS, o Safari pede permissão de sensores ao tocar em ◎ pela primeira vez.

### Modo economia / térmico (🔋)
Botão âmbar com selo **ECO**. Parado, o GPS usa baixa precisão com leituras espaçadas e volta à alta precisão ao detectar movimento. A bússola é limitada a 2 Hz e suspensa em movimento, o recálculo de rótulos é espaçado e o mapa não anima ao seguir o GPS.

### Indicador de processamento
Pílula discreta abaixo da barra de status, com spinner em importações e carregamentos. Erros reais aparecem em vermelho (⚠) e avisos, como par incompleto, em âmbar.

### Instalação como app (PWA)
- **Android (Chrome/Edge):** menu ⋮ → *Instalar app* / *Adicionar à tela inicial*. O ícone se adapta a máscaras redondas ou quadradas (`maskable`).
- **iPhone (Safari):** botão Compartilhar → *Adicionar à Tela de Início*. O iOS usa `apple-touch-icon` (180 × 180) e abre em tela cheia, com barra de status escura translúcida e respeito às áreas seguras (notch e Dynamic Island).
- Manifesto, ícones (72 a 512 px) e `apple-touch-icon` ficam no pré-cache do Service Worker. O app instalado abre 100% offline.
- O iOS não usa `manifest.json` para o ícone nem exibe tela de abertura personalizada sem imagens `apple-touch-startup-image` por modelo de aparelho; por isso a abertura no iPhone mostra brevemente um fundo padrão.
- Os ícones ficam em `icons/`. O símbolo (bússola, marcador e norte em âmbar) fica na área central segura, em torno de 70% do lado.

### Robustez offline
- **Service Worker** pré-guarda o app e as bibliotecas, com instalação tolerante a falhas (um arquivo que falhe não impede os demais). Os arquivos do app usam *stale-while-revalidate*, então abrem na hora offline e se atualizam sozinhos quando há rede.
- Navegação offline nunca cai na página de erro do navegador: o app abre do cache ou mostra uma mensagem amigável.
- Se as bibliotecas do mapa ainda não estiverem em cache, o app mostra uma tela explicando que é preciso abrir uma vez com internet.
- Erros inesperados são contidos (`error` e `unhandledrejection`) e mostrados como aviso discreto, sem travar a tela.
- IndexedDB, Cache Storage, GPS, bússola, proj4js e leitura de `.pgw` / `.kml` / `.kmz` têm tratamento de erro e alternativa. Se o IndexedDB estiver indisponível ou cheio, os dados ficam só em memória, com aviso.
- Tiles Esri sem rede e sem cache deixam o fundo `#121212`, e PNGs, KML/KMZ e GPS seguem funcionando.
- O app pede armazenamento persistente ao navegador, para reduzir o risco de limpeza dos dados em campo.

## Estrutura

```
campogis/
├── index.html      # aplicação completa
├── sw.js           # Service Worker (cache offline)
├── manifest.json   # manifesto PWA
├── icons/          # ícones PNG (72–512), apple-touch-icon, favicon
├── icon.svg
└── README.md
```

| Biblioteca | Versão | Uso |
|---|---|---|
| Leaflet | 1.9.4 | mapa |
| proj4js | 2.9.2 | UTM ↔ WGS 84 |
| @tmcw/togeojson | 5.8.1 | KML → GeoJSON |
| JSZip | 3.10.1 | leitura de KMZ |

Carregadas de CDN e guardadas em cache pelo Service Worker na primeira abertura.

## Instalação e uso

O Service Worker e o GPS exigem **HTTPS** (ou `localhost`).

**GitHub Pages:** Settings → Pages → branch `main`, pasta raiz → `https://fabiomar1nho.github.io/campogis/`.

**Local:**
```bash
git clone https://github.com/fabiomar1nho/campogis.git
cd campogis
python3 -m http.server 8080   # http://localhost:8080
```

**Primeiro uso:**
1. Abra com internet e recarregue uma vez (o Service Worker assume o controle).
2. Instale na tela inicial.
3. Navegue pelas áreas de interesse com o mapa base Esri ligado, se quiser tê-lo offline.
4. Toque em **≡**, escolha a aba e importe seus arquivos.
5. Teste em modo avião antes de ir a campo.

**Atualizando:** altere `V` em `sw.js` (ex.: `campogis-v10`) e recarregue o app duas vezes.

## Preparando mapas PNG + PGW

No **QGIS**: *Projeto → Importar/Exportar → Exportar mapa como imagem*, formato PNG, com **Salvar arquivo de mundo (world file)** marcado. O QGIS grava `nome.png` e `nome.pgw` com o mesmo nome. Envie os dois juntos para o celular.

Exemplo de `.pgw` (6 linhas):
```
6.3366430881701401
0
0
-6.3366430881701401
489413.91612154408358037
9542637.42477408051490784
```
Evite exportar com rotação do mapa: as linhas 2 e 3 devem ser 0.

## Limitações conhecidas

- **Rotação:** `.pgw` com rotação ou inclinação (linhas 2 e 3 diferentes de 0) é recusado com mensagem de erro.
- **Posicionamento em UTM:** a imagem é colocada pelos cantos convertidos para WGS 84, sem deformar o PNG. Perto das bordas da zona UTM, a convergência de meridianos pode causar pequeno deslocamento angular.
- **Zona UTM:** o `.pgw` não traz CRS, então o app pergunta a zona. Zona errada posiciona o mapa no lugar errado.
- **PNGs muito grandes** consomem memória do navegador. Em celulares, prefira recortes.
- **Camadas GeoTIFF** salvas por versões anteriores são removidas automaticamente.
- **Mapa base Esri:** precisa de internet na primeira visita a cada área. Confira os termos de uso da Esri para cache offline e uso comercial.
- **Bússola:** aponta para o norte **magnético**. O rumo do GPS em movimento é norte verdadeiro, então pode haver diferença de alguns graus ao alternar.
- **Seleção:** o toque considera um raio de cerca de 24 px; no máximo 15 feições são listadas.
- Imagens e scripts dentro das descrições KML são removidos por segurança.
- Não testado em todos os navegadores. Priorize Chrome/Edge no Android e Safari no iOS.

## Fora do escopo

Edição de geometrias, medições, análise espacial, exportação e sincronização com servidor.

## Como reportar problemas

Abra uma *issue* em <https://github.com/fabiomar1nho/campogis/issues> com aparelho, sistema e navegador, tipo e tamanho dos arquivos, o que aconteceu e a mensagem exibida, e se ocorre online, offline ou nos dois.

## Licença

A definir. Enquanto não houver arquivo `LICENSE`, todos os direitos permanecem com o autor. As bibliotecas de terceiros mantêm suas licenças.
