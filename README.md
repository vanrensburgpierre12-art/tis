# BigWinner.pro Wrapper

A reverse proxy wrapper for bigwinner.pro that allows you to use your own domain and custom branding.

## Features

- ✅ Custom domain support
- ✅ Custom branding (logo, colors, header, footer)
- ✅ Full reverse proxy functionality
- ✅ Easy configuration via JSON
- ✅ Two modes: Iframe wrapper or full HTML rewriting proxy
- ✅ Request/response header modification
- ✅ Automatic URL rewriting

## Quick Start

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure Your Branding

Edit `config.json` to customize:
- Site title and tagline
- Logo path
- Colors (header, footer, background)
- Fonts
- Footer text

### 3. Add Your Logo

Place your logo file in the `public/` directory and update `logoPath` in `config.json`:
```json
{
  "logoPath": "/static/logo.png"
}
```

### 4. Run the Server

**Option A: Iframe Wrapper (Default)**
```bash
npm start
```

**Option B: Full HTML Rewriting Proxy**
```bash
npm run start:full-proxy
```

For development with auto-reload:
```bash
npm run dev          # Iframe wrapper
npm run dev:full-proxy  # Full proxy
```

The server will run on `http://localhost:3000` by default.

### Which Mode Should I Use?

- **Iframe Wrapper** (`server.js`): Simpler, faster, but may have limitations if the target site blocks iframes
- **Full Proxy** (`server-full-proxy.js`): More robust, rewrites HTML content, better for sites that block iframes

## Configuration

### Environment Variables

- `PORT` - Server port (default: 3000)
- `TARGET_URL` - Target URL to proxy (default: https://bigwinner.pro)

Example:
```bash
PORT=8080 TARGET_URL=https://bigwinner.pro npm start
```

### config.json Options

| Option | Description | Default |
|--------|-------------|---------|
| `siteTitle` | Your site title | "Your Brand Name" |
| `tagline` | Tagline text | "Your custom tagline here" |
| `logoPath` | Path to logo image | "/static/logo.png" |
| `logoWidth` | Logo width | "150px" |
| `logoHeight` | Logo height | "60px" |
| `headerBackground` | Header background CSS | "linear-gradient(135deg, #667eea 0%, #764ba2 100%)" |
| `headerTextColor` | Header text color | "#ffffff" |
| `headerHeight` | Header height | "120px" |
| `backgroundColor` | Page background color | "#f5f5f5" |
| `fontFamily` | Font family | "Arial, sans-serif" |
| `showFooter` | Show footer | true |
| `footerBackground` | Footer background | "#333333" |
| `footerTextColor` | Footer text color | "#ffffff" |
| `footerText` | Footer text | "© 2024 All rights reserved" |
| `customCSS` | Additional CSS | "" |

## Deployment

### Option 1: Using Your Own Domain

1. **Point your domain** to your server's IP address
2. **Set up SSL** (recommended using Let's Encrypt)
3. **Configure reverse proxy** (nginx/Apache) or run directly on port 80/443

### Option 2: Cloud Platforms

#### Heroku
```bash
heroku create your-app-name
git push heroku main
heroku config:set TARGET_URL=https://bigwinner.pro
```

#### Railway
1. Connect your GitHub repo
2. Set environment variables
3. Deploy

#### Vercel/Netlify
Note: These platforms have limitations with long-running processes. Consider using:
- Serverless functions for API routes
- Or deploy to a VPS/cloud server

### Option 3: Docker Deployment

Build and run with Docker:

```bash
# Build the image
docker build -t bigwinner-wrapper .

# Run the container
docker run -d \
  -p 3000:3000 \
  -e TARGET_URL=https://bigwinner.pro \
  --name bigwinner-wrapper \
  bigwinner-wrapper
```

Or use Docker Compose (create `docker-compose.yml`):

```yaml
version: '3.8'
services:
  wrapper:
    build: .
    ports:
      - "3000:3000"
    environment:
      - TARGET_URL=https://bigwinner.pro
      - PORT=3000
    restart: unless-stopped
```

### Option 4: VPS/Dedicated Server

1. **Install Node.js** (v16+)
2. **Clone repository**
3. **Install dependencies**: `npm install`
4. **Use PM2** for process management:
   ```bash
   npm install -g pm2
   pm2 start server.js --name bigwinner-wrapper
   pm2 save
   pm2 startup
   ```

5. **Set up Nginx** reverse proxy:
   ```nginx
   server {
       listen 80;
       server_name yourdomain.com;
       
       location / {
           proxy_pass http://localhost:3000;
           proxy_http_version 1.1;
           proxy_set_header Upgrade $http_upgrade;
           proxy_set_header Connection 'upgrade';
           proxy_set_header Host $host;
           proxy_cache_bypass $http_upgrade;
       }
   }
   ```

6. **Set up SSL** with Let's Encrypt:
   ```bash
   sudo apt-get install certbot python3-certbot-nginx
   sudo certbot --nginx -d yourdomain.com
   ```

## Customization Examples

### Example 1: Minimal Header
```json
{
  "siteTitle": "My Brand",
  "headerHeight": "80px",
  "showFooter": false
}
```

### Example 2: Custom Colors
```json
{
  "headerBackground": "#1a1a1a",
  "headerTextColor": "#00ff00",
  "backgroundColor": "#000000"
}
```

### Example 3: Custom CSS
```json
{
  "customCSS": ".header { border-bottom: 3px solid #ff0000; }"
}
```

## Troubleshooting

### Iframe Issues
If the target site blocks iframes (X-Frame-Options), the wrapper will still work but you may need to:
1. Use a full reverse proxy approach (modify server.js)
2. Contact the target site owner for permission

### CORS Issues
The proxy handles CORS automatically, but if you encounter issues:
- Check browser console for errors
- Verify proxy headers are being set correctly

### SSL/HTTPS
Always use HTTPS in production:
- Set up SSL certificates
- Update `TARGET_URL` to use `https://`
- Configure your reverse proxy for SSL termination

## Security Considerations

- Keep dependencies updated: `npm audit` and `npm update`
- Use environment variables for sensitive data
- Implement rate limiting for production
- Set up proper firewall rules
- Use HTTPS only in production

## License

MIT

## Support

For issues or questions, check:
- Express documentation: https://expressjs.com/
- http-proxy-middleware: https://github.com/chimurai/http-proxy-middleware
