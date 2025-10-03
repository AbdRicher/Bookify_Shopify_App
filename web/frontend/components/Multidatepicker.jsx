import { useState, useImperativeHandle, forwardRef, useEffect } from "react";
import DatePicker from "react-multi-date-picker";

// Forward ref and expose methods via useImperativeHandle
const MultiDatePicker = forwardRef(({ 
  initialDates = [], 
  onSave = null, 
  onSubmit = null,
  bookedDates = [], 
  serviceData = null 
}, ref) => {
  const [selectedDates, setSelectedDates] = useState([]);
  const [data, setData] = useState({});

  // console.log("=== MULTIDATEPICKER RENDER ===");
  // console.log("initialDates prop:", initialDates);
  // console.log("bookedDates prop:", bookedDates);
  // console.log("selectedDates state:", selectedDates);

  // Helper: normalize a date string or Date to a Date object at local midnight
  const toDateObject = (d) => {
    if (!d) return null;
    if (d instanceof Date) return new Date(d.getFullYear(), d.getMonth(), d.getDate());
    if (typeof d === 'string') {
      const trimmed = d.trim();
      // If format is "Monday, 2025-09-29" -> take the part after comma
      if (trimmed.includes(',')) {
        const parts = trimmed.split(',');
        const datePart = parts[1] ? parts[1].trim() : parts[0].trim();
        if (/^\d{4}-\d{2}-\d{2}$/.test(datePart)) {
          return new Date(datePart);
        }
        return new Date(datePart);
      }
      // If format is "2025-09-29"
      if (/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) {
        return new Date(trimmed);
      }
      // fallback to Date parse
      return new Date(trimmed);
    }
    return new Date(d);
  };

  // Simple initialization - trust that backend sends correct format like "Monday, YYYY-MM-DD"
  useEffect(() => {
    // console.log("=== MULTIDATEPICKER USEEFFECT ===");
    if (initialDates && initialDates.length > 0) {
      // console.log("Converting initialDates to Date objects for picker...");
      const dateObjects = initialDates
        .map(toDateObject)
        .filter(Boolean)
        // normalize to midnight local so comparisons are stable
        .map(d => new Date(d.getFullYear(), d.getMonth(), d.getDate()));

      // console.log("Setting picker dates:", dateObjects);
      setSelectedDates(dateObjects);
    } else {
      // console.log("No initial dates, clearing picker");
      setSelectedDates([]);
    }
  }, [initialDates]);

  // Format date back to backend format "Monday, YYYY-MM-DD"
  // Format date back to backend format "Monday, YYYY-MM-DD" using local date components
const formatDateToBackendFormat = (date) => {
  const dateObj = toDateObject(date);
  if (!dateObj) return String(date);

  // Use local date components to avoid UTC shifts
  const yyyy = dateObj.getFullYear();
  const mm = String(dateObj.getMonth() + 1).padStart(2, "0");
  const dd = String(dateObj.getDate()).padStart(2, "0");
  const yyyyMMdd = `${yyyy}-${mm}-${dd}`;
  const dayName = dateObj.toLocaleDateString("en-US", { weekday: "long" });
  return `${dayName}, ${yyyyMMdd}`;
};


  // Check if a date is booked (has existing bookings)
  const isDateBooked = (dateToCheck) => {
    if (!bookedDates || bookedDates.length === 0) return false;
    try {
      const checkDateStr = formatDateToBackendFormat(dateToCheck);
      const isBooked = bookedDates.includes(checkDateStr);
      // console.log("Checking if date is booked:", checkDateStr, "->", isBooked);
      // console.log("Against bookedDates:", bookedDates);
      return isBooked;
    } catch (err) {
      console.warn("isDateBooked error:", err);
      return false;
    }
  };

  // Expose methods to parent component via ref
  useImperativeHandle(ref, () => ({
    getSelectedDates: () => selectedDates,
    
    // Return dates in the same format backend expects
    getFormattedDates: () => {
      return selectedDates.map(date => formatDateToBackendFormat(date));
    },
    
    getSavedData: () => data,
    
    // Set dates from backend format
    setDates: (dates) => {
      // console.log("=== SET DATES VIA REF ===", dates);
      if (!dates || dates.length === 0) {
        setSelectedDates([]);
        return;
      }
      
      const dateObjects = dates
        .map(toDateObject)
        .filter(Boolean)
        .map(d => new Date(d.getFullYear(), d.getMonth(), d.getDate()));
      
      setSelectedDates(dateObjects);
    },
    
    clearDates: () => setSelectedDates([]),
    hasDates: () => selectedDates && selectedDates.length > 0,
    getDatesCount: () => selectedDates?.length || 0,
    getRawDates: () => selectedDates.map(d => {
  const dt = toDateObject(d);
  if (!dt) return null;
  // local YYYY-MM-DD
  const yyyy = dt.getFullYear();
  const mm = String(dt.getMonth() + 1).padStart(2, "0");
  const dd = String(dt.getDate()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd}`;
})
  }));

  const handleChange = (dates) => {
    // console.log("Date picker changed:", dates);
    setSelectedDates(dates || []);
  };

  const formatDateForDisplay = (dateString) => {
    try {
      const date = dateString instanceof Date ? dateString : new Date(dateString);
      return date.toLocaleDateString('en-US', {
        weekday: 'short',
        year: 'numeric',
        month: 'short',
        day: 'numeric'
      });
    } catch (err) {
      return String(dateString);
    }
  };

  const handleRemoveDate = (indexToRemove) => {
    const dateToRemove = selectedDates[indexToRemove];
    
    // Prevent removal if date has bookings
    if (isDateBooked(dateToRemove)) {
      // console.log("Cannot remove date with existing bookings");
      // Could show a toast from parent if needed
      return;
    }
    
    const updatedDates = selectedDates.filter((_, index) => index !== indexToRemove);
    setSelectedDates(updatedDates);
  };

  return (
    <div className="multi-date-picker-container">
      <div className="multi-date-picker-card">
        <div className="multi-date-picker-header">
          <h2>Select Multiple Dates</h2>
          <p>Choose multiple dates for your selection</p>
        </div>

        

        {/* Date Picker */}
        <div className="date-picker-wrapper">
          <DatePicker
            multiple
            value={selectedDates}
            onChange={handleChange}
            format="YYYY-MM-DD"
            placeholder="Click to select dates..."
            className="custom-date-picker"
          />
        </div>

        {/* Selected Dates Display */}
        <div className="selected-dates-section">
  <h3>Selected Dates ({selectedDates?.length || 0})</h3>

  {selectedDates && selectedDates.length > 0 ? (
    <div className="dates-grid">
      {(() => {
        // Build normalized sets once per render for reliable comparisons
        const normalizedInitialSet = new Set(
          (Array.isArray(initialDates) ? initialDates : []).map((d) => {
            try {
              return formatDateToBackendFormat(d);
            } catch {
              return String(d);
            }
          })
        );

        const normalizedBookedSet = new Set(
          (Array.isArray(bookedDates) ? bookedDates : []).map((d) => {
            try {
              return formatDateToBackendFormat(d);
            } catch {
              return String(d);
            }
          })
        );

        // console.log("MultiDatePicker DEBUG - NormalizedInitialDates:", Array.from(normalizedInitialSet));
        // console.log("MultiDatePicker DEBUG - NormalizedBookedDates:", Array.from(normalizedBookedSet));

        return selectedDates.map((date, index) => {
          const displayStr = formatDateForDisplay(date);
          const formattedDate = (() => {
            try {
              return formatDateToBackendFormat(date);
            } catch {
              return String(date);
            }
          })();

          const isBooked = normalizedBookedSet.has(formattedDate);
          const isInInitial = normalizedInitialSet.has(formattedDate);

          // Hide remove button only when date is both booked and part of initialDates
          const hideRemoveButton = isBooked && isInInitial;

          // console.log(
            // `MultiDatePicker DEBUG - comparing index=${index}`,
            // { displayStr, formattedDate, isBooked, isInInitial, hideRemoveButton }
          // );

          return (
            <div key={index} className={`date-chip ${isBooked ? 'booked' : ''}`}>
              <span>{displayStr}</span>

              {hideRemoveButton ? (
                <span className="booked-indicator" title="This date has existing bookings">
                  🔒
                </span>
              ) : isBooked ? (
                // Booked but not in initialDates — still show lock (or choose to show remove if you prefer)
                <span className="booked-indicator" title="This date has existing bookings">
                  🔒
                </span>
              ) : (
                <button
                  onClick={() => handleRemoveDate(index)}
                  className="remove-date-btn"
                  title="Remove date"
                >
                  ×
                </button>
              )}
            </div>
          );
        });
      })()}
    </div>
  ) : (
    <div className="empty-state">
      <p>No dates selected yet. Click the date picker above to choose dates.</p>
    </div>
  )}
</div>


        
      </div>
      
      <style jsx>{`
        .multi-date-picker-container {
          display: flex;
          justify-content: center;
          padding: 20px;
          font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, sans-serif;
        }
        
        .multi-date-picker-card {
          background: white;
          border-radius: 12px;
          box-shadow: 0 4px 20px rgba(0, 0, 0, 0.08);
          padding: 32px;
          width: 100%;
          max-width: 700px;
        }
        
        .multi-date-picker-header {
          margin-bottom: 28px;
        }
        
        .multi-date-picker-header h2 {
          font-size: 24px;
          font-weight: 700;
          color: #1a1a1a;
          margin-bottom: 8px;
        }
        
        .multi-date-picker-header p {
          font-size: 16px;
          color: #666;
          line-height: 1.5;
        }
        
        .date-picker-wrapper {
          margin-bottom: 28px;
        }
        
        .custom-date-picker {
          width: 100%;
          padding: 16px;
          border: 1px solid #c4cdd5;
          border-radius: 6px;
          font-size: 16px;
          background-color: #fff;
          cursor: pointer;
          transition: border-color 0.2s ease, box-shadow 0.2s ease;
        }
        
        .custom-date-picker:focus {
          outline: none;
          border-color: #007A5C;
          box-shadow: 0 0 0 1px #007A5C;
        }
        
        .selected-dates-section {
          margin-bottom: 28px;
        }
        
        .selected-dates-section h3 {
          font-size: 18px;
          font-weight: 600;
          color: #1a1a1a;
          margin-bottom: 16px;
        }
        
        .dates-grid {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 12px;
        }
        
        @media (max-width: 768px) {
          .dates-grid {
            grid-template-columns: repeat(2, 1fr);
          }
        }
        
        @media (max-width: 480px) {
          .dates-grid {
            grid-template-columns: 1fr;
          }
        }
        
        .date-chip {
          background-color: #f1f8ff;
          border: 1px solid #d0e4ff;
          border-radius: 8px;
          padding: 12px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          font-size: 14px;
          font-weight: 500;
          color: #1a1a1a;
          transition: all 0.2s ease;
        }
        
        .date-chip:hover {
          background-color: #e4f0ff;
        }
        
        .date-chip.booked {
          background-color: #fff3cd;
          border-color: #ffeeba;
          color: #856404;
        }
        
        .date-chip.booked:hover {
          background-color: #ffecb5;
        }
        
        .remove-date-btn {
          background: none;
          border: none;
          color: #919eab;
          cursor: pointer;
          padding: 4px;
          font-size: 18px;
          border-radius: 4px;
          transition: all 0.2s ease;
          display: flex;
          align-items: center;
          justify-content: center;
        }
        
        .remove-date-btn:hover {
          color: #ff5252;
          background-color: rgba(255, 82, 82, 0.1);
        }
        
        .booked-indicator {
          color: #856404;
          font-size: 16px;
          cursor: help;
        }
        
        .empty-state {
          background-color: #f9fafb;
          border: 1px dashed #dfe4e8;
          border-radius: 8px;
          padding: 24px;
          text-align: center;
        }
        
        .empty-state p {
          color: #919eab;
          font-size: 16px;
        }
      `}</style>
    </div>
  );
});

MultiDatePicker.displayName = 'MultiDatePicker';

export default MultiDatePicker;
