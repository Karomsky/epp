const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const cors = require('cors');
const path = require('path');

const app = express();
const port = 3000;

// Middleware
app.use(cors());
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ limit: '50mb', extended: true }));
app.use(express.static(__dirname)); // Serve static files from the current directory

// Initialize SQLite database
const db = new sqlite3.Database(path.join(__dirname, 'database.sqlite'), (err) => {
    if (err) {
        console.error("Error opening database " + err.message);
    } else {
        console.log("Connected to the SQLite database.");
        
        // Create the places table if it doesn't exist
        db.run(`CREATE TABLE IF NOT EXISTS places (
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
        )`, (err) => {
            if (err) {
                console.error("Error creating places table " + err.message);
            }
        });

        // Create the events table if it doesn't exist
        db.run(`CREATE TABLE IF NOT EXISTS events (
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
        )`, (err) => {
            if (err) {
                console.error("Error creating events table " + err.message);
            }
        });

        // Create the persons table if it doesn't exist
        db.run(`CREATE TABLE IF NOT EXISTS persons (
            personId TEXT PRIMARY KEY,
            name TEXT,
            cfo TEXT,
            groupId INTEGER,
            gender TEXT,
            familyHead TEXT,
            status TEXT,
            photoId TEXT,
            createdAt DATETIME DEFAULT CURRENT_TIMESTAMP
        )`, (err) => {
            if (err) {
                console.error("Error creating persons table " + err.message);
            }
        });

        // Create the attendance table if it doesn't exist
        db.run(`CREATE TABLE IF NOT EXISTS attendance (
            attendanceId TEXT PRIMARY KEY,
            sessionId TEXT,
            personId TEXT,
            createdAt DATETIME DEFAULT CURRENT_TIMESTAMP
        )`, (err) => {
            if (err) {
                console.error("Error creating attendance table " + err.message);
            }
        });
    }
});

// API Endpoint to Create a new Place
app.post('/api/places', (req, res) => {
    const { 
        dakoId, venue, lat, lon, country, province, city, 
        barangay, street, outsidePhoto, insidePhoto, numericValue 
    } = req.body;
    
    const insertSQL = `INSERT INTO places (
        dakoId, venue, lat, lon, country, province, city, 
        barangay, street, outsidePhoto, insidePhoto, numericValue
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`;
    
    db.run(insertSQL, [
        dakoId, venue, lat, lon, country, province, city, 
        barangay, street, outsidePhoto, insidePhoto, numericValue
    ], function(err) {
        if (err) {
            res.status(400).json({ error: err.message });
            return;
        }
        res.json({
            message: "success",
            data: { id: dakoId }
        });
    });
});

// API Endpoint to Get single Place by ID
app.get('/api/places/:id', (req, res) => {
    const sql = "SELECT * FROM places WHERE dakoId = ?";
    db.get(sql, [req.params.id], (err, row) => {
        if (err) {
            res.status(400).json({ error: err.message });
            return;
        }
        if (!row) {
            res.status(404).json({ error: "Not found" });
            return;
        }
        res.json({
            message: "success",
            data: row
        });
    });
});

// API Endpoint to Update Place by ID
app.put('/api/places/:id', (req, res) => {
    const { 
        dakoId, venue, lat, lon, country, province, city, 
        barangay, street, outsidePhoto, insidePhoto, numericValue 
    } = req.body;
    
    const sql = `UPDATE places SET 
        venue=?, lat=?, lon=?, country=?, province=?, city=?, 
        barangay=?, street=?, outsidePhoto=?, insidePhoto=?, numericValue=?
        WHERE dakoId=?`;
    db.run(sql, [
        venue, lat, lon, country, province, city, 
        barangay, street, outsidePhoto, insidePhoto, numericValue, req.params.id
    ], function(err) {
        if (err) {
            res.status(400).json({ error: err.message });
            return;
        }
        res.json({ message: "success" });
    });
});

// API Endpoint to Get all Places
app.get('/api/places', (req, res) => {
    const sql = "SELECT * FROM places ORDER BY createdAt DESC";
    db.all(sql, [], (err, rows) => {
        if (err) {
            res.status(400).json({ error: err.message });
            return;
        }
        res.json({
            message: "success",
            data: rows
        });
    });
});

// API Endpoint to Create a new Event
app.post('/api/events', (req, res) => {
    const { 
        sessionId, startTime, activities, place, topic, 
        session, startPhoto, endPhoto, notes, weekNo 
    } = req.body;
    
    const insertSQL = `INSERT INTO events (
        sessionId, startTime, activities, place, topic, 
        session, startPhoto, endPhoto, notes, weekNo
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`;
    
    db.run(insertSQL, [
        sessionId, startTime, activities, place, topic, 
        session, startPhoto, endPhoto, notes, weekNo
    ], function(err) {
        if (err) {
            res.status(400).json({ error: err.message });
            return;
        }
        res.json({
            message: "success",
            data: { id: sessionId }
        });
    });
});

// API Endpoint to Get single Event by ID
app.get('/api/events/:id', (req, res) => {
    const sql = `
        SELECT e.*, p.venue 
        FROM events e
        LEFT JOIN places p ON e.place = p.dakoId
        WHERE e.sessionId = ?
    `;
    db.get(sql, [req.params.id], (err, row) => {
        if (err) {
            res.status(400).json({ error: err.message });
            return;
        }
        if (!row) {
            res.status(404).json({ error: "Not found" });
            return;
        }
        res.json({
            message: "success",
            data: row
        });
    });
});

// API Endpoint to Update Event Place
app.put('/api/events/:id/place', (req, res) => {
    const { place } = req.body;
    const sql = "UPDATE events SET place = ? WHERE sessionId = ?";
    db.run(sql, [place, req.params.id], function(err) {
        if (err) {
            res.status(400).json({ error: err.message });
            return;
        }
        res.json({ message: "success" });
    });
});

// API Endpoint to Update Event by ID
app.put('/api/events/:id', (req, res) => {
    const { 
        sessionId, startTime, activities, place, topic, 
        session, startPhoto, endPhoto, notes, weekNo 
    } = req.body;
    
    const sql = `UPDATE events SET 
        startTime=?, activities=?, place=?, topic=?, 
        session=?, startPhoto=?, endPhoto=?, notes=?, weekNo=?
        WHERE sessionId=?`;
    db.run(sql, [
        startTime, activities, place, topic, 
        session, startPhoto, endPhoto, notes, weekNo, req.params.id
    ], function(err) {
        if (err) {
            res.status(400).json({ error: err.message });
            return;
        }
        res.json({ message: "success" });
    });
});

// API Endpoint to Get all Events
app.get('/api/events', (req, res) => {
    const sql = `
        SELECT e.*, p.venue 
        FROM events e 
        LEFT JOIN places p ON e.place = p.dakoId 
        ORDER BY COALESCE(p.venue, e.place) || ' ' || e.startTime DESC
    `;
    db.all(sql, [], (err, rows) => {
        if (err) {
            res.status(400).json({ error: err.message });
            return;
        }
        res.json({
            message: "success",
            data: rows
        });
    });
});

// API Endpoint to Create a new Person
app.post('/api/persons', (req, res) => {
    const { 
        personId, name, cfo, groupId, gender, familyHead, status, photoId 
    } = req.body;
    
    const insertSQL = `INSERT INTO persons (
        personId, name, cfo, groupId, gender, familyHead, status, photoId
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`;
    
    db.run(insertSQL, [
        personId, name, cfo, groupId, gender, familyHead, status, photoId
    ], function(err) {
        if (err) {
            res.status(400).json({ error: err.message });
            return;
        }
        res.json({
            message: "success",
            data: { id: personId }
        });
    });
});

// API Endpoint to Get single Person by ID
app.get('/api/persons/:id', (req, res) => {
    const sql = "SELECT * FROM persons WHERE personId = ?";
    db.get(sql, [req.params.id], (err, row) => {
        if (err) {
            res.status(400).json({ error: err.message });
            return;
        }
        if (!row) {
            res.status(404).json({ error: "Not found" });
            return;
        }
        res.json({
            message: "success",
            data: row
        });
    });
});

// API Endpoint to Update Person by ID
app.put('/api/persons/:id', (req, res) => {
    const { 
        personId, name, cfo, groupId, gender, familyHead, status, photoId 
    } = req.body;
    
    const sql = `UPDATE persons SET 
        name=?, cfo=?, groupId=?, gender=?, familyHead=?, status=?, photoId=?
        WHERE personId=?`;
    db.run(sql, [
        name, cfo, groupId, gender, familyHead, status, photoId, req.params.id
    ], function(err) {
        if (err) {
            res.status(400).json({ error: err.message });
            return;
        }
        res.json({ message: "success" });
    });
});

// API Endpoint to Get all Persons
app.get('/api/persons', (req, res) => {
    const sql = "SELECT * FROM persons ORDER BY createdAt DESC";
    db.all(sql, [], (err, rows) => {
        if (err) {
            res.status(400).json({ error: err.message });
            return;
        }
        res.json({
            message: "success",
            data: rows
        });
    });
});

// Start the server
// API Endpoint to Create Attendance
app.post('/api/attendance', (req, res) => {
    const { attendanceId, sessionId, personId } = req.body;
    const sql = `INSERT INTO attendance (attendanceId, sessionId, personId) VALUES (?, ?, ?)`;
    db.run(sql, [attendanceId, sessionId, personId], function(err) {
        if (err) {
            res.status(400).json({ error: err.message });
            return;
        }
        res.json({ message: "success" });
    });
});

// API Endpoint to Get Attendance for a Person
app.get('/api/attendance/person/:id', (req, res) => {
    const sql = `
        SELECT a.*, e.topic, e.startTime, e.place as eventPlace, p.venue 
        FROM attendance a
        LEFT JOIN events e ON a.sessionId = e.sessionId
        LEFT JOIN places p ON e.place = p.dakoId
        WHERE a.personId = ?
        ORDER BY a.createdAt DESC
    `;
    db.all(sql, [req.params.id], (err, rows) => {
        if (err) {
            res.status(400).json({ error: err.message });
            return;
        }
        res.json({
            message: "success",
            data: rows
        });
    });
});

app.listen(port, () => {
    console.log(`Server running at http://localhost:${port}/`);
});
