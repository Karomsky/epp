const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const db = new sqlite3.Database(path.join(__dirname, 'database.sqlite'), (err) => {
    if (err) {
        console.error("Error opening database", err.message);
        return;
    }

    db.serialize(() => {
        // PLACES
        db.run(`CREATE TABLE places_new (
            dakoId TEXT PRIMARY KEY,
            venue TEXT,
            lat REAL,
            lon REAL,
            country TEXT,
            province TEXT,
            city TEXT,
            barangay TEXT,
            street TEXT,
            natatag TEXT,
            idno TEXT,
            outsidePhoto TEXT,
            insidePhoto TEXT,
            numericValue INTEGER,
            createdAt DATETIME DEFAULT CURRENT_TIMESTAMP
        )`);
        db.run(`INSERT OR IGNORE INTO places_new (dakoId, venue, lat, lon, country, province, city, barangay, street, natatag, idno, outsidePhoto, insidePhoto, numericValue, createdAt) SELECT dakoId, venue, lat, lon, country, province, city, barangay, street, natatag, idno, outsidePhoto, insidePhoto, numericValue, createdAt FROM places WHERE dakoId IS NOT NULL AND dakoId != ''`);
        db.run(`DROP TABLE places`);
        db.run(`ALTER TABLE places_new RENAME TO places`);

        // EVENTS
        db.run(`CREATE TABLE events_new (
            sessionId TEXT PRIMARY KEY,
            startTime TEXT,
            activities TEXT,
            place TEXT,
            topic TEXT,
            session TEXT,
            startPhoto TEXT,
            endPhoto TEXT,
            notes TEXT,
            weekNo TEXT,
            createdAt DATETIME DEFAULT CURRENT_TIMESTAMP
        )`);
        db.run(`INSERT OR IGNORE INTO events_new (sessionId, startTime, activities, place, topic, session, startPhoto, endPhoto, notes, weekNo, createdAt) SELECT sessionId, startTime, activities, place, topic, session, startPhoto, endPhoto, notes, weekNo, createdAt FROM events WHERE sessionId IS NOT NULL AND sessionId != ''`);
        db.run(`DROP TABLE events`);
        db.run(`ALTER TABLE events_new RENAME TO events`);

        // PERSONS
        db.run(`CREATE TABLE persons_new (
            personId TEXT PRIMARY KEY,
            name TEXT,
            cfo TEXT,
            groupId INTEGER,
            gender TEXT,
            familyHead TEXT,
            status TEXT,
            photoId TEXT,
            createdAt DATETIME DEFAULT CURRENT_TIMESTAMP
        )`);
        db.run(`INSERT OR IGNORE INTO persons_new (personId, name, cfo, groupId, gender, familyHead, status, photoId, createdAt) SELECT personId, name, cfo, groupId, gender, familyHead, status, photoId, createdAt FROM persons WHERE personId IS NOT NULL AND personId != ''`);
        db.run(`DROP TABLE persons`);
        db.run(`ALTER TABLE persons_new RENAME TO persons`);

        console.log("Migration complete.");
    });
});
