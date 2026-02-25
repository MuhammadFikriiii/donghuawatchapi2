const fs = require('fs');
const path = require('path');

// KONFIGURASI
const INPUT_FILE = 'nomor.txt';
const OUTPUT_DIR = 'vcf_batches';
const BATCH_SIZE = 30; // 30 nomor per jam (Strategi Aman)
const CONTACT_PREFIX = 'DW'; // Nama kontak di HP nanti (misal: DW 001, DW 002)

if (!fs.existsSync(OUTPUT_DIR)) {
    fs.mkdirSync(OUTPUT_DIR);
}

function generateVCF() {
    try {
        const data = fs.readFileSync(INPUT_FILE, 'utf8');
        const numbers = data.split('\n').map(n => n.trim()).filter(n => n.length > 5);

        console.log(`🚀 Memproses ${numbers.length} nomor ke dalam batch isi ${BATCH_SIZE}...`);

        let batchCount = 1;
        for (let i = 0; i < numbers.length; i += BATCH_SIZE) {
            const currentBatch = numbers.slice(i, i + BATCH_SIZE);
            let vcfContent = '';

            currentBatch.forEach((num, index) => {
                const globalIndex = i + index + 1;
                const formattedNum = num.startsWith('0') ? '+62' + num.substring(1) : (num.startsWith('+') ? num : '+62' + num);

                vcfContent += `BEGIN:VCARD\n`;
                vcfContent += `VERSION:3.0\n`;
                vcfContent += `FN:${CONTACT_PREFIX} ${String(globalIndex).padStart(3, '0')}\n`;
                vcfContent += `TEL;TYPE=CELL:${formattedNum}\n`;
                vcfContent += `END:VCARD\n`;
            });

            const fileName = `batch_${batchCount}.vcf`;
            fs.writeFileSync(path.join(OUTPUT_DIR, fileName), vcfContent);
            console.log(`✅ Berhasil membuat ${fileName} (${currentBatch.length} nomor)`);
            batchCount++;
        }

        console.log(`\n🎉 Selesai! Semua file ada di folder: ${OUTPUT_DIR}`);
        console.log(`💡 Tips: Import satu batch setiap 1 jam untuk keamanan.`);

    } catch (err) {
        console.error('❌ Error:', err.message);
        if (err.code === 'ENOENT') console.log('Silahkan buat file nomor.txt dulu!');
    }
}

generateVCF();
