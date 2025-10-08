"use client"

import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Film, Moon, Sun, User, LogOut } from "lucide-react"
import { useTheme } from "next-themes"
import { useEffect, useState } from "react"

// Thay đổi IS_LOGGED_IN thành true/false để test UI đã đăng nhập/chưa đăng nhập
const IS_LOGGED_IN = true // Đổi thành true để xem UI đã đăng nhập

const MOCK_USER = {
  id: "1",
  name: "Nguyễn Văn A",
  email: "nguyenvana@example.com",
  avatar: "",
}

export function Header() {
  const { theme, setTheme } = useTheme()
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  return (
    <header className="fixed top-0 left-0 right-0 z-50 border-b border-border/40 bg-background/80 backdrop-blur-md">
      <div className="container mx-auto px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between">
          <Link href="/" className="flex items-center gap-2">
            <Film className="h-6 w-6" />
            <span className="text-xl font-semibold tracking-tight">CineMax</span>
          </Link>

          <nav className="hidden md:flex items-center gap-8">
            <Link
              href="/"
              className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors"
            >
              Trang chủ
            </Link>
            <Link
              href="/movies"
              className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors"
            >
              Phim
            </Link>
            <Link
              href="/showtimes"
              className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors"
            >
              Lịch chiếu
            </Link>
          </nav>

          <div className="flex items-center gap-4">
            {mounted && (
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
                className="h-9 w-9"
              >
                {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
                <span className="sr-only">Chuyển theme</span>
              </Button>
            )}

            {IS_LOGGED_IN ? (
              <div className="flex items-center gap-3">
                <Link href="/profile" className="flex items-center gap-2 hover:opacity-80 transition-opacity">
                  <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center">
                    <User className="h-4 w-4" />
                  </div>
                  <span className="text-sm font-medium hidden md:inline">{MOCK_USER.name}</span>
                </Link>
                <Button variant="ghost" size="icon" className="h-9 w-9" title="Đăng xuất">
                  <LogOut className="h-4 w-4" />
                </Button>
              </div>
            ) : (
              <>
                <Link href="/login">
                  <Button variant="ghost" size="sm" className="hidden md:inline-flex">
                    Đăng nhập
                  </Button>
                </Link>
                <Link href="/register">
                  <Button size="sm">Đăng ký</Button>
                </Link>
              </>
            )}
          </div>
        </div>
      </div>
    </header>
  )
}

export default Header
