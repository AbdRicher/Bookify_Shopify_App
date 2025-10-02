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


function calculateRevenueByStatus(bookings) {
  const revenue = {
    totalRevenue: 0,
    pendingRevenue: 0,
    confirmedRevenue: 0,
    completedRevenue: 0,
    cancelledRevenue: 0,
    pendingPaymentRevenue: 0,
    expiredRevenue: 0,
  };

  for (const b of bookings) {
    const price = parseFloat(b.price) || 0;

    switch (b.status) {
      case "pending":
        revenue.pendingRevenue += price;
        break;
      case "pending_payment":
        revenue.pendingPaymentRevenue += price;
        break;
      case "confirmed":
        revenue.confirmedRevenue += price;
        break;
      case "completed":
        revenue.completedRevenue += price;
        break;
      case "cancelled":
        revenue.cancelledRevenue += price;
        break;
      case "expired":
        revenue.expiredRevenue += price;
        break;
    }

    // Always add to total
    if (["pending", "pending_payment", "confirmed", "cancelled", "expired","completed"].includes(b.status)) {
      revenue.totalRevenue += price;
    }
  }

  return revenue;
}


export default generateSlotsForDay;
export { calculateRevenueByStatus };