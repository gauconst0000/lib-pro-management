const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const session = require('express-session');
const app = express();
const port = 3000;

const db = new sqlite3.Database('./database.db');

app.set('view engine', 'ejs');
app.use(express.static('public'));
app.use(express.urlencoded({ extended: true, limit: '50mb' })); 
app.use(express.json({ limit: '50mb' }));
app.use(session({ secret: 'lib-pro-key', resave: false, saveUninitialized: true }));
// Dạy Express cách phục vụ các file tĩnh (như hình ảnh, css) trong thư mục public
app.use(express.static('public'));

db.serialize(() => {
    db.run(`CREATE TABLE IF NOT EXISTS users (id INTEGER PRIMARY KEY AUTOINCREMENT, username TEXT UNIQUE, password TEXT, role TEXT DEFAULT 'user', fullname TEXT, dob TEXT, phone TEXT, email TEXT, avatar TEXT, status TEXT DEFAULT 'active')`);
    db.run(`ALTER TABLE users ADD COLUMN cart TEXT DEFAULT '[]'`, function(err) { });
    db.run(`CREATE TABLE IF NOT EXISTS books (id INTEGER PRIMARY KEY AUTOINCREMENT, title TEXT, author TEXT, category TEXT, quantity INTEGER, cover_image TEXT, description TEXT, min_age INTEGER DEFAULT 0)`);
    
    // ĐÃ BỔ SUNG CỘT FUN_FACT ĐỂ LƯU SỰ THẬT THÚ VỊ
    db.run(`ALTER TABLE books ADD COLUMN fun_fact TEXT`, function(err) { });
    
    db.run(`CREATE TABLE IF NOT EXISTS borrows (id INTEGER PRIMARY KEY AUTOINCREMENT, book_title TEXT, user_name TEXT, borrow_date DATETIME DEFAULT CURRENT_TIMESTAMP, due_date DATETIME, status TEXT DEFAULT 'borrowing', category TEXT)`);
    db.run(`ALTER TABLE borrows ADD COLUMN is_reminded INTEGER DEFAULT 0`, function(err) { });
    db.run(`ALTER TABLE borrows ADD COLUMN is_extended INTEGER DEFAULT 0`, function(err) { });
    
    // ĐÃ BỔ SUNG CỘT QUANTITY VÀO BẢNG LỊCH SỬ MƯỢN ĐỂ THEO DÕI SỐ LƯỢNG
    db.run(`ALTER TABLE borrows ADD COLUMN quantity INTEGER DEFAULT 1`, function(err) { });

    db.run(`CREATE TABLE IF NOT EXISTS notifications (id INTEGER PRIMARY KEY AUTOINCREMENT, user_name TEXT, message TEXT, type TEXT, is_read INTEGER DEFAULT 0, created_at DATETIME DEFAULT CURRENT_TIMESTAMP)`);
    db.run(`CREATE TABLE IF NOT EXISTS categories (id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT UNIQUE)`);
    
    const defaultCategories = ['Văn học Việt Nam', 'Văn học nước ngoài', 'Phát triển bản thân', 'Kỹ năng sống', 'Kinh tế / Tài chính', 'Khoa học / Công nghệ', 'IT / Lập trình', 'Truyện tranh / Manga', 'Khác'];
    defaultCategories.forEach(cat => { db.run(`INSERT OR IGNORE INTO categories (name) VALUES (?)`, [cat]); });
    db.run(`INSERT OR IGNORE INTO users (username, password, role, fullname, dob, status) VALUES ('admin', 'admin123', 'admin', 'Quản trị viên', '1990-01-01', 'active')`);

    db.get("SELECT COUNT(*) as count FROM books", (err, row) => {
        if (row && row.count === 0) {
            const seedBooks = [
                { title: 'Clean Code: Mã Sạch', author: 'Robert C. Martin', cat: 'IT / Lập trình', qty: 5, cover: 'https://covers.openlibrary.org/b/isbn/9780132350884-L.jpg', desc: 'Sách gối đầu giường của mọi lập trình viên chuyên nghiệp.', age: 0 },
                { title: 'The Pragmatic Programmer', author: 'Andrew Hunt', cat: 'IT / Lập trình', qty: 8, cover: 'https://covers.openlibrary.org/b/isbn/9780201616224-L.jpg', desc: 'Hành trình từ thợ gõ code trở thành chuyên gia giải quyết vấn đề.', age: 0 },
                { title: 'Sapiens: Lược Sử Loài Người', author: 'Yuval Noah Harari', cat: 'Khoa học / Công nghệ', qty: 12, cover: 'https://covers.openlibrary.org/b/isbn/9780062316097-L.jpg', desc: 'Một chuyến hành trình vĩ đại xuyên suốt lịch sử tiến hóa của nhân loại.', age: 16 },
                { title: 'Tư Duy Nhanh Và Chậm', author: 'Daniel Kahneman', cat: 'Kinh tế / Tài chính', qty: 15, cover: 'https://covers.openlibrary.org/b/isbn/9780374533557-L.jpg', desc: 'Giải phẫu 2 hệ thống chi phối mọi quyết định của não bộ con người.', age: 15 },
                { title: 'Đắc Nhân Tâm', author: 'Dale Carnegie', cat: 'Phát triển bản thân', qty: 20, cover: 'https://covers.openlibrary.org/b/isbn/9780671027032-L.jpg', desc: 'Tác phẩm kinh điển nhất về nghệ thuật giao tiếp và thu phục lòng người.', age: 0 },
                { title: 'Harry Potter và Hòn đá Phù thủy', author: 'J.K. Rowling', cat: 'Văn học nước ngoài', qty: 30, cover: 'https://covers.openlibrary.org/b/isbn/9780590353427-L.jpg', desc: 'Khởi đầu của series kỳ ảo vĩ đại nhất mọi thời đại.', age: 8 },
                { title: 'Số Đỏ', author: 'Vũ Trọng Phụng', cat: 'Văn học Việt Nam', qty: 15, cover: 'https://salt.tikicdn.com/cache/750x750/ts/product/27/a3/1b/fb86bfbb57b545d62e15bc56cebba8ed.jpg', desc: 'Kiệt tác trào phúng phê phán xã hội Âu hóa rởm đời.', age: 15 },
                { title: 'Thám Tử Lừng Danh Conan - Tập 1', author: 'Gosho Aoyama', cat: 'Truyện tranh / Manga', qty: 10, cover: 'https://salt.tikicdn.com/cache/750x750/ts/product/64/98/36/44c33d87567db6422b405d4715b7b99c.jpg', desc: 'Khởi đầu của series trinh thám huyền thoại Nhật Bản.', age: 8 }
            ];
            const stmt = db.prepare("INSERT INTO books (title, author, category, quantity, cover_image, description, min_age) VALUES (?, ?, ?, ?, ?, ?, ?)");
            seedBooks.forEach(b => { stmt.run(b.title, b.author, b.cat, b.qty, b.cover, b.desc, b.age); });
            stmt.finalize();
        }
    });
});

const checkLogin = (req, res, next) => { if (!req.session.user) return res.redirect('/login'); next(); };

// Hàm hỗ trợ: Luôn quét Database để lấy ảnh bìa trước khi render trang
    const renderAuthPage = (res, view, options) => {
        db.all("SELECT cover_image FROM books WHERE cover_image IS NOT NULL AND cover_image != ''", (err, rows) => {
            options.covers = rows ? rows.map(r => r.cover_image) : [];
            res.render(view, options);
        });
    };

    app.get('/login', (req, res) => renderAuthPage(res, 'login', { msg: '', type: 'danger' }));
    app.post('/login', (req, res) => { 
    db.get("SELECT * FROM users WHERE username = ? AND password = ?", [req.body.username, req.body.password], (err, row) => { 
        if (row) { 
            if(row.status === 'locked') return renderAuthPage(res, 'login', { msg: 'Tài khoản bị khóa!', type: 'danger' }); 
            req.session.user = row.username; 
            req.session.role = row.role; 
            try { req.session.cart = JSON.parse(row.cart || '[]'); } catch(e) { req.session.cart = []; } 
            
            // PHÂN LUỒNG RÕ RÀNG Ở ĐÂY:
            if (row.role === 'admin') {
                res.redirect('/books'); // Admin bay thẳng vào trang Quản lý Kho sách
            } else {
                res.redirect('/'); // Độc giả bay vào Thư viện Store
            }
        } else {
            renderAuthPage(res, 'login', { msg: 'Sai tài khoản/mật khẩu!', type: 'danger' }); 
        }
    }); 
});
    app.get('/register', (req, res) => renderAuthPage(res, 'register', { msg: '' }));
    app.post('/register', (req, res) => { const { username, password, fullname, dob, phone, email, avatar } = req.body; db.run("INSERT INTO users (username, password, role, status, fullname, dob, phone, email, avatar, cart) VALUES (?, ?, 'user', 'active', ?, ?, ?, ?, ?, '[]')", [username, password, fullname, dob, phone, email, avatar || ''], (err) => { if (err) return renderAuthPage(res, 'register', { msg: 'Tên đăng nhập đã tồn tại!' }); res.redirect('/login'); }); });
    app.get('/forgot-password', (req, res) => renderAuthPage(res, 'forgot-password', { msg: '', type: 'info' }));
    app.post('/forgot-password', (req, res) => { const { username, email, phone, newPassword } = req.body; db.get("SELECT * FROM users WHERE username = ? AND email = ? AND phone = ?", [username, email, phone], (err, row) => { if (row) { db.run("UPDATE users SET password = ? WHERE username = ?", [newPassword, username], () => { renderAuthPage(res, 'login', { msg: 'Đổi mật khẩu thành công!', type: 'success' }); }); } else renderAuthPage(res, 'forgot-password', { msg: 'Thông tin không chính xác!', type: 'danger' }); }); });
    app.get('/logout', (req, res) => { req.session.destroy(); res.redirect('/login'); });

    // ĐẠI PHẪU: LUỒNG 3 LỚP (LANDING -> LOGIN -> STORE)
// ĐẠI PHẪU: LUỒNG 3 LỚP (LANDING -> LOGIN -> STORE)
// ĐẠI PHẪU: LUỒNG 3 LỚP (LANDING -> LOGIN -> STORE)
app.get('/', (req, res) => {
    res.set('Cache-Control', 'no-store, no-cache, must-revalidate, private');

    // LỚP 1: LANDING PAGE (Khách)
    if (!req.session.user) {
        db.get("SELECT COUNT(*) as totalTitles FROM books", [], (err, titleData) => {
            db.get("SELECT SUM(quantity) as totalBooks FROM books", [], (err, qtyData) => {
                db.get("SELECT COUNT(*) as activeTrans FROM transactions WHERE status = 'borrowed'", [], (err, transData) => {
                    res.render('landing', { 
                        totalTitles: titleData ? titleData.totalTitles : 0, 
                        totalBooks: (qtyData && qtyData.totalBooks) ? qtyData.totalBooks : 0,
                        activeTrans: transData ? transData.activeTrans : 0 
                    });
                });
            });
        });
        return; 
    }

    // NẾU LÀ ADMIN: Không cho ở Store, tự động chuyển về trang Quản trị
    if (req.session.role === 'admin') {
        return res.redirect('/books');
    }

    // LỚP 3: STORE (Dành riêng cho User)
    db.all("SELECT * FROM categories", [], (err, categories) => {
        // ĐÃ THÊM LẠI: ORDER BY id DESC để sửa lỗi đảo lộn sách
        db.all("SELECT * FROM books ORDER BY id DESC", [], (err, books) => {
            db.get("SELECT * FROM users WHERE username = ?", [req.session.user], (err, user) => {
                const cartCount = req.session.cart ? req.session.cart.length : 0;
                res.render('store', { books, categories, user, cartCount, cart: req.session.cart });
            });
        });
    });
});
app.get('/books', checkLogin, (req, res) => { db.all("SELECT * FROM books ORDER BY id DESC", [], (err, books) => { db.get("SELECT * FROM users WHERE username = ?", [req.session.user], (err, userInfo) => { db.all("SELECT * FROM categories", [], (err, categories) => { res.render('books', { user: userInfo, role: req.session.role, books: books || [], categories: categories || [] }); }); }); }); });
app.get('/transactions', checkLogin, (req, res) => { if (req.session.role !== 'admin') return res.redirect('/'); db.all("SELECT b.*, u.fullname, u.avatar, u.username FROM borrows b LEFT JOIN users u ON b.user_name = u.username ORDER BY b.status ASC, b.id DESC", [], (err, tx) => { db.get("SELECT * FROM users WHERE username = ?", [req.session.user], (err, userInfo) => { res.render('transactions', { user: userInfo, role: req.session.role, transactions: tx || [] }); }); }); });
app.get('/users', checkLogin, (req, res) => { if (req.session.role !== 'admin') return res.redirect('/'); db.all("SELECT * FROM users ORDER BY role ASC, id DESC", [], (err, uList) => { db.get("SELECT * FROM users WHERE username = ?", [req.session.user], (err, userInfo) => { res.render('users', { user: userInfo, role: req.session.role, userList: uList || [] }); }); }); });
app.get('/categories', checkLogin, (req, res) => { if (req.session.role !== 'admin') return res.redirect('/'); db.get("SELECT * FROM users WHERE username = ?", [req.session.user], (err, userInfo) => { db.all("SELECT c.id, c.name, COUNT(b.id) as book_count FROM categories c LEFT JOIN books b ON c.name = b.category GROUP BY c.id, c.name ORDER BY c.name ASC", [], (err, categories) => { res.render('categories', { user: userInfo, role: req.session.role, categories: categories || [] }); }); }); });

// ĐÃ SỬA: LƯU THÊM CỘT FUN_FACT KHI THÊM MỚI VÀ CẬP NHẬT
// ĐÃ NÂNG CẤP: Quét chống trùng tên sách trước khi thêm mới
app.post('/add', checkLogin, (req, res) => { 
    const { title, author, category, quantity, cover_image, description, min_age, fun_fact } = req.body; 
    
    // Quét xem tên sách (không phân biệt hoa thường) đã tồn tại chưa
    db.get("SELECT id FROM books WHERE LOWER(TRIM(title)) = LOWER(TRIM(?))", [title], (err, row) => {
        if (row) {
            // Nếu đã có sách này, chặn lại và báo lỗi duplicate
            return res.redirect('/books?status=duplicate');
        }
        // Nếu chưa có, tiến hành thêm mới bình thường
        db.run("INSERT INTO books (title, author, category, quantity, cover_image, description, min_age, fun_fact) VALUES (?, ?, ?, ?, ?, ?, ?, ?)", 
        [title, author, category, quantity, cover_image, description, min_age || 0, fun_fact || ''], 
        () => res.redirect('/books?status=added')); 
    });
});
app.post('/update-book', checkLogin, (req, res) => { const { id, title, author, category, quantity, cover_image, description, min_age, fun_fact } = req.body; db.run("UPDATE books SET title=?, author=?, category=?, quantity=?, cover_image=?, description=?, min_age=?, fun_fact=? WHERE id=?", [title, author, category, quantity, cover_image, description, min_age || 0, fun_fact || '', id], () => res.redirect('/books?status=updated')); });

app.get('/delete-book/:id', checkLogin, (req, res) => { db.run("DELETE FROM books WHERE id = ?", [req.params.id], () => res.redirect('/books?status=deleted')); });
app.post('/add-category', checkLogin, (req, res) => { db.run("INSERT INTO categories (name) VALUES (?)", [req.body.name], () => res.redirect('/categories?status=cat_added')); });
app.post('/update-category', checkLogin, (req, res) => { const { id, old_name, new_name } = req.body; db.run("UPDATE categories SET name = ? WHERE id = ?", [new_name, id], () => { db.run("UPDATE books SET category = ? WHERE category = ?", [new_name, old_name], () => res.redirect('/categories?status=cat_updated')); }); });
app.get('/delete-category/:id', checkLogin, (req, res) => { db.run("DELETE FROM categories WHERE id = ?", [req.params.id], () => res.redirect('/categories?status=cat_deleted')); });
app.get('/toggle-user/:id', checkLogin, (req, res) => { db.get("SELECT status, role FROM users WHERE id = ?", [req.params.id], (err, targetUser) => { if(targetUser && targetUser.role !== 'admin') { const newStatus = targetUser.status === 'active' ? 'locked' : 'active'; db.run("UPDATE users SET status = ? WHERE id = ?", [newStatus, req.params.id], () => res.redirect('/users?status=' + (newStatus === 'locked' ? 'locked' : 'unlocked'))); } else res.redirect('/users?status=error_admin'); }); });
app.get('/delete-user/:id', checkLogin, (req, res) => { db.run("DELETE FROM users WHERE id = ?", [req.params.id], () => res.redirect('/users?status=user_deleted')); });
app.post('/update-profile', checkLogin, (req, res) => { const { fullname, dob, phone, email, avatar } = req.body; db.run("UPDATE users SET fullname=?, dob=?, phone=?, email=?, avatar=? WHERE username=?", [fullname, dob, phone, email, avatar, req.session.user], () => { db.run("INSERT INTO notifications (user_name, message, type) VALUES (?, ?, ?)", [req.session.user, 'Bạn đã cập nhật hồ sơ cá nhân thành công.', 'success']); res.redirect(req.get('referer') + '?status=profile_updated'); }); });
app.post('/change-password', checkLogin, (req, res) => { const { oldPassword, newPassword } = req.body; db.get("SELECT * FROM users WHERE username = ? AND password = ?", [req.session.user, oldPassword], (err, row) => { if (!row) return res.redirect(req.get('referer') + '?status=pwd_error'); db.run("UPDATE users SET password = ? WHERE username = ?", [newPassword, req.session.user], () => { db.run("INSERT INTO notifications (user_name, message, type) VALUES (?, ?, ?)", [req.session.user, 'Mật khẩu của bạn đã được thay đổi thành công.', 'success']); res.redirect(req.get('referer') + '?status=pwd_success'); }); }); });
app.get('/delete-transaction/:id', checkLogin, (req, res) => { db.run("DELETE FROM borrows WHERE id = ?", [req.params.id], () => res.redirect(req.get('referer') + '?status=tx_deleted')); });
app.get('/remind/:id', checkLogin, (req, res) => { db.get("SELECT user_name, book_title FROM borrows WHERE id = ?", [req.params.id], (err, row) => { if (row) { db.run("UPDATE borrows SET is_reminded = 1 WHERE id = ?", [req.params.id], () => { db.run("INSERT INTO notifications (user_name, message, type) VALUES (?, ?, ?)", [row.user_name, `[QUAN TRỌNG] Vui lòng hoàn trả ấn phẩm "${row.book_title}" trong thời gian sớm nhất để tránh vi phạm nội quy!`, 'warning'], () => { res.redirect('/transactions?status=reminded'); }); }); } else res.redirect('/transactions'); }); });

// ĐÃ SỬA BUG CỘNG DỒN KHO THIẾU SỐ LƯỢNG
app.get('/return/:id', checkLogin, (req, res) => { 
    db.get("SELECT book_title, user_name, quantity FROM borrows WHERE id = ?", [req.params.id], (err, row) => { 
        if (row) { 
            // CỘNG TRẢ LẠI ĐÚNG SỐ LƯỢNG ĐÃ MƯỢN (THAY VÌ CỘNG +1 NHƯ CŨ)
            db.run("UPDATE books SET quantity = quantity + ? WHERE title = ?", [row.quantity, row.book_title], () => { 
                db.run("UPDATE borrows SET status = 'returned', is_reminded = 0 WHERE id = ?", [req.params.id], () => { 
                    db.run("INSERT INTO notifications (user_name, message, type) VALUES (?, ?, ?)", [row.user_name, `Thư viện đã nhận lại ${row.quantity} cuốn "${row.book_title}". Cảm ơn bạn!`, 'success']); 
                    res.redirect(req.get('referer') + '?status=returned'); 
                }); 
            }); 
        } else res.redirect(req.get('referer')); 
    }); 
});

// ĐÃ SỬA: LƯU THÊM SỐ LƯỢNG VÀO DATABASE KHI MƯỢN (THAY VÌ LƯU MỖI TÊN)
app.post('/borrow/:id', checkLogin, (req, res) => { const { borrowDate, dueDate, quantity } = req.body; const qty = parseInt(quantity) || 1; db.get("SELECT * FROM users WHERE username = ?", [req.session.user], (err, user) => { db.get("SELECT * FROM books WHERE id = ?", [req.params.id], (err, book) => { if (!book || book.quantity < qty) return res.redirect('/?status=out_of_stock'); db.run("INSERT INTO borrows (book_title, user_name, category, borrow_date, due_date, status, quantity) VALUES (?, ?, ?, ?, ?, 'borrowing', ?)", [book.title, user.username, book.category, borrowDate, dueDate, qty], () => { db.run("UPDATE books SET quantity = quantity - ? WHERE id = ?", [qty, req.params.id], () => { db.run("INSERT INTO notifications (user_name, message, type) VALUES (?, ?, ?)", [req.session.user, `Bạn đã đăng ký mượn ${qty} cuốn "${book.title}". Vui lòng đến quầy để nhận sách.`, 'success']); res.redirect('/?status=borrowed'); }); }); }); }); });
app.get('/extend/:id', checkLogin, (req, res) => { db.get("SELECT * FROM borrows WHERE id = ? AND user_name = ?", [req.params.id, req.session.user], (err, row) => { if (row && row.is_extended === 0 && row.status !== 'returned') { const newDueDate = new Date(row.due_date); newDueDate.setDate(newDueDate.getDate() + 7); db.run("UPDATE borrows SET due_date = ?, is_extended = 1, is_reminded = 0 WHERE id = ?", [newDueDate.toISOString(), req.params.id], () => { db.run("INSERT INTO notifications (user_name, message, type) VALUES (?, ?, ?)", [req.session.user, `Bạn đã gia hạn thành công cuốn "${row.book_title}" thêm 7 ngày. Hạn trả mới: ${newDueDate.toLocaleDateString('vi-VN')}`, 'success']); let referer = req.get('referer') || '/my-books'; if(referer.includes('?')) referer = referer.split('?')[0]; res.redirect(referer + '?status=extended'); }); } else { let referer = req.get('referer') || '/my-books'; if(referer.includes('?')) referer = referer.split('?')[0]; res.redirect(referer + '?status=extend_failed'); } }); });
app.post('/api/cart/add', checkLogin, (req, res) => { if (!req.session.cart) req.session.cart = []; const exists = req.session.cart.find(item => item.id === req.body.id); if (exists) return res.json({ success: false, msg: 'Sách này đã có trong Tủ sách chờ mượn của bạn!' }); req.session.cart.push(req.body); db.run("UPDATE users SET cart = ? WHERE username = ?", [JSON.stringify(req.session.cart), req.session.user], () => { res.json({ success: true, cartCount: req.session.cart.length }); }); });
app.get('/cart/remove/:id', checkLogin, (req, res) => { if (req.session.cart) { req.session.cart = req.session.cart.filter(item => item.id !== req.params.id); db.run("UPDATE users SET cart = ? WHERE username = ?", [JSON.stringify(req.session.cart), req.session.user], () => { res.redirect('/cart'); }); } else { res.redirect('/cart'); } });
app.get('/cart', checkLogin, (req, res) => { db.get("SELECT * FROM users WHERE username = ?", [req.session.user], (err, userInfo) => { db.all("SELECT id, book_title, is_extended FROM borrows WHERE user_name = ? AND is_reminded = 1 AND status != 'returned'", [req.session.user], (err, reminders) => { res.render('cart', { user: userInfo, cart: req.session.cart || [], reminders: reminders || [] }); }); }); });

// ĐÃ SỬA: LƯU SỐ LƯỢNG VÀ CHỈ THANH TOÁN CÁC SÁCH ĐƯỢC TICK CHỌN
app.post('/checkout', checkLogin, (req, res) => { 
    const cart = req.session.cart || []; 
    if (cart.length === 0) return res.redirect('/cart?status=empty'); 

    // Lấy danh sách ID các cuốn sách người dùng đã tick chọn từ form
    let selectedIds = req.body.selectedIds;
    if (!selectedIds) return res.redirect('/cart?status=empty');
    if (typeof selectedIds === 'string') selectedIds = selectedIds.split(','); // Tách chuỗi thành mảng ID

    // Phân loại: Sách mang đi mượn và Sách giữ lại trong giỏ
    const itemsToCheckout = cart.filter(item => selectedIds.includes(item.id.toString()));
    const remainingCart = cart.filter(item => !selectedIds.includes(item.id.toString()));

    if (itemsToCheckout.length === 0) return res.redirect('/cart?status=empty');

    db.get("SELECT * FROM users WHERE username = ?", [req.session.user], (err, user) => { 
        const processCheckout = (index) => { 
            if (index >= itemsToCheckout.length) { 
                // Cập nhật lại giỏ hàng (chỉ giữ lại những cuốn chưa mượn)
                req.session.cart = remainingCart; 
                db.run("UPDATE users SET cart = ? WHERE username = ?", [JSON.stringify(remainingCart), req.session.user], () => { 
                    db.run("INSERT INTO notifications (user_name, message, type) VALUES (?, ?, ?)", [req.session.user, `Bạn đã đăng ký mượn thành công ${itemsToCheckout.length} tựa sách.`, 'success']); 
                    return res.redirect('/my-books?status=checkout_success'); 
                }); 
                return; 
            } 
            const item = itemsToCheckout[index]; 
            db.get("SELECT * FROM books WHERE id = ?", [item.id], (err, book) => { 
                if (book && book.quantity >= item.qty) { 
                    let bDate = new Date(item.bDate); 
                    let dDate = new Date(bDate); dDate.setDate(bDate.getDate() + 14); 
                    db.run("INSERT INTO borrows (book_title, user_name, category, borrow_date, due_date, status, quantity) VALUES (?, ?, ?, ?, ?, 'borrowing', ?)", [book.title, user.username, book.category, item.bDate, dDate.toISOString(), item.qty], () => { 
                        db.run("UPDATE books SET quantity = quantity - ? WHERE id = ?", [item.qty, book.id], () => { 
                            processCheckout(index + 1); 
                        }); 
                    }); 
                } else { 
                    processCheckout(index + 1); 
                } 
            }); 
        }; 
        processCheckout(0); 
    }); 
});

app.get('/my-books', checkLogin, (req, res) => { db.get("SELECT * FROM users WHERE username = ?", [req.session.user], (err, userInfo) => { db.all("SELECT * FROM borrows WHERE user_name = ? ORDER BY id DESC", [req.session.user], (err, history) => { db.all("SELECT id, book_title, is_extended FROM borrows WHERE user_name = ? AND is_reminded = 1 AND status != 'returned'", [req.session.user], (err, reminders) => { res.render('my-books', { user: userInfo, history: history || [], reminders: reminders || [] }); }); }); }); });
app.get('/api/notifications', checkLogin, (req, res) => { db.all("SELECT * FROM notifications WHERE user_name = ? ORDER BY id DESC LIMIT 15", [req.session.user], (err, rows) => { res.json(rows || []); }); });
app.post('/api/notifications/read', checkLogin, (req, res) => { db.run("UPDATE notifications SET is_read = 1 WHERE user_name = ?", [req.session.user], () => { res.json({ success: true }); }); });
// ==========================================
// TÍNH NĂNG MỚI: XÓA LỊCH SỬ GIAO DỊCH 
// ==========================================
app.post('/transactions/delete/:id', checkLogin, (req, res) => {
    // 1. Bảo vệ lớp trong: Chỉ Admin mới được quyền xóa
    if (req.session.role !== 'admin') {
        return res.status(403).send("Hành động bị từ chối! Bạn không phải là Admin.");
    }
    
    // 2. Lấy ID của giao dịch cần xóa
    const transId = req.params.id;
    
    // 3. Thi hành lệnh xóa trong Database
    db.run("DELETE FROM borrows WHERE id = ?", [transId], (err) => {
        if (err) {
            console.error("Lỗi khi xóa giao dịch:", err);
            return res.redirect('/transactions?status=error');
        }
        
        // 4. Xóa xong thì quay lại trang Mượn/Trả
        res.redirect('/transactions?status=deleted');
    });
});
// ==========================================
// ==========================================
// TRANG TỔNG QUAN (DASHBOARD) DÀNH CHO ADMIN
// ==========================================
// ==========================================
// TRANG TỔNG QUAN (DASHBOARD) DÀNH CHO ADMIN
// ==========================================
app.get('/dashboard', checkLogin, (req, res) => {
    if (req.session.role !== 'admin') return res.redirect('/');
    
    // 1. Lấy tổng quan Sách
    db.get("SELECT COUNT(*) as tBooks FROM books", (err, books) => {
        // 2. ĐÃ FIX: Lấy tổng quan Danh Mục (Thay vì đếm số lượng bản in)
        db.get("SELECT COUNT(*) as tCats FROM categories", (err, cats) => {
            // 3. Lấy tổng quan Người dùng
            db.get("SELECT COUNT(*) as tUsers FROM users WHERE role = 'user'", (err, users) => {
                // 4. Lấy toàn bộ giao dịch để vẽ Biểu đồ
                db.all("SELECT * FROM borrows", (err, allBorrows) => {
                    // 5. Lấy Top 5 tựa sách mượn nhiều nhất
                    db.all("SELECT book_title, COUNT(id) as borrow_count FROM borrows GROUP BY book_title ORDER BY borrow_count DESC LIMIT 5", (err, topBooks) => {
                        db.get("SELECT * FROM users WHERE username = ?", [req.session.user], (err, userInfo) => {
                            
                            const now = new Date();
                            let borrowing = 0, returned = 0, overdue = 0;
                            (allBorrows || []).forEach(tx => {
                                if (tx.status === 'returned') { returned++; }
                                else {
                                    const due = new Date(tx.due_date);
                                    if (!isNaN(due) && due < now) overdue++;
                                    else borrowing++;
                                }
                            });

                            res.render('dashboard', { 
                                user: userInfo, 
                                role: req.session.role,
                                stats: { 
                                    titles: books ? books.tBooks : 0, 
                                    categories: cats ? cats.tCats : 0, // Dữ liệu danh mục mới
                                    users: users ? users.tUsers : 0, 
                                    activeBorrows: borrowing + overdue 
                                },
                                chartData: { borrowing, returned, overdue },
                                topBooks: topBooks || []
                            });
                        });
                    });
                });
            });
        });
    });
});
app.listen(port, () => console.log(`Hệ thống chạy tại http://localhost:${port}`));