const axios = require('axios');
const cheerio = require('cheerio');

const ANICHIN_URL = 'https://anichin.moe';

async function inspect() {
    try {
        console.log(`Fetching ${ANICHIN_URL}...`);
        const { data } = await axios.get(ANICHIN_URL, {
            headers: {
                'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36'
            }
        });
        const $ = cheerio.load(data);

        console.log('Total .bixbox elements:', $('.bixbox').length);

        $('.bixbox').each((i, el) => {
            const header = $(el).find('.releases h3, .releases h2, h3, h2').text().trim();
            const childBs = $(el).find('.bs').length;
            const childUtao = $(el).find('.utao').length;
            const classes = $(el).attr('class');

            console.log(`[${i}] Class: "${classes}" | Header: "${header}" | Items: ${childBs + childUtao}`);

            if (childBs + childUtao > 0 && i < 5) {
                // Show first item title
                const firstTitle = $(el).find('.bs, .utao').first().find('.tt, h2').text().trim();
                console.log(`    First Item: ${firstTitle}`);
            }
        });

    } catch (e) {
        console.error(e.message);
    }
}

inspect();
