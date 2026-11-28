# Catálogo Digital

Catálogo de produtos profissional, 100% frontend, para pequenos e médios negócios (lojas de roupas, calçados, acessórios, móveis, eletrônicos, distribuidoras etc.). O visitante navega pelos produtos, monta uma **lista de interesse** e envia a solicitação de orçamento **direto para o WhatsApp** da loja. Não há checkout nem pagamento online.

O projeto é reutilizável: nome, logotipo, banner, cores, contatos, categorias e produtos são configurados pelo **painel administrativo**, sem tocar no código.

---

## Sumário

1. [Tecnologias](#tecnologias)
2. [Instalação e execução](#instalação-e-execução)
3. [Funcionalidades](#funcionalidades)
4. [Arquitetura](#arquitetura)
5. [Estrutura de pastas](#estrutura-de-pastas)
6. [Painel administrativo](#painel-administrativo)
7. [Como os dados são armazenados](#como-os-dados-são-armazenados)
8. [Publicação gratuita](#publicação-gratuita)
9. [Entregando para um novo cliente](#entregando-para-um-novo-cliente)
10. [Limitações (sem backend)](#limitações-sem-backend)

---

## Tecnologias

- React 18 + TypeScript
- Vite 6
- Tailwind CSS 4
- React Router 6 (HashRouter)
- Lucide React (ícones)
- Context API (estado global)
- LocalStorage (persistência)

Nenhum backend, banco de dados ou serviço pago.

## Instalação e execução

Pré-requisito: [Node.js](https://nodejs.org) 18 ou superior.

```powershell
npm install
```

```powershell
npm run dev
```

Acesse `http://localhost:5173`.

| Comando             | O que faz                                         |
| ------------------- | ------------------------------------------------- |
| `npm run dev`       | Servidor de desenvolvimento com recarga automática |
| `npm run build`     | Checa os tipos e gera o build de produção em `dist/` |
| `npm run preview`   | Serve o build de produção localmente para conferência |
| `npm run typecheck` | Apenas checagem de tipos TypeScript               |

### Build de produção

```powershell
npm run build
```

O resultado fica em `dist/`: arquivos estáticos que podem ser hospedados em qualquer serviço de hospedagem estática. Para conferir antes de publicar:

```powershell
npm run preview
```

## Funcionalidades

### Vitrine (visitante)

- **Página inicial**: banner personalizável, diferenciais, categorias em destaque, produtos em destaque, apresentação da empresa, novidades, chamada para o WhatsApp e rodapé com contatos e redes sociais.
- **Produtos**: busca por nome, descrição ou código (ignora acentos), filtro por categoria, filtro "somente disponíveis", ordenação (relevância, menor/maior preço, mais recentes, nome) e carregamento progressivo ("Carregar mais"). Os filtros ficam na URL, então o link filtrado pode ser compartilhado.
- **Página do produto**: galeria de imagens, descrição completa, preço (com preço "de" e % de desconto), ficha técnica, variações (tamanho, cor etc.), quantidade, botões **Adicionar à lista**, **Solicitar orçamento** e **Tenho interesse** (WhatsApp), além de produtos relacionados.
- **Lista de interesse**: adicionar, remover, alterar quantidades, informar nome, telefone e observações. Antes de enviar, mostra uma **prévia da mensagem**, que é aberta no WhatsApp via `wa.me` com o texto codificado corretamente.
- Páginas **Sobre** e **Contato**, botão flutuante do WhatsApp e página 404.

Exemplo da mensagem gerada:

```
Olá, Aurora Store! Gostaria de solicitar um orçamento.

*Nome:* Maria Silva
*Telefone:* (11) 98765-4321

*Produtos de interesse:*
1. Camiseta Essencial Algodão (Tamanho: M | Cor: Preto)
   Qtd: 2 - Cód: RP-001 - Unit.: R$ 89,90 - Subtotal: R$ 179,80

*Total estimado:* R$ 179,80

*Observações:* Entrega em São Paulo.

Aguardo retorno. Obrigado!
```

### Experiência do usuário

Notificações de sucesso e erro, confirmação antes de excluir, estados vazios, validação de formulários, skeletons de carregamento, tratamento de imagens inválidas (placeholder no lugar de imagem quebrada), aviso de alterações não salvas, animações suaves que respeitam `prefers-reduced-motion`, layout responsivo do celular ao desktop e acessibilidade (rótulos, foco visível, navegação por teclado).

## Arquitetura

```
┌──────────────────────── Navegador ────────────────────────┐
│                                                            │
│  Páginas (pages/)  ──►  Componentes (components/)          │
│        │                                                   │
│        ▼                                                   │
│  Contextos (contexts/)                                     │
│   • StoreContext   catálogo, categorias, configurações     │
│   • CartContext    lista de interesse + dados do cliente   │
│   • AuthContext    login demonstrativo                     │
│   • Toast/Confirm  feedback e confirmações                 │
│        │                                                   │
│        ▼                                                   │
│  Serviços (services/)                                      │
│   • storage.ts         único acesso ao LocalStorage        │
│   • catalogService.ts  carga, validação, import/export     │
│   • productQuery.ts    busca, filtros e ordenação          │
│   • authService.ts     autenticação demonstrativa          │
│        │                                                   │
│        ▼                                                   │
│  LocalStorage   +   public/catalog.json (opcional)         │
└────────────────────────────────────────────────────────────┘
```

- **Regras de negócio separadas da UI**: filtros, mensagens de WhatsApp, validação de import e persistência ficam em `services/` e `utils/`, sem dependência de React.
- **Persistência segura**: toda alteração é gravada no LocalStorage *antes* de atualizar a tela. Se o armazenamento falhar (ex.: espaço esgotado), a operação é cancelada e o usuário vê uma mensagem de erro.
- **Tema dinâmico**: as cores da loja viram CSS variables (`--brand`, `--accent`) consumidas pelo Tailwind; a cor do texto sobre elas é calculada automaticamente para manter o contraste.
- **HashRouter**: as URLs usam `#` (ex.: `/#/produtos`) para funcionar em qualquer hospedagem estática sem configuração de redirecionamento.

## Estrutura de pastas

```
src/
├── components/
│   ├── admin/      ImageInput (URL/upload), cards e cabeçalhos do painel
│   ├── layout/     Header, Footer, logotipo, botão do WhatsApp, ícones de marcas
│   ├── product/    Card, galeria, preço, variações, adição rápida
│   └── ui/         Botões, formulários, modal, badge, imagem segura, etc.
├── contexts/       Store, Cart, Auth, Toast, Confirm
├── data/           Dados demonstrativos (demoCatalog.ts)
├── hooks/          useDebounce, usePageTitle, useUnsavedChanges
├── layouts/        PublicLayout e AdminLayout
├── pages/          Páginas públicas
│   └── admin/      Páginas do painel
├── services/       Storage, catálogo, consultas de produtos, autenticação
├── types/          Tipos TypeScript (Product, Category, StoreSettings...)
├── utils/          Formatação, WhatsApp, cores, imagens, slugs
├── assets/
├── App.tsx         Rotas e providers
├── main.tsx
└── index.css       Tailwind + tema
```

### Rotas

| Rota                       | Página                     |
| -------------------------- | -------------------------- |
| `/#/`                      | Início                     |
| `/#/produtos`              | Catálogo com filtros       |
| `/#/produto/:slug`         | Detalhe do produto         |
| `/#/lista`                 | Lista de interesse         |
| `/#/sobre`, `/#/contato`   | Institucionais             |
| `/#/admin/login`           | Login do painel            |
| `/#/admin`                 | Dashboard                  |
| `/#/admin/produtos`        | Lista de produtos          |
| `/#/admin/produtos/novo`   | Cadastro de produto        |
| `/#/admin/produtos/:id`    | Edição de produto          |
| `/#/admin/categorias`      | Categorias                 |
| `/#/admin/loja`            | Personalização             |
| `/#/admin/dados`           | Exportar/importar/restaurar |

## Painel administrativo

Acesse `/#/admin`. Credenciais de demonstração:

- **Usuário:** `admin`
- **Senha:** `admin123`

Altere em **Personalização → Acesso ao painel**.

> ⚠️ **A autenticação é apenas demonstrativa.** Como não existe backend, todo o código e os dados ficam no navegador. Qualquer pessoa com conhecimento técnico pode inspecionar o LocalStorage ou o código e entrar no painel. Ela serve para separar a vitrine da área administrativa durante demonstrações, **não para proteger dados**. Além disso, as edições feitas no painel valem só para o navegador onde foram feitas (veja abaixo), então um visitante que "entrar" no painel não altera o site de mais ninguém.

Recursos:

- **Dashboard**: total de produtos, categorias, disponíveis, indisponíveis, destaques, produtos por categoria, atualizados recentemente e uso do armazenamento.
- **Produtos**: cadastrar, editar, duplicar e excluir; imagens por URL (validada) ou upload local (comprimido automaticamente); várias imagens com ordenação; preço e preço "de"; preço vazio = "Sob consulta"; categoria; descrição curta e completa; variações; ficha técnica; disponibilidade, destaque e novidade (com alternância rápida na listagem).
- **Categorias**: criar, editar (com imagem de capa) e excluir. Ao excluir, os produtos vinculados ficam "Sem categoria", e nada é apagado.
- **Personalização**: nome, slogan, logotipo, banner (chamada, título, subtítulo, imagem, botão), descrição da empresa, WhatsApp, telefone, e-mail, endereço, horário, Instagram, Facebook, cores (com paletas prontas e prévia ao vivo) e opção de ocultar preços (modo "sob consulta", útil para atacado).
- **Dados**: exportar JSON, importar JSON (com validação e confirmação), baixar `catalog.json` para publicação e restaurar os dados demonstrativos.

## Como os dados são armazenados

| Chave do LocalStorage | Conteúdo                                    |
| --------------------- | ------------------------------------------- |
| `catalogo:catalog`    | Produtos, categorias e configurações da loja |
| `catalogo:meta`       | Origem dos dados (demo, publicado ou local) |
| `catalogo:cart`       | Lista de interesse do visitante             |
| `catalogo:customer`   | Nome, telefone e observações do visitante   |
| `catalogo:auth`       | Usuário e hash da senha (se alterados)      |

A sessão do painel fica no `sessionStorage` e expira em 8 horas ou ao fechar o navegador.

### Ordem de carregamento do catálogo

1. Se existir `public/catalog.json` publicado com o site, ele é usado (é assim que os visitantes veem o catálogo real).
2. Caso contrário, usa os dados salvos no navegador.
3. Na primeira visita sem nenhum dos dois, carrega os dados demonstrativos de `src/data/demoCatalog.ts`.

Se você editou o catálogo no painel e depois uma nova versão do `catalog.json` for publicada, suas edições locais são preservadas e o dashboard oferece um botão para carregar a versão publicada.

## Publicação gratuita

### 1. Publicando o catálogo do cliente

As edições do painel ficam só no seu navegador. Para que **todos os visitantes** vejam o catálogo configurado:

1. No painel, vá em **Dados → Baixar catalog.json**.
2. Copie o arquivo para a pasta `public/` do projeto (`public/catalog.json`).
3. Gere o build (`npm run build`) e publique.

Sempre que alterar produtos, repita esses passos.

### 2. Escolhendo a hospedagem

O projeto usa caminhos relativos (`base: './'`) e HashRouter, então funciona em qualquer hospedagem estática sem configuração extra.

**Vercel**

1. Envie o projeto para um repositório no GitHub.
2. Em [vercel.com](https://vercel.com), clique em *Add New → Project* e importe o repositório.
3. A Vercel detecta o Vite: comando de build `npm run build`, pasta de saída `dist`. Clique em *Deploy*.

**Netlify**

- *Arraste e solte*: rode `npm run build` e arraste a pasta `dist/` para [app.netlify.com/drop](https://app.netlify.com/drop).
- *Via Git*: importe o repositório com build command `npm run build` e publish directory `dist`.

**GitHub Pages**

1. Rode `npm run build`.
2. Publique o conteúdo de `dist/` na branch `gh-pages`, por exemplo com:

   ```powershell
   npx gh-pages -d dist
   ```

3. No GitHub, em *Settings → Pages*, selecione a branch `gh-pages`.

O site ficará em `https://SEU-USUARIO.github.io/NOME-DO-REPOSITORIO/`.

**Domínio próprio**: Vercel, Netlify e GitHub Pages permitem apontar um domínio do cliente gratuitamente (o domínio em si é pago à parte).

## Entregando para um novo cliente

1. Faça uma cópia do projeto (ou use branches/pastas por cliente).
2. Rode localmente, entre no painel e **restaure ou apague** os dados demonstrativos.
3. Em **Personalização**, configure nome, logotipo, banner, cores, WhatsApp e contatos.
4. Cadastre categorias e produtos (prefira imagens por URL para economizar espaço).
5. Em **Dados**, baixe o `catalog.json`, coloque em `public/` e publique.
6. Troque a senha do painel em **Personalização → Acesso ao painel**.
7. Opcional: altere o título e a descrição em `index.html` e o ícone em `public/favicon.svg`.

Para mudar os dados demonstrativos padrão, edite `src/data/demoCatalog.ts`.

## Limitações (sem backend)

| Limitação | Consequência | Alternativa |
| --- | --- | --- |
| Dados ficam no navegador | Edições no painel não aparecem para outros visitantes automaticamente | Publicar o `catalog.json` com o site |
| Autenticação sem servidor | Não há segurança real no painel | Usar só para demonstração; a vitrine publicada não depende do painel |
| LocalStorage (~5 MB) | Muitas imagens enviadas por upload podem esgotar o espaço | Usar URLs de imagem (ex.: hospedadas no Instagram, Google Drive público, Cloudinary, ImgBB) |
| Sem pedidos centralizados | Não há histórico de pedidos nem estoque em tempo real | Pedidos chegam e são tratados pelo WhatsApp |
| Sem envio automático de mensagem | O visitante precisa tocar em "Enviar" no WhatsApp | Comportamento padrão dos links `wa.me` |
| Dados por navegador | Limpar dados do navegador apaga as edições locais | Exportar backups em JSON regularmente |
