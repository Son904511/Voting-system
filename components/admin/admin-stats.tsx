import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { BarChart, Users, Vote, Calendar, TrendingUp } from "lucide-react"

interface AdminStatsProps {
  totalElections: number
  totalVotes: number
  totalUsers: number
  activeElections: number
}

export function AdminStats({
  totalElections,
  totalVotes,
  totalUsers,
  activeElections,
}: AdminStatsProps) {
  return (
    <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
      {[{
        title: "Total Elections",
        value: totalElections,
        description: `${activeElections} currently active`,
        icon: <Calendar className="h-6 w-6 text-blue-500" />
      },
      {
        title: "Total Votes",
        value: totalVotes,
        description: "Across all elections",
        icon: <Vote className="h-6 w-6 text-purple-600" />
      },
      {
        title: "Registered Users",
        value: totalUsers,
        description: "Platform participants",
        icon: <Users className="h-6 w-6 text-green-600" />
      },
      {
        title: "Active Elections",
        value: activeElections,
        description: "Currently accepting votes",
        icon: <TrendingUp className="h-6 w-6 text-orange-500" />
      }].map(({ title, value, description, icon }) => (
        <Card key={title} className="rounded-xl shadow-md border border-gray-200 bg-white dark:bg-gray-800 dark:border-gray-700">
          <CardHeader className="flex items-center justify-between pb-2 px-6 pt-5">
            <CardTitle className="text-base font-semibold text-gray-800 dark:text-gray-200">{title}</CardTitle>
            <div aria-hidden="true">{icon}</div>
          </CardHeader>
          <CardContent className="px-6 pb-6 pt-2">
            <p className="text-4xl font-extrabold text-gray-900 dark:text-white">{value}</p>
            <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">{description}</p>
          </CardContent>
        </Card>
      ))}
    </div>
  )
}
