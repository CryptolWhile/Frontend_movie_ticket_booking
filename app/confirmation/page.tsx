"use client"

import { useEffect, useState, useRef } from "react"
import Header from "@/components/header"
import { Button } from "@/components/ui/button"
import { CheckCircle2, Calendar, Clock, MapPin, Ticket, Download, Mail, Popcorn, Award, Loader2 } from "lucide-react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { getTicketPrices } from "@/lib/pricing-utils"
import QRCode from "qrcode"
import jsPDF from "jspdf"

type BookingData = {
  bookingId: string
  movie: { title: string; genre: string }
  selectedShowtime: { id: string; date: string; time: string; room: string; roomType: string }
  selectedSeats: string[]
  ticketQuantities: { adult: number; student: number }
  concessions: Array<{ id: string; name: string; description: string; price: number; quantity: number }>
  totalPrice: number
  concessionsTotal: number
  pointsDiscount?: number
  grandTotal: number
  customerInfo: { name: string; email: string; phone: string }
  cinema: { name: string; address: string; branch: string }
}

export default function ConfirmationPage() {
  const router = useRouter()
  const [bookingDetails, setBookingDetails] = useState<BookingData | null>(null)
  const [qrCodeUrl, setQrCodeUrl] = useState<string>("")
  const [isGeneratingPDF, setIsGeneratingPDF] = useState(false)
  const [isSendingEmail, setIsSendingEmail] = useState(false)
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const storedData = sessionStorage.getItem("bookingData")
    if (storedData) {
      const data = JSON.parse(storedData)
      setBookingDetails(data)

      // Tạo QR Code
      const qrData = JSON.stringify({
        bookingId: data.bookingId,
        movie: data.movie.title,
        showtime: `${data.selectedShowtime.date} ${data.selectedShowtime.time}`,
        seats: data.selectedSeats.join(", "),
      })
      QRCode.toDataURL(qrData, { width: 256, margin: 2 }, (err, url) => {
        if (!err) setQrCodeUrl(url)
      })
    } else {
      router.push("/")
    }
  }, [router])

  const formatDate = (dateString: string) => {
    const date = new Date(dateString)
    const days = ["Chủ Nhật", "Thứ Hai", "Thứ Ba", "Thứ Tư", "Thứ Năm", "Thứ Sáu", "Thứ Bảy"]
    return `${days[date.getDay()]}, ${date.getDate()} tháng ${date.getMonth() + 1}, ${date.getFullYear()}`
  }

  const ticketPrices = bookingDetails ? getTicketPrices(bookingDetails.selectedShowtime.roomType as "A" | "B" | "C" | "D") : { adult: 0, student: 0 }
  const adultPrice = ticketPrices.adult
  const studentPrice = ticketPrices.student
  const pointsDiscount = bookingDetails?.pointsDiscount || 0
  const hasDiscount = pointsDiscount > 0

  // TẢI PDF
  const downloadPDF = async () => {
    if (!bookingDetails || !qrCodeUrl) return
    setIsGeneratingPDF(true)

    try {
      const pdf = new jsPDF()

      // 1. Tải font Roboto (Giữ nguyên logic cũ của bạn)
      const fontUrl = "https://cdnjs.cloudflare.com/ajax/libs/pdfmake/0.1.66/fonts/Roboto/Roboto-Regular.ttf"
      const response = await fetch(fontUrl)
      if (!response.ok) throw new Error("Không tải được font chữ")
      const blob = await response.blob()
      
      const reader = new FileReader()
      reader.readAsDataURL(blob)

      reader.onloadend = async () => {
        const base64data = reader.result as string
        const base64Font = base64data.split(',')[1]

        // Đăng ký font
        pdf.addFileToVFS("Roboto-Regular.ttf", base64Font)
        pdf.addFont("Roboto-Regular.ttf", "Roboto", "normal")
        pdf.setFont("Roboto")

        // === CẤU HÌNH GIAO DIỆN VÉ (DESIGN SYSTEM) ===
        const pageWidth = pdf.internal.pageSize.getWidth()
        const ticketWidth = 140
        const startX = (pageWidth - ticketWidth) / 2 // Căn giữa vé
        let startY = 20
        const contentWidth = ticketWidth - 20 // Padding bên trong 10px mỗi bên

        // Màu sắc
        const colorPrimary = [225, 29, 72]   // Màu đỏ thương hiệu (hoặc màu bạn thích)
        const colorDark = [30, 41, 59]       // Màu nền header (Slate-800)
        const colorGray = [100, 116, 139]    // Màu chữ phụ (Slate-500)
        const colorBlack = [15, 23, 42]      // Màu chữ chính

        // --- VẼ KHUNG VÉ BAO QUANH ---
        // Vẽ tạm 1 đường bao dài, lát nữa vẽ nội dung xong sẽ không cần quan tâm height
        // (Ở đây ta vẽ từng phần background header trước)

        // 1. HEADER (Nền tối)
        pdf.setFillColor(colorDark[0], colorDark[1], colorDark[2])
        // Vẽ hình chữ nhật bo góc trên
        pdf.roundedRect(startX, startY, ticketWidth, 35, 3, 3, 'F') 
        
        // Logo / Tên Rạp
        pdf.setTextColor(255, 255, 255)
        pdf.setFontSize(24)
        pdf.text("CINEMAX", startX + ticketWidth / 2, startY + 18, { align: "center" })
        
        // Mã đặt vé (nhỏ ở dưới tên rạp)
        pdf.setFontSize(10)
        pdf.setTextColor(200, 200, 200)
        pdf.text(`Booking ID: ${bookingDetails.bookingId}`, startX + ticketWidth / 2, startY + 28, { align: "center" })

        // 2. PHẦN THÂN VÉ (Nền trắng, viền nhẹ)
        let y = startY + 35
        
        // Reset màu chữ về đen
        pdf.setTextColor(colorBlack[0], colorBlack[1], colorBlack[2])

        // Tên Phim (Lớn, In đậm)
        y += 15
        pdf.setFontSize(18)
        // Xử lý tên phim dài quá thì xuống dòng
        const splitTitle = pdf.splitTextToSize(bookingDetails.movie.title.toUpperCase(), contentWidth)
        pdf.text(splitTitle, startX + 10, y)
        y += (splitTitle.length * 8) 

        // Thể loại
        pdf.setFontSize(10)
        pdf.setTextColor(colorGray[0], colorGray[1], colorGray[2])
        pdf.text(bookingDetails.movie.genre, startX + 10, y)
        y += 10

        // Đường kẻ mờ phân cách
        pdf.setDrawColor(230, 230, 230)
        pdf.line(startX + 10, y, startX + ticketWidth - 10, y)
        y += 10

        // --- GRID THÔNG TIN (2 Cột) ---
        const col1X = startX + 10
        const col2X = startX + ticketWidth / 2 + 5

        // Row 1: Ngày & Giờ
        pdf.setFontSize(9)
        pdf.setTextColor(colorGray[0], colorGray[1], colorGray[2])
        pdf.text("NGÀY CHIẾU", col1X, y)
        pdf.text("GIỜ CHIẾU", col2X, y)
        y += 6
        
        pdf.setFontSize(11)
        pdf.setTextColor(colorBlack[0], colorBlack[1], colorBlack[2])
        pdf.text(formatDate(bookingDetails.selectedShowtime.date), col1X, y)
        pdf.text(bookingDetails.selectedShowtime.time, col2X, y)
        y += 12

        // Row 2: Rạp & Phòng
        pdf.setFontSize(9)
        pdf.setTextColor(colorGray[0], colorGray[1], colorGray[2])
        pdf.text("RẠP", col1X, y)
        pdf.text("PHÒNG", col2X, y)
        y += 6

        pdf.setFontSize(11)
        pdf.setTextColor(colorBlack[0], colorBlack[1], colorBlack[2])
        // Xử lý tên rạp dài
        const cinemaName = pdf.splitTextToSize(bookingDetails.cinema.name, (ticketWidth/2) - 15)
        pdf.text(cinemaName, col1X, y)
        pdf.text(bookingDetails.selectedShowtime.room, col2X, y)
        
        // Điều chỉnh Y dựa trên độ cao của tên rạp (nếu xuống dòng)
        y += Math.max(12, cinemaName.length * 6) + 4

        // Row 3: Địa chỉ (Full width)
        pdf.setFontSize(9)
        pdf.setTextColor(colorGray[0], colorGray[1], colorGray[2])
        pdf.text("ĐỊA CHỈ", col1X, y)
        y += 6
        pdf.setFontSize(10)
        pdf.setTextColor(colorBlack[0], colorBlack[1], colorBlack[2])
        const address = pdf.splitTextToSize(bookingDetails.cinema.address, contentWidth)
        pdf.text(address, col1X, y)
        y += (address.length * 6) + 8

        // Row 4: Ghế ngồi (Quan trọng, làm nổi bật)
        pdf.setFillColor(241, 245, 249) // Nền xám nhạt cho ghế
        pdf.roundedRect(col1X, y, contentWidth, 20, 2, 2, 'F')
        
        pdf.setFontSize(10)
        pdf.setTextColor(colorGray[0], colorGray[1], colorGray[2])
        pdf.text("GHẾ NGỒI", col1X + 5, y + 8)
        
        pdf.setFontSize(14)
        pdf.setTextColor(colorPrimary[0], colorPrimary[1], colorPrimary[2]) // Màu đỏ nổi bật
        // Xử lý danh sách ghế dài
        const seatsStr = bookingDetails.selectedSeats.join(", ")
        const seatsSplit = pdf.splitTextToSize(seatsStr, contentWidth - 20)
        pdf.text(seatsSplit, col1X + 5, y + 16)
        
        y += 20 + (seatsSplit.length > 1 ? (seatsSplit.length - 1) * 6 : 0) + 10

        // --- ĐƯỜNG KẺ NÉT ĐỨT (TEAR LINE) ---
        pdf.setDrawColor(200, 200, 200)
        pdf.setLineDash([3, 3], 0)
        pdf.line(startX, y, startX + ticketWidth, y)
        pdf.setLineDash([], 0) // Reset nét liền
        
        // Vẽ 2 hình bán nguyệt ở 2 bên đường cắt (tạo hiệu ứng vé thật)
        pdf.setFillColor(255, 255, 255) // Màu trắng đè lên viền
        pdf.circle(startX, y, 4, 'F')
        pdf.circle(startX + ticketWidth, y, 4, 'F')
        
        y += 15

        // 3. CHI TIẾT THANH TOÁN (BILL)
        pdf.setFontSize(12)
        pdf.setTextColor(colorBlack[0], colorBlack[1], colorBlack[2])
        pdf.text("CHI TIẾT THANH TOÁN", startX + 10, y)
        y += 10

        // Helper in dòng thanh toán
        const printRow = (label: string, value: string, isBold = false) => {
             pdf.setFontSize(isBold ? 11 : 10)
             pdf.setTextColor(isBold ? colorBlack[0] : colorGray[0], isBold ? colorBlack[1] : colorGray[1], isBold ? colorBlack[2] : colorGray[2])
             pdf.text(label, startX + 10, y)
             pdf.text(value, startX + ticketWidth - 10, y, { align: "right" })
             y += 7
        }

        if (bookingDetails.ticketQuantities.adult > 0) {
            printRow(`Người lớn x ${bookingDetails.ticketQuantities.adult}`, `${(bookingDetails.ticketQuantities.adult * adultPrice).toLocaleString()}đ`)
        }
        if (bookingDetails.ticketQuantities.student > 0) {
            printRow(`HSSV x ${bookingDetails.ticketQuantities.student}`, `${(bookingDetails.ticketQuantities.student * studentPrice).toLocaleString()}đ`)
        }

        // Bắp nước
        if (bookingDetails.concessions.length > 0) {
             bookingDetails.concessions.forEach(item => {
                 const itemName = item.name || "Bắp nước"
                 // Cắt tên nếu quá dài
                 const displayName = itemName.length > 20 ? itemName.substring(0, 20) + "..." : itemName
                 printRow(`${displayName} x ${item.quantity}`, `${(item.price * item.quantity).toLocaleString()}đ`)
             })
        }

        // Giảm giá
        if (hasDiscount) {
             pdf.setTextColor(0, 150, 0) // Màu xanh lá
             pdf.text("Giảm giá điểm", startX + 10, y)
             pdf.text(`-${pointsDiscount.toLocaleString()}đ`, startX + ticketWidth - 10, y, { align: "right" })
             y += 7
        }

        // Tổng cộng
        y += 3
        pdf.setDrawColor(200, 200, 200)
        pdf.line(startX + 10, y, startX + ticketWidth - 10, y)
        y += 10

        pdf.setFontSize(14)
        pdf.setTextColor(colorPrimary[0], colorPrimary[1], colorPrimary[2]) // Màu đỏ
        pdf.text("TỔNG CỘNG", startX + 10, y)
        pdf.text(`${bookingDetails.grandTotal.toLocaleString()}đ`, startX + ticketWidth - 10, y, { align: "right" })
        
        y += 15

        // 4. QR CODE (Cuối cùng)
        // Kiểm tra nếu còn chỗ, nếu không sang trang (ít khi xảy ra với vé 1 trang)
        if (y + 50 > 280) { pdf.addPage(); y = 20; }

        const img = new Image()
        img.crossOrigin = "anonymous"
        img.src = qrCodeUrl
        
        img.onload = () => {
             // Vẽ QR code ở giữa
             const qrSize = 40
             const qrX = startX + (ticketWidth - qrSize) / 2
             pdf.addImage(qrCodeUrl, "PNG", qrX, y, qrSize, qrSize)
             
             y += qrSize + 5
             pdf.setFontSize(9)
             pdf.setTextColor(colorGray[0], colorGray[1], colorGray[2])
             pdf.text("Quét mã này tại quầy vé", startX + ticketWidth / 2, y + 5, { align: "center" })

             // --- VẼ VIỀN CHO TOÀN BỘ VÉ ---
             // Vì ta đã tính toán xong Y cuối cùng, giờ vẽ viền bao quanh
             // Lưu ý: RoundedRect vẽ đè lên nội dung nếu có fill, nên chỉ vẽ stroke (S)
             const totalHeight = (y + 15) - startY
             pdf.setDrawColor(200, 200, 200)
             // Vẽ lại viền bao ngoài (chỉ viền) để đẹp
             pdf.roundedRect(startX, startY, ticketWidth, totalHeight, 3, 3, 'S')

             pdf.save(`ve-${bookingDetails.bookingId}.pdf`)
             setIsGeneratingPDF(false)
        }

        img.onerror = () => {
             pdf.save(`ve-${bookingDetails.bookingId}.pdf`)
             setIsGeneratingPDF(false)
        }
      }
    } catch (error) {
      console.error("Lỗi tạo PDF:", error)
      alert("Lỗi khi tạo vé. Vui lòng thử lại.")
      setIsGeneratingPDF(false)
    }
  }

  // GỬI EMAIL
  const sendEmail = async () => {
    if (!bookingDetails) return
    setIsSendingEmail(true)

    try {
      await fetch('http://localhost:8000/user/confirmation/send_confirmation_email.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: bookingDetails.customerInfo.email,
          bookingId: bookingDetails.bookingId,
          movie: bookingDetails.movie.title,
          showtime: `${formatDate(bookingDetails.selectedShowtime.date)} ${bookingDetails.selectedShowtime.time}`,
          seats: bookingDetails.selectedSeats.join(", "),
          total: bookingDetails.grandTotal,
        }),
      })
      alert("Email xác nhận đã được gửi lại!")
    } catch (err) {
      alert("Gửi email thất bại. Vui lòng thử lại.")
    } finally {
      setIsSendingEmail(false)
    }
  }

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

          {/* QR Code */}
          {qrCodeUrl && (
            <div className="flex justify-center mb-8">
              <div className="p-4 bg-white rounded-xl shadow-md">
                <img src={qrCodeUrl} alt="QR Code vé" className="w-48 h-48" />
                <p className="text-center text-sm text-muted-foreground mt-2">Quét mã để kiểm tra vé</p>
              </div>
            </div>
          )}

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
            <Button size="lg" className="flex-1" onClick={downloadPDF} disabled={isGeneratingPDF}>
              {isGeneratingPDF ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Đang tạo PDF...
                </>
              ) : (
                <>
                  <Download className="mr-2 h-4 w-4" />
                  Tải vé PDF
                </>
              )}
            </Button>
            <Button size="lg" variant="outline" className="flex-1 bg-transparent" onClick={sendEmail} disabled={isSendingEmail}>
              {isSendingEmail ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Đang gửi...
                </>
              ) : (
                <>
                  <Mail className="mr-2 h-4 w-4" />
                  Gửi lại email
                </>
              )}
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