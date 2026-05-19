let db = null;
let dbInitialized = false;

async function initDB() {
    if (dbInitialized) return;
    
    const SQL = await initSqlJs({
        locateFile: file => `./${file}`
    });
    
    const savedData = await localforage.getItem('epp_sqlite_db');
    
    if (savedData) {
        db = new SQL.Database(savedData);
        console.log("Loaded existing database from localforage.");
    } else {
        db = new SQL.Database();
        console.log("Created new database.");
        
        // Initialize tables
        db.run(`CREATE TABLE IF NOT EXISTS places (
            dakoId TEXT PRIMARY KEY,
            venue TEXT, lat REAL, lon REAL, country TEXT, province TEXT, city TEXT,
            barangay TEXT, street TEXT, natatag TEXT, idno TEXT, outsidePhoto TEXT,
            insidePhoto TEXT, numericValue INTEGER, createdAt DATETIME DEFAULT CURRENT_TIMESTAMP
        )`);
        
        db.run(`CREATE TABLE IF NOT EXISTS events (
            sessionId TEXT PRIMARY KEY,
            startTime TEXT, activities TEXT, place TEXT, topic TEXT, session TEXT,
            startPhoto TEXT, endPhoto TEXT, notes TEXT, weekNo TEXT,
            createdAt DATETIME DEFAULT CURRENT_TIMESTAMP
        )`);
        
        db.run(`CREATE TABLE IF NOT EXISTS persons (
            personId TEXT PRIMARY KEY,
            name TEXT, cfo TEXT, groupId INTEGER, gender TEXT, familyHead TEXT,
            status TEXT, photoId TEXT, createdAt DATETIME DEFAULT CURRENT_TIMESTAMP
        )`);
        
        db.run(`CREATE TABLE IF NOT EXISTS attendance (
            attendanceId TEXT PRIMARY KEY,
            sessionId TEXT, personId TEXT, createdAt DATETIME DEFAULT CURRENT_TIMESTAMP
        )`);
        
        await saveDB();
    }
    dbInitialized = true;
}

async function saveDB() {
    if (!db) return;
    const data = db.export();
    await localforage.setItem('epp_sqlite_db', data);
}

// Helper to execute query and return rows as objects
function execQuery(sql, params = []) {
    if (!db) throw new Error("Database not initialized");
    
    const stmt = db.prepare(sql);
    const rows = [];
    
    stmt.bind(params);
    
    while(stmt.step()) {
        rows.push(stmt.getAsObject());
    }
    
    stmt.free();
    return rows;
}

// Helper to execute run and save
async function execRun(sql, params = []) {
    if (!db) throw new Error("Database not initialized");
    db.run(sql, params);
    await saveDB();
}

// ================= API Functions =================

const API = {
    // Places
    createPlace: async (data) => {
        await initDB();
        const sql = `INSERT INTO places (
            dakoId, venue, lat, lon, country, province, city, 
            barangay, street, outsidePhoto, insidePhoto, numericValue
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`;
        await execRun(sql, [
            data.dakoId, data.venue, data.lat, data.lon, data.country, data.province, data.city,
            data.barangay, data.street, data.outsidePhoto, data.insidePhoto, data.numericValue
        ]);
        return { message: "success", data: { id: data.dakoId } };
    },
    
    getPlace: async (id) => {
        await initDB();
        const rows = execQuery("SELECT * FROM places WHERE dakoId = ?", [id]);
        return rows.length > 0 ? { message: "success", data: rows[0] } : { error: "Not found" };
    },
    
    updatePlace: async (id, data) => {
        await initDB();
        const sql = `UPDATE places SET 
            venue=?, lat=?, lon=?, country=?, province=?, city=?, 
            barangay=?, street=?, outsidePhoto=?, insidePhoto=?, numericValue=?
            WHERE dakoId=?`;
        await execRun(sql, [
            data.venue, data.lat, data.lon, data.country, data.province, data.city,
            data.barangay, data.street, data.outsidePhoto, data.insidePhoto, data.numericValue, id
        ]);
        return { message: "success" };
    },
    
    getPlaces: async () => {
        await initDB();
        const rows = execQuery("SELECT * FROM places ORDER BY createdAt DESC");
        return { message: "success", data: rows };
    },
    
    // Events
    createEvent: async (data) => {
        await initDB();
        const sql = `INSERT INTO events (
            sessionId, startTime, activities, place, topic, 
            session, startPhoto, endPhoto, notes, weekNo
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`;
        await execRun(sql, [
            data.sessionId, data.startTime, data.activities, data.place, data.topic,
            data.session, data.startPhoto, data.endPhoto, data.notes, data.weekNo
        ]);
        return { message: "success", data: { id: data.sessionId } };
    },
    
    getEvent: async (id) => {
        await initDB();
        const sql = `
            SELECT e.*, p.venue 
            FROM events e
            LEFT JOIN places p ON e.place = p.dakoId
            WHERE e.sessionId = ?
        `;
        const rows = execQuery(sql, [id]);
        return rows.length > 0 ? { message: "success", data: rows[0] } : { error: "Not found" };
    },
    
    updateEventPlace: async (id, placeId) => {
        await initDB();
        await execRun("UPDATE events SET place = ? WHERE sessionId = ?", [placeId, id]);
        return { message: "success" };
    },
    
    updateEvent: async (id, data) => {
        await initDB();
        const sql = `UPDATE events SET 
            startTime=?, activities=?, place=?, topic=?, 
            session=?, startPhoto=?, endPhoto=?, notes=?, weekNo=?
            WHERE sessionId=?`;
        await execRun(sql, [
            data.startTime, data.activities, data.place, data.topic,
            data.session, data.startPhoto, data.endPhoto, data.notes, data.weekNo, id
        ]);
        return { message: "success" };
    },
    
    getEvents: async () => {
        await initDB();
        const sql = `
            SELECT e.*, p.venue 
            FROM events e 
            LEFT JOIN places p ON e.place = p.dakoId 
            ORDER BY COALESCE(p.venue, e.place) || ' ' || e.startTime DESC
        `;
        const rows = execQuery(sql);
        return { message: "success", data: rows };
    },
    
    // Persons
    createPerson: async (data) => {
        await initDB();
        const sql = `INSERT INTO persons (
            personId, name, cfo, groupId, gender, familyHead, status, photoId
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`;
        await execRun(sql, [
            data.personId, data.name, data.cfo, data.groupId, data.gender, data.familyHead, data.status, data.photoId
        ]);
        return { message: "success", data: { id: data.personId } };
    },
    
    getPerson: async (id) => {
        await initDB();
        const rows = execQuery("SELECT * FROM persons WHERE personId = ?", [id]);
        return rows.length > 0 ? { message: "success", data: rows[0] } : { error: "Not found" };
    },
    
    updatePerson: async (id, data) => {
        await initDB();
        const sql = `UPDATE persons SET 
            name=?, cfo=?, groupId=?, gender=?, familyHead=?, status=?, photoId=?
            WHERE personId=?`;
        await execRun(sql, [
            data.name, data.cfo, data.groupId, data.gender, data.familyHead, data.status, data.photoId, id
        ]);
        return { message: "success" };
    },
    
    getPersons: async () => {
        await initDB();
        const rows = execQuery("SELECT * FROM persons ORDER BY createdAt DESC");
        return { message: "success", data: rows };
    },
    
    // Attendance
    createAttendance: async (data) => {
        await initDB();
        const sql = `INSERT INTO attendance (attendanceId, sessionId, personId) VALUES (?, ?, ?)`;
        await execRun(sql, [data.attendanceId, data.sessionId, data.personId]);
        return { message: "success" };
    },
    
    getPersonAttendance: async (id) => {
        await initDB();
        const sql = `
            SELECT a.*, e.topic, e.startTime, e.place as eventPlace, p.venue 
            FROM attendance a
            LEFT JOIN events e ON a.sessionId = e.sessionId
            LEFT JOIN places p ON e.place = p.dakoId
            WHERE a.personId = ?
            ORDER BY a.createdAt DESC
        `;
        const rows = execQuery(sql, [id]);
        return { message: "success", data: rows };
    }
};

window.EPP_API = API;
