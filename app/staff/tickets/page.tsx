"use client"

import { useState } from "react"
import StaffHeader from "@/components/staff-header"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { movies, type Movie } from "@/lib/movies-data"
import { type Showtime, getShowtimesByBranchAndDate, weekDays } from "@/lib/showtimes-data"
import { concessions } from "@/lib/concessions-data"
import { MapPin, Calendar, Clock, Users, ShoppingBag, Check, ChevronRight, ChevronLeft } from "lucide-react"
import Image from "next/image"

type Step = "branch" | "movie" | "showtime" | "tickets" | "seats" | "customer" | "concessions" | "review"

export default function StaffTicketSales() {
  const [currentStep, setCurrentStep] = useState<Step>("branch")
  const [selectedBranch, setSelectedBranch] = useState<"HCM" | "HN" | null>(null)
  const [selectedMovie, setSelectedMovie] = useState<Movie | null>(null)
  const [selectedDate, setSelectedDate] = useState<string>(weekDays[0].date)
  const [selectedShowtime, setSelectedShowtime] = useState<Showtime | null>(null)
  const [adultTickets, setAdultTickets] = useState(0)
  const [childTickets, setChildTickets] = useState(0)
  const [selectedSeats, setSelectedSeats] = useState<string[]>([])
  const [customerInfo, setCustomerInfo] = useState({ name: "", phone: "", email: "" })
  const [selectedConcessions, setSelectedConcessions] = useState<{ id: string; quantity: number }[]>([])

  const ADULT_TICKET_PRICE = 90000
  const CHILD_TICKET_PRICE = 45000
  const rows = ["A", "B", "C", "D", "E"]
  const seatsPerRow = 8

  // Generate seat map
  const generateSeats = () => {
    const bookedSeats = ["A3", "A4", "B5", "C2", "C3", "D6", "E4", "E5"]
    return rows.map((row) =>
      Array.from({ length: seatsPerRow }, (_, i) => {
        const seatNumber = `${row}${i + 1}`
        return {
          id: seatNumber,
          isBooked: bookedSeats.includes(seatNumber),
        }
      }),
    )
  }

  const seatMap = generateSeats()

  const toggleSeat = (seatId: string) => {
    const totalTickets = adultTickets + childTickets
    if (selectedSeats.includes(seatId)) {
      setSelectedSeats((prev) => prev.filter((s) => s !== seatId))
    } else if (selectedSeats.length < totalTickets) {
      setSelectedSeats((prev) => [...prev, seatId])
    }
  }

  const updateConcessionQuantity = (id: string, quantity: number) => {
    if (quantity === 0) {
      setSelectedConcessions((prev) => prev.filter((c) => c.id !== id))
    } else {
      setSelectedConcessions((prev) => {
        const existing = prev.find((c) => c.id === id)
        if (existing) {
          return prev.map((c) => (c.id === id ? { ...c, quantity } : c))
        }
        return [...prev, { id, quantity }]
      })
    }
  }

  const ticketsTotal = adultTickets * ADULT_TICKET_PRICE + childTickets * CHILD_TICKET_PRICE
  const concessionsTotal = selectedConcessions.reduce((sum, item) => {
    const concession = concessions.find((c) => c.id === item.id)
    return sum + (concession?.price || 0) * item.quantity
  }, 0)
  const grandTotal = ticketsTotal + concessionsTotal

  const handleComplete = () => {
    const invoiceData = {
      type: selectedConcessions.length > 0 ? "both" : "ticket",
      invoiceNumber: `INV-${new Date().getFullYear()}-${String(Math.floor(Math.random() * 10000)).padStart(4, "0")}`,
      date: new Date().toLocaleString("vi-VN"),
      branch: selectedBranch === "HCM" ? "Hồ Chí Minh" : "Hà Nội",
      movie: {
        title: selectedMovie?.title || "",
        showtime: `${selectedShowtime?.time} - ${selectedShowtime?.date}`,
        room: selectedShowtime?.room || "",
        seats: selectedSeats,
        adultTickets,
        childTickets,
      },
      items: selectedConcessions.map((item) => {
        const concession = concessions.find((c) => c.id === item.id)
        return {
          name: concession?.name || "",
          quantity: item.quantity,
          price: concession?.price || 0,
        }
      }),
      customer: customerInfo.name ? customerInfo : undefined,
      ticketsTotal,
      concessionsTotal: concessionsTotal > 0 ? concessionsTotal : undefined,
      grandTotal,
    }

    sessionStorage.setItem("invoiceData", JSON.stringify(invoiceData))
    window.location.href = "/staff/invoice"
  }

  const filteredShowtimes = selectedBranch ? getShowtimesByBranchAndDate(selectedBranch, selectedDate) : []

  return (
    <>
      <StaffHeader />
      {/* CHANGE> Using semantic bg-background instead of bg-black */}
      <main className="min-h-screen bg-background">
        <div className="container mx-auto px-4 py-8">
          <div className="flex gap-8">
            {/* Main Content */}
            <div className="flex-1">
              <div className="mb-8">
                <h1 className="text-3xl font-bold text-foreground mb-2">Bán vé phim</h1>
                <p className="text-muted-foreground">Chọn phim và chỗ ngồi cho khách hàng</p>
              </div>

              {/* Step 1: Branch Selection */}
              {currentStep === "branch" && (
                <div className="space-y-6">
                  <div className="flex items-center gap-3 mb-6">
                    <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary text-primary-foreground font-bold">
                      1
                    </div>
                    <h2 className="text-xl font-bold text-foreground">Chọn chi nhánh</h2>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    {[
                      { id: "HCM", name: "Hồ Chí Minh", address: "123 Nguyễn Huệ, Q.1" },
                      { id: "HN", name: "Hà Nội", address: "456 Hoàn Kiếm, Q.Hoàn Kiếm" },
                    ].map((branch) => (
                      <button
                        key={branch.id}
                        onClick={() => {
                          setSelectedBranch(branch.id as "HCM" | "HN")
                          setCurrentStep("movie")
                        }}
                        className="group relative overflow-hidden rounded-xl border border-border bg-card p-8 text-left hover:bg-accent transition-all"
                      >
                        <MapPin className="h-8 w-8 text-muted-foreground mb-4" />
                        <h3 className="text-2xl font-bold text-foreground mb-2">{branch.name}</h3>
                        <p className="text-muted-foreground">{branch.address}</p>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Step 2: Movie Selection */}
              {currentStep === "movie" && (
                <div className="space-y-6">
                  <div className="flex items-center justify-between mb-6">
                    <div className="flex items-center gap-3">
                      <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary text-primary-foreground font-bold">
                        2
                      </div>
                      <h2 className="text-xl font-bold text-foreground">Chọn phim</h2>
                    </div>
                    <Button
                      onClick={() => setCurrentStep("branch")}
                      variant="outline"
                      className="bg-primary text-primary-foreground hover:bg-primary/90"
                    >
                      <ChevronLeft className="mr-2 h-4 w-4" />
                      Quay lại
                    </Button>
                  </div>
                  <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
                    {movies
                      .filter((m) => m.isNowShowing)
                      .map((movie) => (
                        <button
                          key={movie.id}
                          onClick={() => {
                            setSelectedMovie(movie)
                            setCurrentStep("showtime")
                          }}
                          className="group relative overflow-hidden rounded-xl border border-border bg-card hover:bg-accent transition-all"
                        >
                          <div className="aspect-[2/3] relative">
                            <Image
                              src={movie.image || "/placeholder.svg"}
                              alt={movie.title}
                              fill
                              className="object-cover"
                            />
                          </div>
                          <div className="p-4">
                            <h3 className="font-bold text-foreground mb-1 line-clamp-1">{movie.title}</h3>
                            <p className="text-sm text-muted-foreground">{movie.duration}</p>
                          </div>
                        </button>
                      ))}
                  </div>
                </div>
              )}

              {/* Step 3: Showtime Selection */}
              {currentStep === "showtime" && selectedMovie && (
                <div className="space-y-6">
                  <div className="flex items-center justify-between mb-6">
                    <div className="flex items-center gap-3">
                      <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary text-primary-foreground font-bold">
                        3
                      </div>
                      <h2 className="text-xl font-bold text-foreground">Chọn suất chiếu</h2>
                    </div>
                    <Button
                      onClick={() => setCurrentStep("movie")}
                      variant="outline"
                      className="bg-primary text-primary-foreground hover:bg-primary/90"
                    >
                      <ChevronLeft className="mr-2 h-4 w-4" />
                      Quay lại
                    </Button>
                  </div>

                  {/* Date Selection */}
                  <div className="flex gap-2 overflow-x-auto pb-2">
                    {weekDays.map((day) => (
                      <button
                        key={day.id}
                        onClick={() => setSelectedDate(day.date)}
                        className={`flex-shrink-0 px-6 py-3 rounded-lg font-medium transition-colors ${
                          selectedDate === day.date
                            ? "bg-primary text-primary-foreground"
                            : "bg-accent text-foreground hover:bg-accent/80"
                        }`}
                      >
                        {day.label}
                        <div className="text-xs mt-1 opacity-80">{day.date}</div>
                      </button>
                    ))}
                  </div>

                  {/* Showtime Grid */}
                  <div className="grid grid-cols-3 lg:grid-cols-4 gap-3">
                    {filteredShowtimes
                      .filter((st) => st.movieId === selectedMovie.id)
                      .map((showtime) => (
                        <button
                          key={showtime.id}
                          onClick={() => {
                            setSelectedShowtime(showtime)
                            setCurrentStep("tickets")
                          }}
                          className="rounded-xl border border-border bg-card p-4 hover:bg-accent transition-all"
                        >
                          <div className="flex items-center gap-2 mb-2">
                            <Clock className="h-4 w-4 text-muted-foreground" />
                            <span className="text-lg font-bold text-foreground">{showtime.time}</span>
                          </div>
                          <div className="text-sm text-muted-foreground">
                            Phòng {showtime.room} • {showtime.availableSeats} chỗ
                          </div>
                        </button>
                      ))}
                  </div>
                </div>
              )}

              {currentStep === "tickets" && (
                <div className="space-y-6">
                  <div className="flex items-center justify-between mb-6">
                    <div className="flex items-center gap-3">
                      <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary text-primary-foreground font-bold">
                        4
                      </div>
                      <h2 className="text-xl font-bold text-foreground">Chọn loại vé</h2>
                    </div>
                    <Button
                      onClick={() => setCurrentStep("showtime")}
                      variant="outline"
                      className="bg-primary text-primary-foreground hover:bg-primary/90"
                    >
                      <ChevronLeft className="mr-2 h-4 w-4" />
                      Quay lại
                    </Button>
                  </div>

                  <div className="max-w-2xl space-y-4">
                    {/* Adult Tickets */}
                    <div className="rounded-xl border border-border bg-card p-6">
                      <div className="flex items-center justify-between mb-4">
                        <div>
                          <h3 className="text-xl font-bold text-foreground mb-1">Vé người lớn</h3>
                          <p className="text-2xl font-bold text-foreground">
                            {ADULT_TICKET_PRICE.toLocaleString()} VNĐ
                          </p>
                        </div>
                        <div className="flex items-center gap-4">
                          <Button
                            onClick={() => setAdultTickets(Math.max(0, adultTickets - 1))}
                            variant="outline"
                            size="lg"
                            className="h-12 w-12 p-0 bg-primary text-primary-foreground hover:bg-primary/90"
                          >
                            -
                          </Button>
                          <span className="text-3xl font-bold text-foreground w-12 text-center">{adultTickets}</span>
                          <Button
                            onClick={() => setAdultTickets(adultTickets + 1)}
                            variant="outline"
                            size="lg"
                            className="h-12 w-12 p-0 bg-primary text-primary-foreground hover:bg-primary/90"
                          >
                            +
                          </Button>
                        </div>
                      </div>
                    </div>

                    {/* Child/Student Tickets */}
                    <div className="rounded-xl border border-border bg-card p-6">
                      <div className="flex items-center justify-between mb-4">
                        <div>
                          <h3 className="text-xl font-bold text-foreground mb-1">Vé trẻ em / Sinh viên</h3>
                          <p className="text-2xl font-bold text-foreground">
                            {CHILD_TICKET_PRICE.toLocaleString()} VNĐ
                          </p>
                        </div>
                        <div className="flex items-center gap-4">
                          <Button
                            onClick={() => setChildTickets(Math.max(0, childTickets - 1))}
                            variant="outline"
                            size="lg"
                            className="h-12 w-12 p-0 bg-primary text-primary-foreground hover:bg-primary/90"
                          >
                            -
                          </Button>
                          <span className="text-3xl font-bold text-foreground w-12 text-center">{childTickets}</span>
                          <Button
                            onClick={() => setChildTickets(childTickets + 1)}
                            variant="outline"
                            size="lg"
                            className="h-12 w-12 p-0 bg-primary text-primary-foreground hover:bg-primary/90"
                          >
                            +
                          </Button>
                        </div>
                      </div>
                    </div>

                    {/* Total Summary */}
                    {(adultTickets > 0 || childTickets > 0) && (
                      <div className="rounded-xl border border-border bg-gradient-to-br from-accent to-transparent p-6">
                        <div className="flex justify-between items-center mb-2">
                          <span className="text-muted-foreground">Tổng số vé:</span>
                          <span className="text-xl font-bold text-foreground">{adultTickets + childTickets} vé</span>
                        </div>
                        <div className="flex justify-between items-center">
                          <span className="text-muted-foreground">Tổng tiền vé:</span>
                          <span className="text-2xl font-bold text-foreground">
                            {ticketsTotal.toLocaleString()} VNĐ
                          </span>
                        </div>
                      </div>
                    )}
                  </div>

                  <Button
                    onClick={() => setCurrentStep("seats")}
                    disabled={adultTickets + childTickets === 0}
                    className="w-full bg-primary text-primary-foreground hover:bg-primary/90 h-12 text-base font-medium"
                  >
                    Tiếp tục chọn chỗ ngồi
                    <ChevronRight className="ml-2 h-5 w-5" />
                  </Button>
                </div>
              )}

              {currentStep === "seats" && (
                <div className="space-y-6">
                  <div className="flex items-center justify-between mb-6">
                    <div className="flex items-center gap-3">
                      <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary text-primary-foreground font-bold">
                        5
                      </div>
                      <h2 className="text-xl font-bold text-foreground">
                        Chọn chỗ ngồi ({selectedSeats.length}/{adultTickets + childTickets})
                      </h2>
                    </div>
                    <Button
                      onClick={() => setCurrentStep("tickets")}
                      variant="outline"
                      className="bg-primary text-primary-foreground hover:bg-primary/90"
                    >
                      <ChevronLeft className="mr-2 h-4 w-4" />
                      Quay lại
                    </Button>
                  </div>

                  {/* Screen */}
                  <div className="mb-8">
                    <div className="h-2 bg-gradient-to-b from-primary/50 to-transparent rounded-t-full mb-2" />
                    <p className="text-center text-muted-foreground text-sm">Màn hình</p>
                  </div>

                  {/* Seat Map */}
                  <div className="flex flex-col items-center gap-2">
                    {seatMap.map((row, rowIndex) => (
                      <div key={rowIndex} className="flex gap-2">
                        {row.map((seat) => (
                          <button
                            key={seat.id}
                            onClick={() => !seat.isBooked && toggleSeat(seat.id)}
                            disabled={seat.isBooked}
                            className={`h-10 w-10 rounded-lg text-xs font-medium transition-all ${
                              seat.isBooked
                                ? "bg-accent/50 text-muted-foreground cursor-not-allowed"
                                : selectedSeats.includes(seat.id)
                                  ? "bg-primary text-primary-foreground"
                                  : "bg-accent text-foreground hover:bg-accent/80"
                            }`}
                          >
                            {seat.id}
                          </button>
                        ))}
                      </div>
                    ))}
                  </div>

                  {/* Legend */}
                  <div className="flex justify-center gap-6 mt-6">
                    <div className="flex items-center gap-2">
                      <div className="h-6 w-6 rounded bg-accent" />
                      <span className="text-sm text-muted-foreground">Trống</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="h-6 w-6 rounded bg-primary" />
                      <span className="text-sm text-muted-foreground">Đã chọn</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="h-6 w-6 rounded bg-accent/50" />
                      <span className="text-sm text-muted-foreground">Đã đặt</span>
                    </div>
                  </div>

                  <Button
                    onClick={() => setCurrentStep("customer")}
                    disabled={selectedSeats.length !== adultTickets + childTickets}
                    className="w-full bg-primary text-primary-foreground hover:bg-primary/90 h-12 text-base font-medium"
                  >
                    Tiếp tục
                    <ChevronRight className="ml-2 h-5 w-5" />
                  </Button>
                </div>
              )}

              {currentStep === "customer" && (
                <div className="space-y-6">
                  <div className="flex items-center justify-between mb-6">
                    <div className="flex items-center gap-3">
                      <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary text-primary-foreground font-bold">
                        6
                      </div>
                      <h2 className="text-xl font-bold text-foreground">Thông tin khách hàng (Tùy chọn)</h2>
                    </div>
                    <Button
                      onClick={() => setCurrentStep("seats")}
                      variant="outline"
                      className="bg-primary text-primary-foreground hover:bg-primary/90"
                    >
                      <ChevronLeft className="mr-2 h-4 w-4" />
                      Quay lại
                    </Button>
                  </div>

                  <div className="space-y-4 max-w-2xl">
                    <div>
                      <Label htmlFor="name" className="text-foreground mb-2 block">
                        Họ tên
                      </Label>
                      <Input
                        id="name"
                        value={customerInfo.name}
                        onChange={(e) => setCustomerInfo({ ...customerInfo, name: e.target.value })}
                        className="bg-accent border-border text-foreground h-12"
                        placeholder="Nhập họ tên khách hàng"
                      />
                    </div>
                    <div>
                      <Label htmlFor="phone" className="text-foreground mb-2 block">
                        Số điện thoại
                      </Label>
                      <Input
                        id="phone"
                        value={customerInfo.phone}
                        onChange={(e) => setCustomerInfo({ ...customerInfo, phone: e.target.value })}
                        className="bg-accent border-border text-foreground h-12"
                        placeholder="Nhập số điện thoại"
                      />
                    </div>
                    <div>
                      <Label htmlFor="email" className="text-foreground mb-2 block">
                        Email
                      </Label>
                      <Input
                        id="email"
                        type="email"
                        value={customerInfo.email}
                        onChange={(e) => setCustomerInfo({ ...customerInfo, email: e.target.value })}
                        className="bg-accent border-border text-foreground h-12"
                        placeholder="Nhập email"
                      />
                    </div>
                  </div>

                  <div className="flex gap-3">
                    <Button
                      onClick={() => setCurrentStep("concessions")}
                      className="flex-1 bg-primary text-primary-foreground hover:bg-primary/90 h-12 text-base font-medium"
                    >
                      Tiếp tục
                      <ChevronRight className="ml-2 h-5 w-5" />
                    </Button>
                    <Button
                      onClick={() => {
                        setCustomerInfo({ name: "", phone: "", email: "" })
                        setCurrentStep("concessions")
                      }}
                      variant="outline"
                      className="bg-primary text-primary-foreground hover:bg-primary/90 h-12"
                    >
                      Bỏ qua
                    </Button>
                  </div>
                </div>
              )}

              {currentStep === "concessions" && (
                <div className="space-y-6">
                  <div className="flex items-center justify-between mb-6">
                    <div className="flex items-center gap-3">
                      <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary text-primary-foreground font-bold">
                        7
                      </div>
                      <h2 className="text-xl font-bold text-foreground">Thêm đồ ăn (Tùy chọn)</h2>
                    </div>
                    <Button
                      onClick={() => setCurrentStep("customer")}
                      variant="outline"
                      className="bg-primary text-primary-foreground hover:bg-primary/90"
                    >
                      <ChevronLeft className="mr-2 h-4 w-4" />
                      Quay lại
                    </Button>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {concessions.map((item) => {
                      const quantity = selectedConcessions.find((c) => c.id === item.id)?.quantity || 0
                      return (
                        <div
                          key={item.id}
                          className="rounded-xl border border-border bg-card p-6 flex items-center justify-between"
                        >
                          <div className="flex-1">
                            <h3 className="font-bold text-foreground mb-1">{item.name}</h3>
                            <p className="text-sm text-muted-foreground mb-2">{item.description}</p>
                            <p className="text-lg font-bold text-foreground">{item.price.toLocaleString()} VNĐ</p>
                          </div>
                          <div className="flex items-center gap-3">
                            <Button
                              onClick={() => updateConcessionQuantity(item.id, Math.max(0, quantity - 1))}
                              variant="outline"
                              size="sm"
                              className="h-10 w-10 p-0 bg-primary text-primary-foreground hover:bg-primary/90"
                            >
                              -
                            </Button>
                            <span className="text-foreground font-bold w-8 text-center">{quantity}</span>
                            <Button
                              onClick={() => updateConcessionQuantity(item.id, quantity + 1)}
                              variant="outline"
                              size="sm"
                              className="h-10 w-10 p-0 bg-primary text-primary-foreground hover:bg-primary/90"
                            >
                              +
                            </Button>
                          </div>
                        </div>
                      )
                    })}
                  </div>

                  <div className="flex gap-3">
                    <Button
                      onClick={() => setCurrentStep("review")}
                      className="flex-1 bg-primary text-primary-foreground hover:bg-primary/90 h-12 text-base font-medium"
                    >
                      Xem lại đơn hàng
                      <ChevronRight className="ml-2 h-5 w-5" />
                    </Button>
                    <Button
                      onClick={() => {
                        setSelectedConcessions([])
                        setCurrentStep("review")
                      }}
                      variant="outline"
                      className="bg-primary text-primary-foreground hover:bg-primary/90 h-12"
                    >
                      Bỏ qua
                    </Button>
                  </div>
                </div>
              )}

              {currentStep === "review" && selectedMovie && selectedShowtime && (
                <div className="space-y-6">
                  <div className="flex items-center justify-between mb-6">
                    <div className="flex items-center gap-3">
                      <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary text-primary-foreground font-bold">
                        8
                      </div>
                      <h2 className="text-xl font-bold text-foreground">Xác nhận đơn hàng</h2>
                    </div>
                    <Button
                      onClick={() => setCurrentStep("concessions")}
                      variant="outline"
                      className="bg-primary text-primary-foreground hover:bg-primary/90"
                    >
                      <ChevronLeft className="mr-2 h-4 w-4" />
                      Quay lại
                    </Button>
                  </div>

                  <div className="space-y-4">
                    {/* Movie & Showtime */}
                    <div className="rounded-xl border border-border bg-card p-6">
                      <h3 className="font-bold text-foreground mb-4">Thông tin vé</h3>
                      <div className="space-y-2 text-muted-foreground">
                        <p>
                          <span className="text-muted-foreground">Phim:</span>{" "}
                          <span className="text-foreground">{selectedMovie.title}</span>
                        </p>
                        <p>
                          <span className="text-muted-foreground">Chi nhánh:</span>{" "}
                          <span className="text-foreground">{selectedBranch === "HCM" ? "Hồ Chí Minh" : "Hà Nội"}</span>
                        </p>
                        <p>
                          <span className="text-muted-foreground">Suất chiếu:</span>{" "}
                          <span className="text-foreground">
                            {selectedShowtime.time} - {selectedShowtime.date} - Phòng {selectedShowtime.room}
                          </span>
                        </p>
                        <p>
                          <span className="text-muted-foreground">Vé người lớn:</span>{" "}
                          <span className="text-foreground">
                            {adultTickets} x {ADULT_TICKET_PRICE.toLocaleString()} VNĐ
                          </span>
                        </p>
                        <p>
                          <span className="text-muted-foreground">Vé trẻ em/SV:</span>{" "}
                          <span className="text-foreground">
                            {childTickets} x {CHILD_TICKET_PRICE.toLocaleString()} VNĐ
                          </span>
                        </p>
                        <p>
                          <span className="text-muted-foreground">Ghế:</span>{" "}
                          <span className="text-foreground">{selectedSeats.join(", ")}</span>
                        </p>
                      </div>
                    </div>

                    {/* Customer Info */}
                    {customerInfo.name && (
                      <div className="rounded-xl border border-border bg-card p-6">
                        <h3 className="font-bold text-foreground mb-4">Thông tin khách hàng</h3>
                        <div className="space-y-2 text-muted-foreground">
                          <p>
                            <span className="text-muted-foreground">Họ tên:</span>{" "}
                            <span className="text-foreground">{customerInfo.name}</span>
                          </p>
                          {customerInfo.phone && (
                            <p>
                              <span className="text-muted-foreground">SĐT:</span>{" "}
                              <span className="text-foreground">{customerInfo.phone}</span>
                            </p>
                          )}
                          {customerInfo.email && (
                            <p>
                              <span className="text-muted-foreground">Email:</span>{" "}
                              <span className="text-foreground">{customerInfo.email}</span>
                            </p>
                          )}
                        </div>
                      </div>
                    )}

                    {/* Concessions */}
                    {selectedConcessions.length > 0 && (
                      <div className="rounded-xl border border-border bg-card p-6">
                        <h3 className="font-bold text-foreground mb-4">Đồ ăn & Uống</h3>
                        <div className="space-y-2">
                          {selectedConcessions.map((item) => {
                            const concession = concessions.find((c) => c.id === item.id)
                            return (
                              <div key={item.id} className="flex justify-between text-muted-foreground">
                                <span>
                                  {concession?.name} x{item.quantity}
                                </span>
                                <span className="text-foreground">
                                  {((concession?.price || 0) * item.quantity).toLocaleString()} VNĐ
                                </span>
                              </div>
                            )
                          })}
                        </div>
                      </div>
                    )}
                  </div>

                  <Button
                    onClick={handleComplete}
                    className="w-full bg-primary text-primary-foreground hover:bg-primary/90 h-14 text-lg font-bold"
                  >
                    <Check className="mr-2 h-5 w-5" />
                    Hoàn tất & Xuất hóa đơn
                  </Button>
                </div>
              )}
            </div>

            {/* Order Summary Sidebar */}
            <div className="w-80 flex-shrink-0">
              <div className="sticky top-24 rounded-xl border border-border bg-card backdrop-blur-sm p-6">
                <h3 className="text-xl font-bold text-foreground mb-6">Tóm tắt đơn hàng</h3>

                <div className="space-y-4 mb-6">
                  {selectedBranch && (
                    <div className="flex items-center gap-3 text-muted-foreground">
                      <MapPin className="h-5 w-5 text-muted-foreground" />
                      <span>{selectedBranch === "HCM" ? "Hồ Chí Minh" : "Hà Nội"}</span>
                    </div>
                  )}
                  {selectedMovie && (
                    <div className="flex items-center gap-3 text-muted-foreground">
                      <Calendar className="h-5 w-5 text-muted-foreground" />
                      <span className="line-clamp-1">{selectedMovie.title}</span>
                    </div>
                  )}
                  {selectedShowtime && (
                    <div className="flex items-center gap-3 text-muted-foreground">
                      <Clock className="h-5 w-5 text-muted-foreground" />
                      <span>
                        {selectedShowtime.time} - Phòng {selectedShowtime.room}
                      </span>
                    </div>
                  )}
                  {(adultTickets > 0 || childTickets > 0) && (
                    <div className="flex items-center gap-3 text-muted-foreground">
                      <Users className="h-5 w-5 text-muted-foreground" />
                      <span>
                        {adultTickets > 0 && `${adultTickets} NL`}
                        {adultTickets > 0 && childTickets > 0 && ", "}
                        {childTickets > 0 && `${childTickets} TE/SV`}
                      </span>
                    </div>
                  )}
                  {selectedSeats.length > 0 && (
                    <div className="text-muted-foreground">
                      <span className="text-muted-foreground">Ghế: </span>
                      <span className="text-foreground">{selectedSeats.join(", ")}</span>
                    </div>
                  )}
                  {selectedConcessions.length > 0 && (
                    <div className="flex items-center gap-3 text-muted-foreground">
                      <ShoppingBag className="h-5 w-5 text-muted-foreground" />
                      <span>{selectedConcessions.reduce((sum, c) => sum + c.quantity, 0)} món</span>
                    </div>
                  )}
                </div>

                <div className="border-t border-border pt-4 space-y-3">
                  {adultTickets > 0 && (
                    <div className="flex justify-between text-muted-foreground">
                      <span>Vé NL ({adultTickets})</span>
                      <span className="text-foreground">
                        {(adultTickets * ADULT_TICKET_PRICE).toLocaleString()} VNĐ
                      </span>
                    </div>
                  )}
                  {childTickets > 0 && (
                    <div className="flex justify-between text-muted-foreground">
                      <span>Vé TE/SV ({childTickets})</span>
                      <span className="text-foreground">
                        {(childTickets * CHILD_TICKET_PRICE).toLocaleString()} VNĐ
                      </span>
                    </div>
                  )}
                  {concessionsTotal > 0 && (
                    <div className="flex justify-between text-muted-foreground">
                      <span>Đồ ăn & Uống</span>
                      <span className="text-foreground">{concessionsTotal.toLocaleString()} VNĐ</span>
                    </div>
                  )}
                  <div className="border-t border-border pt-3 flex justify-between text-foreground font-bold text-lg">
                    <span>Tổng cộng</span>
                    <span>{grandTotal.toLocaleString()} VNĐ</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </>
  )
}
