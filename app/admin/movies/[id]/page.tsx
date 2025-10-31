"use client"

import { use } from "react"
import { Button } from "@/components/ui/button"
import { ArrowLeft, Calendar, DollarSign } from "lucide-react"
import { movies } from "@/lib/movies-data"
import { getShowtimesByMovieId } from "@/lib/showtimes-data"
import { getBookedSeats, getAvailableSeatsCount } from "@/lib/seat-bookings-data"
import { ROOM_TYPE_INFO } from "@/lib/seat-map-utils" // Import ROOM_TYPE_INFO from the correct file
import Link from "next/link"
import { useRouter } from "next/navigation"

export default function MovieRevenueDetailsPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params)
  const movieId = Number.parseInt(id)
  const movie = movies.find((m) => m.id === movieId)
  const movieShowtimes = getShowtimesByMovieId(movieId)
  const router = useRouter() // Declare the router variable

  if (!movie) {
    return (
      <div className="p-8">
        <div className="text-center">
          <h1 className="text-2xl font-bold mb-4">Không tìm thấy phim</h1>
          <Button asChild>
            <Link href="/admin/movies">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Quay lại
            </Link>
          </Button>
        </div>
      </div>
    )
  }

  // Calculate total revenue and statistics
  const revenueData = movieShowtimes.map((showtime) => {
    const bookedSeats = getBookedSeats(showtime.id)
    const revenue = bookedSeats.length * 100000 // 100,000 VNĐ per ticket
    const roomInfo = ROOM_TYPE_INFO[showtime.roomType]
    const totalSeats = roomInfo?.totalSeats || 40

    return {
      showtime,
      bookedSeats: bookedSeats.length,
      totalSeats,
      occupancyRate: Math.round((bookedSeats.length / totalSeats) * 100),
      revenue,
    }
  })

  const totalRevenue = revenueData.reduce((sum, item) => sum + item.revenue, 0)
  const totalTickets = revenueData.reduce((sum, item) => sum + item.bookedSeats, 0)
  const avgOccupancy =
    movieShowtimes.length > 0
      ? Math.round(revenueData.reduce((sum, item) => sum + item.occupancyRate, 0) / revenueData.length)
      : 0

  return (
    <div className="p-8">
      {/* Header */}
      <div className="mb-8">
        <Button variant="ghost" asChild className="mb-4">
          <Link href="/admin/movies">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Quay lại danh sách
          </Link>
        </Button>
        <h1 className="text-3xl font-bold tracking-tight mb-2">Chi tiết doanh thu - {movie.title}</h1>
        <p className="text-muted-foreground">Tổng quan doanh thu bán vé của phim</p>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <div className="border border-border/50 rounded-lg p-6 bg-card/50 backdrop-blur-sm">
          <div className="flex items-center justify-between mb-4">
            <span className="text-sm text-muted-foreground">Tổng doanh thu</span>
            <DollarSign className="h-4 w-4 text-primary" />
          </div>
          <p className="text-2xl font-bold">{totalRevenue.toLocaleString("vi-VN")} VNĐ</p>
        </div>

        <div className="border border-border/50 rounded-lg p-6 bg-card/50 backdrop-blur-sm">
          <div className="flex items-center justify-between mb-4">
            <span className="text-sm text-muted-foreground">Tổng vé bán</span>
            <Calendar className="h-4 w-4 text-primary" />
          </div>
          <p className="text-2xl font-bold">{totalTickets}</p>
          <p className="text-xs text-muted-foreground mt-1">vé</p>
        </div>

        <div className="border border-border/50 rounded-lg p-6 bg-card/50 backdrop-blur-sm">
          <span className="text-sm text-muted-foreground">Tổng suất chiếu</span>
          <p className="text-2xl font-bold">{movieShowtimes.length}</p>
          <p className="text-xs text-muted-foreground mt-1">lần</p>
        </div>

        <div className="border border-border/50 rounded-lg p-6 bg-card/50 backdrop-blur-sm">
          <span className="text-sm text-muted-foreground">Tỷ lệ bán trung bình</span>
          <p className="text-2xl font-bold">{avgOccupancy}%</p>
          <p className="text-xs text-muted-foreground mt-1">ghế/suất</p>
        </div>
      </div>

      {/* Movie Info */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
        <div className="lg:col-span-1">
          <div className="border border-border/50 rounded-lg p-6 bg-card/50 backdrop-blur-sm">
            <img
              src={movie.image || "/placeholder.svg"}
              alt={movie.title}
              className="w-full aspect-[2/3] object-cover rounded-lg mb-4"
            />
            <h2 className="text-xl font-bold mb-2">{movie.title}</h2>
            <div className="space-y-2 text-sm">
              <p className="text-muted-foreground">Thời lượng: {movie.duration}</p>
              <p className="text-muted-foreground">Đánh giá: {movie.rating}/10</p>
              <p className="text-muted-foreground">Trạng thái: {movie.isNowShowing ? "Đang chiếu" : "Sắp chiếu"}</p>
            </div>
          </div>
        </div>

        {/* Showtimes List */}
        <div className="lg:col-span-2">
          <div className="border border-border/50 rounded-lg p-6 bg-card/50 backdrop-blur-sm">
            <h3 className="text-xl font-semibold mb-4">Chi tiết suất chiếu</h3>

            <div className="space-y-4">
              {revenueData.length > 0 ? (
                revenueData.map((item, idx) => {
                  const remainingSeats = getAvailableSeatsCount(item.showtime.id, item.totalSeats)
                  return (
                    <div
                      key={item.showtime.id}
                      className="border border-border/20 rounded-lg p-4 hover:bg-muted/20 transition-colors cursor-pointer"
                      onClick={() => router.push(`/admin/showtimes/${item.showtime.id}`)}
                      title="Nhấp để xem chi tiết suất chiếu"
                    >
                      <div className="flex items-start justify-between mb-2">
                        <div className="flex-1">
                          <p className="font-semibold">
                            {new Date(item.showtime.date).toLocaleDateString("vi-VN")} - {item.showtime.time}
                          </p>
                          <p className="text-sm text-muted-foreground">
                            Phòng {item.showtime.room} ({item.showtime.roomType}) - {item.showtime.branch}
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="font-semibold text-lg">{item.revenue.toLocaleString("vi-VN")} VNĐ</p>
                          <p className="text-sm text-muted-foreground">
                            {item.bookedSeats}/{item.totalSeats} ghế
                          </p>
                        </div>
                      </div>

                      {/* Occupancy Bar */}
                      <div className="flex items-center gap-2">
                        <div className="flex-1 h-2 bg-muted rounded-full overflow-hidden">
                          <div
                            className={`h-full rounded-full transition-all ${
                              item.occupancyRate >= 80
                                ? "bg-green-500"
                                : item.occupancyRate >= 50
                                  ? "bg-yellow-500"
                                  : "bg-red-500"
                            }`}
                            style={{ width: `${item.occupancyRate}%` }}
                          />
                        </div>
                        <span className="text-sm font-semibold text-muted-foreground w-10 text-right">
                          {item.occupancyRate}%
                        </span>
                      </div>
                    </div>
                  )
                })
              ) : (
                <div className="text-center py-8 text-muted-foreground">
                  <p>Không có suất chiếu nào cho phim này</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
