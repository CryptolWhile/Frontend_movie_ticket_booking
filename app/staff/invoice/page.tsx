"use client"

import { useEffect, useState } from "react"
import { Button } from "@/components/ui/button"
import { Printer, Download, ArrowLeft, Loader2 } from "lucide-react"
import { useRouter } from "next/navigation"
import { getTicketPrices } from "@/lib/pricing-utils"
import jsPDF from "jspdf"

interface InvoiceData {
  type: "ticket" | "concession" | "both"
  invoiceNumber: string
  date: string
  branch?: string
  movie?: {
    title: string
    showtime: string
    room: string
    seats: string[]
    adultTickets: number
    childTickets: number
    roomType?: string
  }
  items?: {
    name: string
    quantity: number
    price: number
  }[]
  customer?: {
    name: string
    phone: string
    email?: string
  }
  ticketsTotal?: number
  concessionsTotal?: number
  grandTotal: number
}

export default function StaffInvoice() {
  const [invoiceData, setInvoiceData] = useState<InvoiceData | null>(null)
  const [isGeneratingPDF, setIsGeneratingPDF] = useState(false)
  const router = useRouter()

  useEffect(() => {
    // Get invoice data from sessionStorage
    const data = sessionStorage.getItem("invoiceData")
    if (data) {
      setInvoiceData(JSON.parse(data))
    } else {
      // Mock data for preview
      setInvoiceData({
        type: "both",
        invoiceNumber: "INV-2025-0001",
        date: new Date().toLocaleString("vi-VN"),
        branch: "Hồ Chí Minh",
        movie: {
          title: "Godzilla: King of the Monsters",
          showtime: "19:00 - 10/02/2025",
          room: "A1",
          seats: ["A5", "A6"],
          adultTickets: 1,
          childTickets: 1,
          roomType: "C",
        },
        items: [
          { name: "Combo 1 (Bắp M + Nước M)", quantity: 2, price: 70000 },
          { name: "Nước ngọt (L)", quantity: 1, price: 45000 },
        ],
        customer: {
          name: "Nguyễn Văn A",
          phone: "0901234567",
        },
        ticketsTotal: 0,
        concessionsTotal: 185000,
        grandTotal: 0,
      })
    }
  }, [])

  // --- Tính toán giá vé ---
  const ticketPrices = invoiceData?.movie?.roomType
    ? getTicketPrices(invoiceData.movie.roomType as "A" | "B" | "C" | "D")
    : { adult: 90000, student: 45000 }

  const adultPrice = ticketPrices.adult
  const studentPrice = ticketPrices.student
  const adultTickets = invoiceData?.movie?.adultTickets || 0
  const childTickets = invoiceData?.movie?.childTickets || 0
  const calculatedTicketsTotal = adultTickets * adultPrice + childTickets * studentPrice
  const concessionsTotal = invoiceData?.concessionsTotal || 0
  const grandTotal = calculatedTicketsTotal + concessionsTotal

  const handlePrint = () => {
    window.print()
  }

  const handleBack = () => {
    router.push("/staff/tickets") // Điều hướng về trang bán vé
  }

  // =========================================================
  // LOGIC TẠO PDF (THEO PHONG CÁCH VẼ CANVAS THỦ CÔNG)
  // =========================================================
  const handleDownloadPDF = async () => {
    if (!invoiceData) return
    setIsGeneratingPDF(true)

    try {
      const pdf = new jsPDF()

      // 1. Tải font Roboto để hỗ trợ tiếng Việt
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

        // === CẤU HÌNH GIAO DIỆN HÓA ĐƠN ===
        const pageWidth = pdf.internal.pageSize.getWidth() // ~210mm (A4)
        const margin = 15
        const contentWidth = pageWidth - (margin * 2)
        let y = 20 // Con trỏ Y bắt đầu

        // Màu sắc
        const colorBlack = [0, 0, 0]
        const colorGray = [100, 100, 100]
        const colorLightGray = [240, 240, 240]

        // --- HEADER ---
        // Logo / Tên Rạp (Trái)
        pdf.setFontSize(22)
        pdf.setTextColor(colorBlack[0], colorBlack[1], colorBlack[2])
        pdf.text("CINEMASTAFF", margin, y)
        
        // Thông tin hóa đơn (Phải)
        pdf.setFontSize(16)
        pdf.text("HÓA ĐƠN", pageWidth - margin, y, { align: "right" })
        
        y += 8
        pdf.setFontSize(10)
        pdf.setTextColor(colorGray[0], colorGray[1], colorGray[2])
        pdf.text("Hệ thống rạp chiếu phim", margin, y)
        pdf.text(`#${invoiceData.invoiceNumber}`, pageWidth - margin, y, { align: "right" })
        
        y += 5
        if (invoiceData.branch) {
            pdf.text(`Chi nhánh: ${invoiceData.branch}`, margin, y)
        }
        pdf.text(`${invoiceData.date}`, pageWidth - margin, y, { align: "right" })

        y += 10
        // Đường kẻ phân cách header
        pdf.setDrawColor(200, 200, 200)
        pdf.setLineWidth(0.5)
        pdf.line(margin, y, pageWidth - margin, y)
        y += 10

        // --- THÔNG TIN KHÁCH HÀNG ---
        if (invoiceData.customer) {
            pdf.setFontSize(11)
            pdf.setTextColor(colorBlack[0], colorBlack[1], colorBlack[2])
            pdf.text("KHÁCH HÀNG:", margin, y)
            
            // Vẽ nền xám nhẹ cho box info
            pdf.setFillColor(colorLightGray[0], colorLightGray[1], colorLightGray[2])
            pdf.roundedRect(margin, y + 3, contentWidth, 25, 2, 2, 'F')
            
            y += 10
            pdf.setFontSize(10)
            pdf.text(`Họ tên: ${invoiceData.customer.name}`, margin + 5, y)
            
            if (invoiceData.customer.phone) {
                y += 6
                pdf.text(`SĐT: ${invoiceData.customer.phone}`, margin + 5, y)
            }
            if (invoiceData.customer.email) {
                y += 6
                pdf.text(`Email: ${invoiceData.customer.email}`, margin + 5, y)
            }
            y += 15
        }

        // --- CHI TIẾT ĐƠN HÀNG (Mô phỏng bảng) ---
        
        // Header Bảng
        pdf.setFillColor(colorBlack[0], colorBlack[1], colorBlack[2])
        pdf.rect(margin, y, contentWidth, 8, 'F')
        
        pdf.setTextColor(255, 255, 255) // Chữ trắng
        pdf.setFontSize(9)
        pdf.text("MÔ TẢ", margin + 5, y + 5.5)
        pdf.text("SL", pageWidth - margin - 45, y + 5.5, { align: "center" })
        pdf.text("ĐƠN GIÁ", pageWidth - margin - 25, y + 5.5, { align: "right" })
        pdf.text("THÀNH TIỀN", pageWidth - margin - 5, y + 5.5, { align: "right" })
        
        y += 12
        pdf.setTextColor(colorBlack[0], colorBlack[1], colorBlack[2]) // Reset chữ đen

        // Hàm helper vẽ 1 dòng
        const drawRow = (name: string, qty: number, price: number) => {
            const total = qty * price
            const nameSplit = pdf.splitTextToSize(name, contentWidth - 60)
            
            pdf.text(nameSplit, margin + 5, y)
            pdf.text(qty.toString(), pageWidth - margin - 45, y, { align: "center" })
            pdf.text(price.toLocaleString(), pageWidth - margin - 25, y, { align: "right" })
            pdf.text(total.toLocaleString(), pageWidth - margin - 5, y, { align: "right" })
            
            // Tăng Y dựa trên độ cao của tên (nếu xuống dòng)
            y += (nameSplit.length * 5) + 3
            
            // Kẻ đường mờ dưới mỗi dòng
            pdf.setDrawColor(230, 230, 230)
            pdf.line(margin, y - 3, pageWidth - margin, y - 3)
        }

        // 1. Vé phim
        if (invoiceData.movie) {
            // Tiêu đề phim & suất chiếu
            pdf.setFontSize(9)
            pdf.setTextColor(colorBlack[0], colorBlack[1], colorBlack[2])
            
            const movieInfo = `Phim: ${invoiceData.movie.title} (${invoiceData.movie.showtime})`;
            // Giới hạn chiều rộng text để không đè lên cột số lượng/giá (trừ đi 70mm)
            const splitMovie = pdf.splitTextToSize(movieInfo, contentWidth - 70)
            
            
            // 1. Thay 'margin' bằng 'margin + 5' để thẳng hàng với chữ "MÔ TẢ"
            // 2. Thay 'y - 2' bằng 'y + 4' để đẩy chữ xuống thấp hơn, không đè thanh đen
            pdf.text(splitMovie, margin + 5, y + 4)
            
            // Cộng dồn Y để các dòng vé bên dưới không đè lên tên phim
            y += (splitMovie.length * 5) + 4
            
            // Vẽ các loại vé
            if (adultTickets > 0) drawRow("Vé Người lớn", adultTickets, adultPrice)
            if (childTickets > 0) drawRow("Vé Trẻ em / Sinh viên", childTickets, studentPrice)
        }

        // 2. Đồ ăn
        if (invoiceData.items && invoiceData.items.length > 0) {
            invoiceData.items.forEach(item => {
                drawRow(item.name, item.quantity, item.price)
            })
        }

        y += 5

        // --- TỔNG CỘNG ---
        const totalX = pageWidth - margin - 5
        
        pdf.setFontSize(10)
        if (calculatedTicketsTotal > 0) {
            pdf.text("Tổng tiền vé:", totalX - 40, y, { align: "right" })
            pdf.text(`${calculatedTicketsTotal.toLocaleString()} đ`, totalX, y, { align: "right" })
            y += 6
        }
        
        if (concessionsTotal > 0) {
            pdf.text("Tổng tiền đồ ăn:", totalX - 40, y, { align: "right" })
            pdf.text(`${concessionsTotal.toLocaleString()} đ`, totalX, y, { align: "right" })
            y += 6
        }

        // Đường kẻ đậm
        y += 2
        pdf.setDrawColor(0, 0, 0)
        pdf.setLineWidth(0.5)
        pdf.line(totalX - 80, y, totalX, y)
        y += 8

        // Grand Total
        pdf.setFontSize(14)
        pdf.setTextColor(colorBlack[0], colorBlack[1], colorBlack[2])
        pdf.text("TỔNG CỘNG:", totalX - 50, y, { align: "right" })
        pdf.text(`${grandTotal.toLocaleString()} VNĐ`, totalX, y, { align: "right" })

        // --- FOOTER ---
        const pageHeight = pdf.internal.pageSize.getHeight()
        y = pageHeight - 20
        
        pdf.setFontSize(9)
        pdf.setTextColor(colorGray[0], colorGray[1], colorGray[2])
        pdf.text("Cảm ơn quý khách đã sử dụng dịch vụ!", pageWidth / 2, y, { align: "center" })
        y += 5
        pdf.text("Vui lòng kiểm tra lại tiền và hóa đơn trước khi rời quầy.", pageWidth / 2, y, { align: "center" })

        // Lưu file
        pdf.save(`HoaDon_${invoiceData.invoiceNumber}.pdf`)
        setIsGeneratingPDF(false)
      }
    } catch (error) {
      console.error("Lỗi tạo PDF:", error)
      alert("Lỗi khi tạo PDF. Vui lòng thử lại.")
      setIsGeneratingPDF(false)
    }
  }

  if (!invoiceData) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <p className="text-white">Đang tải hóa đơn...</p>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Print Controls - Hidden when printing */}
      <div className="print:hidden sticky top-0 z-50 bg-background/90 backdrop-blur-sm border-b border-border">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Button onClick={handleBack} variant="ghost" className="flex items-center gap-2">
                <ArrowLeft className="h-4 w-4" />
                Quay lại
              </Button>
              <h1 className="text-xl font-bold text-foreground border-l pl-4">Hóa đơn</h1>
            </div>

            <div className="flex gap-3">
              <Button onClick={handlePrint} variant="outline" className="border-primary text-primary hover:bg-primary/10">
                <Printer className="mr-2 h-4 w-4" />
                In hóa đơn
              </Button>
              <Button 
                onClick={handleDownloadPDF} 
                disabled={isGeneratingPDF}
                className="bg-primary text-primary-foreground hover:bg-primary/90 min-w-[130px]"
              >
                {isGeneratingPDF ? (
                    <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Đang tạo...
                    </>
                ) : (
                    <>
                        <Download className="mr-2 h-4 w-4" />
                        Tải PDF
                    </>
                )}
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Invoice Content */}
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto bg-white rounded-xl p-12 print:rounded-none print:shadow-none shadow-lg">
          {/* Header */}
          <div className="border-b-2 border-black pb-6 mb-6">
            <div className="flex justify-between items-start">
              <div>
                <h1 className="text-4xl font-bold mb-2">CinemaStaff</h1>
                <p className="text-gray-600">Hệ thống rạp chiếu phim</p>
                {invoiceData.branch && <p className="text-gray-600">Chi nhánh: {invoiceData.branch}</p>}
              </div>
              <div className="text-right">
                <p className="text-2xl font-bold mb-1">HÓA ĐƠN</p>
                <p className="text-gray-600">#{invoiceData.invoiceNumber}</p>
                <p className="text-gray-600">{invoiceData.date}</p>
              </div>
            </div>
          </div>

          {/* Customer Info */}
          {invoiceData.customer?.name && (
            <div className="mb-6">
              <h2 className="text-lg font-bold mb-2">Thông tin khách hàng</h2>
              <div className="bg-gray-50 rounded-lg p-4">
                <p className="mb-1">
                  <span className="font-medium">Họ tên:</span> {invoiceData.customer.name}
                </p>
                {invoiceData.customer.phone && (
                  <p className="mb-1">
                    <span className="font-medium">Số điện thoại:</span> {invoiceData.customer.phone}
                  </p>
                )}
                {invoiceData.customer.email && (
                  <p>
                    <span className="font-medium">Email:</span> {invoiceData.customer.email}
                  </p>
                )}
              </div>
            </div>
          )}

          {/* Movie Tickets */}
          {invoiceData.movie && (
            <div className="mb-6">
              <h2 className="text-lg font-bold mb-3">Thông tin vé phim</h2>
              <div className="bg-gray-50 rounded-lg p-4 mb-4">
                <p className="mb-1">
                  <span className="font-medium">Phim:</span> {invoiceData.movie.title}
                </p>
                <p className="mb-1">
                  <span className="font-medium">Suất chiếu:</span> {invoiceData.movie.showtime}
                </p>
                <p className="mb-1">
                  <span className="font-medium">Phòng:</span> {invoiceData.movie.room}
                </p>
                {invoiceData.movie.roomType && (
                  <p className="mb-1">
                    <span className="font-medium">Loại phòng:</span> {invoiceData.movie.roomType}
                  </p>
                )}
                <p>
                  <span className="font-medium">Ghế:</span> {invoiceData.movie.seats.join(", ")}
                </p>
              </div>

              <table className="w-full">
                <thead>
                  <tr className="border-b-2 border-gray-300">
                    <th className="text-left py-2">Mô tả</th>
                    <th className="text-center py-2">Số lượng</th>
                    <th className="text-right py-2">Đơn giá</th>
                    <th className="text-right py-2">Thành tiền</th>
                  </tr>
                </thead>
                <tbody>
                  {adultTickets > 0 && (
                    <tr className="border-b border-gray-200">
                      <td className="py-3">Vé xem phim - Người lớn</td>
                      <td className="text-center py-3">{adultTickets}</td>
                      <td className="text-right py-3">{adultPrice.toLocaleString()} VNĐ</td>
                      <td className="text-right py-3 font-medium">
                        {(adultTickets * adultPrice).toLocaleString()} VNĐ
                      </td>
                    </tr>
                  )}
                  {childTickets > 0 && (
                    <tr className="border-b border-gray-200">
                      <td className="py-3">Vé xem phim - Trẻ em / Sinh viên</td>
                      <td className="text-center py-3">{childTickets}</td>
                      <td className="text-right py-3">{studentPrice.toLocaleString()} VNĐ</td>
                      <td className="text-right py-3 font-medium">
                        {(childTickets * studentPrice).toLocaleString()} VNĐ
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          )}

          {/* Concessions */}
          {invoiceData.items && invoiceData.items.length > 0 && (
            <div className="mb-6">
              <h2 className="text-lg font-bold mb-3">Đồ ăn & Uống</h2>
              <table className="w-full">
                <thead>
                  <tr className="border-b-2 border-gray-300">
                    <th className="text-left py-2">Sản phẩm</th>
                    <th className="text-center py-2">Số lượng</th>
                    <th className="text-right py-2">Đơn giá</th>
                    <th className="text-right py-2">Thành tiền</th>
                  </tr>
                </thead>
                <tbody>
                  {invoiceData.items.map((item, index) => (
                    <tr key={index} className="border-b border-gray-200">
                      <td className="py-3">{item.name}</td>
                      <td className="text-center py-3">{item.quantity}</td>
                      <td className="text-right py-3">{item.price.toLocaleString()} VNĐ</td>
                      <td className="text-right py-3 font-medium">
                        {(item.price * item.quantity).toLocaleString()} VNĐ
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* Total */}
          <div className="border-t-2 border-black pt-4">
            {calculatedTicketsTotal > 0 && (
              <div className="flex justify-between mb-2">
                <span className="text-gray-600">Tổng tiền vé:</span>
                <span className="font-medium">{calculatedTicketsTotal.toLocaleString()} VNĐ</span>
              </div>
            )}
            {concessionsTotal > 0 && (
              <div className="flex justify-between mb-2">
                <span className="text-gray-600">Tổng tiền đồ ăn:</span>
                <span className="font-medium">{concessionsTotal.toLocaleString()} VNĐ</span>
              </div>
            )}
            <div className="flex justify-between text-2xl font-bold mt-4">
              <span>TỔNG CỘNG:</span>
              <span>{grandTotal.toLocaleString()} VNĐ</span>
            </div>
          </div>

          {/* Footer */}
          <div className="mt-12 pt-6 border-t border-gray-300 text-center text-gray-600">
            <p className="mb-2">Cảm ơn quý khách đã sử dụng dịch vụ!</p>
            <p className="text-sm">Hotline: 1900-xxxx | Email: support@cinemastaff.vn</p>
          </div>
        </div>
      </div>
    </div>
  )
}