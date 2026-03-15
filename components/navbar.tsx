"use client"

import Link from "next/link"
import { useState } from "react"
import { useUser, SignInButton, UserButton } from "@clerk/nextjs"
import { Button } from "@/components/ui/button"
import { Vote, Menu, X, Loader2 } from "lucide-react"

export function Navbar() {
  const { isSignedIn, user } = useUser()
  const isAdmin = user?.publicMetadata?.role === "ADMIN"
  const isVoter = user?.publicMetadata?.role === "VOTER"

  const [mobileOpen, setMobileOpen] = useState(false)
  const [loadingButton, setLoadingButton] = useState<string | null>(null)

  const toggleMobileMenu = () => setMobileOpen(!mobileOpen)

  // Handles button click loading state, simulates navigation delay
  const handleClick = (buttonName: string) => {
    setLoadingButton(buttonName)
    setTimeout(() => {
      setLoadingButton(null)
      if (mobileOpen) setMobileOpen(false)
    }, 1200)
  }

  return (
    <nav className="bg-background/90 backdrop-blur border-b border-gray-200 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          {/* Left: Logo */}
          <div className="flex items-center">
            <Link
              href="/"
              className="flex items-center space-x-2 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 rounded"
            >
              <Vote className="h-6 w-6 text-blue-600" />
              <span className="font-bold text-xl text-gray-900 dark:text-white">VoteSecure</span>
            </Link>
          </div>

          {/* Right: Desktop Menu */}
          <div className="hidden md:flex items-center space-x-4">
            {isSignedIn ? (
              <>
                {isAdmin && (
                  <>
                    <Link href="/admin/elections" >
                      <Button
                        variant="ghost"
                        className="hover:bg-blue-100 dark:hover:bg-blue-900 flex items-center"
                        onClick={() => handleClick("adminElections")}
                        disabled={loadingButton === "adminElections"}
                      >
                        {loadingButton === "adminElections" && (
                          <Loader2 className="animate-spin h-5 w-5 mr-2" />
                        )}
                        Admin Elections
                      </Button>
                    </Link>
                    <Link href="/admin" >
                      <Button
                        variant="ghost"
                        className="hover:bg-blue-100 dark:hover:bg-blue-900 flex items-center"
                        onClick={() => handleClick("adminPanel")}
                        disabled={loadingButton === "adminPanel"}
                      >
                        {loadingButton === "adminPanel" && (
                          <Loader2 className="animate-spin h-5 w-5 mr-2" />
                        )}
                        Admin Panel
                      </Button>
                    </Link>
                  </>
                )}

                {isVoter && (
                  <Link href="/elections" >
                    <Button
                      variant="ghost"
                      className="hover:bg-blue-100 dark:hover:bg-blue-900 flex items-center"
                      onClick={() => handleClick("voteNow")}
                      disabled={loadingButton === "voteNow"}
                    >
                      {loadingButton === "voteNow" && (
                        <Loader2 className="animate-spin h-5 w-5 mr-2" />
                      )}
                      Vote Now
                    </Button>
                  </Link>
                )}

                <UserButton afterSignOutUrl="/" />
              </>
            ) : (
              <>
                <SignInButton mode="modal">
                  <Button
                    variant="ghost"
                    className="hover:bg-blue-100 dark:hover:bg-blue-900"
                    onClick={() => handleClick("signIn")}
                    disabled={loadingButton === "signIn"}
                  >
                    {loadingButton === "signIn" && (
                      <Loader2 className="animate-spin h-5 w-5 mr-2" />
                    )}
                    Sign In
                  </Button>
                </SignInButton>
                <Link href="/sign-up">
                  <Button
                    className="bg-blue-600 text-white hover:bg-blue-700"
                    onClick={() => handleClick("signUp")}
                    disabled={loadingButton === "signUp"}
                  >
                    {loadingButton === "signUp" && (
                      <Loader2 className="animate-spin h-5 w-5 mr-2" />
                    )}
                    Sign Up
                  </Button>
                </Link>
              </>
            )}
          </div>

          {/* Mobile Hamburger Menu Button */}
          <div className="flex items-center md:hidden">
            <button
              type="button"
              aria-label={mobileOpen ? "Close menu" : "Open menu"}
              onClick={toggleMobileMenu}
              className="p-2 rounded-md hover:bg-gray-200 dark:hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-inset focus:ring-blue-500"
            >
              {mobileOpen ? (
                <X className="h-6 w-6 text-gray-900 dark:text-white" />
              ) : (
                <Menu className="h-6 w-6 text-gray-900 dark:text-white" />
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      {mobileOpen && (
        <div className="md:hidden bg-background/95 backdrop-blur border-t border-gray-200 shadow-lg">
          <div className="px-4 pt-4 pb-4 space-y-2">
            {isSignedIn ? (
              <>
                {isAdmin && (
                  <>
                    <Link href="/admin/elections" >
                      <Button
                        variant="ghost"
                        className="w-full justify-start flex items-center"
                        onClick={() => handleClick("adminElections")}
                        disabled={loadingButton === "adminElections"}
                      >
                        {loadingButton === "adminElections" && (
                          <Loader2 className="animate-spin h-5 w-5 mr-2" />
                        )}
                        Admin Elections
                      </Button>
                    </Link>
                    <Link href="/admin" >
                      <Button
                        variant="ghost"
                        className="w-full justify-start flex items-center"
                        onClick={() => handleClick("adminPanel")}
                        disabled={loadingButton === "adminPanel"}
                      >
                        {loadingButton === "adminPanel" && (
                          <Loader2 className="animate-spin h-5 w-5 mr-2" />
                        )}
                        Admin Panel
                      </Button>
                    </Link>
                  </>
                )}

                {isVoter && (
                  <Link href="/elections">
                    <Button
                      variant="ghost"
                      className="w-full justify-start flex items-center"
                      onClick={() => handleClick("voteNow")}
                      disabled={loadingButton === "voteNow"}
                    >
                      {loadingButton === "voteNow" && (
                        <Loader2 className="animate-spin h-5 w-5 mr-2" />
                      )}
                      Vote Now
                    </Button>
                  </Link>
                )}

                <UserButton
                  afterSignOutUrl="/"
                  userProfileMode="modal"
                  appearance={{ elements: { userButtonAvatarBox: "mx-auto" } }}
                />
              </>
            ) : (
              <>
                <SignInButton mode="modal">
                  <Button
                    variant="ghost"
                    className="w-full justify-center"
                    onClick={() => handleClick("signIn")}
                    disabled={loadingButton === "signIn"}
                  >
                    {loadingButton === "signIn" && (
                      <Loader2 className="animate-spin h-5 w-5 mr-2" />
                    )}
                    Sign In
                  </Button>
                </SignInButton>
                <Link href="/sign-up" >
                  <Button
                    className="w-full"
                    onClick={() => handleClick("signUp")}
                    disabled={loadingButton === "signUp"}
                  >
                    {loadingButton === "signUp" && (
                      <Loader2 className="animate-spin h-5 w-5 mr-2" />
                    )}
                    Sign Up
                  </Button>
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </nav>
  )
}
