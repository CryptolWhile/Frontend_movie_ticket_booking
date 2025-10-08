"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Search, Star, Check, X, Trash2 } from "lucide-react"
import { reviews as initialReviews, type Review } from "@/lib/reviews-data"
import { movies } from "@/lib/movies-data"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"

export default function ReviewsManagementPage() {
  const [reviews, setReviews] = useState<Review[]>(initialReviews)
  const [searchQuery, setSearchQuery] = useState("")
  const [filterStatus, setFilterStatus] = useState<"ALL" | "pending" | "approved" | "rejected">("ALL")
  const [filterMovie, setFilterMovie] = useState<"ALL" | number>("ALL")
  const [filterRating, setFilterRating] = useState<"ALL" | number>("ALL")

  const filteredReviews = reviews.filter((review) => {
    const matchesSearch =
      review.userName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      review.comment.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesStatus = filterStatus === "ALL" || review.status === filterStatus
    const matchesMovie = filterMovie === "ALL" || review.movieId === filterMovie
    const matchesRating = filterRating === "ALL" || review.rating === filterRating
    return matchesSearch && matchesStatus && matchesMovie && matchesRating
  })

  const handleApprove = (id: string) => {
    setReviews(reviews.map((r) => (r.id === id ? { ...r, status: "approved" as const } : r)))
  }

  const handleReject = (id: string) => {
    setReviews(reviews.map((r) => (r.id === id ? { ...r, status: "rejected" as const } : r)))
  }

  const handleDelete = (id: string) => {
    if (confirm("Bạn có chắc chắn muốn xóa đánh giá này?")) {
      setReviews(reviews.filter((r) => r.id !== id))
    }
  }

  const stats = {
    total: reviews.length,
    pending: reviews.filter((r) => r.status === "pending").length,
    approved: reviews.filter((r) => r.status === "approved").length,
    rejected: reviews.filter((r) => r.status === "rejected").length,
  }

  return (
    <div className="p-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight mb-2">Quản lý đánh giá</h1>
        <p className="text-muted-foreground">Kiểm duyệt và quản lý đánh giá của người dùng</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <div className="border border-border/50 rounded-lg p-4 bg-card/50 backdrop-blur-sm">
          <p className="text-sm text-muted-foreground mb-1">Tổng đánh giá</p>
          <p className="text-2xl font-bold">{stats.total}</p>
        </div>
        <div className="border border-border/50 rounded-lg p-4 bg-card/50 backdrop-blur-sm">
          <p className="text-sm text-muted-foreground mb-1">Chờ duyệt</p>
          <p className="text-2xl font-bold text-yellow-500">{stats.pending}</p>
        </div>
        <div className="border border-border/50 rounded-lg p-4 bg-card/50 backdrop-blur-sm">
          <p className="text-sm text-muted-foreground mb-1">Đã duyệt</p>
          <p className="text-2xl font-bold text-green-500">{stats.approved}</p>
        </div>
        <div className="border border-border/50 rounded-lg p-4 bg-card/50 backdrop-blur-sm">
          <p className="text-sm text-muted-foreground mb-1">Đã từ chối</p>
          <p className="text-2xl font-bold text-red-500">{stats.rejected}</p>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-col md:flex-row gap-4 mb-6">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Tìm kiếm theo tên người dùng hoặc nội dung..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10"
          />
        </div>
        <Select value={filterStatus} onValueChange={(value: any) => setFilterStatus(value)}>
          <SelectTrigger className="w-full md:w-[180px]">
            <SelectValue placeholder="Trạng thái" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="ALL">Tất cả trạng thái</SelectItem>
            <SelectItem value="pending">Chờ duyệt</SelectItem>
            <SelectItem value="approved">Đã duyệt</SelectItem>
            <SelectItem value="rejected">Đã từ chối</SelectItem>
          </SelectContent>
        </Select>
        <Select
          value={String(filterMovie)}
          onValueChange={(value) => setFilterMovie(value === "ALL" ? "ALL" : Number(value))}
        >
          <SelectTrigger className="w-full md:w-[200px]">
            <SelectValue placeholder="Phim" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="ALL">Tất cả phim</SelectItem>
            {movies.map((movie) => (
              <SelectItem key={movie.id} value={String(movie.id)}>
                {movie.title}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select
          value={String(filterRating)}
          onValueChange={(value) => setFilterRating(value === "ALL" ? "ALL" : Number(value))}
        >
          <SelectTrigger className="w-full md:w-[150px]">
            <SelectValue placeholder="Đánh giá" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="ALL">Tất cả sao</SelectItem>
            <SelectItem value="5">5 sao</SelectItem>
            <SelectItem value="4">4 sao</SelectItem>
            <SelectItem value="3">3 sao</SelectItem>
            <SelectItem value="2">2 sao</SelectItem>
            <SelectItem value="1">1 sao</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Reviews List */}
      <div className="space-y-4">
        {filteredReviews.map((review) => {
          const movie = movies.find((m) => m.id === review.movieId)
          return (
            <div
              key={review.id}
              className="border border-border/50 rounded-lg p-6 bg-card/50 backdrop-blur-sm hover:border-border transition-colors"
            >
              <div className="flex items-start gap-4">
                {/* User Avatar */}
                <img
                  src={review.userAvatar || "/placeholder.svg"}
                  alt={review.userName}
                  className="w-12 h-12 rounded-full object-cover"
                />

                {/* Review Content */}
                <div className="flex-1">
                  <div className="flex items-start justify-between mb-2">
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <h3 className="font-semibold">{review.userName}</h3>
                        <Badge
                          variant={
                            review.status === "approved"
                              ? "default"
                              : review.status === "pending"
                                ? "secondary"
                                : "destructive"
                          }
                        >
                          {review.status === "approved"
                            ? "Đã duyệt"
                            : review.status === "pending"
                              ? "Chờ duyệt"
                              : "Đã từ chối"}
                        </Badge>
                      </div>
                      <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <span>{movie?.title}</span>
                        <span>•</span>
                        <span>{new Date(review.date).toLocaleDateString("vi-VN")}</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-1">
                      {[...Array(5)].map((_, i) => (
                        <Star
                          key={i}
                          className={`h-4 w-4 ${
                            i < review.rating ? "fill-yellow-500 text-yellow-500" : "text-muted-foreground"
                          }`}
                        />
                      ))}
                    </div>
                  </div>

                  <p className="text-sm mb-4 leading-relaxed">{review.comment}</p>

                  {/* Actions */}
                  <div className="flex items-center gap-2">
                    {review.status === "pending" && (
                      <>
                        <Button
                          size="sm"
                          onClick={() => handleApprove(review.id)}
                          className="bg-green-600 hover:bg-green-700"
                        >
                          <Check className="h-4 w-4 mr-1" />
                          Duyệt
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleReject(review.id)}
                          className="text-red-500 hover:text-red-600"
                        >
                          <X className="h-4 w-4 mr-1" />
                          Từ chối
                        </Button>
                      </>
                    )}
                    {review.status === "approved" && (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleReject(review.id)}
                        className="text-red-500 hover:text-red-600"
                      >
                        <X className="h-4 w-4 mr-1" />
                        Gỡ duyệt
                      </Button>
                    )}
                    {review.status === "rejected" && (
                      <Button
                        size="sm"
                        onClick={() => handleApprove(review.id)}
                        className="bg-green-600 hover:bg-green-700"
                      >
                        <Check className="h-4 w-4 mr-1" />
                        Duyệt lại
                      </Button>
                    )}
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => handleDelete(review.id)}
                      className="text-destructive hover:text-destructive"
                    >
                      <Trash2 className="h-4 w-4 mr-1" />
                      Xóa
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          )
        })}

        {filteredReviews.length === 0 && (
          <div className="border border-border/50 rounded-lg p-12 bg-card/50 backdrop-blur-sm text-center text-muted-foreground">
            <p>Không tìm thấy đánh giá nào</p>
          </div>
        )}
      </div>
    </div>
  )
}
