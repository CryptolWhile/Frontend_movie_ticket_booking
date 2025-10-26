"use client"

import { use } from "react"
import { Button } from "@/components/ui/button"
import { ArrowLeft, Calendar, Clock, MapPin, DollarSign, Zap, Glasses } from "lucide-react"
import { showtimes } from "@/lib/showtimes-data"
import { movies } from "@/lib/movies-data"
import { SeatMap } from "@/components/seat-map"
import { ROOM_TYPE_INFO } from "@/lib/seat-map-utils"
import { getBookedSeats } from "@/lib/seat-bookings-data"
import Link from "next/link"

export default function ShowtimeDetailsPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params)
  const showtime = showtimes.find((s) => s.id === id)
  const movie = showtime ? movies.find((m) => m.id === showtime.movieId) : null

  const roomTypeInfo = showtime ? ROOM_TYPE_INFO[showtime.roomType] : null
  const totalSeats = roomTypeInfo?.totalSeats || 40

  const occupiedSeats = showtime ? getBookedSeats(showtime.id) : []

  if (!showtime || !movie || !roomTypeInfo) {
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

  const bookedSeats = occupiedSeats.length
  const revenue = bookedSeats * 100000 // 100,000 VNĐ per ticket

  const getRoomTypeIcon = () => {
    switch (showtime.roomType) {
      case "C":
        return <Zap className="h-4 w-4" />
      case "D":
        return <Glasses className="h-4 w-4" />
      default:
        return null
    }
  }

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

            <div className="mt-4 p-3 bg-primary/10 rounded-lg border border-primary/20">
              <div className="flex items-center gap-2 mb-1">
                {getRoomTypeIcon()}
                <span className="text-sm font-semibold text-primary">{roomTypeInfo.name}</span>
              </div>
              <p className="text-xs text-muted-foreground">{roomTypeInfo.description}</p>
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
                <span className="font-semibold text-green-500">{totalSeats - bookedSeats}</span>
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

            <SeatMap roomType={showtime.roomType} occupiedSeats={occupiedSeats} disabled={true} showLegend={true} />
          </div>
        </div>
      </div>
    </div>
  )
}
