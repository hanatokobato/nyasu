
import { DefaultApi, Configuration } from '../types/api'
import axios from 'axios'
import { getSession } from 'next-auth/react'

const sessionToken = async () =>
  (await getSession({ broadcast: false }))?.user.auth_token ?? ''

export const buildApiClient = () => {
  // Browser calls send the session's token, since private windows and Safari
  // block the API's third-party cookie. Server pages pass their own header.
  const configuration = new Configuration({
    accessToken: typeof window === 'undefined' ? undefined : sessionToken,
  })
  axios.defaults.withCredentials = true
  let baseUrl = process.env.NEXT_PUBLIC_API_ROOT_URL!
  if (baseUrl.startsWith('/')) {
    const host = window.location.origin
    baseUrl = host + baseUrl
  }
  return new DefaultApi(configuration, baseUrl, axios)
}
