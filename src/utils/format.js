export function formatPrice(amount, lang) {
  const value = Math.round(amount);
  return lang === "ar" ? `${value} ر.ق` : `QAR ${value}`;
}

export function getPickupSlots(date = new Date(), lang = "en") {
  const slots = [];
  const day = date.getDay(); // 0 Sun ... 5 Fri
  const isFriday = day === 5;
  const openHour = isFriday ? 13 : 7;
  const closeHour = isFriday ? 23 : 22;
  const earliest = new Date(date.getTime() + 15 * 60 * 1000);
  const rounded = new Date(earliest);
  rounded.setSeconds(0, 0);
  const mins = rounded.getMinutes();
  rounded.setMinutes(mins + ((15 - (mins % 15)) % 15));
  if (rounded < earliest) rounded.setMinutes(rounded.getMinutes() + 15);

  for (let h = openHour; h < closeHour; h += 1) {
    for (let m = 0; m < 60; m += 15) {
      const slot = new Date(date);
      slot.setHours(h, m, 0, 0);
      if (slot >= rounded) slots.push(slot);
    }
  }
  return slots.map((d) => {
    const value = `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
    const label = new Intl.DateTimeFormat(lang === "ar" ? "ar-QA" : "en-QA", {
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
    }).format(d);
    return { value, label, date: d.toISOString() };
  });
}

export function isSlotOpen(slotValue) {
  if (!slotValue) return false;
  const [h, m] = slotValue.split(":").map(Number);
  const day = new Date().getDay();
  const isFriday = day === 5;
  const open = isFriday ? 13 * 60 : 7 * 60;
  const close = isFriday ? 23 * 60 : 22 * 60;
  const mins = h * 60 + m;
  return mins >= open && mins < close;
}
