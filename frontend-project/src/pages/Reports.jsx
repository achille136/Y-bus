import { useCallback, useEffect, useMemo, useState } from 'react'
import { api, ApiError } from '../api.js'

const filterField =
  'mt-1 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-sky-600 focus:ring-2 focus:ring-sky-100'

function fmtDateTime(value) {
  return String(value || '').replace('T', ' ').slice(0, 16)
}

function scheduleLabel(schedule) {
  return [
    `#${schedule.scheduleID}`,
    `${schedule.departurePoint} to ${schedule.destination}`,
    fmtDateTime(schedule.departureTime),
    schedule.plateNumber ? `Bus ${schedule.plateNumber}` : '',
  ]
    .filter(Boolean)
    .join(' | ')
}

export default function Reports() {
  const [scheduleOptions, setScheduleOptions] = useState([])
  const [reportGroups, setReportGroups] = useState([])
  const [selectedSchedule, setSelectedSchedule] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)

  const totalPassengers = useMemo(
    () => reportGroups.reduce((sum, group) => sum + group.passengers.length, 0),
    [reportGroups]
  )

  useEffect(() => {
    api.getSchedules()
      .then((res) => setScheduleOptions(res.data || []))
      .catch(() => setScheduleOptions([]))
  }, [])

  const loadReport = useCallback(async () => {
    setError('')
    setLoading(true)
    try {
      const data = await api.getPassengerReport(selectedSchedule)
      setReportGroups(data.data || [])
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Failed to load reports')
    } finally {
      setLoading(false)
    }
  }, [selectedSchedule])

  useEffect(() => {
    loadReport()
  }, [loadReport])

  return (
    <div className="space-y-6 text-slate-950">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-sm font-medium text-sky-700">Reports</p>
          <h1 className="mt-1 text-2xl font-semibold">Booked passengers by route schedule</h1>
        </div>
        <div className="grid w-full gap-3 sm:w-auto sm:min-w-[420px] sm:grid-cols-[1fr_auto] sm:items-end">
          <label className="text-sm font-medium text-slate-700">
            Filter by schedule
            <select
              className={filterField}
              value={selectedSchedule}
              onChange={(e) => setSelectedSchedule(e.target.value)}
            >
              <option value="">All booked schedules</option>
              {scheduleOptions.map((schedule) => (
                <option key={schedule.scheduleID} value={schedule.scheduleID}>
                  {scheduleLabel(schedule)}
                </option>
              ))}
            </select>
          </label>
          <button
            type="button"
            onClick={loadReport}
            disabled={loading}
            className="rounded-md border border-slate-300 px-3 py-2 text-sm font-medium text-slate-800 hover:bg-slate-50 disabled:opacity-50"
          >
            {loading ? 'Loading...' : 'Refresh'}
          </button>
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        <div className="rounded-md border border-slate-200 bg-white px-4 py-3 shadow-sm">
          <div className="text-sm text-slate-500">Schedule groups</div>
          <div className="mt-1 text-2xl font-semibold">{reportGroups.length}</div>
        </div>
        <div className="rounded-md border border-slate-200 bg-white px-4 py-3 shadow-sm">
          <div className="text-sm text-slate-500">Booked passengers</div>
          <div className="mt-1 text-2xl font-semibold">{totalPassengers}</div>
        </div>
        <div className="rounded-md border border-slate-200 bg-white px-4 py-3 shadow-sm">
          <div className="text-sm text-slate-500">Filter</div>
          <div className="mt-1 truncate text-base font-semibold">
            {selectedSchedule ? `Schedule #${selectedSchedule}` : 'All schedules'}
          </div>
        </div>
      </div>

      {error ? (
        <p className="rounded-md border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">{error}</p>
      ) : null}

      <div className="space-y-5">
        {reportGroups.map((schedule) => (
          <section key={schedule.scheduleID} className="rounded-md border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h2 className="text-lg font-semibold">
                  {schedule.departurePoint} to {schedule.destination}
                </h2>
                <p className="mt-1 text-sm text-slate-600">
                  Schedule #{schedule.scheduleID} | {schedule.routeName} | {fmtDateTime(schedule.departureTime)} | Bus {schedule.bus.plateNumber}
                </p>
              </div>
              <div className="rounded-md bg-slate-50 px-3 py-2 text-sm text-slate-700">
                {schedule.passengers.length}/{schedule.bus.totalSeats} booked
              </div>
            </div>

            <div className="mt-4 overflow-x-auto">
              <table className="min-w-full border-separate border-spacing-0 text-left text-sm">
                <thead>
                  <tr className="text-slate-500">
                    <th className="border-b border-slate-200 py-2 pr-4 font-medium">Seat</th>
                    <th className="border-b border-slate-200 py-2 pr-4 font-medium">Passenger</th>
                    <th className="border-b border-slate-200 py-2 pr-4 font-medium">Gender</th>
                    <th className="border-b border-slate-200 py-2 pr-4 font-medium">Phone</th>
                    <th className="border-b border-slate-200 py-2 pr-4 font-medium">Customer</th>
                    <th className="border-b border-slate-200 py-2 font-medium">Payment</th>
                  </tr>
                </thead>
                <tbody>
                  {schedule.passengers.map((passenger) => (
                    <tr key={passenger.bookingID}>
                      <td className="border-b border-slate-100 py-3 pr-4">{passenger.seatNumber}</td>
                      <td className="border-b border-slate-100 py-3 pr-4">{passenger.passengerName}</td>
                      <td className="border-b border-slate-100 py-3 pr-4">{passenger.passengerGender}</td>
                      <td className="border-b border-slate-100 py-3 pr-4">{passenger.phone}</td>
                      <td className="border-b border-slate-100 py-3 pr-4">{passenger.username}</td>
                      <td className="border-b border-slate-100 py-3">{passenger.paymentStatus}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        ))}
        {!reportGroups.length && !loading ? (
          <p className="rounded-md border border-slate-200 bg-white px-4 py-8 text-center text-sm text-slate-500">
            No booked passengers found for the selected schedule.
          </p>
        ) : null}
      </div>
    </div>
  )
}
