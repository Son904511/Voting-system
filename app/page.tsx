"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { useUser } from "@clerk/nextjs"
import { motion } from "framer-motion"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Vote, Shield, Users, BarChart } from "lucide-react"

export default function HomePage() {
  const { isSignedIn, user } = useUser()
  const [isAdmin, setIsAdmin] = useState(false)

  useEffect(() => {
    if (user && user.publicMetadata?.role === "ADMIN") {
      setIsAdmin(true)
    } else {
      setIsAdmin(false)
    }
  }, [user])

  // Animation variants for Framer Motion
  const fadeInScale = {
    hidden: { opacity: 0, scale: 0.95 },
    visible: { opacity: 1, scale: 1, transition: { duration: 0.6 } },
  }

  return (
    <motion.div
      initial="hidden"
      animate="visible"
      variants={fadeInScale}
      className="space-y-12 px-6 py-12 max-w-7xl mx-auto"
    >
      {/* Hero Section */}
      <section className="text-center space-y-6 py-12">
        <motion.h1
          initial={{ opacity: 0, y: -30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3, duration: 0.8 }}
          className="text-4xl md:text-7xl font-extrabold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent px-4"
        >
          Secure Online Voting
        </motion.h1>
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.6, duration: 0.8 }}
          className="text-xl text-muted-foreground max-w-2xl mx-auto"
        >
          Participate in transparent, secure, and verifiable elections from anywhere in the world.
        </motion.p>
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.9, duration: 0.8 }}
          className="flex gap-6 justify-center"
        >
          {isSignedIn ? (
            <Link href={isAdmin ? "/admin/elections" : "/elections"}>
              <Button size="lg" className="text-lg px-10 flex items-center gap-3">
                <Vote className="h-6 w-6" />
                {isAdmin ? "Admin Elections" : "View Elections"}
              </Button>
            </Link>
          ) : (
            <>
              <Link href="/sign-up">
                <Button size="lg" className="text-lg px-10">
                  Get Started
                </Button>
              </Link>
              <Link href="/sign-in">
                <Button variant="outline" size="lg" className="text-lg px-10">
                  Sign In
                </Button>
              </Link>
            </>
          )}
        </motion.div>
      </section>

      {/* Features Section */}
      <section className="py-12">
        <h2 className="text-3xl font-bold text-center mb-12">Why Choose VoteSecure?</h2>
        <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-4">
          {/* Secure */}
          <motion.div
            whileHover={{ y: -8, scale: 1.05, boxShadow: "0 10px 15px rgba(59,130,246,0.3)" }}
            className="bg-white shadow rounded-lg p-8 flex flex-col items-center text-center"
          >
            <Shield className="h-12 w-12 text-blue-600 mb-4" />
            <CardTitle className="text-lg font-semibold mb-2">Secure</CardTitle>
            <CardContent className="text-muted-foreground p-0">
              End-to-end encryption and secure authentication protect your vote.
            </CardContent>
          </motion.div>

          {/* Transparent */}
          <motion.div
            whileHover={{ y: -8, scale: 1.05, boxShadow: "0 10px 15px rgba(16,185,129,0.3)" }}
            className="bg-white shadow rounded-lg p-8 flex flex-col items-center text-center"
          >
            <Users className="h-12 w-12 text-green-600 mb-4" />
            <CardTitle className="text-lg font-semibold mb-2">Transparent</CardTitle>
            <CardContent className="text-muted-foreground p-0">
              Real-time results and audit trails ensure complete transparency.
            </CardContent>
          </motion.div>

          {/* Easy to Use */}
          <motion.div
            whileHover={{ y: -8, scale: 1.05, boxShadow: "0 10px 15px rgba(139,92,246,0.3)" }}
            className="bg-white shadow rounded-lg p-8 flex flex-col items-center text-center"
          >
            <Vote className="h-12 w-12 text-purple-600 mb-4" />
            <CardTitle className="text-lg font-semibold mb-2">Easy to Use</CardTitle>
            <CardContent className="text-muted-foreground p-0">
              Intuitive interface makes voting simple and accessible for everyone.
            </CardContent>
          </motion.div>

          {/* Real-time Results */}
          <motion.div
            whileHover={{ y: -8, scale: 1.05, boxShadow: "0 10px 15px rgba(249,115,22,0.3)" }}
            className="bg-white shadow rounded-lg p-8 flex flex-col items-center text-center"
          >
            <BarChart className="h-12 w-12 text-orange-600 mb-4" />
            <CardTitle className="text-lg font-semibold mb-2">Real-time Results</CardTitle>
            <CardContent className="text-muted-foreground p-0">
              Watch results update live as votes are cast across the platform.
            </CardContent>
          </motion.div>
        </div>
      </section>
    </motion.div>
  )
}
