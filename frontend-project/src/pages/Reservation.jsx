import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { api, ApiError } from '../api.js'
import { useAuth } from '../context/AuthContext.jsx'

const field =
  'mt-1 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm outline-none transition focus:border-sky-600 focus:ring-2 focus:ring-sky-100'

const formatDateTime = (value) => String(value || '').replace('T', ' ').slice(0, 16)
const currentDateTime = () => new Date().toISOString().slice(0, 16)
const toDatabaseDateTime = (value) => value ? `${value}:00`.replace('T', ' ') : undefined

export default function Reservation() {
  const { user } = useAuth()
  const [routes, setRoutes] = useState([])
  const [search, setSearch] = useState({ departurePoint: '', destination: '', departureDate: '' })
  const [schedules, setSchedules] = useState([])
  const [selected, setSelected] = useState(null)
  const [bookedSeats, setBookedSeats] = useState([])
  const [booking, setBooking] = useState({
    passengerName: '',
    passengerGender: 'Male',
    phone: '',
    seatNumber: '',
    paymentStatus: 'Pending',
    bookingDate: currentDateTime(),
  })
  const [status, setStatus] = useState('')
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    api.getRoutes().then((res) => setRoutes(res.data || [])).catch(() => setRoutes([]))
  }, [])

  useEffect(() => {
    if (!selected) {
      setBookedSeats([])
      return
    }
    api.getBookedSeats(selected.scheduleID)
      .then((res) => setBookedSeats(res.data || []))
      .catch(() => setBookedSeats([]))
  }, [selected])

  const departurePoints = useMemo(
    () => [...new Set(routes.map((route) => route.departurePoint).filter(Boolean))],
    [routes]
  )
  const destinations = useMemo(
    () =>
      [
        ...new Set(
          routes
            .filter((route) => !search.departurePoint || route.departurePoint === search.departurePoint)
            .map((route) => route.destination)
            .filter(Boolean)
        ),
      ],
    [routes, search.departurePoint]
  )

  const takenSeats = useMemo(() => new Set(bookedSeats.map(Number)), [bookedSeats])
  const seats = useMemo(() => {
    const total = Number(selected?.totalSeats || 0)
    return Array.from({ length: total }, (_, index) => index + 1)
  }, [selected])

  const findSchedules = async (event) => {
    event.preventDefault()
    setBusy(true)
    setStatus('')
    setSchedules([])
    setSelected(null)
    setBooking((prev) => ({ ...prev, seatNumber: '' }))
    try {
      const res = await api.findSchedules(search)
      setSchedules(res.data || [])
      if (!res.data?.length) setStatus('No available bus found for that route and date.')
    } catch (err) {
      setStatus(err instanceof ApiError ? err.message : 'Could not fetch available buses.')
    } finally {
      setBusy(false)
    }
  }

  const reserve = async (event) => {
    event.preventDefault()
    if (!selected) return
    setBusy(true)
    setStatus('')
    try {
      const res = await api.reserveTicket({
        scheduleID: selected.scheduleID,
        passengerName: booking.passengerName,
        passengerGender: booking.passengerGender,
        phone: booking.phone,
        seatNumber: Number(booking.seatNumber),
        paymentStatus: booking.paymentStatus,
        bookingDate: toDatabaseDateTime(booking.bookingDate),
      })
      setStatus(`Ticket reserved for ${booking.passengerName}. Booking number ${res.bookingID || ''}`)
      setBooking({
        passengerName: '',
        passengerGender: 'Male',
        phone: '',
        seatNumber: '',
        paymentStatus: 'Pending',
        bookingDate: currentDateTime(),
      })
      const seatRes = await api.getBookedSeats(selected.scheduleID)
      setBookedSeats(seatRes.data || [])
    } catch (err) {
      setStatus(err instanceof ApiError ? err.message : 'Reservation failed.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,0.95fr)_minmax(420px,1.05fr)]">
      <section className="rounded-md border border-slate-200 bg-white p-5 shadow-sm">
        <div className="mb-5">
          <p className="text-sm font-medium text-sky-700">Customer booking</p>
          <h1 className="mt-1 text-2xl font-semibold text-slate-950">Reserve a bus ticket</h1>
        </div>

        <form onSubmit={findSchedules} className="grid gap-4 sm:grid-cols-2">
          <label className="text-sm font-medium text-slate-700">
            Departure
            <select
              className={field}
              value={search.departurePoint}
              onChange={(e) => setSearch((prev) => ({ ...prev, departurePoint: e.target.value, destination: '' }))}
              required
            >
              <option value="">Select departure</option>
              {departurePoints.map((departurePoint) => (
                <option key={departurePoint} value={departurePoint}>
                  {departurePoint}
                </option>
              ))}
            </select>
          </label>

          <label className="text-sm font-medium text-slate-700">
            Destination
            <select
              className={field}
              value={search.destination}
              onChange={(e) => setSearch((prev) => ({ ...prev, destination: e.target.value }))}
              required
            >
              <option value="">Select destination</option>
              {destinations.map((destination) => (
                <option key={destination} value={destination}>
                  {destination}
                </option>
              ))}
            </select>
          </label>

          <label className="text-sm font-medium text-slate-700">
            Departure day
            <input
              className={field}
              type="date"
              value={search.departureDate}
              onChange={(e) => setSearch((prev) => ({ ...prev, departureDate: e.target.value }))}
              required
            />
          </label>

          <div className="flex items-end">
            <button
              type="submit"
              disabled={busy}
              className="w-full rounded-md bg-sky-700 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-sky-800 disabled:opacity-60"
            >
              {busy ? 'Searching...' : 'Find buses'}
            </button>
          </div>
        </form>

        {status ? (
          <p className="mt-4 rounded-md border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-700">
            {status}
          </p>
        ) : null}
      </section>

      <section className="rounded-md border border-slate-200 bg-white p-5 shadow-sm">
        <div className="mb-4 flex items-center justify-between gap-3">
          <h2 className="text-lg font-semibold">Available schedules</h2>
          {selected ? <span className="text-sm text-slate-500">Price: {selected.ticketPrice} RWF</span> : null}
        </div>

        <div className="grid gap-3">
          {schedules.map((schedule) => (
            <button
              type="button"
              key={schedule.scheduleID}
              onClick={() => {
                setSelected(schedule)
                setBooking((prev) => ({ ...prev, seatNumber: '' }))
              }}
              className={[
                'rounded-md border p-4 text-left transition',
                selected?.scheduleID === schedule.scheduleID
                  ? 'border-sky-500 bg-sky-50'
                  : 'border-slate-200 bg-white hover:border-sky-300',
              ].join(' ')}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-semibold text-slate-950">{schedule.plateNumber}</span>
                <span className="rounded-md bg-emerald-50 px-2 py-1 text-xs font-medium text-emerald-700">
                  {Number(schedule.totalSeats) - Number(schedule.reservedSeats || 0)} seats left
                </span>
              </div>
              <div className="mt-2 grid gap-1 text-sm text-slate-600 sm:grid-cols-3">
                <span>{formatDateTime(schedule.departureTime)}</span>
                <span>{schedule.routeName}</span>
                <span>{schedule.departurePoint} to {schedule.destination}</span>
              </div>
            </button>
          ))}
        </div>

        {selected ? (
          <form onSubmit={reserve} className="mt-5 border-t border-slate-200 pt-5">
            {!user ? (
              <p className="mb-4 rounded-md border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-800">
                Please <Link className="font-medium underline" to="/login">sign in</Link> before reserving a ticket.
              </p>
            ) : null}
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="text-sm font-medium text-slate-700">
                Passenger name
                <input
                  className={field}
                  value={booking.passengerName}
                  onChange={(e) => setBooking((prev) => ({ ...prev, passengerName: e.target.value }))}
                  required
                />
              </label>
              <label className="text-sm font-medium text-slate-700">
                Phone
                <input
                  className={field}
                  value={booking.phone}
                  onChange={(e) => setBooking((prev) => ({ ...prev, phone: e.target.value }))}
                  required
                />
              </label>
              <label className="text-sm font-medium text-slate-700">
                Gender
                <select
                  className={field}
                  value={booking.passengerGender}
                  onChange={(e) => setBooking((prev) => ({ ...prev, passengerGender: e.target.value }))}
                  required
                >
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                </select>
              </label>
              <label className="text-sm font-medium text-slate-700">
                Seat number
                <select
                  className={field}
                  value={booking.seatNumber}
                  onChange={(e) => setBooking((prev) => ({ ...prev, seatNumber: e.target.value }))}
                  required
                >
                  <option value="">Choose seat</option>
                  {seats.map((seat) => (
                    <option key={seat} value={seat} disabled={takenSeats.has(seat)}>
                      Seat {seat}{takenSeats.has(seat) ? ' - taken' : ''}
                    </option>
                  ))}
                </select>
              </label>
              <label className="text-sm font-medium text-slate-700">
                Payment status
                <select
                  className={field}
                  value={booking.paymentStatus}
                  onChange={(e) => setBooking((prev) => ({ ...prev, paymentStatus: e.target.value }))}
                  required
                >
                  <option value="Pending">Pending</option>
                  <option value="Paid">Paid</option>
                  <option value="Failed">Failed</option>
                </select>
              </label>
              <label className="text-sm font-medium text-slate-700">
                Booking date
                <input
                  className={field}
                  type="datetime-local"
                  value={booking.bookingDate}
                  onChange={(e) => setBooking((prev) => ({ ...prev, bookingDate: e.target.value }))}
                  required
                />
              </label>
            </div>

            <div className="mt-4 grid grid-cols-6 gap-2 sm:grid-cols-8">
              {seats.map((seat) => {
                const taken = takenSeats.has(seat)
                const active = Number(booking.seatNumber) === seat
                return (
                  <button
                    type="button"
                    key={seat}
                    disabled={taken}
                    onClick={() => setBooking((prev) => ({ ...prev, seatNumber: String(seat) }))}
                    className={[
                      'aspect-square rounded-md border text-xs font-semibold',
                      taken
                        ? 'border-slate-200 bg-slate-100 text-slate-400'
                        : active
                          ? 'border-sky-600 bg-sky-700 text-white'
                          : 'border-slate-300 bg-white text-slate-700 hover:border-sky-400',
                    ].join(' ')}
                  >
                    {seat}
                  </button>
                )
              })}
            </div>

            <button
              type="submit"
              disabled={busy || !booking.seatNumber || !user}
              className="mt-5 w-full rounded-md bg-emerald-700 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-800 disabled:opacity-60"
            >
              Reserve ticket
            </button>
          </form>
        ) : null}
      </section>
    </div>
  )
}
