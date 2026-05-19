const originalFetch = window.fetch;

window.fetch = async function(resource, config) {
    let url = typeof resource === 'string' ? resource : resource.url;
    
    // Only intercept /api/ routes
    if (url.startsWith('/api/')) {
        let method = config && config.method ? config.method.toUpperCase() : 'GET';
        let body = config && config.body ? JSON.parse(config.body) : null;
        let parts = url.split('/');
        let id = parts[parts.length - 1];
        
        let resData;
        
        try {
            // PLACES
            if (url === '/api/places' && method === 'GET') resData = await window.EPP_API.getPlaces();
            else if (url === '/api/places' && method === 'POST') resData = await window.EPP_API.createPlace(body);
            else if (url.startsWith('/api/places/') && method === 'GET') resData = await window.EPP_API.getPlace(id);
            else if (url.startsWith('/api/places/') && method === 'PUT') resData = await window.EPP_API.updatePlace(id, body);
            
            // EVENTS
            else if (url === '/api/events' && method === 'GET') resData = await window.EPP_API.getEvents();
            else if (url === '/api/events' && method === 'POST') resData = await window.EPP_API.createEvent(body);
            else if (url.match(/^\/api\/events\/[^\/]+\/place$/) && method === 'PUT') {
                const eventId = parts[3];
                resData = await window.EPP_API.updateEventPlace(eventId, body.place);
            }
            else if (url.startsWith('/api/events/') && method === 'GET') resData = await window.EPP_API.getEvent(id);
            else if (url.startsWith('/api/events/') && method === 'PUT') resData = await window.EPP_API.updateEvent(id, body);
            
            // PERSONS
            else if (url === '/api/persons' && method === 'GET') resData = await window.EPP_API.getPersons();
            else if (url === '/api/persons' && method === 'POST') resData = await window.EPP_API.createPerson(body);
            else if (url.startsWith('/api/persons/') && method === 'GET') resData = await window.EPP_API.getPerson(id);
            else if (url.startsWith('/api/persons/') && method === 'PUT') resData = await window.EPP_API.updatePerson(id, body);
            
            // ATTENDANCE
            else if (url === '/api/attendance' && method === 'POST') resData = await window.EPP_API.createAttendance(body);
            else if (url.startsWith('/api/attendance/person/') && method === 'GET') resData = await window.EPP_API.getPersonAttendance(id);
            
            else {
                console.warn("Unmocked route", url, method);
                return new Response(JSON.stringify({ error: "Not found" }), { status: 404 });
            }

            if (resData.error) {
                return new Response(JSON.stringify(resData), { status: 400 });
            }

            return new Response(JSON.stringify(resData), {
                status: 200,
                headers: { 'Content-Type': 'application/json' }
            });
            
        } catch (e) {
            console.error("Local API Error", e);
            return new Response(JSON.stringify({ error: e.message }), { status: 500 });
        }
    }
    
    return originalFetch.apply(this, arguments);
};
