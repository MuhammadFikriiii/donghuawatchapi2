const axios = require('axios');
const cheerio = require('cheerio');

const ANICHIN_URL = 'https://anichin.moe';

async function inspect() {
    try {
        const { data } = await axios.get(ANICHIN_URL, {
            headers: {
                'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36'
            }
        });
        const $ = cheerio.load(data);

        $('.bixbox').each((i, el) => {
            const header = $(el).find('h3, h2').text().trim();
            console.log(`\n[${i}] Bixbox Header: "${header}"`);

            // Check direct children classes
            const children = $(el).children();
            console.log(`    Direct Children: ${children.length}`);
            children.each((j, child) => {
                console.log(`    - Child tag: ${child.tagName}, class: "${$(child).attr('class')}"`);
            });

            // Check for listupd
            const listupd = $(el).find('.listupd');
            console.log(`    Has .listupd? ${listupd.length > 0}`);
            if (listupd.length > 0) {
                const items = listupd.find('article, div');
                console.log(`    Items in .listupd: ${items.length}`);
                if (items.length > 0) {
                    console.log(`    First item class: "${items.first().attr('class')}"`);
                }
            }
        });

    } catch (e) {
        console.error(e.message);
    }
}

inspect();
