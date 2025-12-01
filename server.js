const express = require('express');
const { createProxyMiddleware } = require('http-proxy-middleware');
const path = require('path');
const fs = require('fs');

const app = express();
const PORT = process.env.PORT || 3000;
const TARGET_URL = process.env.TARGET_URL || 'https://bigwinner.pro';

// Load configuration
const config = require('./config.json');

// Serve static files (CSS, JS, images)
app.use('/static', express.static(path.join(__dirname, 'public')));

// Custom branding wrapper route
app.get('/', (req, res) => {
  const wrapperHTML = `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${config.siteTitle}</title>
    <style>
        * {
            margin: 0;
            padding: 0;
            box-sizing: border-box;
        }
        
        body {
            font-family: ${config.fontFamily || 'Arial, sans-serif'};
            background: ${config.backgroundColor || '#f5f5f5'};
        }
        
        .header {
            background: ${config.headerBackground || 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'};
            color: ${config.headerTextColor || '#ffffff'};
            padding: 20px;
            text-align: center;
            box-shadow: 0 2px 10px rgba(0,0,0,0.1);
        }
        
        .header h1 {
            font-size: 2em;
            margin-bottom: 10px;
        }
        
        .header p {
            font-size: 1em;
            opacity: 0.9;
        }
        
        .logo {
            max-width: ${config.logoWidth || '150px'};
            max-height: ${config.logoHeight || '60px'};
            margin-bottom: 15px;
        }
        
        .wrapper-container {
            width: 100%;
            height: calc(100vh - ${config.headerHeight || '120px'});
            border: none;
            display: block;
        }
        
        iframe {
            width: 100%;
            height: 100%;
            border: none;
        }
        
        .footer {
            background: ${config.footerBackground || '#333333'};
            color: ${config.footerTextColor || '#ffffff'};
            padding: 15px;
            text-align: center;
            font-size: 0.9em;
        }
        
        ${config.customCSS || ''}
    </style>
</head>
<body>
    <div class="header">
        ${config.logoPath ? `<img src="${config.logoPath}" alt="${config.siteTitle}" class="logo">` : ''}
        <h1>${config.siteTitle}</h1>
        ${config.tagline ? `<p>${config.tagline}</p>` : ''}
    </div>
    
    <div class="wrapper-container">
        <iframe 
            id="mainFrame" 
            src="${TARGET_URL}" 
            frameborder="0"
            allowfullscreen
            sandbox="allow-same-origin allow-scripts allow-forms allow-popups allow-top-navigation">
        </iframe>
    </div>
    
    ${config.showFooter ? `
    <div class="footer">
        ${config.footerText || '© 2024 All rights reserved'}
    </div>
    ` : ''}
    
    <script>
        // Handle iframe communication and error handling
        window.addEventListener('message', function(event) {
            // Handle messages from iframe if needed
        });
        
        // Fallback if iframe fails
        document.getElementById('mainFrame').onerror = function() {
            console.error('Failed to load content');
        };
    </script>
</body>
</html>
  `;
  res.send(wrapperHTML);
});

// Proxy API requests and other resources
const proxyOptions = {
  target: TARGET_URL,
  changeOrigin: true,
  secure: true,
  logLevel: 'info',
  onProxyReq: (proxyReq, req, res) => {
    // Modify request headers if needed
    proxyReq.setHeader('X-Forwarded-For', req.ip);
    proxyReq.setHeader('X-Forwarded-Host', req.get('host'));
  },
  onProxyRes: (proxyRes, req, res) => {
    // Modify response headers if needed
    // Remove X-Frame-Options to allow iframe embedding
    delete proxyRes.headers['x-frame-options'];
    delete proxyRes.headers['X-Frame-Options'];
    
    // Handle CORS if needed
    proxyRes.headers['Access-Control-Allow-Origin'] = '*';
  },
  pathRewrite: {
    // Rewrite paths if needed
  },
  router: function(req) {
    // Custom routing logic if needed
    return TARGET_URL;
  }
};

// Proxy all other requests to the target site
app.use('/', createProxyMiddleware(proxyOptions));

// Error handling
app.use((err, req, res, next) => {
  console.error('Proxy error:', err);
  res.status(500).send('Proxy error occurred');
});

app.listen(PORT, () => {
  console.log(`Wrapper server running on port ${PORT}`);
  console.log(`Proxying to: ${TARGET_URL}`);
  console.log(`Access your site at: http://localhost:${PORT}`);
});
