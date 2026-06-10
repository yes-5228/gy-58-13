import { useEffect, useState } from 'react'
import { Ban, CalendarX, Check, ChevronLeft, ChevronRight, Clock, Lock } from 'lucide-react'
import { api } from '../api/client.js'
import { addDaysToISODate, formatDateDisplay } from '../utils/date.js'

const statusLabel = {
  available: '可预约',
  booked: '已预约',
  blocked: '停用',
}

const statusIcon = {
  available: Check,
  booked: Lock,
  blocked: Ban,
}

export function CourtSchedule({
  courts,
  slots,
  selectedDate,
  selectedSlotId,
  onSelectSlot,
  onToggleBlock,
  onDateChange,
}) {
  const [nextAvailableDate, setNextAvailableDate] = useState(null)

  const availableSlots = slots.filter((slot) => slot.status === 'available')
  const hasAvailableSlots = availableSlots.length > 0

  useEffect(() => {
    if (hasAvailableSlots || !selectedDate) {
      setNextAvailableDate(null)
      return
    }

    let canceled = false
    async function findNextAvailable() {
      for (let offset = 1; offset <= 7; offset++) {
        const checkDate = addDaysToISODate(selectedDate, offset)
        try {
          const checkSlots = await api.getTimeSlots(checkDate)
          if (checkSlots.some((slot) => slot.status === 'available')) {
            if (!canceled) {
              setNextAvailableDate(checkDate)
            }
            return
          }
        } catch {
          continue
        }
      }
      if (!canceled) {
        setNextAvailableDate(null)
      }
    }
    findNextAvailable()
    return () => {
      canceled = true
    }
  }, [hasAvailableSlots, selectedDate])

  const prevDate = selectedDate ? addDaysToISODate(selectedDate, -1) : null
  const nextDate = selectedDate ? addDaysToISODate(selectedDate, 1) : null

  return (
    <section className="panel schedule-panel">
      <div className="section-title">
        <Clock size={18} />
        <h2>场地时段管理</h2>
      </div>

      {!hasAvailableSlots ? (
        <div className="schedule-empty">
          <div className="empty-icon">
            <CalendarX size={48} />
          </div>
          <h3 className="empty-title">当日无可预约时段</h3>
          <p className="empty-desc">
            {slots.length === 0 ? '该日期暂未排期' : '所有时段均已预约或停用'}
          </p>
          <div className="empty-date-nav">
            {prevDate && (
              <button
                type="button"
                className="date-nav-btn"
                onClick={() => onDateChange(prevDate)}
              >
                <ChevronLeft size={16} />
                前一天
              </button>
            )}
            {nextAvailableDate && (
              <button
                type="button"
                className="date-nav-btn primary"
                onClick={() => onDateChange(nextAvailableDate)}
              >
                跳到 {formatDateDisplay(nextAvailableDate)}
              </button>
            )}
            {nextDate && (
              <button
                type="button"
                className="date-nav-btn"
                onClick={() => onDateChange(nextDate)}
              >
                后一天
                <ChevronRight size={16} />
              </button>
            )}
          </div>
        </div>
      ) : (
        <div className="schedule-grid">
          {courts.map((court) => (
            <div className="court-column" key={court.id}>
              <div className="court-head">
                <strong>{court.name}</strong>
                <span>{court.surface}</span>
              </div>
              <div className="slot-list">
                {slots
                  .filter((slot) => slot.court_id === court.id)
                  .map((slot) => {
                    const Icon = statusIcon[slot.status]
                    return (
                      <button
                        type="button"
                        className={`slot-card ${slot.status} ${selectedSlotId === slot.id ? 'selected' : ''}`}
                        key={slot.id}
                        onClick={() => slot.status === 'available' && onSelectSlot(slot)}
                      >
                        <span className="slot-time">{slot.label}</span>
                        <span className="slot-meta">
                          <Icon size={15} />
                          {statusLabel[slot.status]} · ¥{slot.price}
                        </span>
                        {slot.status === 'booked' ? (
                          <span className="slot-admin muted">已锁定</span>
                        ) : (
                          <span
                            className="slot-admin"
                            onClick={(event) => {
                              event.stopPropagation()
                              onToggleBlock(slot)
                            }}
                          >
                            {slot.status === 'blocked' ? '恢复' : '停用'}
                          </span>
                        )}
                      </button>
                    )
                  })}
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  )
}
