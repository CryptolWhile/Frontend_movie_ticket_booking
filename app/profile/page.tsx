"use client"

import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { Input } from "@/components/ui/input"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import Header from "@/components/header"
import { User, Mail, Calendar, MapPin, Clock, Ticket, Star, Edit2, Film, Award } from "lucide-react"
import Image from "next/image"
import { useState } from "react"
import { movies } from "@/lib/movies-data"

const POINTS_PER_BOOKING = 10
const POINTS_PER_REVIEW = 5

// Mock data
const MOCK_USER = {
  name: "Nguyễn Văn A",
  email: "nguyenvana@example.com",
  joinDate: "Tháng 1, 2024",
  totalBookings: 12,
  totalReviews: 8,
  favoriteGenre: "Hành động",
}

const totalPoints = MOCK_USER.totalBookings * POINTS_PER_BOOKING + MOCK_USER.totalReviews * POINTS_PER_REVIEW

const MOCK_BOOKINGS = [
  {
    id: "1",
    movieTitle: "Godzilla: King of the Monsters",
    poster: "/Poster/godzilla.jpg",
    cinema: "CGV Vincom Landmark 81",
    date: "15/01/2025",
    time: "19:30",
    seats: ["A5", "A6"],
    total: "240.000đ",
    status: "confirmed",
  },
  {
    id: "2",
    movieTitle: "Doraemon: Nobita and the Space Heroes",
    poster: "/Poster/doraemonspaceheroes.jpg",
    cinema: "Lotte Cinema Gò Vấp",
    date: "12/01/2025",
    time: "17:00",
    seats: ["B3", "B4"],
    total: "180.000đ",
    status: "completed",
  },
  {
    id: "3",
    movieTitle: "Doraemon: Nobita's Great Adventure in the Antarctic Kachi Kochi",
    poster: "/Poster/doraemonkachikochi.jpg",
    cinema: "Galaxy Nguyễn Du",
    date: "10/01/2025",
    time: "15:30",
    seats: ["C7", "C8"],
    total: "160.000đ",
    status: "completed",
  },
  {
    id: "4",
    movieTitle: "Doraemon: Nobita và những bạn khủng long mới",
    poster: "/Poster/doreamontanchukhunglongcuanobita.jpg",
    cinema: "BHD Bitexco",
    date: "08/01/2025",
    time: "14:00",
    seats: ["D1", "D2"],
    total: "170.000đ",
    status: "completed",
  },
]

const MOCK_REVIEWS = [
  {
    id: "1",
    movieTitle: "Godzilla: King of the Monsters",
    poster: "/Poster/godzilla.jpg",
    rating: 5,
    review:
      "Một bom tấn mãn nhãn! Các trận chiến giữa các Titan thực sự hoành tráng và đầy cảm xúc. Hiệu ứng âm thanh cực kỳ sống động.",
    date: "16/01/2025",
  },
  {
    id: "2",
    movieTitle: "Doraemon: Nobita and the Space Heroes",
    poster: "/Poster/doraemonspaceheroes.jpg",
    rating: 4,
    review:
      "Một chuyến phiêu lưu ngoài vũ trụ đầy vui nhộn. Tình bạn và sự dũng cảm được thể hiện rất đáng yêu, phù hợp cho mọi lứa tuổi.",
    date: "13/01/2025",
  },
  {
    id: "3",
    movieTitle: "Doraemon: Nobita's Great Adventure in the Antarctic Kachi Kochi",
    poster: "/Poster/doraemonkachikochi.jpg",
    rating: 5,
    review: "Một câu chuyện cảm động trong bối cảnh băng giá. Hình ảnh đẹp, ý nghĩa sâu sắc về tình bạn và sự hy sinh.",
    date: "11/01/2025",
  },
  {
    id: "4",
    movieTitle: "Doraemon: Nobita và những bạn khủng long mới",
    poster: "/Poster/doreamontanchukhunglongcuanobita.jpg",
    rating: 4,
    review:
      "Bộ phim chạm đến trái tim với thông điệp về tình bạn và bảo vệ thiên nhiên. Rất thích hai chú khủng long dễ thương của Nobita!",
    date: "09/01/2025",
  },
]

export default function ProfilePage() {
  const [activeTab, setActiveTab] = useState<"bookings" | "reviews">("bookings")
  const [newReview, setNewReview] = useState("")
  const [newRating, setNewRating] = useState(0)
  const [selectedMovieForReview, setSelectedMovieForReview] = useState<string>("")

  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false)
  const [editedUser, setEditedUser] = useState(MOCK_USER)

  const [isReviewDialogOpen, setIsReviewDialogOpen] = useState(false)
  const [isSuccessDialogOpen, setIsSuccessDialogOpen] = useState(false)

  const handleSubmitReview = () => {
    if (newReview.trim() && newRating > 0 && selectedMovieForReview) {
      setIsReviewDialogOpen(false)
      setIsSuccessDialogOpen(true)

      // Reset form after a delay
      setTimeout(() => {
        setNewReview("")
        setNewRating(0)
        setSelectedMovieForReview("")
      }, 500)
    }
  }

  const handleSaveProfile = () => {
    setIsEditDialogOpen(false)
  }

  return (
    <div className="min-h-screen bg-background">
      <Header />

      <div className="relative bg-gradient-to-br from-primary/20 via-background to-background border-b border-border/50">
        <div className="container mx-auto px-6 lg:px-8 max-w-6xl pt-32 pb-16">
          <div className="flex flex-col md:flex-row gap-8 items-start md:items-center">
            {/* Avatar */}
            <div className="relative">
              <div className="h-32 w-32 rounded-full bg-gradient-to-br from-primary to-primary/50 flex items-center justify-center flex-shrink-0 shadow-2xl">
                <User className="h-16 w-16 text-primary-foreground" />
              </div>
              <div className="absolute -bottom-2 -right-2 h-10 w-10 rounded-full bg-primary flex items-center justify-center shadow-lg">
                <Award className="h-5 w-5 text-primary-foreground" />
              </div>
            </div>

            {/* User Info */}
            <div className="flex-1">
              <h1 className="text-4xl md:text-5xl font-bold mb-3 text-balance">{editedUser.name}</h1>
              <div className="flex flex-wrap gap-4 text-muted-foreground mb-4">
                <div className="flex items-center gap-2">
                  <Mail className="h-4 w-4" />
                  <span className="text-sm">{editedUser.email}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Calendar className="h-4 w-4" />
                  <span className="text-sm">Tham gia từ {MOCK_USER.joinDate}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Film className="h-4 w-4" />
                  <span className="text-sm">Thể loại yêu thích: {editedUser.favoriteGenre}</span>
                </div>
              </div>
              <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
                <DialogTrigger asChild>
                  <Button variant="outline" size="sm">
                    <Edit2 className="h-4 w-4 mr-2" />
                    Chỉnh sửa hồ sơ
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Chỉnh sửa hồ sơ</DialogTitle>
                    <DialogDescription>Cập nhật thông tin cá nhân của bạn</DialogDescription>
                  </DialogHeader>
                  <div className="space-y-4 py-4">
                    <div className="space-y-2">
                      <label className="text-sm font-medium">Họ và tên</label>
                      <Input
                        value={editedUser.name}
                        onChange={(e) => setEditedUser({ ...editedUser, name: e.target.value })}
                        placeholder="Nhập họ và tên"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-medium">Email</label>
                      <Input
                        type="email"
                        value={editedUser.email}
                        onChange={(e) => setEditedUser({ ...editedUser, email: e.target.value })}
                        placeholder="Nhập email"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-medium">Thể loại yêu thích</label>
                      <Input
                        value={editedUser.favoriteGenre}
                        onChange={(e) => setEditedUser({ ...editedUser, favoriteGenre: e.target.value })}
                        placeholder="Nhập thể loại phim yêu thích"
                      />
                    </div>
                  </div>
                  <DialogFooter>
                    <Button variant="outline" onClick={() => setIsEditDialogOpen(false)}>
                      Hủy
                    </Button>
                    <Button onClick={handleSaveProfile}>Lưu thay đổi</Button>
                  </DialogFooter>
                </DialogContent>
              </Dialog>
            </div>

            <div className="flex gap-6 md:gap-8">
              <div className="text-center">
                <div className="text-4xl font-bold text-primary mb-1">{totalPoints}</div>
                <div className="text-xs text-muted-foreground uppercase tracking-wide">Điểm tích lũy</div>
                <div className="text-xs text-muted-foreground mt-1">
                  {MOCK_USER.totalBookings} vé • {MOCK_USER.totalReviews} đánh giá
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="sticky top-16 z-10 bg-background/80 backdrop-blur-lg border-b border-border/50">
        <div className="container mx-auto px-6 lg:px-8 max-w-6xl">
          <div className="flex gap-8">
            <button
              onClick={() => setActiveTab("bookings")}
              className={`py-4 px-2 text-sm font-medium transition-all relative ${
                activeTab === "bookings" ? "text-foreground" : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <div className="flex items-center gap-2">
                <Ticket className="h-4 w-4" />
                <span>Vé đã đặt</span>
              </div>
              {activeTab === "bookings" && (
                <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary rounded-full" />
              )}
            </button>
            <button
              onClick={() => setActiveTab("reviews")}
              className={`py-4 px-2 text-sm font-medium transition-all relative ${
                activeTab === "reviews" ? "text-foreground" : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <div className="flex items-center gap-2">
                <Star className="h-4 w-4" />
                <span>Đánh giá của tôi</span>
              </div>
              {activeTab === "reviews" && (
                <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary rounded-full" />
              )}
            </button>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-6 lg:px-8 max-w-6xl py-12">
        {/* Bookings Tab */}
        {activeTab === "bookings" && (
          <div className="space-y-6">
            {MOCK_BOOKINGS.map((booking) => (
              <div
                key={booking.id}
                className="group relative overflow-hidden rounded-xl border border-border/50 bg-card/30 backdrop-blur-sm hover:border-border hover:bg-card/50 transition-all duration-300"
              >
                <div className="flex flex-col md:flex-row gap-6 p-6">
                  {/* Movie Poster */}
                  <div className="relative w-full md:w-40 h-56 flex-shrink-0 rounded-lg overflow-hidden shadow-lg">
                    <Image
                      src={booking.poster || "/placeholder.svg"}
                      alt={booking.movieTitle}
                      fill
                      className="object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                    <div
                      className={`absolute top-3 right-3 px-3 py-1 rounded-full text-xs font-medium backdrop-blur-md ${
                        booking.status === "confirmed" ? "bg-green-500/90 text-white" : "bg-blue-500/90 text-white"
                      }`}
                    >
                      {booking.status === "confirmed" ? "Sắp chiếu" : "Đã xem"}
                    </div>
                  </div>

                  {/* Booking Details */}
                  <div className="flex-1 space-y-4">
                    <h3 className="text-2xl font-bold text-balance">{booking.movieTitle}</h3>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div className="flex items-center gap-3 text-sm">
                        <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                          <MapPin className="h-5 w-5 text-primary" />
                        </div>
                        <div>
                          <div className="text-xs text-muted-foreground">Rạp chiếu</div>
                          <div className="font-medium">{booking.cinema}</div>
                        </div>
                      </div>

                      <div className="flex items-center gap-3 text-sm">
                        <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                          <Calendar className="h-5 w-5 text-primary" />
                        </div>
                        <div>
                          <div className="text-xs text-muted-foreground">Ngày chiếu</div>
                          <div className="font-medium">{booking.date}</div>
                        </div>
                      </div>

                      <div className="flex items-center gap-3 text-sm">
                        <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                          <Clock className="h-5 w-5 text-primary" />
                        </div>
                        <div>
                          <div className="text-xs text-muted-foreground">Giờ chiếu</div>
                          <div className="font-medium">{booking.time}</div>
                        </div>
                      </div>

                      <div className="flex items-center gap-3 text-sm">
                        <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                          <Ticket className="h-5 w-5 text-primary" />
                        </div>
                        <div>
                          <div className="text-xs text-muted-foreground">Ghế ngồi</div>
                          <div className="font-medium">{booking.seats.join(", ")}</div>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center justify-between pt-4 border-t border-border/50">
                      <div>
                        <div className="text-xs text-muted-foreground mb-1">Tổng tiền</div>
                        <div className="text-2xl font-bold text-primary">{booking.total}</div>
                      </div>
                      {booking.status === "completed" && (
                        <Button onClick={() => setIsReviewDialogOpen(true)} size="lg">
                          <Star className="h-4 w-4 mr-2" />
                          Đánh giá phim
                        </Button>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Reviews Tab */}
        {activeTab === "reviews" && (
          <div className="space-y-8">
            <div className="rounded-xl border border-border/50 bg-card/30 backdrop-blur-sm p-8">
              <h3 className="text-2xl font-bold mb-6 flex items-center gap-3">
                <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center">
                  <Edit2 className="h-5 w-5 text-primary" />
                </div>
                Viết đánh giá mới
              </h3>
              <p className="text-muted-foreground mb-6">
                Chia sẻ trải nghiệm của bạn về những bộ phim đã xem. Mỗi đánh giá bạn nhận được {POINTS_PER_REVIEW} điểm
                tích lũy!
              </p>
              <Button onClick={() => setIsReviewDialogOpen(true)} size="lg" className="w-full md:w-auto">
                <Star className="h-4 w-4 mr-2" />
                Viết đánh giá
              </Button>
            </div>

            {/* Existing Reviews */}
            <div>
              <h3 className="text-2xl font-bold mb-6">Đánh giá trước đây</h3>
              <div className="space-y-6">
                {MOCK_REVIEWS.map((review) => (
                  <div
                    key={review.id}
                    className="group rounded-xl border border-border/50 bg-card/30 backdrop-blur-sm hover:border-border hover:bg-card/50 transition-all duration-300 overflow-hidden"
                  >
                    <div className="flex flex-col md:flex-row gap-6 p-6">
                      {/* Movie Poster */}
                      <div className="relative w-full md:w-32 h-44 flex-shrink-0 rounded-lg overflow-hidden shadow-lg">
                        <Image
                          src={review.poster || "/placeholder.svg"}
                          alt={review.movieTitle}
                          fill
                          className="object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                      </div>

                      {/* Review Content */}
                      <div className="flex-1 space-y-4">
                        <div className="flex items-start justify-between gap-4">
                          <h4 className="text-xl font-bold text-balance">{review.movieTitle}</h4>
                          <span className="text-xs text-muted-foreground whitespace-nowrap">{review.date}</span>
                        </div>

                        <div className="flex gap-1">
                          {[1, 2, 3, 4, 5].map((star) => (
                            <Star
                              key={star}
                              className={`h-5 w-5 ${
                                star <= review.rating ? "fill-yellow-500 text-yellow-500" : "text-muted-foreground/30"
                              }`}
                            />
                          ))}
                        </div>

                        <p className="text-muted-foreground leading-relaxed">{review.review}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>

      <Dialog open={isReviewDialogOpen} onOpenChange={setIsReviewDialogOpen}>
        <DialogContent className="sm:max-w-[600px]">
          <DialogHeader>
            <DialogTitle className="text-2xl flex items-center gap-3">
              <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center">
                <Star className="h-5 w-5 text-primary" />
              </div>
              Viết đánh giá phim
            </DialogTitle>
            <DialogDescription>
              Chia sẻ cảm nhận của bạn về bộ phim. Đánh giá của bạn sẽ giúp người khác có thêm thông tin khi chọn phim!
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-6 py-4">
            <div>
              <label className="text-sm font-medium mb-3 block">Chọn phim</label>
              <Select value={selectedMovieForReview} onValueChange={setSelectedMovieForReview}>
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Chọn phim để đánh giá" />
                </SelectTrigger>
                <SelectContent>
                  {movies.map((movie) => (
                    <SelectItem key={movie.id} value={movie.id.toString()}>
                      {movie.title}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <label className="text-sm font-medium mb-3 block">Đánh giá của bạn</label>
              <div className="flex gap-2 justify-center p-4 bg-muted/50 rounded-lg">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    onClick={() => setNewRating(star)}
                    className="transition-all hover:scale-110 active:scale-95"
                  >
                    <Star
                      className={`h-12 w-12 ${
                        star <= newRating ? "fill-yellow-500 text-yellow-500" : "text-muted-foreground/30"
                      }`}
                    />
                  </button>
                ))}
              </div>
              {newRating > 0 && (
                <p className="text-center text-sm text-muted-foreground mt-2">
                  {newRating === 5 && "Xuất sắc! ⭐"}
                  {newRating === 4 && "Rất tốt! 👍"}
                  {newRating === 3 && "Tốt 👌"}
                  {newRating === 2 && "Tạm được 😐"}
                  {newRating === 1 && "Không hay 👎"}
                </p>
              )}
            </div>
            <div>
              <label className="text-sm font-medium mb-3 block">Nội dung đánh giá</label>
              <Textarea
                placeholder="Chia sẻ cảm nhận của bạn về bộ phim... Diễn xuất, kịch bản, hình ảnh, âm nhạc..."
                value={newReview}
                onChange={(e) => setNewReview(e.target.value)}
                className="min-h-32 resize-none"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsReviewDialogOpen(false)}>
              Hủy
            </Button>
            <Button
              onClick={handleSubmitReview}
              disabled={!newReview.trim() || newRating === 0 || !selectedMovieForReview}
            >
              <Star className="h-4 w-4 mr-2" />
              Gửi đánh giá
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={isSuccessDialogOpen} onOpenChange={setIsSuccessDialogOpen}>
        <DialogContent className="sm:max-w-[400px]">
          <div className="flex flex-col items-center text-center py-6">
            <div className="h-20 w-20 rounded-full bg-green-500/10 flex items-center justify-center mb-6">
              <Star className="h-10 w-10 text-green-500 fill-green-500" />
            </div>
            <DialogTitle className="text-2xl mb-3">Cảm ơn bạn!</DialogTitle>
            <DialogDescription className="text-base mb-6">
              Đánh giá của bạn đã được gửi thành công. Bạn nhận được{" "}
              <span className="font-bold text-primary">{POINTS_PER_REVIEW} điểm</span> tích lũy!
            </DialogDescription>
            <Button onClick={() => setIsSuccessDialogOpen(false)} className="w-full">
              Đóng
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}
