import axios from 'axios'

const BASE =
  import.meta.env.VITE_API_URL ||
  (import.meta.env.DEV ? '/api' : 'http://127.0.0.1:7002/api')

export class ApiError extends Error {
  constructor(status, message, payload) {
    super(message)
    this.status = status
    this.payload = payload
  }
}

const client = axios.create({
  baseURL: BASE,
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
  },
})

client.interceptors.response.use(
  (response) => response,
  (error) => {
    if (!error.response) {
      throw new ApiError(
        0,
        error.message?.includes('Network Error')
          ? 'Cannot reach API. Run backend on port 7002 and use `npm run dev` for the frontend.'
          : error.message || 'Network error'
      )
    }

    const { status, data } = error.response
    throw new ApiError(status, data?.message || `Request failed (${status})`, data)
  }
)

async function request(path, config = {}) {
  const response = await client.request({ url: path, ...config })
  return response.data
}

export const api = {
  login: (body) => request('/auth/login', { method: 'POST', data: body }),
  register: (body) => request('/auth/register', { method: 'POST', data: body }),
  createDriver: (body) => request('/auth/drivers', { method: 'POST', data: body }),
  logout: () => request('/auth/logout', { method: 'POST' }),
  me: () => request('/auth/me'),
  getBuses: () => request('/buses'),
  addBus: (body) => request('/buses', { method: 'POST', data: body }),
  updateBus: (busId, body) => request(`/buses/${busId}`, { method: 'PUT', data: body }),
  deleteBus: (busId) => request(`/buses/${busId}`, { method: 'DELETE' }),
  getRoutes: () => request('/schedules/routes'),
  getSchedules: () => request('/schedules'),
  addSchedule: (body) => request('/schedules', { method: 'POST', data: body }),
  updateSchedule: (scheduleId, body) => request(`/schedules/${scheduleId}`, { method: 'PUT', data: body }),
  deleteSchedule: (scheduleId) => request(`/schedules/${scheduleId}`, { method: 'DELETE' }),
  findSchedules: (params) => request(`/schedules/available?${new URLSearchParams(params)}`),
  getBookedSeats: (scheduleID) => request(`/bookings/seats/${scheduleID}`),
  getBookings: (scheduleID) => request(scheduleID ? `/bookings?scheduleID=${scheduleID}` : '/bookings'),
  reserveTicket: (body) => request('/bookings', { method: 'POST', data: body }),
  getPassengerReport: (scheduleID) =>
    request(scheduleID ? `/reports/passengers?scheduleID=${scheduleID}` : '/reports/passengers'),
}