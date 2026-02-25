const scraper = require('./scraper');

async function test() {
    console.log('--- TESTING SERVER LIST ---');
    // Kita tes episode terbaru (bisa ganti slugnya kalau mau tes yang lain)
    const result = await scraper.getEpisode('martial-conqueror-of-the-cosmos-episode-56');
    if (result.status === 'success') {
        process.stdout.write(JSON.stringify(result.data.streaming.servers, null, 2));
    } else {
        console.log('Error:', result.message);
    }
}

test();
