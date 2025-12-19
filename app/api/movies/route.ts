// app/api/movies/route.ts
import { NextResponse } from 'next/server';
import mysql from 'mysql2/promise';

// Cấu hình kết nối (Sửa lại password của bạn nếu khác)
const dbConfig = {
  host: 'localhost',
  user: 'root',
  password: 'khanhphong312', // Password bạn đã cung cấp trong các đoạn code trước
  database: 'cinemax',
};

export async function GET() {
  let connection;
  try {
    connection = await mysql.createConnection(dbConfig);

    // Câu lệnh SQL:
    // 1. Lấy phim đang chiếu
    // 2. JOIN với bảng thể loại để lấy danh sách thể loại (GROUP_CONCAT)
    // 3. JOIN với bảng lịch chiếu để lấy các suất chiếu trong ngày (GROUP_CONCAT)
    const [rows] = await connection.execute(`
      SELECT 
        p.movie_id, 
        p.title, 
        p.poster, 
        p.rating, 
        p.duration, 
        p.description,
        GROUP_CONCAT(DISTINCT tl.name SEPARATOR ', ') as genres,
        GROUP_CONCAT(DISTINCT DATE_FORMAT(lc.start_time, '%H:%i') ORDER BY lc.start_time SEPARATOR ', ') as showtimes
      FROM phim p
      LEFT JOIN phim_the_loai ptl ON p.movie_id = ptl.movie_id
      LEFT JOIN the_loai tl ON ptl.genre_id = tl.genre_id
      LEFT JOIN lich_chieu lc ON p.movie_id = lc.movie_id AND lc.show_date = CURDATE() -- Lấy lịch chiếu hôm nay
      WHERE p.status = 'đang chiếu'
      GROUP BY p.movie_id
    `);

    // Format lại dữ liệu cho đúng kiểu Frontend cần
    const movies = (rows as any[]).map((row) => ({
      id: row.movie_id,
      title: row.title,
      image: row.poster, // Poster lưu trong DB dạng "/Poster/..."
      rating: Number(row.rating),
      genre: row.genres ? row.genres.split(', ') : [], // Chuyển chuỗi "Hành động, Hài" thành mảng
      duration: row.duration,
      description: row.description,
      showtimes: row.showtimes ? row.showtimes.split(', ') : [] // Chuyển chuỗi giờ thành mảng
    }));

    return NextResponse.json(movies);

  } catch (error) {
    console.error('Database Error:', error);
    return NextResponse.json({ error: 'Lỗi kết nối CSDL' }, { status: 500 });
  } finally {
    if (connection) await connection.end();
  }
}