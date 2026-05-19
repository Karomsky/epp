const fs = require('fs');
const https = require('https');
const path = require('path');

const files = [
    { url: 'https://cdnjs.cloudflare.com/ajax/libs/sql.js/1.8.0/sql-wasm.js', dest: 'sql-wasm.js' },
    { url: 'https://cdnjs.cloudflare.com/ajax/libs/sql.js/1.8.0/sql-wasm.wasm', dest: 'sql-wasm.wasm' },
    { url: 'https://cdnjs.cloudflare.com/ajax/libs/localforage/1.10.0/localforage.min.js', dest: 'localforage.min.js' }
];

files.forEach(file => {
    https.get(file.url, (res) => {
        const destPath = path.join(__dirname, file.dest);
        const fileStream = fs.createWriteStream(destPath);
        res.pipe(fileStream);
        fileStream.on('finish', () => {
            fileStream.close();
            console.log(`Downloaded ${file.dest}`);
        });
    }).on('error', (err) => {
        console.error(`Error downloading ${file.dest}:`, err.message);
    });
});
