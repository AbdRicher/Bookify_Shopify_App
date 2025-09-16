function generateSlotsForDay(date, schedule, slotDuration = 60) {
  if (!schedule) return [];

  const slots = [];
  const start = new Date(`${date}T${schedule.start}`);
  const end = new Date(`${date}T${schedule.end}`);

  // Normalize breaks into Date objects
  const breaks = (schedule.breaks || []).map(([bStart, bEnd]) => [
    new Date(`${date}T${bStart}`),
    new Date(`${date}T${bEnd}`),
  ]);

  let current = new Date(start);

  while (current < end) {
    const next = new Date(current.getTime() + slotDuration * 60000);

    if (next > end) break;

    // check overlap with breaks
    const inBreak = breaks.some(([bStart, bEnd]) => {
      return (
        (current >= bStart && current < bEnd) ||
        (next > bStart && next <= bEnd) ||
        (current <= bStart && next >= bEnd)
      );
    });

    if (!inBreak) {
      slots.push({
        start: current.toTimeString().slice(0, 5),
        end: next.toTimeString().slice(0, 5),
      });
    }

    current = next;
  }

  return slots;
}

export default generateSlotsForDay;