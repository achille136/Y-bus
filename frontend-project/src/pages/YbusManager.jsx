import { useEffect, useState } from 'react'
import { api, ApiError } from '../api.js'

const field =
  'mt-1 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm outline-none transition focus:border-sky-600 focus:ring-2 focus:ring-sky-100'

const panel = 'rounded-md border border-slate-200 bg-white p-5 shadow-sm'

const empty = <p className="rounded-md bg-slate-50 px-3 py-2 text-sm text-slate-500">No records yet.</p>

const toDateTime = (date, time) => `${date} ${time}:00`
const emptyScheduleForm = {
  busID: '',
  routeName: '',
  departurePoint: '',
  destination: '',
  departureDate: '',
  departureTimeOnly: '',
  arrivalDate: '',
  arrivalTimeOnly: '',
  ticketPrice: '',
  scheduleStatus: 'Pending',
}
const emptyBusForm = { plateNumber: '', totalSeats: '', busType: '' }

const splitDateTime = (value) => {
  const clean = String(value || '').replace('T', ' ')
  return {
    date: clean.slice(0, 10),
    time: clean.slice(11, 16),
  }
}

export default function FleetManager() {
  const [buses, setBuses] = useState([])
  const [schedules, setSchedules] = useState([])
  const [busForm, setBusForm] = useState(emptyBusForm)
  const [editingBusID, setEditingBusID] = useState('')
  const [driverForm, setDriverForm] = useState({ username: '', password: '' })
  const [scheduleForm, setScheduleForm] = useState(emptyScheduleForm)
  const [editingScheduleID, setEditingScheduleID] = useState('')
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)

  const load = async () => {
    const [busRes, scheduleRes] = await Promise.all([api.getBuses(), api.getSchedules()])
    setBuses(busRes.data || [])
    setSchedules(scheduleRes.data || [])
  }

  useEffect(() => {
    load().catch((err) =>
      setMessage(err instanceof ApiError ? err.message : 'Could not load admin data.')
    )
  }, [])

  const submit = async (event, action, reset) => {
    event.preventDefault()
    setBusy(true)
    setMessage('')
    try {
      await action()
      reset()
      await load()
      setMessage('Saved successfully.')
    } catch (err) {
      setMessage(err instanceof ApiError ? err.message : 'Save failed.')
    } finally {
      setBusy(false)
    }
  }

  const deleteRecord = async (action, confirmMsg) => {
    if (!window.confirm(confirmMsg)) return
    setBusy(true)
    setMessage('')
    try {
      await action()
      await load()
      setMessage('Deleted successfully.')
    } catch (err) {
      setMessage(err instanceof ApiError ? err.message : 'Delete failed.')
    } finally {
      setBusy(false)
    }
  }

  // ── Schedule helpers ────────────────────────────────────────────────────────

  const schedulePayload = {
    busID: Number(scheduleForm.busID),
    routeName: scheduleForm.routeName.trim(),
    departurePoint: scheduleForm.departurePoint.trim(),
    destination: scheduleForm.destination.trim(),
    departureTime: toDateTime(scheduleForm.departureDate, scheduleForm.departureTimeOnly),
    estimatedArrivalTime: toDateTime(scheduleForm.arrivalDate, scheduleForm.arrivalTimeOnly),
    ticketPrice: Number(scheduleForm.ticketPrice),
    scheduleStatus: scheduleForm.scheduleStatus,
  }

  const resetScheduleForm = () => {
    setScheduleForm(emptyScheduleForm)
    setEditingScheduleID('')
  }

  const editSchedule = (schedule) => {
    const departure = splitDateTime(schedule.departureTime)
    const arrival = splitDateTime(schedule.estimatedArrivalTime)
    setEditingScheduleID(String(schedule.scheduleID))
    setScheduleForm({
      busID: String(schedule.busID),
      routeName: schedule.routeName || '',
      departurePoint: schedule.departurePoint || '',
      destination: schedule.destination || '',
      departureDate: departure.date,
      departureTimeOnly: departure.time,
      arrivalDate: arrival.date,
      arrivalTimeOnly: arrival.time,
      ticketPrice: String(schedule.ticketPrice || ''),
      scheduleStatus: schedule.scheduleStatus || 'Pending',
    })
  }

  // ── Bus helpers ─────────────────────────────────────────────────────────────

  const resetBusForm = () => {
    setBusForm(emptyBusForm)
    setEditingBusID('')
  }

  const editBus = (bus) => {
    setEditingBusID(String(bus.BusId))
    setBusForm({
      plateNumber: bus.plateNumber || '',
      busType: bus.busType || '',
      totalSeats: String(bus.totalSeats || ''),
    })
  }

  const busPayload = {
    plateNumber: busForm.plateNumber.trim(),
    totalSeats: Number(busForm.totalSeats),
    busType: busForm.busType.trim(),
  }

  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm font-medium text-sky-700">Admin panel</p>
        <h1 className="mt-1 text-2xl font-semibold text-slate-950">Manage buses, drivers, and schedules</h1>
      </div>

      {message ? (
        <p className="rounded-md border border-slate-200 bg-white px-4 py-3 text-sm text-slate-700">{message}</p>
      ) : null}

      {/* ── Top row: driver / bus form / schedule form ── */}
      <div className="grid gap-6 lg:grid-cols-3">
        {/* Driver form */}
        <section className={panel}>
          <h2 className="text-lg font-semibold">Create driver account</h2>
          <form
            className="mt-4 space-y-4"
            onSubmit={(event) =>
              submit(
                event,
                () => api.createDriver(driverForm),
                () => setDriverForm({ username: '', password: '' })
              )
            }
          >
            <label className="block text-sm font-medium text-slate-700">
              Username
              <input
                className={field}
                value={driverForm.username}
                onChange={(e) => setDriverForm((prev) => ({ ...prev, username: e.target.value }))}
                required
              />
            </label>
            <label className="block text-sm font-medium text-slate-700">
              Password
              <input
                className={field}
                type="password"
                minLength={4}
                value={driverForm.password}
                onChange={(e) => setDriverForm((prev) => ({ ...prev, password: e.target.value }))}
                required
              />
            </label>
            <button
              type="submit"
              disabled={busy}
              className="w-full rounded-md bg-slate-800 px-4 py-2.5 text-sm font-semibold text-white hover:bg-slate-950 disabled:opacity-60"
            >
              Add driver
            </button>
          </form>
        </section>

        {/* Bus form */}
        <section className={panel}>
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-lg font-semibold">{editingBusID ? 'Edit bus' : 'Register bus'}</h2>
            {editingBusID ? (
              <button
                type="button"
                onClick={resetBusForm}
                className="rounded-md border border-slate-300 px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
              >
                Cancel
              </button>
            ) : null}
          </div>
          <form
            className="mt-4 space-y-4"
            onSubmit={(event) =>
              submit(
                event,
                () => editingBusID ? api.updateBus(editingBusID, busPayload) : api.addBus(busPayload),
                resetBusForm
              )
            }
          >
            <label className="block text-sm font-medium text-slate-700">
              Plate number
              <input
                className={field}
                value={busForm.plateNumber}
                onChange={(e) => setBusForm((prev) => ({ ...prev, plateNumber: e.target.value }))}
                required
              />
            </label>
            <label className="block text-sm font-medium text-slate-700">
              Bus type
              <input
                className={field}
                value={busForm.busType}
                onChange={(e) => setBusForm((prev) => ({ ...prev, busType: e.target.value }))}
                required
              />
            </label>
            <label className="block text-sm font-medium text-slate-700">
              Total seats
              <input
                className={field}
                type="number"
                min="1"
                value={busForm.totalSeats}
                onChange={(e) => setBusForm((prev) => ({ ...prev, totalSeats: e.target.value }))}
                required
              />
            </label>
            <button
              type="submit"
              disabled={busy}
              className="w-full rounded-md bg-sky-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-sky-800 disabled:opacity-60"
            >
              {editingBusID ? 'Update bus' : 'Add bus'}
            </button>
          </form>
        </section>

        {/* Schedule form */}
        <section className={panel}>
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-lg font-semibold">{editingScheduleID ? 'Edit schedule' : 'Create schedule'}</h2>
            {editingScheduleID ? (
              <button
                type="button"
                onClick={resetScheduleForm}
                className="rounded-md border border-slate-300 px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
              >
                Cancel
              </button>
            ) : null}
          </div>
          <form
            className="mt-4 space-y-4"
            onSubmit={(event) =>
              submit(
                event,
                () =>
                  editingScheduleID
                    ? api.updateSchedule(editingScheduleID, schedulePayload)
                    : api.addSchedule(schedulePayload),
                resetScheduleForm
              )
            }
          >
            <label className="block text-sm font-medium text-slate-700">
              Bus
              <select
                className={field}
                value={scheduleForm.busID}
                onChange={(e) => setScheduleForm((prev) => ({ ...prev, busID: e.target.value }))}
                required
              >
                <option value="">Select bus</option>
                {buses.map((bus) => (
                  <option key={bus.BusId} value={bus.BusId}>
                    {bus.plateNumber}
                  </option>
                ))}
              </select>
            </label>
            <label className="block text-sm font-medium text-slate-700">
              Route name
              <input
                className={field}
                value={scheduleForm.routeName}
                onChange={(e) => setScheduleForm((prev) => ({ ...prev, routeName: e.target.value }))}
                required
              />
            </label>
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block text-sm font-medium text-slate-700">
                Departure
                <input
                  className={field}
                  value={scheduleForm.departurePoint}
                  onChange={(e) => setScheduleForm((prev) => ({ ...prev, departurePoint: e.target.value }))}
                  required
                />
              </label>
              <label className="block text-sm font-medium text-slate-700">
                Destination
                <input
                  className={field}
                  value={scheduleForm.destination}
                  onChange={(e) => setScheduleForm((prev) => ({ ...prev, destination: e.target.value }))}
                  required
                />
              </label>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block text-sm font-medium text-slate-700">
                Departure date
                <input
                  className={field}
                  type="date"
                  value={scheduleForm.departureDate}
                  onChange={(e) => setScheduleForm((prev) => ({ ...prev, departureDate: e.target.value }))}
                  required
                />
              </label>
              <label className="block text-sm font-medium text-slate-700">
                Departure time
                <input
                  className={field}
                  type="time"
                  value={scheduleForm.departureTimeOnly}
                  onChange={(e) => setScheduleForm((prev) => ({ ...prev, departureTimeOnly: e.target.value }))}
                  required
                />
              </label>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block text-sm font-medium text-slate-700">
                Arrival date
                <input
                  className={field}
                  type="date"
                  value={scheduleForm.arrivalDate}
                  onChange={(e) => setScheduleForm((prev) => ({ ...prev, arrivalDate: e.target.value }))}
                  required
                />
              </label>
              <label className="block text-sm font-medium text-slate-700">
                Arrival time
                <input
                  className={field}
                  type="time"
                  value={scheduleForm.arrivalTimeOnly}
                  onChange={(e) => setScheduleForm((prev) => ({ ...prev, arrivalTimeOnly: e.target.value }))}
                  required
                />
              </label>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block text-sm font-medium text-slate-700">
                Ticket price
                <input
                  className={field}
                  type="number"
                  min="0"
                  value={scheduleForm.ticketPrice}
                  onChange={(e) => setScheduleForm((prev) => ({ ...prev, ticketPrice: e.target.value }))}
                  required
                />
              </label>
              <label className="block text-sm font-medium text-slate-700">
                Status
                <select
                  className={field}
                  value={scheduleForm.scheduleStatus}
                  onChange={(e) => setScheduleForm((prev) => ({ ...prev, scheduleStatus: e.target.value }))}
                >
                  <option value="Pending">Pending</option>
                  <option value="Active">Active</option>
                  <option value="Completed">Completed</option>
                  <option value="Cancelled">Cancelled</option>
                </select>
              </label>
            </div>
            <button
              type="submit"
              disabled={busy}
              className="w-full rounded-md bg-emerald-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-800 disabled:opacity-60"
            >
              {editingScheduleID ? 'Update schedule' : 'Add schedule'}
            </button>
          </form>
        </section>
      </div>

      {/* ── Buses table ── */}
      <section className={panel}>
        <h2 className="text-lg font-semibold">Buses</h2>
        <div className="mt-4 overflow-x-auto">
          <table className="min-w-full border-separate border-spacing-0 text-sm">
            <thead>
              <tr className="text-left text-slate-500">
                <th className="border-b border-slate-200 py-2 pr-4 font-medium">Plate number</th>
                <th className="border-b border-slate-200 py-2 pr-4 font-medium">Type</th>
                <th className="border-b border-slate-200 py-2 pr-4 font-medium">Total seats</th>
                <th className="border-b border-slate-200 py-2 font-medium">Actions</th>
              </tr>
            </thead>
            <tbody>
              {buses.map((bus) => (
                <tr key={bus.BusId}>
                  <td className="border-b border-slate-100 py-3 pr-4">{bus.plateNumber}</td>
                  <td className="border-b border-slate-100 py-3 pr-4">{bus.busType}</td>
                  <td className="border-b border-slate-100 py-3 pr-4">{bus.totalSeats}</td>
                  <td className="border-b border-slate-100 py-3">
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => editBus(bus)}
                        className="rounded-md border border-sky-300 px-3 py-1.5 text-xs font-medium text-sky-800 hover:bg-sky-50"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() =>
                          deleteRecord(
                            () => api.deleteBus(bus.BusId),
                            `Delete bus ${bus.plateNumber}? This cannot be undone.`
                          )
                        }
                        className="rounded-md border border-red-300 px-3 py-1.5 text-xs font-medium text-red-700 hover:bg-red-50 disabled:opacity-60"
                      >
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {!buses.length ? <div className="mt-3">{empty}</div> : null}
        </div>
      </section>

      {/* ── Schedules table ── */}
      <section className={panel}>
        <h2 className="text-lg font-semibold">Departures</h2>
        <div className="mt-4 overflow-x-auto">
          <table className="min-w-full border-separate border-spacing-0 text-sm">
            <thead>
              <tr className="text-left text-slate-500">
                <th className="border-b border-slate-200 py-2 pr-4 font-medium">Bus</th>
                <th className="border-b border-slate-200 py-2 pr-4 font-medium">Route</th>
                <th className="border-b border-slate-200 py-2 pr-4 font-medium">Departure</th>
                <th className="border-b border-slate-200 py-2 pr-4 font-medium">Seats</th>
                <th className="border-b border-slate-200 py-2 pr-4 font-medium">Status</th>
                <th className="border-b border-slate-200 py-2 font-medium">Actions</th>
              </tr>
            </thead>
            <tbody>
              {schedules.map((schedule) => (
                <tr key={schedule.scheduleID}>
                  <td className="border-b border-slate-100 py-3 pr-4">{schedule.plateNumber}</td>
                  <td className="border-b border-slate-100 py-3 pr-4">
                    {schedule.departurePoint} to {schedule.destination}
                  </td>
                  <td className="border-b border-slate-100 py-3 pr-4">
                    {String(schedule.departureTime).replace('T', ' ').slice(0, 16)}
                  </td>
                  <td className="border-b border-slate-100 py-3 pr-4">
                    {schedule.reservedSeats || 0}/{schedule.totalSeats}
                  </td>
                  <td className="border-b border-slate-100 py-3 pr-4">{schedule.scheduleStatus}</td>
                  <td className="border-b border-slate-100 py-3">
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => editSchedule(schedule)}
                        className="rounded-md border border-sky-300 px-3 py-1.5 text-xs font-medium text-sky-800 hover:bg-sky-50"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() =>
                          deleteRecord(
                            () => api.deleteSchedule(schedule.scheduleID),
                            `Delete the schedule from ${schedule.departurePoint} to ${schedule.destination}? This cannot be undone.`
                          )
                        }
                        className="rounded-md border border-red-300 px-3 py-1.5 text-xs font-medium text-red-700 hover:bg-red-50 disabled:opacity-60"
                      >
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {!schedules.length ? <div className="mt-3">{empty}</div> : null}
        </div>
      </section>
    </div>
  )
}