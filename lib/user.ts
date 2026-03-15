import { prisma } from './prisma'
import { currentUser } from '@clerk/nextjs/server'

export async function ensureUserExists() {
  const clerkUser = await currentUser()
  
  if (!clerkUser) {
    return null
  }

  // Check if user exists in database
  let user = await prisma.user.findUnique({
    where: { id: clerkUser.id }
  })

  // Create user if doesn't exist
  if (!user) {
    user = await prisma.user.create({
      data: {
        id: clerkUser.id,
        email: clerkUser.emailAddresses[0]?.emailAddress || '',
        name: `${clerkUser.firstName || ''} ${clerkUser.lastName || ''}`.trim() || null,
        role: clerkUser.publicMetadata?.role === 'ADMIN' ? 'ADMIN' : 'VOTER',
      }
    })
  }

  return user
}
