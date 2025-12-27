/**
 * Script để thêm key vào file
 * Sử dụng: node add-keys.js
 */

const readline = require('readline');
const fs = require('fs');
const path = require('path');

const KEY_FOLDER = path.join(__dirname, 'key');
const KEY_FILE_MAP = {
    '1': { file: '1d.txt', name: 'Key 1 Ngày' },
    '2': { file: '7d.txt.txt', name: 'Key 1 Tuần' },
    '3': { file: '30d.txt', name: 'Key 1 Tháng' },
    '4': { file: '90d.txt', name: 'Key 90 Ngày' }
};

const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout
});

function question(query) {
    return new Promise(resolve => rl.question(query, resolve));
}

async function main() {
    console.log('\n╔════════════════════════════════════════╗');
    console.log('║    Thêm Key vào File                  ║');
    console.log('╚════════════════════════════════════════╝\n');

    // Chọn loại key
    console.log('Chọn loại key:');
    console.log('1. Key 1 Ngày (1d.txt)');
    console.log('2. Key 1 Tuần (7d.txt.txt)');
    console.log('3. Key 1 Tháng (30d.txt)');
    console.log('4. Key 90 Ngày (90d.txt)');
    console.log();

    const choice = await question('Nhập số (1-4): ');
    const keyType = KEY_FILE_MAP[choice.trim()];

    if (!keyType) {
        console.log('❌ Lựa chọn không hợp lệ!');
        rl.close();
        return;
    }

    const filePath = path.join(KEY_FOLDER, keyType.file);

    // Nhập key
    console.log(`\n📝 Nhập key cho ${keyType.name}:`);
    console.log('(Mỗi key một dòng, nhập "DONE" để kết thúc)\n');

    const keys = [];
    let lineNumber = 1;

    while (true) {
        const input = await question(`Key ${lineNumber} (hoặc "DONE" để kết thúc): `);
        
        if (input.trim().toUpperCase() === 'DONE') {
            break;
        }

        if (input.trim().length > 0) {
            keys.push(input.trim());
            lineNumber++;
        }
    }

    if (keys.length === 0) {
        console.log('❌ Không có key nào để thêm!');
        rl.close();
        return;
    }

    // Đọc key hiện có
    let existingKeys = [];
    if (fs.existsSync(filePath)) {
        const content = fs.readFileSync(filePath, 'utf8');
        existingKeys = content
            .split('\n')
            .map(line => line.trim())
            .filter(line => line.length > 0 && !line.startsWith('#'));
    } else {
        // Tạo folder nếu chưa có
        fs.mkdirSync(KEY_FOLDER, { recursive: true });
    }

    // Lọc key trùng
    const existingKeysSet = new Set(existingKeys);
    const newKeys = keys.filter(key => !existingKeysSet.has(key));
    const duplicateKeys = keys.filter(key => existingKeysSet.has(key));

    if (duplicateKeys.length > 0) {
        console.log(`\n⚠️  Bỏ qua ${duplicateKeys.length} key trùng:`);
        duplicateKeys.forEach(key => console.log(`   - ${key}`));
    }

    if (newKeys.length === 0) {
        console.log('\n❌ Tất cả key đã tồn tại!');
        rl.close();
        return;
    }

    // Ghi vào file
    const allKeys = [...existingKeys, ...newKeys];
    fs.writeFileSync(filePath, allKeys.join('\n') + '\n', 'utf8');

    console.log(`\n✅ Đã thêm ${newKeys.length} key mới vào ${keyType.file}`);
    console.log(`📊 Tổng số key trong file: ${allKeys.length}`);

    // Xác nhận reload cache
    console.log('\n💡 Lưu ý: Restart server để reload key cache');

    rl.close();
}

main().catch(error => {
    console.error('❌ Lỗi:', error.message);
    rl.close();
    process.exit(1);
});


