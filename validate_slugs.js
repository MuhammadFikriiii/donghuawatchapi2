const scraper = require('./scraper');

async function checkSlugs() {
    console.log('--- CHECKING SLUGS ON HOME PAGE ---');
    try {
        const homeRes = await scraper.getHome(1);
        if (homeRes.status === 'success') {
            console.log('\n[LATEST RELEASE]');
            homeRes.data.forEach(item => {
                const isCorrect = item.anime_slug && !item.anime_slug.includes('-episode-');
                console.log(`${isCorrect ? '✅' : '❌'} Title: ${item.title.padEnd(40)} | Slug: ${item.slug.padEnd(40)} | AnimeID: ${item.anime_slug}`);
            });

            if (homeRes.popular) {
                console.log('\n[POPULAR TODAY]');
                homeRes.popular.forEach(item => {
                    const isCorrect = item.anime_slug && !item.anime_slug.includes('-episode-');
                    console.log(`${isCorrect ? '✅' : '❌'} Title: ${item.title.padEnd(40)} | Slug: ${item.slug.padEnd(40)} | AnimeID: ${item.anime_slug}`);
                });
            }
        }

        console.log('\n--- CHECKING SLUGS ON ONGOING PAGE ---');
        const ongoingRes = await scraper.getOngoing(1);
        if (ongoingRes.status === 'success') {
            ongoingRes.data.slice(0, 10).forEach(item => {
                const isCorrect = item.anime_slug && !item.anime_slug.includes('-episode-');
                console.log(`${isCorrect ? '✅' : '❌'} Title: ${item.title.padEnd(40)} | Slug: ${item.slug.padEnd(40)} | AnimeID: ${item.anime_slug}`);
            });
        }

    } catch (err) {
        console.error('Error during slug check:', err.message);
    }
}

checkSlugs();
