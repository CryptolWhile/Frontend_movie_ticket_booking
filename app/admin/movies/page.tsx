"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Plus, Search, Pencil, Trash2, Eye } from "lucide-react"
import { movies as initialMovies, type Movie } from "@/lib/movies-data"
import { MovieDialog } from "@/components/admin/movie-dialog"
import Link from "next/link"

export default function MoviesManagementPage() {
  const [movies, setMovies] = useState<Movie[]>(initialMovies)
  const [searchQuery, setSearchQuery] = useState("")
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [editingMovie, setEditingMovie] = useState<Movie | null>(null)

  const filteredMovies = movies.filter(
    (movie) =>
      movie.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      movie.genre.some((g) => g.toLowerCase().includes(searchQuery.toLowerCase())),
  )

  const handleAddMovie = (movie: Movie) => {
    setMovies([...movies, { ...movie, id: Math.max(...movies.map((m) => m.id)) + 1 }])
    setIsDialogOpen(false)
  }

  const handleEditMovie = (updatedMovie: Movie) => {
    setMovies(movies.map((m) => (m.id === updatedMovie.id ? updatedMovie : m)))
    setEditingMovie(null)
    setIsDialogOpen(false)
  }

  const handleDeleteMovie = (id: number) => {
    if (confirm("Bạn có chắc chắn muốn xóa phim này?")) {
      setMovies(movies.filter((m) => m.id !== id))
    }
  }

  const openEditDialog = (movie: Movie) => {
    setEditingMovie(movie)
    setIsDialogOpen(true)
  }

  const openAddDialog = () => {
    setEditingMovie(null)
    setIsDialogOpen(true)
  }

  return (
    <div className="p-8">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold tracking-tight mb-2">Quản lý phim</h1>
          <p className="text-muted-foreground">Quản lý danh sách phim trong hệ thống</p>
        </div>
        <Button onClick={openAddDialog} size="lg">
          <Plus className="h-4 w-4 mr-2" />
          Thêm phim mới
        </Button>
      </div>

      {/* Search */}
      <div className="mb-6">
        <div className="relative max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Tìm kiếm theo tên phim hoặc thể loại..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10"
          />
        </div>
      </div>

      {/* Movies Table */}
      <div className="border border-border/50 rounded-lg bg-card/50 backdrop-blur-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-muted/50 border-b border-border/50">
              <tr>
                <th className="text-left p-4 font-semibold text-sm">Phim</th>
                <th className="text-left p-4 font-semibold text-sm">Thể loại</th>
                <th className="text-left p-4 font-semibold text-sm">Thời lượng</th>
                <th className="text-left p-4 font-semibold text-sm">Đánh giá</th>
                <th className="text-left p-4 font-semibold text-sm">Trạng thái</th>
                <th className="text-right p-4 font-semibold text-sm">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/30">
              {filteredMovies.map((movie) => (
                <tr key={movie.id} className="hover:bg-muted/30 transition-colors">
                  <td className="p-4">
                    <div className="flex items-center gap-3">
                      <img
                        src={movie.image || "/placeholder.svg"}
                        alt={movie.title}
                        className="w-12 h-16 object-cover rounded"
                      />
                      <div>
                        <p className="font-semibold">{movie.title}</p>
                        <p className="text-sm text-muted-foreground">ID: {movie.id}</p>
                      </div>
                    </div>
                  </td>
                  <td className="p-4">
                    <div className="flex flex-wrap gap-1">
                      {movie.genre.slice(0, 2).map((g) => (
                        <Badge key={g} variant="secondary" className="text-xs">
                          {g}
                        </Badge>
                      ))}
                      {movie.genre.length > 2 && (
                        <Badge variant="secondary" className="text-xs">
                          +{movie.genre.length - 2}
                        </Badge>
                      )}
                    </div>
                  </td>
                  <td className="p-4 text-sm">{movie.duration}</td>
                  <td className="p-4">
                    <div className="flex items-center gap-1">
                      <span className="font-semibold">{movie.rating}</span>
                      <span className="text-muted-foreground text-sm">/10</span>
                    </div>
                  </td>
                  <td className="p-4">
                    <Badge variant={movie.isNowShowing ? "default" : "secondary"}>
                      {movie.isNowShowing ? "Đang chiếu" : "Sắp chiếu"}
                    </Badge>
                  </td>
                  <td className="p-4">
                    <div className="flex items-center justify-end gap-2">
                      <Button variant="ghost" size="sm" asChild>
                        <Link href={`/admin/movies/${movie.id}`}>
                          <Eye className="h-4 w-4" />
                        </Link>
                      </Button>
                      <Button variant="ghost" size="sm" onClick={() => openEditDialog(movie)}>
                        <Pencil className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleDeleteMovie(movie.id)}
                        className="text-destructive hover:text-destructive"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {filteredMovies.length === 0 && (
          <div className="p-12 text-center text-muted-foreground">
            <p>Không tìm thấy phim nào</p>
          </div>
        )}
      </div>

      {/* Movie Dialog */}
      <MovieDialog
        open={isDialogOpen}
        onOpenChange={setIsDialogOpen}
        movie={editingMovie}
        onSave={editingMovie ? handleEditMovie : handleAddMovie}
      />
    </div>
  )
}
