import React, { useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { ActivityItem } from '../types/siwarga';
import { TODAY_DATE } from '../utils/formatters';

interface MonthlyCalendarProps {
  activities: ActivityItem[];
  selectedDate: string;
  onSelectDate: (date: string) => void;
}

const MONTH_NAMES = [
  'Januari',
  'Februari',
  'Maret',
  'April',
  'Mei',
  'Juni',
  'Juli',
  'Agustus',
  'September',
  'Oktober',
  'November',
  'Desember',
];

const DAY_HEADERS = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];

export const MonthlyCalendar: React.FC<MonthlyCalendarProps> = ({
  activities,
  selectedDate,
  onSelectDate,
}) => {
  const initialDate = selectedDate || TODAY_DATE;
  const [viewYear, setViewYear] = useState<number>(
    parseInt(initialDate.split('-')[0], 10) || 2026
  );
  const [viewMonth, setViewMonth] = useState<number>(
    (parseInt(initialDate.split('-')[1], 10) || 12) - 1
  );

  const eventCountByDate = useMemo(() => {
    const map: Record<string, ActivityItem[]> = {};
    activities.forEach((act) => {
      if (!map[act.tanggal]) map[act.tanggal] = [];
      map[act.tanggal].push(act);
    });
    return map;
  }, [activities]);

  const calendarCells = useMemo(() => {
    const firstDay = new Date(viewYear, viewMonth, 1).getDay();
    const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
    const cells: { day: number | null; dateStr?: string }[] = [];
    for (let i = 0; i < firstDay; i++) {
      cells.push({ day: null });
    }
    for (let d = 1; d <= daysInMonth; d++) {
      const dateStr = `${viewYear}-${String(viewMonth + 1).padStart(
        2,
        '0'
      )}-${String(d).padStart(2, '0')}`;
      cells.push({ day: d, dateStr });
    }
    return cells;
  }, [viewYear, viewMonth]);

  const handlePrevMonth = () => {
    if (viewMonth === 0) {
      setViewMonth(11);
      setViewYear((y) => y - 1);
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const handleNextMonth = () => {
    if (viewMonth === 11) {
      setViewMonth(0);
      setViewYear((y) => y + 1);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  const handleJumpToday = () => {
    const [y, m] = TODAY_DATE.split('-').map((n) => parseInt(n, 10));
    setViewYear(y);
    setViewMonth(m - 1);
    onSelectDate(TODAY_DATE);
  };

  return (
    <div className="bg-white border border-slate-200 rounded-xl p-4 sm:p-5">
      <div className="flex items-center justify-between gap-3 mb-4">
        <div>
          <h3 className="text-base font-bold text-[#0B1F3A]">
            {MONTH_NAMES[viewMonth]} {viewYear}
          </h3>
          <p className="text-xs text-slate-500">
            Klik tanggal untuk melihat rincian kegiatan
          </p>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={handleJumpToday}
            className="px-2.5 py-1.5 text-xs font-semibold text-[#0B1F3A] bg-blue-50 hover:bg-blue-100 rounded-lg transition-colors cursor-pointer"
          >
            Hari Ini
          </button>
          <button
            type="button"
            onClick={handlePrevMonth}
            aria-label="Bulan sebelumnya"
            className="p-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 text-slate-700 cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={handleNextMonth}
            aria-label="Bulan berikutnya"
            className="p-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 text-slate-700 cursor-pointer"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-7 gap-1 text-center mb-1.5">
        {DAY_HEADERS.map((d) => (
          <div
            key={d}
            className="py-1.5 text-[11px] font-semibold text-slate-500"
          >
            {d}
          </div>
        ))}
      </div>

      <div className="grid grid-cols-7 gap-1">
        {calendarCells.map((cell, idx) => {
          if (!cell.day || !cell.dateStr) {
            return <div key={`empty-${idx}`} className="h-12 sm:h-14" />;
          }
          const events = eventCountByDate[cell.dateStr] || [];
          const isSelected = cell.dateStr === selectedDate;
          const isToday = cell.dateStr === TODAY_DATE;

          return (
            <button
              key={cell.dateStr}
              type="button"
              onClick={() => onSelectDate(cell.dateStr!)}
              className={`h-12 sm:h-14 rounded-lg border flex flex-col items-center justify-center relative transition-colors cursor-pointer ${
                isSelected
                  ? 'bg-[#0B1F3A] text-white border-[#0B1F3A]'
                  : isToday
                  ? 'bg-blue-50 text-[#0B1F3A] border-blue-300 font-semibold'
                  : 'bg-white text-slate-800 border-slate-100 hover:border-blue-300 hover:bg-slate-50'
              }`}
            >
              <span className="text-xs sm:text-sm font-medium tabular-nums">
                {cell.day}
              </span>
              {events.length > 0 && (
                <span
                  className={`mt-0.5 px-1.5 py-0.2 rounded text-[10px] font-semibold tabular-nums ${
                    isSelected
                      ? 'bg-sky-400/25 text-sky-100'
                      : 'bg-blue-100 text-blue-800'
                  }`}
                >
                  {events.length} agenda
                </span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
};
