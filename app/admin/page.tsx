import { auth } from "@clerk/nextjs/server"
import { redirect } from "next/navigation"
import { prisma } from "@/lib/prisma"
import { ensureUserExists } from "@/lib/user"
import { AdminStats } from "@/components/admin/admin-stats"
import { CreateElectionForm } from "@/components/admin/create-election-form"
import { ElectionManagement } from "@/components/admin/election-management"
import { UserManagement } from "@/components/admin/user-management"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"

export default async function AdminPage() {
  const { userId } = await auth()
  
  if (!userId) {
    redirect("/sign-in")
  }

  // Ensure user exists and check if admin
  const user = await ensureUserExists()
  
  if (!user || user.role !== 'ADMIN') {
    redirect("/")
  }

  // Fetch admin statistics
  const [totalElections, totalVotes, totalUsers, activeElections] = await Promise.all([
    prisma.election.count(),
    prisma.vote.count(),
    prisma.user.count(),
    prisma.election.count({ where: { isActive: true } })
  ])

  const elections = await prisma.election.findMany({
    include: {
      candidates: {
        include: {
          _count: { select: { votes: true } }
        }
      },
      _count: { select: { votes: true } }
    },
    orderBy: { createdAt: 'desc' }
  })

  const users = await prisma.user.findMany({
    select: {
      id: true,
      email: true,
      name: true,
      role: true,
      isActive: true,
      createdAt: true,
      _count: {
        select: { votes: true }
      }
    },
    orderBy: { createdAt: 'desc' }
  })

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold">Admin Dashboard</h1>
        <div className="text-sm text-muted-foreground">
          Welcome back, {user.name || user.email}
        </div>
      </div>

      <AdminStats
        totalElections={totalElections}
        totalVotes={totalVotes}
        totalUsers={totalUsers}
        activeElections={activeElections}
      />

      <Tabs defaultValue="elections" className="w-full">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="elections">Elections</TabsTrigger>
          <TabsTrigger value="create">Create Election</TabsTrigger>
          <TabsTrigger value="users">Users</TabsTrigger>
        </TabsList>
        
        <TabsContent value="elections" className="space-y-6">
          <ElectionManagement elections={elections} />
        </TabsContent>
        
        <TabsContent value="create" className="space-y-6">
          <CreateElectionForm />
        </TabsContent>
        
        <TabsContent value="users" className="space-y-6">
          <UserManagement users={users} />
        </TabsContent>
      </Tabs>
    </div>
  )
}
