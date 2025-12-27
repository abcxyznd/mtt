/**
 * Admin API Endpoints - Thêm vào backend-example.js
 * 
 * Thêm các endpoint này vào file backend-example.js sau khi require key-manager
 */

// Lấy tất cả orders (có filter và pagination)
app.get('/api/admin/orders', async (req, res) => {
    try {
        const { status, limit = 50, offset = 0 } = req.query;
        let orders = Object.values(db.database?.orders || {});
        
        // Filter by status if provided
        if (status) {
            orders = orders.filter(order => order.status === status);
        }
        
        // Sort by created_at (newest first)
        orders = orders.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
        
        // Pagination
        const total = orders.length;
        const paginatedOrders = orders.slice(parseInt(offset), parseInt(offset) + parseInt(limit));
        
        res.json({
            success: true,
            orders: paginatedOrders,
            pagination: {
                total,
                limit: parseInt(limit),
                offset: parseInt(offset),
                hasMore: parseInt(offset) + parseInt(limit) < total
            }
        });
    } catch (error) {
        console.error('Error fetching orders:', error);
        res.status(500).json({
            success: false,
            message: 'Lỗi lấy danh sách đơn hàng: ' + error.message
        });
    }
});

// Lấy chi tiết order
app.get('/api/admin/orders/:orderId', async (req, res) => {
    try {
        const { orderId } = req.params;
        const order = await db.orders.findById(orderId);
        
        if (!order) {
            return res.status(404).json({
                success: false,
                message: 'Không tìm thấy đơn hàng'
            });
        }
        
        // Lấy keys của order
        const orderKeys = await db.keys.findByOrderId(orderId);
        
        res.json({
            success: true,
            order: {
                ...order,
                keys: orderKeys
            }
        });
    } catch (error) {
        console.error('Error fetching order:', error);
        res.status(500).json({
            success: false,
            message: 'Lỗi lấy thông tin đơn hàng: ' + error.message
        });
    }
});

// Lấy key stats (chi tiết hơn)
app.get('/api/admin/key-stats', async (req, res) => {
    try {
        const keyManager = require('./key-manager');
        const stats = keyManager.getKeyStats();
        
        // Thêm thông tin pricing
        const pricingMap = {};
        let allPricing = [];
        if (db.pricing && typeof db.pricing.getAll === 'function') {
            allPricing = db.pricing.getAll();
        } else {
            // Fallback: try to get from database module directly
            const dbModule = require('./database-json.js');
            if (dbModule.pricing && typeof dbModule.pricing.getAll === 'function') {
                allPricing = dbModule.pricing.getAll();
            }
        }
        allPricing.forEach(p => {
            pricingMap[p.pricing_id] = p;
        });
        
        // Format stats với pricing info
        const formattedStats = {};
        for (const [pricingId, stat] of Object.entries(stats)) {
            formattedStats[pricingId] = {
                ...stat,
                pricing: pricingMap[pricingId] || null
            };
        }
        
        res.json({
            success: true,
            stats: formattedStats
        });
    } catch (error) {
        console.error('Error fetching key stats:', error);
        res.status(500).json({
            success: false,
            message: 'Lỗi lấy thống kê key: ' + error.message
        });
    }
});

// Reload key cache
app.post('/api/admin/reload-keys', async (req, res) => {
    try {
        const keyManager = require('./key-manager');
        keyManager.reloadCache();
        
        res.json({
            success: true,
            message: 'Đã reload key cache thành công'
        });
    } catch (error) {
        console.error('Error reloading keys:', error);
        res.status(500).json({
            success: false,
            message: 'Lỗi reload key cache: ' + error.message
        });
    }
});

// Lấy keys từ file (chi tiết)
app.get('/api/admin/keys/:pricingId', async (req, res) => {
    try {
        const { pricingId } = req.params;
        const keyManager = require('./key-manager');
        
        // Đọc keys từ file
        const allKeys = keyManager.readKeysFromFile(pricingId);
        const soldKeys = keyManager.readSoldKeys();
        const soldKeysSet = new Set(soldKeys);
        
        // Phân loại keys
        const available = allKeys.filter(key => !soldKeysSet.has(key));
        const sold = allKeys.filter(key => soldKeysSet.has(key));
        
        res.json({
            success: true,
            pricingId,
            keys: {
                total: allKeys.length,
                available: available.length,
                sold: sold.length,
                availableKeys: available.slice(0, 100), // Limit to first 100
                soldKeys: sold.slice(0, 100) // Limit to first 100
            }
        });
    } catch (error) {
        console.error('Error fetching keys:', error);
        res.status(500).json({
            success: false,
            message: 'Lỗi lấy danh sách key: ' + error.message
        });
    }
});

        // Thống kê tổng quan
app.get('/api/admin/dashboard', async (req, res) => {
    try {
        const keyManager = require('./key-manager');
        // Lấy tất cả orders từ database
        let allOrders = [];
        if (db.orders && typeof db.orders.getRecent === 'function') {
            allOrders = db.orders.getRecent(10000);
        } else {
            // Fallback: access database directly
            const dbModule = require('./database-json.js');
            if (dbModule.database) {
                allOrders = Object.values(dbModule.database.orders || {});
            } else {
                const fs = require('fs');
                const dbPath = require('path').join(__dirname, 'database.json');
                if (fs.existsSync(dbPath)) {
                    const dbData = JSON.parse(fs.readFileSync(dbPath, 'utf8'));
                    allOrders = Object.values(dbData.orders || {});
                }
            }
        }
        
        // Order stats
        const orderStats = {
            total: allOrders.length,
            pending: allOrders.filter(o => o.status === 'PENDING').length,
            paid: allOrders.filter(o => o.status === 'PAID').length,
            delivered: allOrders.filter(o => o.status === 'DELIVERED').length,
            cancelled: allOrders.filter(o => o.status === 'CANCELLED').length
        };
        
        // Revenue stats
        const revenue = {
            total: allOrders
                .filter(o => o.status === 'PAID' || o.status === 'DELIVERED')
                .reduce((sum, o) => sum + (o.amount || 0), 0),
            today: allOrders
                .filter(o => {
                    const orderDate = new Date(o.created_at);
                    const today = new Date();
                    return (o.status === 'PAID' || o.status === 'DELIVERED') &&
                           orderDate.toDateString() === today.toDateString();
                })
                .reduce((sum, o) => sum + (o.amount || 0), 0)
        };
        
        // Key stats
        const keyStats = keyManager.getKeyStats();
        
        res.json({
            success: true,
            dashboard: {
                orders: orderStats,
                revenue,
                keys: keyStats
            }
        });
    } catch (error) {
        console.error('Error fetching dashboard:', error);
        res.status(500).json({
            success: false,
            message: 'Lỗi lấy thống kê dashboard: ' + error.message
        });
    }
});

