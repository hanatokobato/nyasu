
import { DefaultApi, Configuration } from '../types/api'
import axios from 'axios'
import { getSession } from 'next-auth/react'

const sessionToken = async () =>
  (await getSession({ broadcast: false }))?.user.auth_token ?? ''

export const buildApiClient = () => {
  // Server pages pass their own Authorization header, so only browser calls
  // take the token from the session.
  const configuration = new Configuration({
    accessToken: typeof window === 'undefined' ? undefined : sessionToken,
  })
  let baseUrl = process.env.NEXT_PUBLIC_API_ROOT_URL!
  if (baseUrl.startsWith('/')) {
    const host = window.location.origin
    baseUrl = host + baseUrl
  }
  return new DefaultApi(configuration, baseUrl, axios)
}
