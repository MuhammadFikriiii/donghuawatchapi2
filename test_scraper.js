const scraper = require('./scraper');

async function test() {
    console.log("Testing getHome...");
    const home = await scraper.getHome();
    console.log("Latest Release items found:", home.data.length);
    console.log("First 5 items:");
    home.data.slice(0, 5).forEach((item, i) => {
        console.log(`${i + 1}. ${item.title} (${item.ep})`);
    });
}

test();
