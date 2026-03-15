import React from 'react'
// to wrap our both sign in and sign up pages
const AuthLayout = ({children}) => {
  return (
    <div className='flex justify-center pt-40'>{children}</div>
  )
}

export default AuthLayout