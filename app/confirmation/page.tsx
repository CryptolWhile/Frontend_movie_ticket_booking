"use client"

import { useEffect, useState } from "react"
import Header from "@/components/header"
import { Button } from "@/components/ui/button"
import { CheckCircle2, Calendar, Clock, MapPin, Ticket, Download, Mail, Popcorn, Award } from "lucide-react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { getTicketPrices } from "@/lib/pricing-utils"

type BookingData = {
  bookingId: string
  movie: {
    title: string
    genre: string
  }
  selectedShowtime: {
    id: string
    date: string
    time: string
    room: string
    roomType: string
  }
  selectedSeats: string[]
  ticketQuantities: {
    adult: number
    student: number
  }
  concessions: Array<{
    id: string
    name: string
    description: string
    price: number
    quantity: number
  }>
  totalPrice: number
  concessionsTotal: number
  pointsDiscount?: number
  grandTotal: number
  customerInfo: {
    name: string
    email: string
    phone: string
  }
  cinema: {
    name: string
    address: string
    branch: string
  }
}

export default function ConfirmationPage() {
  const router = useRouter()
  const [bookingDetails, setBookingDetails] = useState<BookingData | null>(null)

  useEffect(() => {
    const storedData = sessionStorage.getItem("bookingData")
    if (storedData) {
      setBookingDetails(JSON.parse(storedData))
    } else {
      router.push("/")
    }
  }, [router])

  if (!bookingDetails) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <main className="pt-24 pb-20 px-6 lg:px-8">
          <div className="container mx-auto max-w-3xl text-center">
            <p className="text-muted-foreground">Đang tải...</p>
          </div>
        </main>
      </div>
    )
  }

  const formatDate = (dateString: string) => {
    const date = new Date(dateString)
    const days = ["Chủ Nhật", "Thứ Hai", "Thứ Ba", "Thứ Tư", "Thứ Năm", "Thứ Sáu", "Thứ Bảy"]
    return `${days[date.getDay()]}, ${date.getDate()} tháng ${date.getMonth() + 1}, ${date.getFullYear()}`
  }

  const ticketPrices = getTicketPrices(bookingDetails.selectedShowtime.roomType as "A" | "B" | "C" | "D")
  const adultPrice = ticketPrices.adult
  const studentPrice = ticketPrices.student

  const pointsDiscount = bookingDetails.pointsDiscount || 0
  const hasDiscount = pointsDiscount > 0

  return (
    <div className="min-h-screen bg-background">
      <Header />

      <main className="pt-24 pb-20 px-6 lg:px-8">
        <div className="container mx-auto max-w-3xl">
          {/* Success Message */}
          <div className="text-center mb-12">
            <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-green-500/10 mb-6">
              <CheckCircle2 className="w-10 h-10 text-green-500" />
            </div>
            <h1 className="text-4xl md:text-5xl font-bold tracking-tight mb-4">Đặt vé thành công!</h1>
            <p className="text-lg text-muted-foreground">
              Cảm ơn bạn đã đặt vé tại CineMax. Thông tin đặt vé đã được gửi đến email của bạn.
            </p>
          </div>

          {/* Booking Details */}
          <div className="p-8 border border-border/50 rounded-xl shadow-sm bg-background mb-6">
            <div className="flex items-center justify-between mb-6 pb-6 border-b border-border">
              <div>
                <p className="text-sm text-muted-foreground mb-1">Mã đặt vé</p>
                <p className="text-2xl font-bold font-mono">{bookingDetails.bookingId}</p>
              </div>
              <Ticket className="h-8 w-8 text-muted-foreground" />
            </div>

            <div className="space-y-6">
              {/* Movie Info */}
              <div>
                <h2 className="text-2xl font-bold mb-2">{bookingDetails.movie.title}</h2>
                <p className="text-muted-foreground">{bookingDetails.movie.genre}</p>
              </div>

              {/* Showtime Details */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-6 border-t border-border">
                <div className="flex items-start gap-3">
                  <Calendar className="h-5 w-5 text-muted-foreground mt-0.5" />
                  <div>
                    <p className="text-sm text-muted-foreground mb-1">Ngày chiếu</p>
                    <p className="font-semibold">{formatDate(bookingDetails.selectedShowtime.date)}</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Clock className="h-5 w-5 text-muted-foreground mt-0.5" />
                  <div>
                    <p className="text-sm text-muted-foreground mb-1">Giờ chiếu</p>
                    <p className="font-semibold">{bookingDetails.selectedShowtime.time}</p>
                  </div>
                </div>
              </div>

              {/* Cinema Location */}
              <div className="flex items-start gap-3 pt-6 border-t border-border">
                <MapPin className="h-5 w-5 text-muted-foreground mt-0.5" />
                <div>
                  <p className="text-sm text-muted-foreground mb-1">Rạp chiếu</p>
                  <p className="font-semibold mb-1">{bookingDetails.cinema.name}</p>
                  <p className="text-sm text-muted-foreground">{bookingDetails.cinema.address}</p>
                  <p className="text-sm font-semibold mt-2">Phòng {bookingDetails.selectedShowtime.room}</p>
                </div>
              </div>

              {/* Seats */}
              <div className="pt-6 border-t border-border">
                <p className="text-sm text-muted-foreground mb-2">Ghế ngồi</p>
                <div className="flex flex-wrap gap-2">
                  {bookingDetails.selectedSeats.map((seat) => (
                    <div key={seat} className="px-4 py-2 bg-primary text-primary-foreground rounded-lg font-semibold">
                      {seat}
                    </div>
                  ))}
                </div>
              </div>

              {/* Ticket Details */}
              <div className="pt-6 border-t border-border">
                <p className="text-sm text-muted-foreground mb-3">Chi tiết vé</p>
                <div className="space-y-2">
                  {bookingDetails.ticketQuantities.adult > 0 && (
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Người lớn x {bookingDetails.ticketQuantities.adult}</span>
                      <span className="font-medium">
                        {(bookingDetails.ticketQuantities.adult * adultPrice).toLocaleString("vi-VN")}đ
                      </span>
                    </div>
                  )}
                  {bookingDetails.ticketQuantities.student > 0 && (
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">
                        Trẻ em/Sinh viên x {bookingDetails.ticketQuantities.student}
                      </span>
                      <span className="font-medium">
                        {(bookingDetails.ticketQuantities.student * studentPrice).toLocaleString("vi-VN")}đ
                      </span>
                    </div>
                  )}
                  <div className="flex justify-between pt-2 border-t border-border/50">
                    <span className="font-medium">Tổng tiền vé</span>
                    <span className="font-semibold">{bookingDetails.totalPrice.toLocaleString("vi-VN")}đ</span>
                  </div>
                </div>
              </div>

              {bookingDetails.concessions && bookingDetails.concessions.length > 0 && (
                <div className="pt-6 border-t border-border">
                  <div className="flex items-center gap-2 mb-3">
                    <Popcorn className="h-4 w-4 text-muted-foreground" />
                    <p className="text-sm text-muted-foreground">Đồ ăn & nước uống</p>
                  </div>
                  <div className="space-y-2">
                    {bookingDetails.concessions.map((item) => (
                      <div key={item.id} className="flex justify-between">
                        <span className="text-muted-foreground">
                          {item.name} x {item.quantity}
                        </span>
                        <span className="font-medium">{(item.price * item.quantity).toLocaleString("vi-VN")}đ</span>
                      </div>
                    ))}
                    <div className="flex justify-between pt-2 border-t border-border/50">
                      <span className="font-medium">Tổng tiền đồ ăn</span>
                      <span className="font-semibold">{bookingDetails.concessionsTotal.toLocaleString("vi-VN")}đ</span>
                    </div>
                  </div>
                </div>
              )}

              {hasDiscount && (
                <div className="pt-6 border-t border-border">
                  <div className="flex items-center gap-2 mb-3">
                    <Award className="h-4 w-4 text-primary" />
                    <p className="text-sm text-muted-foreground">Giảm giá điểm tích lũy</p>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-primary font-medium">Điểm đã sử dụng</span>
                    <span className="text-primary font-semibold">-{pointsDiscount.toLocaleString("vi-VN")}đ</span>
                  </div>
                </div>
              )}

              {/* Customer Info */}
              <div className="pt-6 border-t border-border">
                <p className="text-sm text-muted-foreground mb-3">Thông tin khách hàng</p>
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Họ và tên</span>
                    <span className="font-medium">{bookingDetails.customerInfo.name}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Email</span>
                    <span className="font-medium">{bookingDetails.customerInfo.email}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Số điện thoại</span>
                    <span className="font-medium">{bookingDetails.customerInfo.phone}</span>
                  </div>
                </div>
              </div>

              <div className="pt-6 border-t-2 border-border">
                <div className="flex justify-between items-center">
                  <span className="text-lg font-semibold">Tổng thanh toán</span>
                  <div className="text-right">
                    {hasDiscount && (
                      <div className="text-sm text-muted-foreground line-through mb-1">
                        {(bookingDetails.totalPrice + bookingDetails.concessionsTotal).toLocaleString("vi-VN")}đ
                      </div>
                    )}
                    <span className="text-2xl font-bold text-primary">
                      {bookingDetails.grandTotal.toLocaleString("vi-VN")}đ
                    </span>
                  </div>
                </div>
                {hasDiscount && (
                  <p className="text-sm text-muted-foreground text-right mt-2">
                    Đã tiết kiệm {pointsDiscount.toLocaleString("vi-VN")}đ
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row gap-4">
            <Button size="lg" className="flex-1">
              <Download className="mr-2 h-4 w-4" />
              Tải vé xuống
            </Button>
            <Button size="lg" variant="outline" className="flex-1 bg-transparent">
              <Mail className="mr-2 h-4 w-4" />
              Gửi lại email
            </Button>
          </div>

          {/* Additional Info */}
          <div className="mt-6 p-6 bg-muted/50 border border-border/50 rounded-xl shadow-sm">
            <h3 className="font-semibold mb-3">Lưu ý quan trọng</h3>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li className="flex items-start gap-2">
                <span className="text-foreground">•</span>
                <span>Vui lòng đến rạp trước giờ chiếu ít nhất 15 phút</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-foreground">•</span>
                <span>Mang theo mã đặt vé hoặc email xác nhận khi đến rạp</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-foreground">•</span>
                <span>Vé đã đặt không thể hoàn trả hoặc đổi suất chiếu</span>
              </li>
            </ul>
          </div>

          {/* Back to Home */}
          <div className="text-center mt-8">
            <Button variant="ghost" asChild>
              <Link href="/">Về trang chủ</Link>
            </Button>
          </div>
        </div>
      </main>
    </div>
  )
}
