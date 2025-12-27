/**
 * Database đơn giản dùng JSON file
 * Không cần compile, không cần build tools!
 */

const fs = require('fs');
const path = require('path');

// Database file path
const DB_PATH = path.join(__dirname, 'database.json');

// Initialize database
let database = {
    orders: {},
    keys: {},
    coupons: {
        'WELCOME10': { discount_type: 'percent', discount_value: 10, min_order_value: 0, max_uses: 100, used_count: 0, status: 'active' },
        'FIRST20': { discount_type: 'percent', discount_value: 20, min_order_value: 50000, max_uses: 50, used_count: 0, status: 'active' },
        'SAVE5K': { discount_type: 'fixed', discount_value: 5000, min_order_value: 10000, max_uses: -1, used_count: 0, status: 'active' }
    },
    pricing: {
        '5': { name: 'Key 1 Ngày', duration_days: 1, price: 10000, status: 'active' },
        '6': { name: 'Key 1 Tuần', duration_days: 7, price: 60000, status: 'active' },
        '7': { name: 'Key 1 Tháng', duration_days: 30, price: 139000, status: 'active' }
    },
    payment_logs: {}
};

// Load database from file
function loadDatabase() {
    try {
        if (fs.existsSync(DB_PATH)) {
            const data = fs.readFileSync(DB_PATH, 'utf8');
            database = JSON.parse(data);
            console.log('✅ Database loaded from file');
        } else {
            saveDatabase();
            console.log('✅ Database file created');
        }
    } catch (error) {
        console.error('❌ Error loading database:', error.message);
        saveDatabase(); // Create new file if error
    }
}

// Save database to file
function saveDatabase() {
    try {
        fs.writeFileSync(DB_PATH, JSON.stringify(database, null, 2), 'utf8');
    } catch (error) {
        console.error('❌ Error saving database:', error.message);
    }
}

// Auto-save every 5 seconds
setInterval(() => {
    saveDatabase();
}, 5000);

// Load on startup
loadDatabase();

// Test connection
function testConnection() {
    return true; // Always works!
}

// Orders queries
const orders = {
    // Create order
    create(orderData) {
        database.orders[orderData.order_id] = {
            ...orderData,
            status: 'PENDING',
            payment_status: 'pending',
            keys_sent: false,
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString()
        };
        saveDatabase();
        return { lastID: 0, changes: 1 };
    },

    // Get order by ID
    findById(orderId) {
        return database.orders[orderId] || null;
    },

    // Get order by code
    findByCode(orderCode) {
        for (const orderId in database.orders) {
            if (database.orders[orderId].order_code === orderCode) {
                return database.orders[orderId];
            }
        }
        return null;
    },

    // Update order status
    updateStatus(orderId, status, paymentStatus = null) {
        if (database.orders[orderId]) {
            database.orders[orderId].status = status;
            if (paymentStatus) {
                database.orders[orderId].payment_status = paymentStatus;
            }
            database.orders[orderId].updated_at = new Date().toISOString();
            saveDatabase();
            return { changes: 1 };
        }
        return { changes: 0 };
    },

    // Mark keys as sent
    markKeysSent(orderId) {
        if (database.orders[orderId]) {
            database.orders[orderId].keys_sent = true;
            database.orders[orderId].updated_at = new Date().toISOString();
            saveDatabase();
            return { changes: 1 };
        }
        return { changes: 0 };
    },

    // Get orders by email
    findByEmail(email) {
        const results = [];
        for (const orderId in database.orders) {
            if (database.orders[orderId].customer_email === email) {
                results.push(database.orders[orderId]);
            }
        }
        return results.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
    },

    // Get recent orders
    getRecent(limit = 10) {
        const results = Object.values(database.orders);
        return results.sort((a, b) => new Date(b.created_at) - new Date(a.created_at)).slice(0, limit);
    }
};

// Keys queries
const keys = {
    // Create keys
    create(orderId, keyValues, pricingId = null, expiresAt = null) {
        if (!database.keys[orderId]) {
            database.keys[orderId] = [];
        }
        keyValues.forEach(keyValue => {
            database.keys[orderId].push({
                key_value: keyValue,
                pricing_id: pricingId,
                status: 'active',
                created_at: new Date().toISOString(),
                used_at: null,
                expires_at: expiresAt
            });
        });
        saveDatabase();
    },

    // Get keys by order ID
    findByOrderId(orderId) {
        return database.keys[orderId] || [];
    },

    // Get key values by order ID
    getKeyValues(orderId) {
        if (!database.keys[orderId]) return [];
        return database.keys[orderId].map(k => k.key_value);
    },

    // Mark key as used
    markAsUsed(keyValue) {
        for (const orderId in database.keys) {
            const keyIndex = database.keys[orderId].findIndex(k => k.key_value === keyValue);
            if (keyIndex !== -1) {
                database.keys[orderId][keyIndex].status = 'used';
                database.keys[orderId][keyIndex].used_at = new Date().toISOString();
                saveDatabase();
                return { changes: 1 };
            }
        }
        return { changes: 0 };
    }
};

// Coupons queries
const coupons = {
    // Get coupon by code
    findByCode(code) {
        return database.coupons[code.toUpperCase()] || null;
    },

    // Validate coupon
    validate(code, orderValue) {
        const coupon = this.findByCode(code);
        
        if (!coupon || coupon.status !== 'active') {
            return { valid: false, message: 'Mã coupon không tồn tại hoặc đã hết hạn' };
        }

        // Check expiry
        if (coupon.expires_at && new Date(coupon.expires_at) < new Date()) {
            return { valid: false, message: 'Mã coupon đã hết hạn' };
        }

        // Check start date
        if (coupon.starts_at && new Date(coupon.starts_at) > new Date()) {
            return { valid: false, message: 'Mã coupon chưa có hiệu lực' };
        }

        // Check min order value
        if (coupon.min_order_value > orderValue) {
            return { 
                valid: false, 
                message: `Đơn hàng tối thiểu ${coupon.min_order_value.toLocaleString('vi-VN')} VNĐ` 
            };
        }

        // Check max uses
        if (coupon.max_uses > 0 && coupon.used_count >= coupon.max_uses) {
            return { valid: false, message: 'Mã coupon đã hết lượt sử dụng' };
        }

        // Calculate discount
        let discount = 0;
        if (coupon.discount_type === 'percent') {
            discount = Math.floor(orderValue * coupon.discount_value / 100);
        } else {
            discount = coupon.discount_value;
        }

        return {
            valid: true,
            coupon: { ...coupon, code: code.toUpperCase() },
            discount: discount,
            final_price: Math.max(0, orderValue - discount),
            message: `Giảm ${discount.toLocaleString('vi-VN')} VNĐ`
        };
    },

    // Increment usage
    incrementUsage(code) {
        const coupon = database.coupons[code.toUpperCase()];
        if (coupon) {
            coupon.used_count = (coupon.used_count || 0) + 1;
            saveDatabase();
            return { changes: 1 };
        }
        return { changes: 0 };
    }
};

// Pricing queries
const pricing = {
    // Get all active pricing
    getAll() {
        return Object.entries(database.pricing)
            .filter(([id, p]) => p.status === 'active')
            .map(([id, p]) => ({ pricing_id: id, ...p }))
            .sort((a, b) => a.price - b.price);
    },

    // Get pricing by ID
    findById(pricingId) {
        const p = database.pricing[pricingId];
        if (p && p.status === 'active') {
            return { pricing_id: pricingId, ...p };
        }
        return null;
    }
};

// Payment logs
const paymentLogs = {
    // Create log
    create(orderId, eventType, data) {
        if (!database.payment_logs[orderId]) {
            database.payment_logs[orderId] = [];
        }
        database.payment_logs[orderId].push({
            event_type: eventType,
            data: data,
            created_at: new Date().toISOString()
        });
        saveDatabase();
        return { lastID: 0, changes: 1 };
    },

    // Get logs by order ID
    findByOrderId(orderId) {
        return database.payment_logs[orderId] || [];
    }
};

// Export
module.exports = {
    testConnection,
    orders,
    keys,
    coupons,
    pricing,
    paymentLogs
};


