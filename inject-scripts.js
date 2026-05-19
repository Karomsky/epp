const fs = require('fs');
const path = require('path');

const files = fs.readdirSync(__dirname).filter(f => f.endsWith('.html'));

const scriptsToInject = `
    <script src="localforage.min.js"></script>
    <script src="sql-wasm.js"></script>
    <script src="db.js"></script>
    <script src="fetch-interceptor.js"></script>
`;

files.forEach(file => {
    const filePath = path.join(__dirname, file);
    let content = fs.readFileSync(filePath, 'utf8');
    
    // Check if already injected
    if (content.includes('fetch-interceptor.js')) return;
    
    // Inject right before </head>
    content = content.replace('</head>', scriptsToInject + '</head>');
    
    fs.writeFileSync(filePath, content);
    console.log('Injected into ' + file);
});
