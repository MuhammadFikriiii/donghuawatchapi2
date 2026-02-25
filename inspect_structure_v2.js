const axios = require('axios');
const cheerio = require('cheerio');

const ANICHIN_URL = 'https://anichin.moe';

async function inspect() {
    try {
        console.log(`Fetching ${ANICHIN_URL}...`);
        const { data } = await axios.get(ANICHIN_URL, {
            headers: {
                'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36',
                // Add Referer to potentially mimic real browser
                'Referer': 'https://www.google.com/'
            }
        });
        const $ = cheerio.load(data);

        console.log('Total .bixbox elements:', $('.bixbox').length);

        $('.bixbox').each((i, el) => {
            const header = $(el).find('h3, h2').first().text().trim();
            const childBs = $(el).find('.bs').length;
            const childUtao = $(el).find('.utao').length;

            console.log(`[${i}] Header: "${header}" | Items: ${childBs + childUtao}`);
        });

    } catch (e) {
        console.error(e.message);
    }
}

inspect();
