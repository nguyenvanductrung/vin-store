"use client"

import * as React from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Spinner } from "@/components/ui/spinner"
import { Select } from "@/components/ui/select"
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination"

export default function UITestPage() {
  const [singleSelectVal, setSingleSelectVal] = React.useState<string>("")
  const [multiSelectVal, setMultiSelectVal] = React.useState<string[]>([])

  const bikeOptions = [
    { label: "VinFast Feliz S", value: "feliz-s" },
    { label: "VinFast Klara S", value: "klara-s" },
    { label: "VinFast Vento S", value: "vento-s" },
    { label: "VinFast Theon S", value: "theon-s" },
    { label: "VinFast Evo200", value: "evo-200" },
  ]

  const tableData = [
    { id: "1", name: "VinFast Feliz S", price: "29.900.000đ", status: "Còn hàng" },
    { id: "2", name: "VinFast Klara S", price: "39.900.000đ", status: "Còn hàng" },
    { id: "3", name: "VinFast Vento S", price: "56.000.000đ", status: "Hết hàng" },
    { id: "4", name: "VinFast Evo200", price: "22.000.000đ", status: "Còn hàng" },
  ]

  return (
    <div className="container mx-auto py-10 space-y-10">
      <div>
        <h1 className="text-3xl font-bold mb-6">Base UI Components Showcase</h1>
        <p className="text-zinc-500 mb-8">Kiểm tra các component cơ bản dùng chung cho dự án.</p>
      </div>

      {/* Buttons */}
      <section className="space-y-4">
        <h2 className="text-2xl font-semibold border-b pb-2">1. Buttons</h2>
        <div className="flex flex-wrap gap-4 items-end">
          <Button>Default</Button>
          <Button variant="primary">Primary</Button>
          <Button variant="secondary">Secondary</Button>
          <Button variant="outline">Outline</Button>
          <Button variant="ghost">Ghost</Button>
          <Button variant="danger">Danger</Button>
        </div>
        <div className="flex flex-wrap gap-4 items-center">
          <Button size="sm">Small</Button>
          <Button size="default">Default</Button>
          <Button size="lg">Large</Button>
          <Button size="icon">
            <Spinner size="sm" className="text-white" />
          </Button>
        </div>
        <div className="flex flex-wrap gap-4 items-center">
          <Button isLoading>Loading...</Button>
          <Button disabled>Disabled</Button>
        </div>
      </section>

      {/* Selects */}
      <section className="space-y-4">
        <h2 className="text-2xl font-semibold border-b pb-2">2. Select (Dropdown)</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-2">
            <label className="text-sm font-medium">Chọn một loại xe (Single Select)</label>
            <Select
              options={bikeOptions}
              value={singleSelectVal}
              onChange={setSingleSelectVal}
              placeholder="Chọn xe..."
            />
            <p className="text-xs text-zinc-500">Đã chọn: {singleSelectVal || 'Chưa chọn'}</p>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium">Chọn nhiều loại xe (Multi Select)</label>
            <Select
              multiple
              options={bikeOptions}
              value={multiSelectVal}
              onChange={setMultiSelectVal}
              placeholder="Có thể chọn nhiều..."
            />
            <p className="text-xs text-zinc-500">Đã chọn: {multiSelectVal.join(', ') || 'Chưa chọn'}</p>
          </div>
        </div>
      </section>

      {/* Inputs */}
      <section className="space-y-4">
        <h2 className="text-2xl font-semibold border-b pb-2">3. Inputs</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <div className="space-y-2">
            <label className="text-sm font-medium">Default Input</label>
            <Input placeholder="Nhập tên của bạn..." />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium">Disabled Input</label>
            <Input placeholder="Không thể nhập..." disabled />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium text-red-500">Error Input</label>
            <Input placeholder="Nhập sai định dạng" error />
            <p className="text-xs text-red-500">Vui lòng nhập đúng email.</p>
          </div>
        </div>
      </section>

      {/* Badges */}
      <section className="space-y-4">
        <h2 className="text-2xl font-semibold border-b pb-2">4. Badges</h2>
        <div className="flex flex-wrap gap-4">
          <Badge>Default</Badge>
          <Badge variant="secondary">Secondary</Badge>
          <Badge variant="outline">Outline</Badge>
          <Badge variant="success">Hoàn thành</Badge>
          <Badge variant="warning">Đang xử lý</Badge>
          <Badge variant="destructive">Lỗi</Badge>
        </div>
      </section>

      {/* Spinners */}
      <section className="space-y-4">
        <h2 className="text-2xl font-semibold border-b pb-2">5. Spinners</h2>
        <div className="flex gap-8 items-center bg-zinc-50 p-6 rounded-lg border">
          <Spinner size="sm" />
          <Spinner size="default" />
          <Spinner size="lg" />
          <Spinner size="xl" className="text-blue-500" />
        </div>
      </section>

      {/* Cards */}
      <section className="space-y-4">
        <h2 className="text-2xl font-semibold border-b pb-2">6. Cards</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <Card>
            <CardHeader>
              <CardTitle>VinFast Feliz S</CardTitle>
              <CardDescription>Xe máy điện bán chạy nhất 2024</CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-sm">Quãng đường di chuyển lên tới 198km mỗi lần sạc đầy. Động cơ công suất tối đa 3000W.</p>
            </CardContent>
            <CardFooter className="flex justify-between items-center">
              <span className="font-bold text-lg text-blue-600">29.900.000đ</span>
              <Button size="sm" variant="primary">Mua ngay</Button>
            </CardFooter>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Đăng nhập</CardTitle>
              <CardDescription>Nhập thông tin để truy cập hệ thống</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">Email</label>
                <Input placeholder="admin@vinbike.com" />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Mật khẩu</label>
                <Input type="password" placeholder="••••••••" />
              </div>
            </CardContent>
            <CardFooter>
              <Button className="w-full" variant="primary">Đăng nhập</Button>
            </CardFooter>
          </Card>
        </div>
      </section>

      {/* Table */}
      <section className="space-y-4">
        <h2 className="text-2xl font-semibold border-b pb-2">7. Table</h2>
        <Table>
          <TableCaption>Danh sách xe máy điện nổi bật.</TableCaption>
          <TableHeader>
            <TableRow>
              <TableHead className="w-[100px]">ID</TableHead>
              <TableHead>Tên xe</TableHead>
              <TableHead>Trạng thái</TableHead>
              <TableHead className="text-right">Giá bán</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {tableData.map((item) => (
              <TableRow key={item.id}>
                <TableCell className="font-medium">{item.id}</TableCell>
                <TableCell>{item.name}</TableCell>
                <TableCell>
                  <Badge variant={item.status === 'Còn hàng' ? 'success' : 'destructive'}>
                    {item.status}
                  </Badge>
                </TableCell>
                <TableCell className="text-right">{item.price}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </section>

      {/* Pagination */}
      <section className="space-y-4">
        <h2 className="text-2xl font-semibold border-b pb-2">8. Pagination</h2>
        <Pagination>
          <PaginationContent>
            <PaginationItem>
              <PaginationPrevious href="#" />
            </PaginationItem>
            <PaginationItem>
              <PaginationLink href="#">1</PaginationLink>
            </PaginationItem>
            <PaginationItem>
              <PaginationLink href="#" isActive>
                2
              </PaginationLink>
            </PaginationItem>
            <PaginationItem>
              <PaginationLink href="#">3</PaginationLink>
            </PaginationItem>
            <PaginationItem>
              <PaginationEllipsis />
            </PaginationItem>
            <PaginationItem>
              <PaginationNext href="#" />
            </PaginationItem>
          </PaginationContent>
        </Pagination>
      </section>
    </div>
  )
}
