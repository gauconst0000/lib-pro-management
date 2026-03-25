const sqlite3 = require('sqlite3').verbose();
const db = new sqlite3.Database('./database.db');

// DANH SÁCH 20 CUỐN SÁCH HOÀN TOÀN MỚI (Đã né 39 cuốn trong kho của bạn)
const extraBooks = [
    // --- Văn học Việt Nam ---
    { title: 'Truyện Kiều', author: 'Nguyễn Du', category: 'Văn học Việt Nam', quantity: 25, min_age: 12, cover_image: 'https://salt.tikicdn.com/cache/750x750/ts/product/ea/fc/55/e3a8f5c9429ba690bb353c7c25fc4902.jpg', description: 'Kiệt tác văn học chữ Nôm vĩ đại nhất của Việt Nam, kể về cuộc đời chìm nổi của Thúy Kiều.' },
    { title: 'Bỉ Vỏ', author: 'Nguyên Hồng', category: 'Văn học Việt Nam', quantity: 15, min_age: 16, cover_image: 'https://salt.tikicdn.com/cache/750x750/ts/product/9e/75/eb/454562095cc1a1a6ddb000f6834d8ee5.jpg', description: 'Bức tranh xã hội chân thực về tầng lớp dưới đáy xã hội Việt Nam thời Pháp thuộc.' },
    { title: 'Cho Tôi Xin Một Vé Đi Tuổi Thơ', author: 'Nguyễn Nhật Ánh', category: 'Văn học Việt Nam', quantity: 30, min_age: 8, cover_image: 'https://salt.tikicdn.com/cache/750x750/ts/product/0a/ca/b9/7d7a18bb720d2cb2ce85c57fc9d37537.jpg', description: 'Chuyến tàu đưa người đọc trở về những năm tháng tuổi thơ hồn nhiên, trong trẻo và đầy ắp tiếng cười.' },
    { title: 'Cánh Đồng Bất Tận', author: 'Nguyễn Ngọc Tư', category: 'Văn học Việt Nam', quantity: 20, min_age: 16, cover_image: 'https://salt.tikicdn.com/cache/750x750/ts/product/2e/dc/ea/3fcc75cddb5e3cb2eef9e7c3ea7eb1f0.jpg', description: 'Câu chuyện đầy ám ảnh và day dứt về cuộc đời trôi nổi của những con người miền Tây sông nước.' },
    
    // --- Văn học Nước Ngoài ---
    { title: 'Suối Nguồn (The Fountainhead)', author: 'Ayn Rand', category: 'Văn học nước ngoài', quantity: 18, min_age: 16, cover_image: 'https://salt.tikicdn.com/cache/750x750/ts/product/6e/0f/20/66a98d36eb8b1e42721868a8bc5a0e05.jpg', description: 'Bản hùng ca về chủ nghĩa cá nhân và sự kiên định bảo vệ lý tưởng sáng tạo nghệ thuật.' },
    { title: 'Trăm Năm Cô Đơn', author: 'Gabriel García Márquez', category: 'Văn học nước ngoài', quantity: 15, min_age: 16, cover_image: 'https://salt.tikicdn.com/cache/750x750/ts/product/45/3b/fc/aa81d0a534b45706ae1eee1e344e80d9.jpg', description: 'Kiệt tác của chủ nghĩa hiện thực huyền ảo, kể về 7 thế hệ của dòng họ Buendía.' },
    { title: 'Tội Ác Và Hình Phạt', author: 'Fyodor Dostoevsky', category: 'Văn học nước ngoài', quantity: 12, min_age: 16, cover_image: 'https://covers.openlibrary.org/b/isbn/9780140449136-L.jpg', description: 'Tiểu thuyết tâm lý đỉnh cao phân tích sự giằng xé nội tâm của một kẻ sát nhân.' },
    { title: 'Hai Số Phận', author: 'Jeffrey Archer', category: 'Văn học nước ngoài', quantity: 20, min_age: 15, cover_image: 'https://salt.tikicdn.com/cache/750x750/ts/product/7d/51/db/5856c9a3b022d420ed67776472ff2788.jpg', description: 'Câu chuyện cuốn hút về hai người đàn ông sinh cùng ngày, cùng tháng nhưng có số phận trái ngược.' },

    // --- Kỹ năng sống & Phát triển bản thân ---
    { title: 'Sức Mạnh Của Thói Quen', author: 'Charles Duhigg', category: 'Phát triển bản thân', quantity: 35, min_age: 12, cover_image: 'https://salt.tikicdn.com/cache/750x750/ts/product/91/97/99/3a8c62c2f78eb9ee0e6afc596efbc61f.jpg', description: 'Giải mã cơ chế hình thành thói quen và cách chúng kiểm soát cuộc sống của chúng ta.' },
    { title: 'Lối Sống Tối Giản Của Người Nhật', author: 'Sasaki Fumio', category: 'Kỹ năng sống', quantity: 22, min_age: 12, cover_image: 'https://salt.tikicdn.com/cache/750x750/ts/product/e5/2b/28/e1bb17c7ce37bd84ca07d8abf105bb5f.jpg', description: 'Học cách vứt bỏ những thứ không cần thiết để tìm lại sự bình yên trong tâm hồn.' },
    { title: 'Đánh Thức Con Người Phi Thường Trong Bạn', author: 'Anthony Robbins', category: 'Phát triển bản thân', quantity: 15, min_age: 15, cover_image: 'https://covers.openlibrary.org/b/isbn/9780671791544-L.jpg', description: 'Khám phá sức mạnh tiềm ẩn bên trong và làm chủ vận mệnh, cảm xúc, tài chính.' },
    { title: 'Nghĩ Giàu Làm Giàu', author: 'Napoleon Hill', category: 'Phát triển bản thân', quantity: 40, min_age: 15, cover_image: 'https://covers.openlibrary.org/b/isbn/9781585424337-L.jpg', description: 'Một trong những cuốn sách kinh điển nhất mọi thời đại về tư duy làm giàu và thành công.' },

    // --- Kinh Tế / Tài Chính / Khoa học ---
    { title: 'Tâm Lý Học Tội Phạm', author: 'Stanton E. Samenow', category: 'Khoa học / Công nghệ', quantity: 10, min_age: 16, cover_image: 'https://salt.tikicdn.com/cache/750x750/ts/product/18/84/01/f97c45c26b528e752cc5c68f272a281e.jpg', description: 'Khám phá những ngóc ngách đen tối nhất trong tâm trí của những kẻ tội phạm.' },
    { title: 'Sự Suy Tàn Và Sụp Đổ Của Đế Chế La Mã', author: 'Edward Gibbon', category: 'Kinh tế / Tài chính', quantity: 8, min_age: 16, cover_image: 'https://covers.openlibrary.org/b/isbn/9780140433937-L.jpg', description: 'Tác phẩm sử học phân tích nguyên nhân diệt vong của một đế chế vĩ đại.' },

    // --- IT / Lập Trình ---
    { title: 'Đừng Bắt Tôi Tư Duy (Don\'t Make Me Think)', author: 'Steve Krug', category: 'IT / Lập trình', quantity: 18, min_age: 15, cover_image: 'https://covers.openlibrary.org/b/isbn/9780321965516-L.jpg', description: 'Cuốn kinh thánh dành cho các nhà thiết kế Web UI/UX và phát triển sản phẩm.' },
    { title: 'Clean Architecture', author: 'Robert C. Martin', category: 'IT / Lập trình', quantity: 14, min_age: 15, cover_image: 'https://covers.openlibrary.org/b/isbn/9780134494166-L.jpg', description: 'Cẩm nang xây dựng kiến trúc phần mềm sạch, dễ bảo trì dành cho kỹ sư phần mềm.' },
    { title: 'Grokking Algorithms', author: 'Aditya Bhargava', category: 'IT / Lập trình', quantity: 20, min_age: 12, cover_image: 'https://covers.openlibrary.org/b/isbn/9781617292231-L.jpg', description: 'Học thuật toán qua hình ảnh minh họa sinh động, loại bỏ sự khô khan của toán học.' },

    // --- Truyện Tranh / Manga ---
    { title: 'Naruto - Tập 1', author: 'Masashi Kishimoto', category: 'Truyện tranh / Manga', quantity: 45, min_age: 8, cover_image: 'https://covers.openlibrary.org/b/isbn/9781569319000-L.jpg', description: 'Hành trình nỗ lực vươn lên để được công nhận và trở thành Hokage của Naruto.' },
    { title: 'Attack on Titan - Tập 1', author: 'Hajime Isayama', category: 'Truyện tranh / Manga', quantity: 25, min_age: 15, cover_image: 'https://covers.openlibrary.org/b/isbn/9781612620244-L.jpg', description: 'Cuộc chiến sinh tồn khốc liệt của nhân loại đằng sau bức tường.' },
    { title: 'Dragon Ball - Tập 1', author: 'Akira Toriyama', category: 'Truyện tranh / Manga', quantity: 30, min_age: 8, cover_image: 'https://covers.openlibrary.org/b/isbn/9781569319208-L.jpg', description: 'Cuộc phiêu lưu tìm kiếm 7 viên ngọc rồng của cậu bé Goku với sức mạnh phi thường.' }
];

db.serialize(() => {
    console.log('🔍 Đang kiểm tra Database để tránh trùng lặp...');
    let addedCount = 0;
    let skippedCount = 0;
    let processed = 0;

    extraBooks.forEach(b => {
        // Truy vấn xem tên sách đã tồn tại chưa (không phân biệt hoa/thường)
        db.get("SELECT id FROM books WHERE LOWER(title) = LOWER(?)", [b.title], (err, row) => {
            if (!row) {
                // Nếu CHƯA CÓ thì mới Insert
                db.run("INSERT INTO books (title, author, category, quantity, cover_image, description, min_age) VALUES (?, ?, ?, ?, ?, ?, ?)", 
                [b.title, b.author, b.category, b.quantity, b.cover_image, b.description, b.min_age], () => {
                    addedCount++;
                    checkDone();
                });
            } else {
                // Nếu CÓ RỒI thì Bỏ qua
                skippedCount++;
                checkDone();
            }
        });
    });

    function checkDone() {
        processed++;
        if (processed === extraBooks.length) {
            console.log(`✅ Hoàn tất! Đã thêm mới ${addedCount} cuốn sách.`);
            if (skippedCount > 0) {
                console.log(`⚠️ Đã tự động bỏ qua ${skippedCount} cuốn vì phát hiện trùng lặp tên sách trong kho!`);
            }
            db.close();
        }
    }
});