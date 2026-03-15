import React from 'react'
import { SignUp } from '@clerk/nextjs'
const SignUnPage = () => {
  return (
    <div>
    <SignUp appearance={{
          elements: {
            formButtonPrimary: "bg-primary hover:bg-primary/90",
            card: "shadow-lg border",
          }
        }}/>
    </div>
  )
}

export default SignUnPage