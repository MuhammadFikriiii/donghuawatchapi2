const express = require('express');
const axios = require('axios');
const cors = require('cors');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3001;
// Point this to your Vercel Scraper API
const VERCEL_API_URL = 'https://donghuawatchapi.vercel.app/api';
const CACHE_FILE = path.join(__dirname, 'cache_data.json');

app.use(cors());

// In-memory store (initialized from file if exists)
let DB = {
    home: null,
    ongoing: null,
    completed: null,
    latest: null,
    schedule: null,
    lastUpdate: null
};

// Load cache from file if exists
if (fs.existsSync(CACHE_FILE)) {
    try {
        const storedData = JSON.parse(fs.readFileSync(CACHE_FILE, 'utf8'));
        DB = { ...DB, ...storedData };
        console.log('📦 Cache loaded from local file');
    } catch (e) {
        console.error('Failed to load cache file:', e.message);
    }
}

/**
 * Fetch fresh data from Vercel API and save to file
 */
async function syncWithVercel() {
    console.log(`[${new Date().toLocaleTimeString()}] 🔄 Syncing with Vercel API...`);

    const endpoints = [
        { key: 'home', url: '/home' },
        { key: 'ongoing', url: '/ongoing' },
        { key: 'completed', url: '/completed' },
        { key: 'latest', url: '/latest' },
        { key: 'schedule', url: '/schedule' }
    ];

    let hasChanges = false;

    for (const item of endpoints) {
        try {
            console.log(`   Fetching ${item.key}...`);
            const res = await axios.get(`${VERCEL_API_URL}${item.url}`, {
                timeout: 30000,
                headers: { 'Accept-Encoding': 'gzip, deflate, br' }
            });
            if (res.data && res.data.status === 'success') {
                DB[item.key] = res.data;
                hasChanges = true;
            }
        } catch (err) {
            console.error(`   ❌ Failed to fetch ${item.key}: ${err.message}`);
        }
    }

    if (hasChanges) {
        DB.lastUpdate = new Date().toISOString();
        // Save to file for persistence
        try {
            fs.writeFileSync(CACHE_FILE, JSON.stringify(DB, null, 2));
            console.log(`[${new Date().toLocaleTimeString()}] ✅ Sync Complete & Saved to file.`);
        } catch (e) {
            console.error('Failed to save cache file:', e.message);
        }
    }
}

// Initial sync
syncWithVercel();

// Periodic sync every 10 minutes
setInterval(syncWithVercel, 10 * 60 * 1000);

/**
 * CACHED Endpoints (Ultra Fast)
 */

app.get('/api/home', (req, res) => {
    if (DB.home) return res.json({ ...DB.home, _hf_cache: true, _timestamp: DB.lastUpdate });
    res.redirect(`${VERCEL_API_URL}/home`);
});

app.get('/api/ongoing', (req, res) => {
    if (DB.ongoing) return res.json({ ...DB.ongoing, _hf_cache: true, _timestamp: DB.lastUpdate });
    res.redirect(`${VERCEL_API_URL}/ongoing`);
});

app.get('/api/completed', (req, res) => {
    if (DB.completed) return res.json({ ...DB.completed, _hf_cache: true, _timestamp: DB.lastUpdate });
    res.redirect(`${VERCEL_API_URL}/completed`);
});

app.get('/api/latest', (req, res) => {
    if (DB.latest) return res.json({ ...DB.latest, _hf_cache: true, _timestamp: DB.lastUpdate });
    res.redirect(`${VERCEL_API_URL}/latest`);
});

app.get('/api/schedule', (req, res) => {
    if (DB.schedule) return res.json({ ...DB.schedule, _hf_cache: true, _timestamp: DB.lastUpdate });
    res.redirect(`${VERCEL_API_URL}/schedule`);
});

/**
 * PROXY Endpoints (Dynamic)
 */
app.get('/api/:endpoint/:param1?/:param2?', async (req, res) => {
    const { endpoint, param1, param2 } = req.params;

    // Construct target path
    let targetPath = `/${endpoint}`;
    if (param1) targetPath += `/${param1}`;
    if (param2) targetPath += `/${param2}`;

    try {
        const query = req.url.includes('?') ? req.url.substring(req.url.indexOf('?')) : '';
        const targetUrl = `${VERCEL_API_URL}${targetPath}${query}`;

        console.log(`[PROXY] ${targetUrl}`);
        const response = await axios.get(targetUrl, { timeout: 20000 });
        res.json(response.data);
    } catch (err) {
        console.error(`[PROXY ERROR] ${targetPath}:`, err.message);
        res.status(err.response?.status || 500).json({
            status: 'error',
            message: 'Proxy Error',
            details: err.message
        });
    }
});

app.get('/api/status', (req, res) => {
    res.json({
        status: 'online',
        lastUpdate: DB.lastUpdate,
        cacheSize: JSON.stringify(DB).length,
        source: VERCEL_API_URL
    });
});

app.get('/', (req, res) => {
    res.set('Content-Type', 'text/html');
    res.send(`
        <body style="font-family: sans-serif; background: #0f172a; color: #f1f5f9; padding: 2rem;">
            <h1 style="color: #38bdf8;">⚡ DonghuaWatch HF Cache Worker</h1>
            <p>Status: <span style="color: #4ade80;">Active</span></p>
            <p>Last Sync: <strong>${DB.lastUpdate || 'Syncing...'}</strong></p>
            <hr style="border-color: #334155;">
            <h3>Endpoints:</h3>
            <ul>
                <li><a href="/api/home" style="color: #38bdf8;">/home</a> (Cached)</li>
                <li><a href="/api/ongoing" style="color: #38bdf8;">/ongoing</a> (Cached)</li>
                <li><a href="/api/status" style="color: #38bdf8;">/status</a></li>
            </ul>
        </body>
    `);
});

app.listen(PORT, () => {
    console.log(`🚀 HF Cache Worker running on http://localhost:${PORT}`);
});
