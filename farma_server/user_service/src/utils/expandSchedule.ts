type ScheduleTime = {
  start_date: string; // '2025-09-20'
  end_date?: string; // '2025-09-27' atau null
  start_time: string; // '09:00'
  end_time: string; // '17:00'
  repeat_days?: string[]; // ['Mon','Tue','Wed','Thu','Fri','Sat','Sun'] atau null
};

export function expandSchedule(
  scheduleType: "single" | "range" | "recurring",
  time: ScheduleTime,
  maxOccurrences: number = 50
) {
  let events: { start: string; end: string }[] = [];

  const start = new Date(time.start_date);
  const end = time.end_date ? new Date(time.end_date) : null;

  if (scheduleType === "single") {
    events.push({
      start: `${time.start_date}T${time.start_time}:00`,
      end: `${time.start_date}T${time.end_time}:00`,
    });
    return events;
  }

  let current = new Date(start);
  let count = 0;

  while (
    (scheduleType === "range" ? !end || current <= end : true) &&
    count < maxOccurrences
  ) {
    const dayName = current.toLocaleDateString("en-US", { weekday: "short" });

    if (!time.repeat_days || time.repeat_days.includes(dayName)) {
      const dateStr = current.toISOString().split("T")[0];
      events.push({
        start: `${dateStr}T${time.start_time}:00`,
        end: `${dateStr}T${time.end_time}:00`,
      });
    }

    current.setDate(current.getDate() + 1);
    count++;

    if (scheduleType === "range" && end && current > end) break;
  }
  return events;
}

export function buildWeeklyTable(
  events: {
    employee_id: string;
    employee_name: string;
    role: string;
    date: string; // YYYY-MM-DD
    start: string;
    end: string;
    notes?: string;
  }[],
  weekStart: string, // "2025-09-15"
  weekEnd: string    // "2025-09-21"
) {
  const days: string[] = [];
  let current = new Date(weekStart);
  const end = new Date(weekEnd);

  while (current <= end) {
    days.push(current.toISOString().split("T")[0]);
    current.setDate(current.getDate() + 1);
  }

  // group by employee
  const employees = Array.from(
    new Map(events.map((e) => [e.employee_id, { name: e.employee_name, role: e.role }])).entries()
  );

  return employees.map(([id, info]) => {
    const row: Record<string, string> = {};
    days.forEach((day) => {
      const ev = events.find((e) => e.employee_id === id && e.date === day);
      row[day] = ev ? `${ev.start} - ${ev.end}` : "-";
    });
    return {
      employee: info.name,
      role: info.role,
      schedule: row,
      notes: events.find((e) => e.employee_id === id && e.notes)?.notes || ""
    };
  });
}

/*
Contoh penggunaan:
expandSchedule("single", {
  start_date: "2025-09-20",
  start_time: "09:00",
  end_time: "11:00",
});
// → 1 event (20 Sept)

expandSchedule("range", {
  start_date: "2025-09-20",
  end_date: "2025-09-23",
  start_time: "09:00",
  end_time: "11:00",
  repeat_days: ["Mon","Tue"],
});
// → event di 22 (Mon) & 23 (Tue)

expandSchedule("recurring", {
  start_date: "2025-09-20",
  start_time: "09:00",
  end_time: "11:00",
  repeat_days: ["Sat"],
}, 3);
// → 3 event: 20, 27 Sept, 4 Oct
*/