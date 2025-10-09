"use client"

import { useState } from "react"
import StaffHeader from "@/components/staff-header"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { concessions } from "@/lib/concessions-data"
import { ShoppingBag, Check, Plus, Minus } from "lucide-react"

export default function StaffConcessionsSales() {
  const [selectedItems, setSelectedItems] = useState<{ id: string; quantity: number }[]>([])
  const [customerInfo, setCustomerInfo] = useState({ name: "", phone: "" })
  const [showCustomerForm, setShowCustomerForm] = useState(false)

  const updateQuantity = (id: string, quantity: number) => {
    if (quantity === 0) {
      setSelectedItems((prev) => prev.filter((item) => item.id !== id))
    } else {
      setSelectedItems((prev) => {
        const existing = prev.find((item) => item.id === id)
        if (existing) {
          return prev.map((item) => (item.id === id ? { ...item, quantity } : item))
        }
        return [...prev, { id, quantity }]
      })
    }
  }

  const getQuantity = (id: string) => {
    return selectedItems.find((item) => item.id === id)?.quantity || 0
  }

  const total = selectedItems.reduce((sum, item) => {
    const concession = concessions.find((c) => c.id === item.id)
    return sum + (concession?.price || 0) * item.quantity
  }, 0)

  const handleComplete = () => {
    const invoiceData = {
      type: "concession",
      invoiceNumber: `INV-${new Date().getFullYear()}-${String(Math.floor(Math.random() * 10000)).padStart(4, "0")}`,
      date: new Date().toLocaleString("vi-VN"),
      items: selectedItems.map((item) => {
        const concession = concessions.find((c) => c.id === item.id)
        return {
          name: concession?.name || "",
          quantity: item.quantity,
          price: concession?.price || 0,
        }
      }),
      customer: customerInfo.name ? customerInfo : undefined,
      concessionsTotal: total,
      grandTotal: total,
    }

    sessionStorage.setItem("invoiceData", JSON.stringify(invoiceData))
    window.location.href = "/staff/invoice"
  }

  const popcornItems = concessions.filter((c) => c.category === "popcorn")
  const drinkItems = concessions.filter((c) => c.category === "drink")
  const comboItems = concessions.filter((c) => c.category === "combo")

  return (
    <>
      <StaffHeader />
      <main className="min-h-screen bg-black">
        <div className="container mx-auto px-4 py-8">
          <div className="flex gap-8">
            {/* Main Content */}
            <div className="flex-1">
              <div className="mb-8">
                <h1 className="text-3xl font-bold text-white mb-2">Bán đồ ăn & Uống</h1>
                <p className="text-white/60">Chọn bắp rang, nước ngọt và combo cho khách hàng</p>
              </div>

              {/* Popcorn Section */}
              <div className="mb-8">
                <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
                  <div className="h-8 w-1 bg-yellow-500 rounded-full" />
                  Bắp rang
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {popcornItems.map((item) => {
                    const quantity = getQuantity(item.id)
                    return (
                      <div
                        key={item.id}
                        className="rounded-xl border border-white/10 bg-white/5 backdrop-blur-sm p-6 hover:bg-white/10 transition-all"
                      >
                        <div className="flex items-start justify-between mb-4">
                          <div className="flex-1">
                            <h3 className="text-lg font-bold text-white mb-1">{item.name}</h3>
                            <p className="text-sm text-white/60 mb-3">{item.description}</p>
                            <p className="text-2xl font-bold text-white">{item.price.toLocaleString()} VNĐ</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-3">
                          <Button
                            onClick={() => updateQuantity(item.id, Math.max(0, quantity - 1))}
                            variant="outline"
                            size="lg"
                            className="h-12 w-12 p-0 bg-white text-black hover:bg-white/70"
                          >
                            <Minus className="h-5 w-5" />
                          </Button>
                          <div className="flex-1 text-center">
                            <span className="text-2xl font-bold text-white">{quantity}</span>
                          </div>
                          <Button
                            onClick={() => updateQuantity(item.id, quantity + 1)}
                            variant="outline"
                            size="lg"
                            className="h-12 w-12 p-0 bg-white text-black hover:bg-white/70"
                          >
                            <Plus className="h-5 w-5" />
                          </Button>
                        </div>
                      </div>
                    )
                  })}
                </div>
              </div>

              {/* Drinks Section */}
              <div className="mb-8">
                <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
                  <div className="h-8 w-1 bg-blue-500 rounded-full" />
                  Nước ngọt
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {drinkItems.map((item) => {
                    const quantity = getQuantity(item.id)
                    return (
                      <div
                        key={item.id}
                        className="rounded-xl border border-white/10 bg-white/5 backdrop-blur-sm p-6 hover:bg-white/10 transition-all"
                      >
                        <div className="flex items-start justify-between mb-4">
                          <div className="flex-1">
                            <h3 className="text-lg font-bold text-white mb-1">{item.name}</h3>
                            <p className="text-sm text-white/60 mb-3">{item.description}</p>
                            <p className="text-2xl font-bold text-white">{item.price.toLocaleString()} VNĐ</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-3">
                          <Button
                            onClick={() => updateQuantity(item.id, Math.max(0, quantity - 1))}
                            variant="outline"
                            size="lg"
                            className="h-12 w-12 p-0 bg-white text-black hover:bg-white/70"
                          >
                            <Minus className="h-5 w-5" />
                          </Button>
                          <div className="flex-1 text-center">
                            <span className="text-2xl font-bold text-white">{quantity}</span>
                          </div>
                          <Button
                            onClick={() => updateQuantity(item.id, quantity + 1)}
                            variant="outline"
                            size="lg"
                            className="h-12 w-12 p-0 bg-white text-black hover:bg-white/70"
                          >
                            <Plus className="h-5 w-5" />
                          </Button>
                        </div>
                      </div>
                    )
                  })}
                </div>
              </div>

              {/* Combo Section */}
              <div className="mb-8">
                <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
                  <div className="h-8 w-1 bg-green-500 rounded-full" />
                  Combo tiết kiệm
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {comboItems.map((item) => {
                    const quantity = getQuantity(item.id)
                    return (
                      <div
                        key={item.id}
                        className="rounded-xl border border-white/10 bg-gradient-to-br from-green-500/10 to-transparent backdrop-blur-sm p-6 hover:from-green-500/20 transition-all"
                      >
                        <div className="flex items-start justify-between mb-4">
                          <div className="flex-1">
                            <div className="inline-block px-2 py-1 rounded bg-green-500/20 text-green-400 text-xs font-bold mb-2">
                              TIẾT KIỆM
                            </div>
                            <h3 className="text-lg font-bold text-white mb-1">{item.name}</h3>
                            <p className="text-sm text-white/60 mb-3">{item.description}</p>
                            <p className="text-2xl font-bold text-white">{item.price.toLocaleString()} VNĐ</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-3">
                          <Button
                            onClick={() => updateQuantity(item.id, Math.max(0, quantity - 1))}
                            variant="outline"
                            size="lg"
                            className="h-12 w-12 p-0 bg-white text-black hover:bg-white/70"
                          >
                            <Minus className="h-5 w-5" />
                          </Button>
                          <div className="flex-1 text-center">
                            <span className="text-2xl font-bold text-white">{quantity}</span>
                          </div>
                          <Button
                            onClick={() => updateQuantity(item.id, quantity + 1)}
                            variant="outline"
                            size="lg"
                            className="h-12 w-12 p-0 bg-white text-black hover:bg-white/70"
                          >
                            <Plus className="h-5 w-5" />
                          </Button>
                        </div>
                      </div>
                    )
                  })}
                </div>
              </div>

              {/* Customer Info (Optional) */}
              {!showCustomerForm && selectedItems.length > 0 && (
                <Button
                  onClick={() => setShowCustomerForm(true)}
                  variant="outline"
                  className="w-full border-white/20 text-white hover:bg-white/10 h-12 mb-4"
                >
                  Thêm thông tin khách hàng (Tùy chọn)
                </Button>
              )}

              {showCustomerForm && (
                <div className="rounded-xl border border-white/10 bg-white/5 backdrop-blur-sm p-6 mb-4">
                  <h3 className="text-lg font-bold text-white mb-4">Thông tin khách hàng</h3>
                  <div className="space-y-4">
                    <div>
                      <Label htmlFor="name" className="text-white mb-2 block">
                        Họ tên
                      </Label>
                      <Input
                        id="name"
                        value={customerInfo.name}
                        onChange={(e) => setCustomerInfo({ ...customerInfo, name: e.target.value })}
                        className="bg-white/10 border-white/20 text-white h-12"
                        placeholder="Nhập họ tên khách hàng"
                      />
                    </div>
                    <div>
                      <Label htmlFor="phone" className="text-white mb-2 block">
                        Số điện thoại
                      </Label>
                      <Input
                        id="phone"
                        value={customerInfo.phone}
                        onChange={(e) => setCustomerInfo({ ...customerInfo, phone: e.target.value })}
                        className="bg-white/10 border-white/20 text-white h-12"
                        placeholder="Nhập số điện thoại"
                      />
                    </div>
                    <Button
                      onClick={() => setShowCustomerForm(false)}
                      variant="outline"
                      className="w-full border-white/20 text-white hover:bg-white/10"
                    >
                      Đóng
                    </Button>
                  </div>
                </div>
              )}
            </div>

            {/* Order Summary Sidebar */}
            <div className="w-96 flex-shrink-0">
              <div className="sticky top-24 rounded-xl border border-white/10 bg-white/5 backdrop-blur-sm p-6">
                <div className="flex items-center gap-3 mb-6">
                  <ShoppingBag className="h-6 w-6 text-white" />
                  <h3 className="text-xl font-bold text-white">Đơn hàng</h3>
                </div>

                {selectedItems.length === 0 ? (
                  <div className="text-center py-12">
                    <ShoppingBag className="h-16 w-16 text-white/20 mx-auto mb-4" />
                    <p className="text-white/60">Chưa có sản phẩm nào</p>
                  </div>
                ) : (
                  <>
                    <div className="space-y-3 mb-6 max-h-96 overflow-y-auto">
                      {selectedItems.map((item) => {
                        const concession = concessions.find((c) => c.id === item.id)
                        if (!concession) return null
                        return (
                          <div
                            key={item.id}
                            className="flex justify-between items-start text-white/80 pb-3 border-b border-white/10"
                          >
                            <div className="flex-1">
                              <p className="font-medium text-white">{concession.name}</p>
                              <p className="text-sm text-white/60">
                                {concession.price.toLocaleString()} VNĐ x {item.quantity}
                              </p>
                            </div>
                            <p className="font-bold text-white">
                              {(concession.price * item.quantity).toLocaleString()} VNĐ
                            </p>
                          </div>
                        )
                      })}
                    </div>

                    <div className="border-t border-white/10 pt-4 mb-6">
                      <div className="flex justify-between items-center">
                        <span className="text-lg text-white/80">Tổng cộng</span>
                        <span className="text-3xl font-bold text-white">{total.toLocaleString()} VNĐ</span>
                      </div>
                    </div>

                    <Button
                      onClick={handleComplete}
                      disabled={selectedItems.length === 0}
                      className="w-full bg-white text-black hover:bg-white/90 h-14 text-lg font-bold"
                    >
                      <Check className="mr-2 h-5 w-5" />
                      Hoàn tất & Xuất hóa đơn
                    </Button>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      </main>
    </>
  )
}
