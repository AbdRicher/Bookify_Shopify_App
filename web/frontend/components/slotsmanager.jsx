"use client";

import { useState } from "react";

export default function SlotSelector({ data }) {
  const [selectedSlot, setSelectedSlot] = useState(null);

  const handleSlotSelect = (date, day, slot) => {
    const chosen = { date, day, slot };
    setSelectedSlot(chosen);
    // console.log("User selected slot:", chosen);
  };

  return (
    <div className="p-4">
      <h2 className="text-lg font-bold mb-4">Available Slots</h2>
      {data && data.length > 0 ? (
        data.map((item, idx) => (
          <div key={idx} className="mb-6 border p-3 rounded-md shadow-sm">
            <h3 className="font-semibold mb-2">
              {item.day}, {item.date}
            </h3>
            <div className="flex flex-wrap gap-2">
              {item.slots.map((slot, sIdx) => (
                <button
                  key={sIdx}
                  onClick={() => handleSlotSelect(item.date, item.day, slot)}
                  className={`px-3 py-1 rounded-md border ${
                    selectedSlot?.date === item.date &&
                    selectedSlot?.slot === slot
                      ? "bg-blue-500 text-white"
                      : "bg-gray-100 hover:bg-gray-200"
                  }`}
                >
                  {slot}
                </button>
              ))}
            </div>
          </div>
        ))
      ) : (
        <p>No slots available</p>
      )}
    </div>
  );
}
