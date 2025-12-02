# API HTML para PDF

API simples para converter HTML em PDF usando Puppeteer.

## 🚀 Deploy na Railway

1. **Faça push do código para o GitHub:**
```bash
git init
git add .
git commit -m "Initial commit"
git remote add origin <seu-repositorio>
git push -u origin main
```

2. **Na Railway:**
   - Acesse [railway.app](https://railway.app)
   - Clique em "New Project"
   - Selecione "Deploy from GitHub repo"
   - Escolha seu repositório
   - A Railway detectará automaticamente o projeto Node.js
   - O deploy será feito automaticamente!

3. **A Railway irá:**
   - Instalar as dependências automaticamente
   - Executar `npm start`
   - Atribuir uma URL pública para sua API

## 📦 Instalação Local

```bash
npm install
```

## ▶️ Execução

```bash
npm start
```

Para desenvolvimento com auto-reload:

```bash
npm run dev
```

## 📡 Endpoints

### POST `/html-to-pdf`
Converte HTML em PDF.

**Opção 1: HTML direto como string**
```bash
curl -X POST https://sua-api.railway.app/html-to-pdf \
  -H "Content-Type: text/html" \
  -d "<html><body><h1>Olá Mundo</h1></body></html>"
```

**Opção 2: JSON com campo html**
```bash
curl -X POST https://sua-api.railway.app/html-to-pdf \
  -H "Content-Type: application/json" \
  -d '{"html": "<html><body><h1>Olá Mundo</h1></body></html>"}'
```

### GET `/health`
Health check da API.

### GET `/`
Informações sobre a API.

## 💻 Exemplo com JavaScript (fetch)

```javascript
const html = '<html><body><h1>Meu Documento</h1><p>Conteúdo aqui</p></body></html>';

fetch('https://sua-api.railway.app/html-to-pdf', {
  method: 'POST',
  headers: {
    'Content-Type': 'text/html'
  },
  body: html
})
.then(response => response.blob())
.then(blob => {
  const url = window.URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'documento.pdf';
  a.click();
});
```

## ⚙️ Configurações

- **Porta**: Definida automaticamente pela Railway via variável `PORT`
- **Timeout**: 30 segundos para processamento
- **Formato PDF**: A4 com margens de 20px
- **CORS**: Habilitado para todas as origens

## 🔧 Requisitos

- Node.js >= 18.0.0
- npm >= 9.0.0
