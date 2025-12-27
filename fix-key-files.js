/**
 * Script để fix encoding và format file key
 * Sử dụng: node fix-key-files.js
 */

const fs = require('fs');
const path = require('path');

const KEY_FOLDER = path.join(__dirname, 'key');
const KEY_FILES = {
    '1d.txt': path.join(KEY_FOLDER, '1d.txt'),
    '7d.txt.txt': path.join(KEY_FOLDER, '7d.txt.txt'),
    '30d.txt': path.join(KEY_FOLDER, '30d.txt'),
    '90d.txt': path.join(KEY_FOLDER, '90d.txt')
};

console.log('🔧 Fixing key files encoding...\n');

for (const [fileName, filePath] of Object.entries(KEY_FILES)) {
    try {
        if (!fs.existsSync(filePath)) {
            console.log(`⚠️  ${fileName}: File not found, skipping`);
            continue;
        }

        // Đọc file với nhiều cách
        let content = '';
        try {
            content = fs.readFileSync(filePath, 'utf8');
        } catch (e) {
            // Thử đọc như buffer rồi convert
            const buffer = fs.readFileSync(filePath);
            content = buffer.toString('utf8');
        }

        if (!content || content.trim().length === 0) {
            console.log(`⚠️  ${fileName}: File is empty, skipping`);
            continue;
        }

        // Parse và clean keys
        const keys = content
            .split(/\r?\n/)
            .map(line => line.trim())
            .filter(line => line.length > 0 && !line.startsWith('#'));

        if (keys.length === 0) {
            console.log(`⚠️  ${fileName}: No valid keys found, skipping`);
            continue;
        }

        // Ghi lại với encoding UTF-8 đúng cách
        const newContent = keys.join('\n') + '\n';
        fs.writeFileSync(filePath, newContent, { encoding: 'utf8', flag: 'w' });

        console.log(`✅ ${fileName}: Fixed ${keys.length} keys`);
        console.log(`   First key: ${keys[0].substring(0, 30)}${keys[0].length > 30 ? '...' : ''}`);
    } catch (error) {
        console.error(`❌ ${fileName}: Error - ${error.message}`);
    }
}

console.log('\n✅ Done! Restart server to reload keys.');


