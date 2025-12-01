const express = require('express');
const { createProxyMiddleware } = require('http-proxy-middleware');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;
const TARGET_URL = process.env.TARGET_URL || 'https://bigwinner.pro';

// Load configuration
const config = require('./config.json');

// Serve static files
app.use('/static', express.static(path.join(__dirname, 'public')));

// Full reverse proxy with HTML rewriting
const proxyOptions = {
  target: TARGET_URL,
  changeOrigin: true,
  secure: true,
  logLevel: 'info',
  selfHandleResponse: true, // We'll handle the response ourselves
  
  onProxyReq: (proxyReq, req, res) => {
    proxyReq.setHeader('X-Forwarded-For', req.ip);
    proxyReq.setHeader('X-Forwarded-Host', req.get('host'));
    proxyReq.setHeader('Referer', TARGET_URL);
  },
  
  onProxyRes: async (proxyRes, req, res) => {
    // Only rewrite HTML responses
    const contentType = proxyRes.headers['content-type'] || '';
    
    if (contentType.includes('text/html')) {
      let body = '';
      
      proxyRes.on('data', (chunk) => {
        body += chunk.toString();
      });
      
      proxyRes.on('end', () => {
        // Inject custom header
        const headerHTML = `
          <div id="custom-header" style="
            background: ${config.headerBackground || 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'};
            color: ${config.headerTextColor || '#ffffff'};
            padding: 20px;
            text-align: center;
            box-shadow: 0 2px 10px rgba(0,0,0,0.1);
            position: sticky;
            top: 0;
            z-index: 10000;
          ">
            ${config.logoPath ? `<img src="${config.logoPath}" alt="${config.siteTitle}" style="max-width: ${config.logoWidth || '150px'}; max-height: ${config.logoHeight || '60px'}; margin-bottom: 15px;">` : ''}
            <h1 style="font-size: 2em; margin-bottom: 10px;">${config.siteTitle}</h1>
            ${config.tagline ? `<p style="font-size: 1em; opacity: 0.9;">${config.tagline}</p>` : ''}
          </div>
        `;
        
        // Inject custom CSS
        const customCSS = `
          <style>
            body {
              font-family: ${config.fontFamily || 'Arial, sans-serif'};
              background: ${config.backgroundColor || '#f5f5f5'};
            }
            ${config.customCSS || ''}
          </style>
        `;
        
        // Inject footer if enabled
        const footerHTML = config.showFooter ? `
          <div id="custom-footer" style="
            background: ${config.footerBackground || '#333333'};
            color: ${config.footerTextColor || '#ffffff'};
            padding: 15px;
            text-align: center;
            font-size: 0.9em;
            margin-top: 40px;
          ">
            ${config.footerText || '© 2024 All rights reserved'}
          </div>
        ` : '';
        
        // Rewrite URLs in the HTML to go through proxy
        body = body.replace(/href="\//g, `href="${req.baseUrl || ''}/`);
        body = body.replace(/src="\//g, `src="${req.baseUrl || ''}/`);
        body = body.replace(/action="\//g, `action="${req.baseUrl || ''}/`);
        
        // Inject header after <body> tag
        body = body.replace(/<body[^>]*>/i, `$&${headerHTML}${customCSS}`);
        
        // Inject footer before </body> tag
        body = body.replace(/<\/body>/i, `${footerHTML}</body>`);
        
        // Remove X-Frame-Options header
        delete proxyRes.headers['x-frame-options'];
        delete proxyRes.headers['X-Frame-Options'];
        
        // Set modified headers
        res.writeHead(proxyRes.statusCode, proxyRes.headers);
        res.end(body);
      });
    } else {
      // For non-HTML content, pipe it through
      proxyRes.pipe(res);
    }
  },
  
  pathRewrite: {
    '^/': '/', // Keep paths as-is
  },
};

// Proxy all requests
app.use('/', createProxyMiddleware(proxyOptions));

// Error handling
app.use((err, req, res, next) => {
  console.error('Proxy error:', err);
  res.status(500).send('Proxy error occurred');
});

app.listen(PORT, () => {
  console.log(`Full proxy server running on port ${PORT}`);
  console.log(`Proxying to: ${TARGET_URL}`);
  console.log(`Access your site at: http://localhost:${PORT}`);
});
