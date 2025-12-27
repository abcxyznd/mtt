/**
 * Key Manager - Quản lý key từ file
 * Đọc key từ folder key/ và quản lý key đã bán
 */

const fs = require('fs');
const path = require('path');

// Key folder paths
const KEY_FOLDER = path.join(__dirname, 'key');
const KEY_SOLD_FOLDER = path.join(__dirname, 'key', 'keydaban');
const KEY_SOLD_FILE = path.join(KEY_SOLD_FOLDER, 'keydaban');

// Mapping pricing_id to key file
const KEY_FILE_MAP = {
    '5': '1d.txt',      // Key 1 Ngày
    '6': '7d.txt.txt',  // Key 1 Tuần (7 ngày)
    '7': '30d.txt',     // Key 1 Tháng (30 ngày)
    '90': '90d.txt'     // Key 90 ngày (nếu có)
};

// Cache để tránh đọc file nhiều lần
let keyCache = {};
let soldKeysCache = null;

/**
 * Đọc key từ file
 */
function readKeysFromFile(pricingId) {
    const fileName = KEY_FILE_MAP[pricingId];
    if (!fileName) {
        console.warn(`No key file mapping for pricing_id: ${pricingId}`);
        return [];
    }

    const filePath = path.join(KEY_FOLDER, fileName);
    
    // Check cache
    if (keyCache[filePath]) {
        return keyCache[filePath];
    }

    try {
        if (!fs.existsSync(filePath)) {
            console.warn(`⚠️  Key file not found: ${filePath}`);
            return [];
        }

        // Read file with explicit encoding
        let content;
        try {
            content = fs.readFileSync(filePath, { encoding: 'utf8', flag: 'r' });
        } catch (readError) {
            // Try without encoding option
            content = fs.readFileSync(filePath, 'utf8');
        }
        
        if (!content || content.length === 0) {
            console.warn(`⚠️  Key file is empty: ${filePath}`);
            return [];
        }
        
        // Remove BOM if present
        const contentClean = content.charCodeAt(0) === 0xFEFF ? content.slice(1) : content;
        
        const keys = contentClean
            .split(/\r?\n/) // Support both \n and \r\n
            .map(line => line.trim())
            .filter(line => {
                // Bỏ comment và dòng trống
                const trimmed = line.trim();
                return trimmed.length > 0 && !trimmed.startsWith('#');
            });

        // Cache keys
        keyCache[filePath] = keys;
        
        if (keys.length > 0) {
            console.log(`✅ Loaded ${keys.length} keys from ${fileName} (first: ${keys[0].substring(0, 20)}...)`);
        } else {
            console.warn(`⚠️  No valid keys found in ${fileName}`);
        }
        return keys;
    } catch (error) {
        console.error(`❌ Error reading key file ${filePath}:`, error.message);
        console.error(error.stack);
        return [];
    }
}

/**
 * Đọc danh sách key đã bán
 */
function readSoldKeys() {
    if (soldKeysCache !== null) {
        return soldKeysCache;
    }

    try {
        if (!fs.existsSync(KEY_SOLD_FILE)) {
            // Tạo file nếu chưa có
            fs.mkdirSync(KEY_SOLD_FOLDER, { recursive: true });
            fs.writeFileSync(KEY_SOLD_FILE, '', 'utf8');
            soldKeysCache = [];
            return [];
        }

        const content = fs.readFileSync(KEY_SOLD_FILE, 'utf8');
        const soldKeys = content
            .split('\n')
            .map(line => line.trim())
            .filter(line => line.length > 0);

        soldKeysCache = soldKeys;
        return soldKeys;
    } catch (error) {
        console.error(`Error reading sold keys file:`, error.message);
        return [];
    }
}

/**
 * Lấy key chưa bán
 */
function getAvailableKeys(pricingId, quantity = 1) {
    const allKeys = readKeysFromFile(pricingId);
    const soldKeys = readSoldKeys();
    const soldKeysSet = new Set(soldKeys);

    // Lọc key chưa bán
    const availableKeys = allKeys.filter(key => !soldKeysSet.has(key));

    if (availableKeys.length < quantity) {
        console.warn(`⚠️  Not enough keys available. Need: ${quantity}, Available: ${availableKeys.length}`);
        return availableKeys; // Trả về tất cả key có sẵn
    }

    // Lấy số lượng cần
    return availableKeys.slice(0, quantity);
}

/**
 * Đánh dấu key đã bán
 */
function markKeysAsSold(keys) {
    try {
        const soldKeys = readSoldKeys();
        const newSoldKeys = [...soldKeys];

        keys.forEach(key => {
            if (!newSoldKeys.includes(key)) {
                newSoldKeys.push(key);
            }
        });

        // Ghi vào file
        fs.writeFileSync(KEY_SOLD_FILE, newSoldKeys.join('\n') + '\n', 'utf8');
        
        // Update cache
        soldKeysCache = newSoldKeys;

        console.log(`✅ Marked ${keys.length} keys as sold`);
        return true;
    } catch (error) {
        console.error(`Error marking keys as sold:`, error.message);
        return false;
    }
}

/**
 * Kiểm tra key có sẵn không
 */
function checkKeyAvailability(pricingId, quantity = 1) {
    const availableKeys = getAvailableKeys(pricingId, quantity);
    return {
        available: availableKeys.length >= quantity,
        count: availableKeys.length,
        needed: quantity
    };
}

/**
 * Lấy thống kê key
 */
function getKeyStats() {
    const stats = {};
    
    for (const [pricingId, fileName] of Object.entries(KEY_FILE_MAP)) {
        const allKeys = readKeysFromFile(pricingId);
        const soldKeys = readSoldKeys();
        const soldKeysSet = new Set(soldKeys);
        
        const available = allKeys.filter(key => !soldKeysSet.has(key));
        const sold = allKeys.filter(key => soldKeysSet.has(key));
        
        stats[pricingId] = {
            file: fileName,
            total: allKeys.length,
            available: available.length,
            sold: sold.length
        };
    }
    
    return stats;
}

/**
 * Reload cache (khi có thay đổi file)
 */
function reloadCache() {
    keyCache = {};
    soldKeysCache = null;
    console.log('✅ Key cache reloaded');
}

// Export
module.exports = {
    readKeysFromFile,
    readSoldKeys,
    getAvailableKeys,
    markKeysAsSold,
    checkKeyAvailability,
    getKeyStats,
    reloadCache
};

