import axios from 'axios'

const axiosClient = axios.create({
  baseURL: 'https://hiring-dev.internal.kloudspot.com',
  headers: {
    'Content-Type': 'application/json',
  },
})

export default axiosClient
