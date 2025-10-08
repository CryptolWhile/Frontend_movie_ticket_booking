"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import type { Movie } from "@/lib/movies-data"
import { X } from "lucide-react"

interface MovieDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  movie: Movie | null
  onSave: (movie: Movie) => void
}

export function MovieDialog({ open, onOpenChange, movie, onSave }: MovieDialogProps) {
  const [formData, setFormData] = useState<Partial<Movie>>({
    title: "",
    genre: [],
    rating: 0,
    duration: "",
    description: "",
    image: "",
    trailer: "",
    isNowShowing: true,
  })
  const [genreInput, setGenreInput] = useState("")

  useEffect(() => {
    if (movie) {
      setFormData(movie)
    } else {
      setFormData({
        title: "",
        genre: [],
        rating: 0,
        duration: "",
        description: "",
        image: "",
        trailer: "",
        isNowShowing: true,
      })
    }
  }, [movie, open])

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    onSave(formData as Movie)
  }

  const addGenre = () => {
    if (genreInput.trim() && !formData.genre?.includes(genreInput.trim())) {
      setFormData({ ...formData, genre: [...(formData.genre || []), genreInput.trim()] })
      setGenreInput("")
    }
  }

  const removeGenre = (genre: string) => {
    setFormData({ ...formData, genre: formData.genre?.filter((g) => g !== genre) })
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{movie ? "Chỉnh sửa phim" : "Thêm phim mới"}</DialogTitle>
          <DialogDescription>
            {movie ? "Cập nhật thông tin phim" : "Điền thông tin để thêm phim mới vào hệ thống"}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="title">Tên phim *</Label>
            <Input
              id="title"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="genre">Thể loại</Label>
            <div className="flex gap-2">
              <Input
                id="genre"
                value={genreInput}
                onChange={(e) => setGenreInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault()
                    addGenre()
                  }
                }}
                placeholder="Nhập thể loại và nhấn Enter"
              />
              <Button type="button" onClick={addGenre} variant="secondary">
                Thêm
              </Button>
            </div>
            <div className="flex flex-wrap gap-2 mt-2">
              {formData.genre?.map((g) => (
                <div
                  key={g}
                  className="flex items-center gap-1 bg-secondary text-secondary-foreground px-3 py-1 rounded-md text-sm"
                >
                  <span>{g}</span>
                  <button type="button" onClick={() => removeGenre(g)} className="hover:text-destructive">
                    <X className="h-3 w-3" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="duration">Thời lượng *</Label>
              <Input
                id="duration"
                value={formData.duration}
                onChange={(e) => setFormData({ ...formData, duration: e.target.value })}
                placeholder="VD: 120 phút"
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="rating">Đánh giá (0-10) *</Label>
              <Input
                id="rating"
                type="number"
                min="0"
                max="10"
                step="0.1"
                value={formData.rating}
                onChange={(e) => setFormData({ ...formData, rating: Number.parseFloat(e.target.value) })}
                required
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Mô tả *</Label>
            <Textarea
              id="description"
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              rows={4}
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="image">URL hình ảnh *</Label>
            <Input
              id="image"
              value={formData.image}
              onChange={(e) => setFormData({ ...formData, image: e.target.value })}
              placeholder="/Poster/movie.jpg"
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="trailer">URL trailer</Label>
            <Input
              id="trailer"
              value={formData.trailer}
              onChange={(e) => setFormData({ ...formData, trailer: e.target.value })}
              placeholder="https://www.youtube.com/embed/..."
            />
          </div>

          <div className="flex items-center gap-2">
            <input
              type="checkbox"
              id="isNowShowing"
              checked={formData.isNowShowing}
              onChange={(e) => setFormData({ ...formData, isNowShowing: e.target.checked })}
              className="w-4 h-4"
            />
            <Label htmlFor="isNowShowing" className="cursor-pointer">
              Đang công chiếu
            </Label>
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Hủy
            </Button>
            <Button type="submit">{movie ? "Cập nhật" : "Thêm phim"}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
