const fs = require('fs');
const path = require('path');

const files = fs.readdirSync(__dirname).filter(f => f.endsWith('.html'));

const manifestLink = `<link rel="manifest" href="manifest.json">`;
const swScript = `
<script>
  if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('sw.js').then(registration => {
        console.log('SW registered');
      }).catch(registrationError => {
        console.log('SW registration failed');
      });
    });
  }
</script>
`;

files.forEach(file => {
    const filePath = path.join(__dirname, file);
    let content = fs.readFileSync(filePath, 'utf8');
    
    // Check and inject manifest
    if (!content.includes('manifest.json')) {
        content = content.replace('</head>', '    ' + manifestLink + '\n</head>');
    }
    
    // Check and inject SW
    if (!content.includes('serviceWorker.register')) {
        content = content.replace('</body>', swScript + '</body>');
    }
    
    fs.writeFileSync(filePath, content);
    console.log('Injected PWA tags into ' + file);
});
