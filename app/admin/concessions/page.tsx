"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Pencil, TrendingUp, DollarSign, Package, ShoppingBag } from "lucide-react"
import { concessions, concessionSales, type Concession } from "@/lib/concessions-data"

export default function ConcessionsPage() {
  const [editingId, setEditingId] = useState<string | null>(null)
  const [editedPrices, setEditedPrices] = useState<Record<string, number>>({})

  const handleEdit = (concession: Concession) => {
    setEditingId(concession.id)
    setEditedPrices({ ...editedPrices, [concession.id]: concession.price })
  }

  const handleSave = (id: string) => {
    // In a real app, this would save to backend
    alert(`Đã cập nhật giá cho ${concessions.find((c) => c.id === id)?.name}`)
    setEditingId(null)
  }

  const handleCancel = () => {
    setEditingId(null)
  }

  // Calculate statistics
  const totalRevenue = concessionSales.reduce((sum, sale) => sum + sale.revenue, 0)
  const totalItemsSold = concessionSales.reduce((sum, sale) => sum + sale.quantitySold, 0)
  const avgOrderValue = totalRevenue / concessionSales.length

  return (
    <div className="p-8 space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold mb-2">Quản lý đồ ăn & nước uống</h1>
        <p className="text-muted-foreground">Quản lý giá và xem thống kê bán hàng</p>
      </div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="p-6 border border-border/50 rounded-xl bg-background">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 rounded-lg bg-primary/10">
              <DollarSign className="h-5 w-5 text-primary" />
            </div>
            <h3 className="text-sm font-medium text-muted-foreground">Tổng doanh thu</h3>
          </div>
          <p className="text-2xl font-bold">{totalRevenue.toLocaleString("vi-VN")}đ</p>
          <p className="text-xs text-muted-foreground mt-1">Hôm nay</p>
        </div>

        <div className="p-6 border border-border/50 rounded-xl bg-background">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 rounded-lg bg-green-500/10">
              <Package className="h-5 w-5 text-green-500" />
            </div>
            <h3 className="text-sm font-medium text-muted-foreground">Sản phẩm đã bán</h3>
          </div>
          <p className="text-2xl font-bold">{totalItemsSold}</p>
          <p className="text-xs text-muted-foreground mt-1">Hôm nay</p>
        </div>

        <div className="p-6 border border-border/50 rounded-xl bg-background">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 rounded-lg bg-blue-500/10">
              <ShoppingBag className="h-5 w-5 text-blue-500" />
            </div>
            <h3 className="text-sm font-medium text-muted-foreground">Giá trị TB/đơn</h3>
          </div>
          <p className="text-2xl font-bold">{avgOrderValue.toLocaleString("vi-VN")}đ</p>
          <p className="text-xs text-muted-foreground mt-1">Trung bình</p>
        </div>

        <div className="p-6 border border-border/50 rounded-xl bg-background">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 rounded-lg bg-orange-500/10">
              <TrendingUp className="h-5 w-5 text-orange-500" />
            </div>
            <h3 className="text-sm font-medium text-muted-foreground">Sản phẩm</h3>
          </div>
          <p className="text-2xl font-bold">{concessions.length}</p>
          <p className="text-xs text-muted-foreground mt-1">Đang bán</p>
        </div>
      </div>

      {/* Price Management */}
      <div className="border border-border/50 rounded-xl bg-background">
        <div className="p-6 border-b border-border">
          <h2 className="text-xl font-semibold">Quản lý giá sản phẩm</h2>
          <p className="text-sm text-muted-foreground mt-1">Cập nhật giá cho các sản phẩm</p>
        </div>

        <div className="p-6">
          <div className="space-y-4">
            {concessions.map((concession) => (
              <div
                key={concession.id}
                className="p-4 border border-border rounded-lg hover:border-primary/50 transition-colors"
              >
                <div className="flex items-center justify-between">
                  <div className="flex-1">
                    <h3 className="font-semibold mb-1">{concession.name}</h3>
                    <p className="text-sm text-muted-foreground mb-2">{concession.description}</p>

                    {editingId === concession.id ? (
                      <div className="flex items-center gap-3 mt-3">
                        <div className="space-y-1">
                          <Label htmlFor={`price-${concession.id}`} className="text-xs">
                            Giá mới (VNĐ)
                          </Label>
                          <Input
                            id={`price-${concession.id}`}
                            type="number"
                            value={editedPrices[concession.id] || concession.price}
                            onChange={(e) =>
                              setEditedPrices({
                                ...editedPrices,
                                [concession.id]: Number.parseInt(e.target.value) || 0,
                              })
                            }
                            className="w-40"
                          />
                        </div>
                        <div className="flex gap-2 mt-6">
                          <Button size="sm" onClick={() => handleSave(concession.id)}>
                            Lưu
                          </Button>
                          <Button size="sm" variant="outline" onClick={handleCancel}>
                            Hủy
                          </Button>
                        </div>
                      </div>
                    ) : (
                      <div className="flex items-center gap-2">
                        <span className="text-lg font-bold text-primary">
                          {concession.price.toLocaleString("vi-VN")}đ
                        </span>
                        <span className="text-xs text-muted-foreground">
                          (
                          {concession.category === "popcorn"
                            ? "Bắp rang"
                            : concession.category === "drink"
                              ? "Nước ngọt"
                              : "Combo"}
                          )
                        </span>
                      </div>
                    )}
                  </div>

                  {editingId !== concession.id && (
                    <Button variant="outline" size="sm" onClick={() => handleEdit(concession)}>
                      <Pencil className="h-4 w-4 mr-2" />
                      Chỉnh sửa
                    </Button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Sales Statistics */}
      <div className="border border-border/50 rounded-xl bg-background">
        <div className="p-6 border-b border-border">
          <h2 className="text-xl font-semibold">Thống kê bán hàng</h2>
          <p className="text-sm text-muted-foreground mt-1">Số lượng và doanh thu theo sản phẩm</p>
        </div>

        <div className="p-6">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-border">
                  <th className="text-left py-3 px-4 font-semibold">Sản phẩm</th>
                  <th className="text-left py-3 px-4 font-semibold">Loại</th>
                  <th className="text-right py-3 px-4 font-semibold">Đã bán</th>
                  <th className="text-right py-3 px-4 font-semibold">Doanh thu</th>
                </tr>
              </thead>
              <tbody>
                {concessionSales.map((sale) => {
                  const concession = concessions.find((c) => c.id === sale.concessionId)
                  if (!concession) return null

                  return (
                    <tr key={sale.concessionId} className="border-b border-border/50 hover:bg-muted/50">
                      <td className="py-3 px-4">
                        <div>
                          <p className="font-medium">{concession.name}</p>
                          <p className="text-sm text-muted-foreground">{concession.description}</p>
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-primary/10 text-primary">
                          {concession.category === "popcorn"
                            ? "Bắp rang"
                            : concession.category === "drink"
                              ? "Nước ngọt"
                              : "Combo"}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-right font-medium">{sale.quantitySold}</td>
                      <td className="py-3 px-4 text-right font-bold text-primary">
                        {sale.revenue.toLocaleString("vi-VN")}đ
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  )
}
