// ... existing code ...

/**
 * Admin endpoint: Xác nhận thanh toán thủ công và gửi key
 * POST /api/admin/confirm-payment/:orderId
 * 
 * Sử dụng khi người mua đã chuyển khoản qua VietQR nhưng hệ thống chưa tự động phát hiện
 */
app.post('/api/admin/confirm-payment/:orderId', async (req, res) => {
    try {
        const { orderId } = req.params;
        const order = await db.orders.findById(orderId);
        
        if (!order) {
            return res.status(404).json({
                success: false,
                message: 'Không tìm thấy đơn hàng'
            });
        }
        
        // Kiểm tra đã gửi key chưa
        if (order.keys_sent) {
            return res.json({
                success: true,
                message: 'Đơn hàng đã được xử lý và key đã được gửi',
                order: order
            });
        }
        
        // Tạo key
        const generatedKeys = generateKeys(order.pricing_id, order.quantity || 1);
        
        // Lưu keys vào database
        await db.keys.create(orderId, generatedKeys, order.pricing_id);
        
        // Gửi email
        await sendKeyEmail(order.customer_email, generatedKeys, order);
        
        // Cập nhật trạng thái
        await db.orders.updateStatus(orderId, 'DELIVERED', 'success');
        await db.orders.markKeysSent(orderId);
        
        // Log
        await db.paymentLogs.create(orderId, 'admin_manual_confirm', { 
            keys_count: generatedKeys.length,
            confirmed_by: 'admin'
        });
        
        // Increment coupon usage nếu có
        if (order.coupon_code) {
            await db.coupons.incrementUsage(order.coupon_code);
        }
        
        console.log(`✅ Admin xác nhận thanh toán cho đơn hàng ${orderId}. Email đã được gửi đến ${order.customer_email}`);
        
        res.json({
            success: true,
            message: 'Đã xác nhận thanh toán và gửi key thành công',
            order: {
                order_id: order.order_id,
                status: 'DELIVERED',
                payment_status: 'success'
            },
            keys_sent: generatedKeys.length,
            email_sent_to: order.customer_email
        });
        
    } catch (error) {
        console.error('Error confirming payment:', error);
        res.status(500).json({
            success: false,
            message: 'Lỗi xác nhận thanh toán: ' + error.message
        });
    }
});

// ... existing code ...
