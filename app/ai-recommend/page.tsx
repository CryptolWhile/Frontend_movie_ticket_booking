"use client"

import { Header } from "@/components/header"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Sparkles, Star, Clock, TrendingUp, Zap, Film, ArrowRight, MessageSquare, Calendar } from "lucide-react"
import { useState, useEffect } from "react"
import Link from "next/link"

// 1. Định nghĩa kiểu dữ liệu khớp với DB
type Movie = {
  id: number
  title: string
  image: string
  rating: number
  genre: string[]
  duration: string
  description: string
  showtimes: string[]
}

type MovieRecommendation = {
  movie: Movie
  showtimes: string[]
  matchScore: number
}

export default function AIRecommendPage() {
  const [mood, setMood] = useState<string | null>(null)
  const [isGenerating, setIsGenerating] = useState(false)
  const [recommendations, setRecommendations] = useState<Movie[]>([])
  const [userInput, setUserInput] = useState("")
  const [detailedRecommendations, setDetailedRecommendations] = useState<MovieRecommendation[]>([])
  const [inputMode, setInputMode] = useState<"mood" | "text">("mood")
  
  // State chứa danh sách phim gốc từ DB
  const [allMovies, setAllMovies] = useState<Movie[]>([])

  // 2. Gọi API lấy danh sách phim thật khi trang tải
  useEffect(() => {
    const fetchMovies = async () => {
      try {
        const res = await fetch('/api/movies')
        if (res.ok) {
          const data = await res.json()
          setAllMovies(data)
        }
      } catch (error) {
        console.error("Lỗi tải phim:", error)
      }
    }
    fetchMovies()
  }, [])

  const moods = [
    { id: "exciting", label: "Kịch tính", icon: Zap, description: "Hành động và phiêu lưu", keywords: ["Hành động", "Viễn tưởng", "Phiêu lưu"] },
    { id: "relaxing", label: "Thư giãn", icon: Star, description: "Tình cảm và lãng mạn", keywords: ["Tình cảm", "Hài", "Hoạt hình", "Gia đình"] },
    { id: "thrilling", label: "Hồi hộp", icon: TrendingUp, description: "Kinh dị và bí ẩn", keywords: ["Kinh dị", "Bí ẩn", "Giật gân"] },
    { id: "inspiring", label: "Truyền cảm hứng", icon: Sparkles, description: "Gia đình và hài hước", keywords: ["Tâm lý", "Gia đình", "Hoạt hình"] },
  ]

  // 3. Logic gợi ý dựa trên Mood (Lọc từ allMovies)
  const handleMoodSelect = async (moodId: string) => {
    setMood(moodId)
    setIsGenerating(true)

    await new Promise((resolve) => setTimeout(resolve, 1500)) // Giả lập AI suy nghĩ

    // Tìm mood đã chọn để lấy từ khóa
    const selectedMood = moods.find(m => m.id === moodId)
    const keywords = selectedMood?.keywords || []

    // Lọc phim có thể loại trùng với từ khóa của mood
    const filtered = allMovies.filter(movie => 
      movie.genre.some(g => keywords.includes(g))
    )

    // Nếu không có phim nào khớp, lấy random từ tất cả phim
    const sourceList = filtered.length > 0 ? filtered : allMovies
    
    // Random trộn danh sách
    const shuffled = [...sourceList].sort(() => Math.random() - 0.5)
    setRecommendations(shuffled.slice(0, 6)) // Lấy 6 phim
    setIsGenerating(false)
  }

  // 4. Logic gợi ý theo Text (Tìm kiếm từ khóa trong tiêu đề/mô tả)
  const handleTextRecommendation = async () => {
    if (!userInput.trim()) return

    setIsGenerating(true)
    await new Promise((resolve) => setTimeout(resolve, 2000))

    const searchLower = userInput.toLowerCase()
    
    // Logic tìm kiếm đơn giản: Tìm từ khóa trong tiêu đề, mô tả hoặc thể loại
    const matchedMovies = allMovies.map(movie => {
      let score = 0
      // Cộng điểm nếu khớp thể loại
      movie.genre.forEach(g => {
        if (searchLower.includes(g.toLowerCase())) score += 30
      })
      // Cộng điểm nếu khớp tiêu đề
      if (movie.title.toLowerCase().includes(searchLower)) score += 50
      // Cộng điểm nếu khớp mô tả
      if (movie.description.toLowerCase().includes(searchLower)) score += 20
      // Điểm ngẫu nhiên để tạo sự đa dạng
      score += Math.random() * 20 

      return { movie, score }
    })
    .sort((a, b) => b.score - a.score) // Sắp xếp điểm cao nhất
    .slice(0, 5) // Lấy top 5

    // Chuyển đổi sang format hiển thị chi tiết
    const results: MovieRecommendation[] = matchedMovies.map((item) => ({
      movie: item.movie,
      showtimes: item.movie.showtimes.length > 0 ? item.movie.showtimes : ["Chưa có lịch chiếu"], 
      matchScore: Math.min(Math.floor(item.score + 60), 99), // Fake điểm % cho đẹp
    }))

    setDetailedRecommendations(results)
    setIsGenerating(false)
  }

  const resetRecommendations = () => {
    setMood(null)
    setRecommendations([])
    setDetailedRecommendations([])
    setUserInput("")
    setIsGenerating(false)
  }

  return (
    <div className="min-h-screen bg-background">
      <Header />
        {/* ... (Phần UI Render giữ nguyên như code cũ của bạn) ... */}
        {/* Chỉ cần lưu ý: 
            Ở phần render danh sách phim, hãy chắc chắn dùng đúng tên trường:
            - movie.image (thay vì movie.poster nếu code cũ khác)
            - movie.genre (là mảng string)
        */}
      
      {/* Hero Section */}
      <section className="relative pt-32 pb-16 px-6 lg:px-8">
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute top-20 left-10 w-72 h-72 bg-primary/10 rounded-full blur-3xl" />
          <div className="absolute bottom-20 right-10 w-96 h-96 bg-primary/5 rounded-full blur-3xl" />
        </div>

        <div className="container mx-auto relative z-10">
          <div className="max-w-4xl mx-auto text-center">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 border border-primary/20 mb-6">
              <Sparkles className="h-4 w-4 text-primary" />
              <span className="text-sm font-medium">Powered by AI</span>
            </div>

            <h1 className="text-5xl md:text-7xl font-bold tracking-tight text-balance mb-6">Gợi ý phim AI</h1>

            <p className="text-lg md:text-xl text-muted-foreground text-balance mb-4 leading-relaxed">
              Trí tuệ nhân tạo hiểu tâm trạng bạn và gợi ý những bộ phim hoàn hảo nhất từ kho phim CineMax
            </p>

            <div className="flex items-center justify-center gap-2 text-sm text-muted-foreground">
              <div className="flex items-center gap-1">
                <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                <span>Đang kết nối CSDL</span>
              </div>
              <span>•</span>
              <span>{allMovies.length} bộ phim sẵn sàng</span>
            </div>
          </div>
        </div>
      </section>

      {!isGenerating && recommendations.length === 0 && detailedRecommendations.length === 0 && (
        <>
          {/* Mode Toggle */}
          <section className="pb-8 px-6 lg:px-8">
            <div className="container mx-auto max-w-3xl">
              <div className="flex gap-3 p-1.5 bg-muted rounded-lg">
                <button
                  onClick={() => setInputMode("mood")}
                  className={`flex-1 px-6 py-3 rounded-md font-medium transition-all ${
                    inputMode === "mood"
                      ? "bg-background text-foreground shadow-sm"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  <Sparkles className="h-4 w-4 inline mr-2" />
                  Chọn tâm trạng
                </button>
                <button
                  onClick={() => setInputMode("text")}
                  className={`flex-1 px-6 py-3 rounded-md font-medium transition-all ${
                    inputMode === "text"
                      ? "bg-background text-foreground shadow-sm"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  <MessageSquare className="h-4 w-4 inline mr-2" />
                  Mô tả nhu cầu
                </button>
              </div>
            </div>
          </section>

          {inputMode === "text" && (
            <section className="py-8 px-6 lg:px-8">
              <div className="container mx-auto max-w-3xl">
                <div className="p-8 border border-primary/20 rounded-lg bg-card">
                  <div className="mb-6">
                    <h2 className="text-2xl font-bold mb-2">Hãy cho AI biết bạn muốn gì</h2>
                    <p className="text-muted-foreground">Mô tả sở thích, tâm trạng, hoặc loại phim bạn đang tìm kiếm</p>
                  </div>

                  <div className="space-y-4">
                    <div className="relative">
                      <textarea
                        value={userInput}
                        onChange={(e) => setUserInput(e.target.value)}
                        placeholder="Ví dụ: Tôi muốn xem phim hành động, khoa học viễn tưởng như Godzilla..."
                        className="w-full min-h-[160px] p-4 rounded-lg bg-background border border-border focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none resize-none text-base leading-relaxed"
                      />
                      <div className="absolute bottom-3 right-3 text-xs text-muted-foreground">
                        {userInput.length} ký tự
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-2">
                      <span className="text-sm text-muted-foreground">Gợi ý:</span>
                      {["Phim hành động mạnh mẽ", "Tình cảm lãng mạn", "Hoạt hình vui nhộn"].map(
                        (suggestion) => (
                          <button
                            key={suggestion}
                            onClick={() => setUserInput(suggestion)}
                            className="px-3 py-1 rounded-full bg-muted hover:bg-muted/70 text-xs transition-colors"
                          >
                            {suggestion}
                          </button>
                        ),
                      )}
                    </div>

                    <Button
                      size="lg"
                      className="w-full"
                      onClick={handleTextRecommendation}
                      disabled={!userInput.trim()}
                    >
                      <Sparkles className="mr-2 h-5 w-5" />
                      Nhận gợi ý từ AI
                    </Button>
                  </div>
                </div>
              </div>
            </section>
          )}

          {inputMode === "mood" && (
            <section className="py-16 px-6 lg:px-8">
              <div className="container mx-auto max-w-5xl">
                <div className="text-center mb-12">
                  <h2 className="text-3xl font-bold mb-3">Hôm nay bạn muốn xem gì?</h2>
                  <p className="text-muted-foreground">Chọn tâm trạng của bạn để AI gợi ý phim phù hợp</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {moods.map((moodOption) => {
                    const Icon = moodOption.icon
                    return (
                      <div
                        key={moodOption.id}
                        className="p-6 rounded-lg border border-border/50 hover:bg-accent/50 hover:border-primary/50 cursor-pointer transition-all duration-300 group"
                        onClick={() => handleMoodSelect(moodOption.id)}
                      >
                        <div className="flex items-start gap-4">
                          <div className="p-3 rounded-lg bg-primary/10 group-hover:bg-primary/20 transition-colors">
                            <Icon className="h-6 w-6 text-primary" />
                          </div>
                          <div className="flex-1">
                            <h3 className="text-xl font-semibold mb-2 group-hover:text-primary transition-colors">
                              {moodOption.label}
                            </h3>
                            <p className="text-sm text-muted-foreground">{moodOption.description}</p>
                          </div>
                          <ArrowRight className="h-5 w-5 text-muted-foreground group-hover:text-primary group-hover:translate-x-1 transition-all" />
                        </div>
                      </div>
                    )
                  })}
                </div>
              </div>
            </section>
          )}
        </>
      )}

      {isGenerating && (
        <section className="py-16 px-6 lg:px-8">
          <div className="container mx-auto max-w-2xl">
            <div className="p-12 rounded-lg border border-primary/20 text-center bg-card">
              <div className="inline-flex p-4 rounded-full bg-primary/10 mb-6">
                <Sparkles className="h-8 w-8 text-primary animate-pulse" />
              </div>
              <h3 className="text-2xl font-bold mb-3">AI đang phân tích...</h3>
              <p className="text-muted-foreground mb-6">Đang tìm trong kho dữ liệu phim của CineMax...</p>
              <div className="flex justify-center gap-2">
                <div className="w-2 h-2 rounded-full bg-primary animate-bounce" style={{ animationDelay: "0ms" }} />
                <div className="w-2 h-2 rounded-full bg-primary animate-bounce" style={{ animationDelay: "150ms" }} />
                <div className="w-2 h-2 rounded-full bg-primary animate-bounce" style={{ animationDelay: "300ms" }} />
              </div>
            </div>
          </div>
        </section>
      )}

      {/* RESULT SECTION (Detailed Recommendations) */}
      {!isGenerating && detailedRecommendations.length > 0 && (
        <section className="py-16 px-6 lg:px-8">
          <div className="container mx-auto max-w-6xl">
            <div className="flex items-center justify-between mb-8">
              <div>
                <h2 className="text-3xl font-bold mb-2">Gợi ý phim và suất chiếu</h2>
                <p className="text-muted-foreground">
                  Dựa trên yêu cầu của bạn, đây là {detailedRecommendations.length} lựa chọn tốt nhất
                </p>
              </div>
              <Button variant="outline" onClick={resetRecommendations}>
                Thử lại
              </Button>
            </div>

            <div className="space-y-6">
              {detailedRecommendations.map((recommendation, index) => (
                <div
                  key={recommendation.movie.id}
                  className="overflow-hidden border border-border/50 hover:border-primary/50 rounded-lg transition-all duration-300 bg-card"
                >
                  <div className="flex flex-col md:flex-row gap-6 p-6">
                    {/* Movie Poster */}
                    <div className="flex-shrink-0">
                      <div className="relative w-full md:w-48 aspect-[2/3] rounded-lg overflow-hidden bg-muted group">
                        <img
                          src={recommendation.movie.image || "/placeholder.svg"}
                          alt={recommendation.movie.title}
                          className="object-cover w-full h-full group-hover:scale-105 transition-transform duration-300"
                        />
                        <div className="absolute top-3 left-3">
                          <Badge className="bg-primary/90 text-primary-foreground border-0">#{index + 1}</Badge>
                        </div>
                      </div>
                    </div>

                    {/* Movie Info */}
                    <div className="flex-1 space-y-4">
                      <div>
                        <div className="flex items-start justify-between gap-4 mb-2">
                          <h3 className="text-2xl font-bold">{recommendation.movie.title}</h3>
                          <div className="flex items-center gap-1 px-3 py-1 rounded-md bg-primary/10">
                            <Sparkles className="h-4 w-4 text-primary" />
                            <span className="text-sm font-semibold text-primary">
                              {recommendation.matchScore}% phù hợp
                            </span>
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground mb-3">
                          <div className="flex items-center gap-1">
                            <Star className="h-4 w-4 fill-yellow-500 text-yellow-500" />
                            <span className="font-semibold">{recommendation.movie.rating}</span>
                          </div>
                          <span>•</span>
                          <span>{recommendation.movie.genre.join(", ")}</span>
                          <span>•</span>
                          <div className="flex items-center gap-1">
                            <Clock className="h-4 w-4" />
                            <span>{recommendation.movie.duration}</span>
                          </div>
                        </div>

                        <p className="text-muted-foreground leading-relaxed line-clamp-3">
                          {recommendation.movie.description || "Chưa có mô tả."}
                        </p>
                      </div>

                      {/* Showtimes */}
                      <div>
                        <div className="flex items-center gap-2 mb-3">
                          <Calendar className="h-4 w-4 text-primary" />
                          <span className="font-semibold">Suất chiếu hôm nay</span>
                        </div>
                        <div className="flex flex-wrap gap-2">
                          {recommendation.showtimes.length > 0 && recommendation.showtimes[0] !== "Chưa có lịch chiếu" ? (
                             recommendation.showtimes.map((time, idx) => (
                              <Link key={idx} href={`/booking?movie=${recommendation.movie.id}&time=${time}`}>
                                <Button variant="outline" size="sm">
                                  {time}
                                </Button>
                              </Link>
                            ))
                          ) : (
                            <span className="text-muted-foreground italic text-sm">Chưa có lịch chiếu hôm nay</span>
                          )}
                        </div>
                      </div>

                      {/* CTA */}
                      <div className="pt-2">
                        <Button asChild>
                          <Link href={`/booking?movie=${recommendation.movie.id}`}>
                            Đặt vé ngay
                            <ArrowRight className="ml-2 h-4 w-4" />
                          </Link>
                        </Button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* RESULT SECTION (Simple Grid for Mood) */}
      {!isGenerating && recommendations.length > 0 && (
        <section className="py-16 px-6 lg:px-8">
          <div className="container mx-auto">
            <div className="flex items-center justify-between mb-8">
              <div>
                <h2 className="text-3xl font-bold mb-2">Gợi ý dành cho bạn</h2>

              </div>
              <Button variant="outline" onClick={resetRecommendations}>
                Thử lại
              </Button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
              {recommendations.map((movie, index) => (
                <Link href={`/booking?movie=${movie.id}`} key={movie.id}>
                  <div className="group overflow-hidden rounded-lg border border-border/50 hover:border-primary/50 transition-all duration-300 cursor-pointer bg-card">
                    <div className="aspect-[2/3] relative overflow-hidden bg-muted">
                      <img
                        src={movie.image || "/placeholder.svg"}
                        alt={movie.title}
                        className="object-cover w-full h-full group-hover:scale-105 transition-transform duration-300"
                      />
                      <div className="absolute top-3 left-3">
                        <Badge className="bg-primary/90 text-primary-foreground border-0">#{index + 1} Gợi ý</Badge>
                      </div>
                      <div className="absolute top-3 right-3 bg-background/90 backdrop-blur-sm px-2 py-1 rounded-md flex items-center gap-1">
                        <Star className="h-3 w-3 fill-yellow-500 text-yellow-500" />
                        <span className="text-xs font-semibold">{movie.rating}</span>
                      </div>
                    </div>
                    <div className="p-4">
                      <h3 className="font-semibold text-lg mb-1 group-hover:text-primary transition-colors line-clamp-1">
                        {movie.title}
                      </h3>
                      <p className="text-sm text-muted-foreground mb-3">{movie.genre.join(", ")}</p>
                      <div className="flex items-center gap-2 text-xs text-muted-foreground">
                        <Clock className="h-3 w-3" />
                        <span>{movie.duration}</span>
                      </div>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}
    </div>
  )
}