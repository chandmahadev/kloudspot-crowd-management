import axiosClient from './axiosClient'

/** @returns {Promise<string>} JWT from response.data.token */
export async function login({ email, password }) {
  const response = await axiosClient.post('/api/auth/login', {
    email,
    password,
  })

  return response.data.token
}
