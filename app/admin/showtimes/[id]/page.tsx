"use client"

import { use } from "react"
import { useState } from "react"
import { Button } from "@/components/ui/button"
import { ArrowLeft, Calendar, Clock, MapPin, DollarSign } from "lucide-react"
import { showtimes } from "@/lib/showtimes-data"
import { movies } from "@/lib/movies-data"
import Link from "next/link"

const generateSeatMap = (availableSeats: number) => {
  const rows = ["A", "B", "C", "D", "E"]
  const seatsPerRow = 8
  const totalSeats = 40
  const bookedSeats = totalSeats - availableSeats

  const seats: { id: string; row: string; number: number; status: "available" | "booked" }[] = []

  let bookedCount = 0
  for (let i = 0; i < rows.length; i++) {
    for (let j = 1; j <= seatsPerRow; j++) {
      const seatId = `${rows[i]}${j}`
      // Randomly book seats based on available seats
      const isBooked = bookedCount < bookedSeats && Math.random() > 0.5
      if (isBooked) bookedCount++

      seats.push({
        id: seatId,
        row: rows[i],
        number: j,
        status: isBooked ? "booked" : "available",
      })
    }
  }

  // Ensure exact number of booked seats
  while (bookedCount < bookedSeats) {
    const randomSeat = seats[Math.floor(Math.random() * seats.length)]
    if (randomSeat.status === "available") {
      randomSeat.status = "booked"
      bookedCount++
    }
  }

  return seats
}

export default function ShowtimeDetailsPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params)
  const showtime = showtimes.find((s) => s.id === id)
  const movie = showtime ? movies.find((m) => m.id === showtime.movieId) : null

  const [seats] = useState(() => (showtime ? generateSeatMap(showtime.availableSeats) : []))

  if (!showtime || !movie) {
    return (
      <div className="p-8">
        <div className="text-center">
          <h1 className="text-2xl font-bold mb-4">Không tìm thấy xuất chiếu</h1>
          <Button asChild>
            <Link href="/admin/showtimes">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Quay lại
            </Link>
          </Button>
        </div>
      </div>
    )
  }

  const totalSeats = 40 // Updated from 50 to 40
  const bookedSeats = totalSeats - showtime.availableSeats
  const revenue = bookedSeats * 100000 // 100,000 VNĐ per ticket

  return (
    <div className="p-8">
      {/* Header */}
      <div className="mb-8">
        <Button variant="ghost" asChild className="mb-4">
          <Link href="/admin/showtimes">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Quay lại danh sách
          </Link>
        </Button>
        <h1 className="text-3xl font-bold tracking-tight mb-2">Chi tiết xuất chiếu</h1>
        <p className="text-muted-foreground">Mã xuất chiếu: {showtime.id}</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
        {/* Movie Info */}
        <div className="lg:col-span-1">
          <div className="border border-border/50 rounded-lg p-6 bg-card/50 backdrop-blur-sm">
            <img
              src={movie.image || "/placeholder.svg"}
              alt={movie.title}
              className="w-full aspect-[2/3] object-cover rounded-lg mb-4"
            />
            <h2 className="text-xl font-bold mb-2">{movie.title}</h2>
            <div className="space-y-2 text-sm">
              <div className="flex items-center gap-2 text-muted-foreground">
                <Calendar className="h-4 w-4" />
                <span>{new Date(showtime.date).toLocaleDateString("vi-VN")}</span>
              </div>
              <div className="flex items-center gap-2 text-muted-foreground">
                <Clock className="h-4 w-4" />
                <span>{showtime.time}</span>
              </div>
              <div className="flex items-center gap-2 text-muted-foreground">
                <MapPin className="h-4 w-4" />
                <span>
                  Phòng {showtime.room} - {showtime.branch === "HCM" ? "Hồ Chí Minh" : "Hà Nội"}
                </span>
              </div>
            </div>
          </div>

          {/* Statistics */}
          <div className="mt-6 space-y-4">
            <div className="border border-border/50 rounded-lg p-4 bg-card/50 backdrop-blur-sm">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm text-muted-foreground">Tổng số ghế</span>
                <span className="font-semibold">{totalSeats}</span>
              </div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm text-muted-foreground">Đã đặt</span>
                <span className="font-semibold text-red-500">{bookedSeats}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Còn trống</span>
                <span className="font-semibold text-green-500">{showtime.availableSeats}</span>
              </div>
            </div>

            <div className="border border-border/50 rounded-lg p-4 bg-card/50 backdrop-blur-sm">
              <div className="flex items-center gap-2 mb-2">
                <DollarSign className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm text-muted-foreground">Doanh thu ước tính</span>
              </div>
              <p className="text-2xl font-bold">{revenue.toLocaleString("vi-VN")} VNĐ</p>
              <p className="text-xs text-muted-foreground mt-1">{bookedSeats} vé × 100,000 VNĐ</p>
            </div>
          </div>
        </div>

        {/* Seat Map */}
        <div className="lg:col-span-2">
          <div className="border border-border/50 rounded-lg p-6 bg-card/50 backdrop-blur-sm">
            <h3 className="text-xl font-semibold mb-4">Sơ đồ chỗ ngồi</h3>

            {/* Screen */}
            <div className="mb-8">
              <div className="bg-gradient-to-b from-primary/20 to-transparent border border-primary/30 rounded-lg py-2 text-center">
                <span className="text-sm font-semibold text-primary">MÀN HÌNH</span>
              </div>
            </div>

            {/* Seat Grid - Updated to 5 rows x 8 seats layout */}
            <div className="flex justify-center mb-6">
              <div className="inline-block">
                {["A", "B", "C", "D", "E"].map((row) => (
                  <div key={row} className="flex items-center gap-2 mb-2">
                    <span className="w-6 text-sm font-semibold text-muted-foreground text-center">{row}</span>
                    <div className="flex gap-2">
                      {[1, 2, 3, 4, 5, 6, 7, 8].map((num) => {
                        const seat = seats.find((s) => s.row === row && s.number === num)
                        const isBooked = seat?.status === "booked"

                        return (
                          <div
                            key={`${row}${num}`}
                            className={`w-10 h-10 rounded-lg border-2 flex items-center justify-center text-xs font-semibold transition-colors ${
                              isBooked
                                ? "bg-red-500/20 border-red-500/50 text-red-500 cursor-not-allowed"
                                : "bg-green-500/20 border-green-500/50 text-green-500 hover:bg-green-500/30 cursor-pointer"
                            }`}
                            title={`${row}${num} - ${isBooked ? "Đã đặt" : "Còn trống"}`}
                          >
                            {num}
                          </div>
                        )
                      })}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Legend */}
            <div className="flex items-center justify-center gap-6 pt-6 border-t border-border/50">
              <div className="flex items-center gap-2">
                <div className="w-6 h-6 rounded border-2 bg-green-500/20 border-green-500/50" />
                <span className="text-sm text-muted-foreground">Còn trống</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-6 h-6 rounded border-2 bg-red-500/20 border-red-500/50" />
                <span className="text-sm text-muted-foreground">Đã đặt</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
