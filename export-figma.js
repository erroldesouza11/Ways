const fs = require('fs');
const https = require('https');

// --- CONFIGURATION ---
const FIGMA_TOKEN = 'figd_MIFtabToInHDK3Aj1ZZDRDTroqcPl1U0oWQmsKhX';
const FILE_KEY = 'klEXQaRuL4unjyypS2lOW2';
const NODE_IDS = '86-791'; 
// ---------------------

const options = {
    hostname: 'api.figma.com',
    path: `/v1/files/${FILE_KEY}/nodes?ids=${NODE_IDS}`,
    method: 'GET',
    headers: {
        'X-Figma-Token': FIGMA_TOKEN
    }
};

console.log('🚀 Fetching design data from Figma...');

const req = https.request(options, (res) => {
    let data = '';
    res.on('data', (chunk) => data += chunk);
    res.on('end', () => {
        const schema = JSON.parse(data);
        fs.writeFileSync('figma-design.json', JSON.stringify(schema, null, 2));
        console.log('✅ Success! Data saved to figma-design.json');
        console.log('💡 Auto Layout properties have been preserved in the JSON tree.');
    });
});

req.on('error', (e) => console.error(`❌ Error: ${e.message}`));
req.end();