"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Search, Users, UserCheck, UserX } from "lucide-react"
import { format } from "date-fns"
import { Label } from "@/components/ui/label"

interface User {
  id: string
  email: string
  name?: string
  role: string
  isActive: boolean
  createdAt: Date
  _count: {
    votes: number
  }
}

interface UserManagementProps {
  users: User[]
}

export function UserManagement({ users }: UserManagementProps) {
  const [searchTerm, setSearchTerm] = useState("")

  const filteredUsers = users.filter((user) =>
    user.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
    user.name?.toLowerCase().includes(searchTerm.toLowerCase())
  )

  const adminCount = users.filter(user => user.role === 'ADMIN').length
  const voterCount = users.filter(user => user.role === 'VOTER').length
  const activeCount = users.filter(user => user.isActive).length

  return (
    <div className="space-y-8 max-w-6xl mx-auto my-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h2 className="text-3xl font-bold tracking-tight text-gray-900 dark:text-white">
          User Management
        </h2>
        <Badge variant="outline" className="text-lg py-2 px-4">
          {users.length} Total Users
        </Badge>
      </div>

      {/* User Stats Cards */}
      <div className="grid gap-6 md:grid-cols-3">
        <Card className="bg-gradient-to-tr from-green-100 to-green-50 shadow-lg rounded-xl border border-green-200">
          <CardContent className="pt-8">
            <div className="flex items-center gap-3">
              <UserCheck className="h-6 w-6 text-green-600" />
              <div>
                <p className="text-3xl font-extrabold text-green-700">{adminCount}</p>
                <p className="text-sm font-semibold uppercase tracking-wide text-green-800">Administrators</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-tr from-blue-100 to-blue-50 shadow-lg rounded-xl border border-blue-200">
          <CardContent className="pt-8">
            <div className="flex items-center gap-3">
              <Users className="h-6 w-6 text-blue-600" />
              <div>
                <p className="text-3xl font-extrabold text-blue-700">{voterCount}</p>
                <p className="text-sm font-semibold uppercase tracking-wide text-blue-800">Voters</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-tr from-orange-100 to-orange-50 shadow-lg rounded-xl border border-orange-200">
          <CardContent className="pt-8">
            <div className="flex items-center gap-3">
              <UserX className="h-6 w-6 text-orange-600" />
              <div>
                <p className="text-3xl font-extrabold text-orange-700">{activeCount}</p>
                <p className="text-sm font-semibold uppercase tracking-wide text-orange-800">Active Users</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Search Bar */}
      <div className="relative max-w-md mx-auto">
        <Label htmlFor="userSearch" className="sr-only">Search Users</Label>
        <Input
          id="userSearch"
          placeholder="Search users by email or name..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="pl-10 shadow-md"
        />
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
      </div>

      {/* Users Table */}
      <Card className="shadow-lg rounded-xl border border-gray-200">
        <CardHeader className="border-b border-gray-300">
          <CardTitle className="text-xl font-bold">All Users</CardTitle>
        </CardHeader>
        <CardContent className="p-0 overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>User</TableHead>
                <TableHead>Role</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Votes Cast</TableHead>
                <TableHead>Joined</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredUsers.length > 0 ? (
                filteredUsers.map((user) => (
                  <TableRow key={user.id} className="hover:bg-gray-50 cursor-pointer transition">
                    <TableCell>
                      <div className="flex flex-col">
                        <span className="font-medium text-gray-900 dark:text-white">{user.name || 'No name'}</span>
                        <span className="text-sm text-gray-500 dark:text-gray-400">{user.email}</span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant={user.role === 'ADMIN' ? 'default' : 'secondary'}>
                        {user.role}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <Badge variant={user.isActive ? 'default' : 'destructive'}>
                        {user.isActive ? 'Active' : 'Inactive'}
                      </Badge>
                    </TableCell>
                    <TableCell className="font-mono tabular-nums">{user._count.votes}</TableCell>
                    <TableCell className="text-sm text-gray-500 dark:text-gray-400">
                      {format(user.createdAt, 'MMM dd, yyyy')}
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={5} className="text-center py-6 text-muted-foreground">
                    No users found matching your search.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  )
}
