"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Plus, Search, Pencil, Trash2, Eye, Calendar, MapPin } from "lucide-react"
import { showtimes as initialShowtimes, type Showtime } from "@/lib/showtimes-data"
import { movies } from "@/lib/movies-data"
import { ShowtimeDialog } from "@/components/admin/showtime-dialog"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { getAvailableSeatsCount } from "@/lib/seat-bookings-data"
import { ROOM_TYPE_INFO } from "@/lib/seat-map-utils"

export default function ShowtimesManagementPage() {
  const router = useRouter()
  const [showtimes, setShowtimes] = useState<Showtime[]>(initialShowtimes)
  const [searchQuery, setSearchQuery] = useState("")
  const [filterBranch, setFilterBranch] = useState<"ALL" | "HCM" | "HN">("ALL")
  const [filterDate, setFilterDate] = useState("")
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [editingShowtime, setEditingShowtime] = useState<Showtime | null>(null)

  const filteredShowtimes = showtimes.filter((showtime) => {
    const movie = movies.find((m) => m.id === showtime.movieId)
    const matchesSearch =
      movie?.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      showtime.room.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesBranch = filterBranch === "ALL" || showtime.branch === filterBranch
    const matchesDate = !filterDate || showtime.date === filterDate
    return matchesSearch && matchesBranch && matchesDate
  })

  const handleAddShowtime = (showtime: Showtime) => {
    setShowtimes([...showtimes, showtime])
    setIsDialogOpen(false)
  }

  const handleEditShowtime = (updatedShowtime: Showtime) => {
    setShowtimes(showtimes.map((s) => (s.id === updatedShowtime.id ? updatedShowtime : s)))
    setEditingShowtime(null)
    setIsDialogOpen(false)
  }

  const handleDeleteShowtime = (id: string) => {
    if (confirm("Bạn có chắc chắn muốn xóa xuất chiếu này?")) {
      setShowtimes(showtimes.filter((s) => s.id !== id))
    }
  }

  const openEditDialog = (showtime: Showtime) => {
    setEditingShowtime(showtime)
    setIsDialogOpen(true)
  }

  const openAddDialog = () => {
    setEditingShowtime(null)
    setIsDialogOpen(true)
  }

  const handleRowDoubleClick = (showtimeId: string) => {
    router.push(`/admin/showtimes/${showtimeId}`)
  }

  return (
    <div className="p-8">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold tracking-tight mb-2">Quản lý xuất chiếu</h1>
          <p className="text-muted-foreground">Quản lý lịch chiếu phim tại các rạp</p>
        </div>
        <Button onClick={openAddDialog} size="lg">
          <Plus className="h-4 w-4 mr-2" />
          Thêm xuất chiếu
        </Button>
      </div>

      {/* Filters */}
      <div className="flex flex-col md:flex-row gap-4 mb-6">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Tìm kiếm theo tên phim hoặc phòng..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10"
          />
        </div>
        <div className="flex gap-2">
          <Button variant={filterBranch === "ALL" ? "default" : "outline"} onClick={() => setFilterBranch("ALL")}>
            Tất cả
          </Button>
          <Button variant={filterBranch === "HCM" ? "default" : "outline"} onClick={() => setFilterBranch("HCM")}>
            <MapPin className="h-4 w-4 mr-1" />
            HCM
          </Button>
          <Button variant={filterBranch === "HN" ? "default" : "outline"} onClick={() => setFilterBranch("HN")}>
            <MapPin className="h-4 w-4 mr-1" />
            HN
          </Button>
        </div>
        <div className="relative">
          <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            type="date"
            value={filterDate}
            onChange={(e) => setFilterDate(e.target.value)}
            className="pl-10 w-full md:w-auto"
          />
        </div>
      </div>

      {/* Showtimes Table */}
      <div className="border border-border/50 rounded-lg bg-card/50 backdrop-blur-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-muted/50 border-b border-border/50">
              <tr>
                <th className="text-left p-4 font-semibold text-sm">Mã xuất chiếu</th>
                <th className="text-left p-4 font-semibold text-sm">Phim</th>
                <th className="text-left p-4 font-semibold text-sm">Ngày chiếu</th>
                <th className="text-left p-4 font-semibold text-sm">Giờ chiếu</th>
                <th className="text-left p-4 font-semibold text-sm">Phòng</th>
                <th className="text-left p-4 font-semibold text-sm">Chi nhánh</th>
                <th className="text-left p-4 font-semibold text-sm">Ghế trống</th>
                <th className="text-right p-4 font-semibold text-sm">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/30">
              {filteredShowtimes.map((showtime) => {
                const movie = movies.find((m) => m.id === showtime.movieId)
                const roomInfo = ROOM_TYPE_INFO[showtime.roomType]
                const totalSeats = roomInfo?.totalSeats || 40
                const availableSeats = getAvailableSeatsCount(showtime.id, totalSeats)
                return (
                  <tr
                    key={showtime.id}
                    className="hover:bg-muted/30 transition-colors cursor-pointer"
                    onDoubleClick={() => handleRowDoubleClick(showtime.id)}
                    title="Nhấp đúp để xem chi tiết"
                  >
                    <td className="p-4">
                      <span className="font-mono text-sm">{showtime.id}</span>
                    </td>
                    <td className="p-4">
                      <div className="flex items-center gap-3">
                        <img
                          src={movie?.image || "/placeholder.svg"}
                          alt={movie?.title}
                          className="w-10 h-14 object-cover rounded"
                        />
                        <div>
                          <p className="font-semibold">{movie?.title}</p>
                          <p className="text-sm text-muted-foreground">{movie?.duration}</p>
                        </div>
                      </div>
                    </td>
                    <td className="p-4">
                      <div className="flex items-center gap-2">
                        <Calendar className="h-4 w-4 text-muted-foreground" />
                        <span>{new Date(showtime.date).toLocaleDateString("vi-VN")}</span>
                      </div>
                    </td>
                    <td className="p-4">
                      <span className="font-semibold">{showtime.time}</span>
                    </td>
                    <td className="p-4">
                      <Badge variant="outline">{showtime.room}</Badge>
                    </td>
                    <td className="p-4">
                      <Badge variant={showtime.branch === "HCM" ? "default" : "secondary"}>{showtime.branch}</Badge>
                    </td>
                    <td className="p-4">
                      <div className="flex items-center gap-3">
                        <div
                          className={`w-2 h-2 rounded-full ${
                            availableSeats > 20 ? "bg-green-500" : availableSeats > 10 ? "bg-yellow-500" : "bg-red-500"
                          }`}
                        />
                        <div className="w-14 text-right tabular-nums">
                          <span className="font-semibold">{availableSeats}</span>
                          <span className="text-muted-foreground text-sm">/{totalSeats}</span>
                        </div>
                      </div>
                    </td>

                    <td className="p-4">
                      <div className="flex items-center justify-end gap-2">
                        <Button variant="ghost" size="sm" asChild>
                          <Link href={`/admin/showtimes/${showtime.id}`}>
                            <Eye className="h-4 w-4" />
                          </Link>
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={(e) => {
                            e.stopPropagation()
                            openEditDialog(showtime)
                          }}
                        >
                          <Pencil className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={(e) => {
                            e.stopPropagation()
                            handleDeleteShowtime(showtime.id)
                          }}
                          className="text-destructive hover:text-destructive"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>

        {filteredShowtimes.length === 0 && (
          <div className="p-12 text-center text-muted-foreground">
            <p>Không tìm thấy xuất chiếu nào</p>
          </div>
        )}
      </div>

      {/* Showtime Dialog */}
      <ShowtimeDialog
        open={isDialogOpen}
        onOpenChange={setIsDialogOpen}
        showtime={editingShowtime}
        onSave={editingShowtime ? handleEditShowtime : handleAddShowtime}
      />
    </div>
  )
}
