# 1. Mượn một hệ điều hành Linux siêu nhẹ có cài sẵn Node.js
FROM node:18-alpine

# 2. Tạo một thư mục tên là /app bên trong Docker để làm việc
WORKDIR /app

# 3. Copy bản thiết kế thư viện vào trước và cài đặt (giúp build nhanh hơn)
COPY package*.json ./
RUN npm install

# 4. Copy toàn bộ mã nguồn EJS, CSS, JS, Database của bạn vào /app
COPY . .

# 5. Khai báo cho Docker biết web này sẽ chạy ở cổng 3000
EXPOSE 3000

# 6. Thần chú khởi động server khi Docker chạy
CMD ["node", "app.js"]