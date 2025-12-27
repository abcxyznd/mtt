/**
 * Admin Routes - Thêm vào backend-example.js
 * 
 * File này chứa route để serve admin.html
 * Copy code này vào backend-example.js
 */

const path = require('path');

// Serve admin.html
app.get('/admin', (req, res) => {
    res.sendFile(path.join(__dirname, 'admin.html'));
});


