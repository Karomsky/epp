const fs = require('fs');

const files = ['place.html', 'place-details.html', 'person.html', 'person-details.html', 'index.html', 'event-details.html'];
files.forEach(f => {
    let content = fs.readFileSync(f, 'utf8');
    content = content.replace(/<a href="#" class="nav-item">\s*<i class="fa-solid fa-hands-praying nav-icon"><\/i>\s*<span class="nav-label">Dokrina<\/span>\s*<\/a>/g, 
        '<a href="doktrina.html" class="nav-item">\n                <i class="fa-solid fa-hands-praying nav-icon"></i>\n                <span class="nav-label">Doktrina</span>\n            </a>');
    fs.writeFileSync(f, content);
});

// Now create doktrina.html
let dokContent = fs.readFileSync('person.html', 'utf8');

// Change page title
dokContent = dokContent.replace('<title>EPP App UI - Person List</title>', '<title>EPP App UI - Doktrina List</title>');
dokContent = dokContent.replace('<h1 class="page-title">MyPurok</h1>', '<h1 class="page-title">Doktrina</h1>');

// Change active nav
dokContent = dokContent.replace('<a href="person.html" class="nav-item active">', '<a href="person.html" class="nav-item">');
dokContent = dokContent.replace('<a href="doktrina.html" class="nav-item">', '<a href="doktrina.html" class="nav-item active">');

// Update JS to filter
dokContent = dokContent.replace('const data = await response.json();', 
    `const data = await response.json();\n                data.data = data.data.filter(p => p.status === 'Doktrina');`);

fs.writeFileSync('doktrina.html', dokContent);
console.log("Updated navs and created doktrina.html");
