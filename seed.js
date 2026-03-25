const sqlite3 = require('sqlite3').verbose();
const db = new sqlite3.Database('./database.db');

const books = [
    ["Dế Mèn Phiêu Lưu Ký", "Tô Hoài", "Văn học Việt Nam", 15, "Tác phẩm kinh điển về chú Dế Mèn.", 0],
    ["Đắc Nhân Tâm", "Dale Carnegie", "Phát triển bản thân", 20, "Cuốn sách thay đổi cuộc đời hàng triệu người.", 0],
    ["Clean Code", "Robert C. Martin", "IT / Lập trình", 5, "Cẩm nang viết mã sạch cho lập trình viên.", 18],
    ["Doraemon Tập 1", "Fujiko F. Fujio", "Truyện tranh / Manga", 50, "Chú mèo máy đến từ tương lai.", 0],
    ["Sapiens: Lược Sử Loài Người", "Yuval Noah Harari", "Khoa học / Công nghệ", 10, "Lịch sử tiến hóa của nhân loại.", 16],
    ["Cha Giàu Cha Nghèo", "Robert Kiyosaki", "Kinh tế / Tài chính", 12, "Bài học về tư duy tài chính.", 0],
    ["Tôi Thấy Hoa Vàng Trên Cỏ Xanh", "Nguyễn Nhật Ánh", "Văn học Việt Nam", 8, "Câu chuyện tuổi thơ đầy cảm xúc.", 0],
    ["Nhà Giả Kim", "Paulo Coelho", "Văn học nước ngoài", 25, "Hành trình theo đuổi vận mệnh.", 0],
    ["Mắt Biếc", "Nguyễn Nhật Ánh", "Văn học Việt Nam", 7, "Mối tình si của Ngạn dành cho Hà Lan.", 0],
    ["JavaScript: The Good Parts", "Douglas Crockford", "IT / Lập trình", 4, "Tập trung vào những phần tinh túy nhất của JS.", 18],
    ["Naruto Tập 72", "Masashi Kishimoto", "Truyện tranh / Manga", 30, "Kết thúc hành trình của Nhẫn giả tài năng.", 0],
    ["Thinking, Fast and Slow", "Daniel Kahneman", "Kinh tế / Tài chính", 6, "Phân tích về hai hệ thống tư duy.", 16],
    ["Vũ Trụ", "Carl Sagan", "Khoa học / Công nghệ", 9, "Khám phá sự kỳ diệu của không gian.", 0],
    ["Code Complete", "Steve McConnell", "IT / Lập trình", 3, "Hướng dẫn toàn diện về xây dựng phần mềm.", 18],
    ["One Piece Tập 100", "Eiichiro Oda", "Truyện tranh / Manga", 100, "Kỷ lục doanh số toàn cầu.", 0],
    ["Hạt Giống Tâm Hồn", "Nhiều tác giả", "Kỹ năng sống", 40, "Những câu chuyện nuôi dưỡng tâm hồn.", 0],
    ["7 Thói Quen Để Thành Đạt", "Stephen Covey", "Phát triển bản thân", 14, "Cải thiện bản thân hiệu quả.", 0],
    ["Số Đỏ", "Vũ Trọng Phụng", "Văn học Việt Nam", 11, "Vở kịch trào phúng về xã hội xưa.", 16],
    ["Chiến Tranh Và Hòa Bình", "Leo Tolstoy", "Văn học nước ngoài", 5, "Tác phẩm vĩ đại của văn học Nga.", 0],
    ["Lược Sử Thời Gian", "Stephen Hawking", "Khoa học / Công nghệ", 13, "Giải mã những bí ẩn của vũ trụ.", 0]
];

db.serialize(() => {
    const stmt = db.prepare(`INSERT INTO books (title, author, category, quantity, description, min_age) VALUES (?, ?, ?, ?, ?, ?)`);
    
    books.forEach(book => {
        stmt.run(book);
    });
    
    stmt.finalize();
    console.log("--- THÀNH CÔNG: Đã thêm 20 đầu sách vào kho! ---");
});

db.close();