const express = require('express');
const puppeteer = require('puppeteer');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware para parsing do body
app.use(express.json({ limit: '50mb' }));
app.use(express.text({ type: 'text/html', limit: '50mb' }));

// CORS para permitir requisições de qualquer origem
app.use((req, res, next) => {
  res.header('Access-Control-Allow-Origin', '*');
  res.header('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.header('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') {
    return res.sendStatus(200);
  }
  next();
});

// Endpoint para converter HTML em PDF
app.post('/html-to-pdf', async (req, res) => {
  try {
    // Obtém o HTML do body
    let html = '';
    
    // Verifica se o body é JSON ou texto HTML direto
    if (typeof req.body === 'object' && req.body.html) {
      html = req.body.html;
    } else if (typeof req.body === 'string') {
      html = req.body;
    } else {
      return res.status(400).json({ 
        error: 'HTML não fornecido. Envie o HTML no body como string ou como { "html": "..." }' 
      });
    }

    if (!html || html.trim().length === 0) {
      return res.status(400).json({ error: 'HTML vazio ou inválido' });
    }

    // Inicia o navegador Puppeteer com configurações otimizadas para produção
    const browser = await puppeteer.launch({
      headless: true,
      args: [
        '--no-sandbox',
        '--disable-setuid-sandbox',
        '--disable-dev-shm-usage',
        '--disable-accelerated-2d-canvas',
        '--no-first-run',
        '--no-zygote',
        '--single-process',
        '--disable-gpu'
      ]
    });

    let page;
    try {
      page = await browser.newPage();
      
      // Timeout de 30 segundos para carregar o conteúdo
      await page.setDefaultNavigationTimeout(30000);
      await page.setDefaultTimeout(30000);

      // Define o conteúdo HTML na página
      await page.setContent(html, {
        waitUntil: 'networkidle0',
        timeout: 30000
      });

      // Gera o PDF
      const pdf = await page.pdf({
        format: 'A4',
        printBackground: true,
        margin: {
          top: '20px',
          right: '20px',
          bottom: '20px',
          left: '20px'
        },
        timeout: 30000
      });

      // Define os headers para retornar o PDF
      res.setHeader('Content-Type', 'application/pdf');
      res.setHeader('Content-Disposition', 'attachment; filename="documento.pdf"');
      res.setHeader('Content-Length', pdf.length);
      
      // Retorna o PDF
      res.send(pdf);
    } finally {
      // Garante que o navegador seja fechado mesmo em caso de erro
      if (page) await page.close();
      await browser.close();
    }

  } catch (error) {
    console.error('Erro ao converter HTML para PDF:', error);
    
    // Erros específicos
    if (error.name === 'TimeoutError') {
      return res.status(408).json({ 
        error: 'Timeout ao processar o HTML. O conteúdo pode ser muito complexo.',
        message: error.message 
      });
    }
    
    res.status(500).json({ 
      error: 'Erro ao processar a conversão', 
      message: process.env.NODE_ENV === 'production' ? 'Erro interno do servidor' : error.message 
    });
  }
});

// Endpoint de health check
app.get('/health', (req, res) => {
  res.json({ 
    status: 'OK', 
    message: 'API está funcionando',
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV || 'development'
  });
});

// Endpoint raiz
app.get('/', (req, res) => {
  res.json({ 
    message: 'API HTML para PDF',
    endpoint: '/html-to-pdf',
    method: 'POST',
    status: 'online'
  });
});

// Inicia o servidor
app.listen(PORT, '0.0.0.0', () => {
  console.log(`🚀 Servidor rodando na porta ${PORT}`);
});
