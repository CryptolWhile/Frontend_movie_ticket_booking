// Interface cho suất chiếu
export interface Showtime {
  id: string
  movieId: number
  date: string // Format: YYYY-MM-DD
  time: string // Format: HH:MM
  room: string // Phòng chiếu (A1, A2, B1, B2)
  availableSeats: number
  branch: "HCM" | "HN" // Chi nhánh rạp
}

// Dữ liệu các ngày trong tuần
export const weekDays = [
  { id: "mon", label: "Thứ 2", date: "2025-02-10" },
  { id: "tue", label: "Thứ 3", date: "2025-02-11" },
  { id: "wed", label: "Thứ 4", date: "2025-02-12" },
  { id: "thu", label: "Thứ 5", date: "2025-02-13" },
  { id: "fri", label: "Thứ 6", date: "2025-02-14" },
  { id: "sat", label: "Thứ 7", date: "2025-02-15" },
  { id: "sun", label: "Chủ nhật", date: "2025-02-16" },
]

//  Tạo dữ liệu đa dạng cho mỗi ngày với các phim khác nhau
export const showtimes: Showtime[] = [
  // ==== Thứ 2 (2025-02-10) - Phim: 1, 2, 3, 4, 5 ====
  { id: "ST0001", movieId: 1, date: "2025-02-10", time: "09:00", room: "A1", availableSeats: 25, branch: "HCM" },
  { id: "ST0002", movieId: 2, date: "2025-02-10", time: "11:00", room: "A2", availableSeats: 30, branch: "HCM" },
  { id: "ST0003", movieId: 3, date: "2025-02-10", time: "13:30", room: "B1", availableSeats: 20, branch: "HN" },
  { id: "ST0004", movieId: 4, date: "2025-02-10", time: "16:00", room: "B2", availableSeats: 18, branch: "HN" },
  { id: "ST0005", movieId: 5, date: "2025-02-10", time: "19:00", room: "A1", availableSeats: 22, branch: "HCM" },
  { id: "ST0006", movieId: 1, date: "2025-02-10", time: "14:00", room: "B1", availableSeats: 28, branch: "HN" },
  { id: "ST0007", movieId: 2, date: "2025-02-10", time: "16:30", room: "A1", availableSeats: 24, branch: "HCM" },
  { id: "ST0008", movieId: 3, date: "2025-02-10", time: "21:00", room: "B2", availableSeats: 19, branch: "HN" },

  // ==== Thứ 3 (2025-02-11) - Phim: 8, 7, 3, 2, 6 ====
  { id: "ST0009", movieId: 8, date: "2025-02-11", time: "10:00", room: "A1", availableSeats: 26, branch: "HCM" },
  { id: "ST0010", movieId: 7, date: "2025-02-11", time: "12:30", room: "A2", availableSeats: 29, branch: "HCM" },
  { id: "ST0011", movieId: 3, date: "2025-02-11", time: "15:00", room: "B1", availableSeats: 17, branch: "HN" },
  { id: "ST0012", movieId: 2, date: "2025-02-11", time: "17:30", room: "B2", availableSeats: 21, branch: "HN" },
  { id: "ST0013", movieId: 6, date: "2025-02-11", time: "20:00", room: "A1", availableSeats: 19, branch: "HCM" },
  { id: "ST0014", movieId: 8, date: "2025-02-11", time: "14:30", room: "B1", availableSeats: 32, branch: "HN" },
  { id: "ST0015", movieId: 7, date: "2025-02-11", time: "18:00", room: "A2", availableSeats: 27, branch: "HCM" },
  { id: "ST0016", movieId: 6, date: "2025-02-11", time: "21:30", room: "B2", availableSeats: 23, branch: "HN" },

  // ==== Thứ 4 (2025-02-12) - Phim: 1, 4, 5, 6, 7 ====
  { id: "ST0017", movieId: 1, date: "2025-02-12", time: "09:30", room: "A1", availableSeats: 31, branch: "HCM" },
  { id: "ST0018", movieId: 4, date: "2025-02-12", time: "11:45", room: "A2", availableSeats: 25, branch: "HCM" },
  { id: "ST0019", movieId: 5, date: "2025-02-12", time: "14:15", room: "B1", availableSeats: 22, branch: "HN" },
  { id: "ST0020", movieId: 6, date: "2025-02-12", time: "16:45", room: "B2", availableSeats: 20, branch: "HN" },
  { id: "ST0021", movieId: 7, date: "2025-02-12", time: "19:15", room: "A1", availableSeats: 28, branch: "HCM" },
  { id: "ST0022", movieId: 1, date: "2025-02-12", time: "13:00", room: "B2", availableSeats: 26, branch: "HN" },
  { id: "ST0023", movieId: 5, date: "2025-02-12", time: "21:00", room: "A2", availableSeats: 24, branch: "HCM" },

  // ==== Thứ 5 (2025-02-13) - Phim: 2, 3, 4, 8, 1 ====
  { id: "ST0024", movieId: 2, date: "2025-02-13", time: "10:15", room: "A1", availableSeats: 30, branch: "HCM" },
  { id: "ST0025", movieId: 3, date: "2025-02-13", time: "12:45", room: "A2", availableSeats: 27, branch: "HCM" },
  { id: "ST0026", movieId: 4, date: "2025-02-13", time: "15:15", room: "B1", availableSeats: 19, branch: "HN" },
  { id: "ST0027", movieId: 8, date: "2025-02-13", time: "17:45", room: "B2", availableSeats: 23, branch: "HN" },
  { id: "ST0028", movieId: 1, date: "2025-02-13", time: "20:15", room: "A1", availableSeats: 21, branch: "HCM" },
  { id: "ST0029", movieId: 2, date: "2025-02-13", time: "16:00", room: "A2", availableSeats: 33, branch: "HCM" },
  { id: "ST0030", movieId: 4, date: "2025-02-13", time: "21:30", room: "B1", availableSeats: 25, branch: "HN" },

  // ==== Thứ 6 (2025-02-14) - Valentine - Phim: 5, 6, 7, 2, 3 ====
  { id: "ST0031", movieId: 5, date: "2025-02-14", time: "09:45", room: "A1", availableSeats: 18, branch: "HCM" },
  { id: "ST0032", movieId: 6, date: "2025-02-14", time: "12:15", room: "A2", availableSeats: 22, branch: "HCM" },
  { id: "ST0033", movieId: 7, date: "2025-02-14", time: "14:45", room: "B1", availableSeats: 16, branch: "HN" },
  { id: "ST0034", movieId: 2, date: "2025-02-14", time: "17:15", room: "B2", availableSeats: 20, branch: "HN" },
  { id: "ST0035", movieId: 3, date: "2025-02-14", time: "19:45", room: "A1", availableSeats: 15, branch: "HCM" },
  { id: "ST0036", movieId: 5, date: "2025-02-14", time: "13:30", room: "B2", availableSeats: 24, branch: "HN" },
  { id: "ST0037", movieId: 7, date: "2025-02-14", time: "21:00", room: "A2", availableSeats: 19, branch: "HCM" },
  { id: "ST0038", movieId: 6, date: "2025-02-14", time: "20:30", room: "B1", availableSeats: 17, branch: "HN" },

  // ==== Thứ 7 (2025-02-15) - Phim: 1, 2, 4, 6, 8 ====
  { id: "ST0039", movieId: 1, date: "2025-02-15", time: "10:30", room: "A1", availableSeats: 29, branch: "HCM" },
  { id: "ST0040", movieId: 2, date: "2025-02-15", time: "13:00", room: "A2", availableSeats: 32, branch: "HCM" },
  { id: "ST0041", movieId: 4, date: "2025-02-15", time: "15:30", room: "B1", availableSeats: 26, branch: "HN" },
  { id: "ST0042", movieId: 6, date: "2025-02-15", time: "18:00", room: "B2", availableSeats: 21, branch: "HN" },
  { id: "ST0043", movieId: 8, date: "2025-02-15", time: "20:30", room: "A1", availableSeats: 24, branch: "HCM" },
  { id: "ST0044", movieId: 1, date: "2025-02-15", time: "14:00", room: "B2", availableSeats: 28, branch: "HN" },
  { id: "ST0045", movieId: 2, date: "2025-02-15", time: "16:30", room: "A2", availableSeats: 30, branch: "HCM" },
  { id: "ST0046", movieId: 8, date: "2025-02-15", time: "21:45", room: "B1", availableSeats: 22, branch: "HN" },

  // ==== Chủ nhật (2025-02-16) - Phim: 3, 5, 6, 7, 8 ====
  { id: "ST0047", movieId: 3, date: "2025-02-16", time: "11:00", room: "A1", availableSeats: 27, branch: "HCM" },
  { id: "ST0048", movieId: 5, date: "2025-02-16", time: "13:30", room: "A2", availableSeats: 31, branch: "HCM" },
  { id: "ST0049", movieId: 6, date: "2025-02-16", time: "16:00", room: "B1", availableSeats: 23, branch: "HN" },
  { id: "ST0050", movieId: 7, date: "2025-02-16", time: "18:30", room: "B2", availableSeats: 25, branch: "HN" },
  { id: "ST0051", movieId: 8, date: "2025-02-16", time: "21:00", room: "A1", availableSeats: 20, branch: "HCM" },
  { id: "ST0052", movieId: 3, date: "2025-02-16", time: "14:30", room: "B2", availableSeats: 29, branch: "HN" },
  { id: "ST0053", movieId: 5, date: "2025-02-16", time: "19:00", room: "A2", availableSeats: 26, branch: "HCM" },
  { id: "ST0054", movieId: 7, date: "2025-02-16", time: "22:00", room: "B1", availableSeats: 18, branch: "HN" },
]

export function getShowtimesByMovieId(movieId: number): Showtime[] {
  return showtimes.filter((showtime) => showtime.movieId === movieId)
}

export function getShowtimesByDate(date: string): Showtime[] {
  return showtimes.filter((showtime) => showtime.date === date)
}

export function getShowtimesByBranchAndDate(branch: "HCM" | "HN", date: string): Showtime[] {
  return showtimes.filter((showtime) => showtime.branch === branch && showtime.date === date)
}

export function getShowtimesByBranch(branch: "HCM" | "HN"): Showtime[] {
  return showtimes.filter((showtime) => showtime.branch === branch)
}
