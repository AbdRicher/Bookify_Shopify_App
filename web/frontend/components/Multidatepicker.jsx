import { useState, useImperativeHandle, forwardRef } from "react";
import DatePicker from "react-multi-date-picker";

// Forward ref and expose methods via useImperativeHandle
const MultiDatePicker = forwardRef(({ initialDates = [], onSave = null, onSubmit = null }, ref) => {
  const [selectedDates, setSelectedDates] = useState(initialDates);
  const [data, setData] = useState({});

  // Expose methods to parent component via ref
  useImperativeHandle(ref, () => ({
    // Get current selected dates
    getSelectedDates: () => selectedDates,
    
    // Get formatted dates (same format used in save)
    getFormattedDates: () => {
      return selectedDates.map(date => {
        const dateStr = formatDate(date);
        const dayName = new Date(dateStr).toLocaleDateString('en-US', { weekday: 'long' });
        return `${dayName}, ${dateStr}`;
      });
    },
    
    // Get saved data from API response
    getSavedData: () => data,
    
    // Programmatically set dates
    setDates: (dates) => setSelectedDates(dates),
    
    // Clear all selected dates
    clearDates: () => setSelectedDates([]),
    
    // Trigger save programmatically
    triggerSave: () => handleSave(),
    
    // Check if dates are selected
    hasDates: () => selectedDates && selectedDates.length > 0,
    
    // Get dates count
    getDatesCount: () => selectedDates?.length || 0,
    
    // Get raw date strings
    getRawDates: () => selectedDates.map(date => formatDate(date))
  }));

  const handleChange = (dates) => {
    setSelectedDates(dates);
  };

  const formatDate = (date) => {
    if (date?.toDate) {
      return date.toDate().toISOString().split("T")[0];
    }
    return date instanceof Date ? date.toISOString().split("T")[0] : String(date);
  };

  const formatDateForDisplay = (dateString) => {
    try {
      const date = new Date(dateString);
      return date.toLocaleDateString('en-US', {
        weekday: 'short',
        year: 'numeric',
        month: 'short',
        day: 'numeric'
      });
    } catch (err) {
      return dateString;
    }
  };

  // const handleSave = async () => {
  //   const formatted = selectedDates.map(date => {
  //     const dateStr = formatDate(date);
  //     const dayName = new Date(dateStr).toLocaleDateString('en-US', { weekday: 'long' });
  //     return `${dayName}, ${dateStr}`;
  //   });

  //   console.log("Saving dates:", formatted);

  //   try {
  //     const response = await fetch("/api/slotsmanager", {
  //       method: "POST",
  //       headers: {
  //         "Content-Type": "application/json",
  //       },
  //       body: JSON.stringify({ dates: formatted }),
  //     });
  //     if (!response.ok) {
  //       throw new Error(`Error ${response.status}`);
  //     }
  //     const result = await response.json();
  //     setData(result);
  //     console.log("Save result:", result);

  //     if (typeof onSave === "function") {
  //       onSave(result);
  //     }
      
  //     return result; // Return result for programmatic access
  //   } catch (err) {
  //     console.error("Error saving dates:", err);
  //     if (typeof onSave === "function") {
  //       onSave(formatted);
  //     }
  //     throw err; // Re-throw for error handling in parent
  //   }
  // };

  const handleRemoveDate = (indexToRemove) => {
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

        {/* Date Picker Container */}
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
              {selectedDates.map((date, index) => {
                const dateStr = formatDate(date);
                const displayStr = formatDateForDisplay(dateStr);
                
                return (
                  <div key={index} className="date-chip">
                    <span>{displayStr}</span>
                    <button
                      onClick={() => handleRemoveDate(index)}
                      className="remove-date-btn"
                      title="Remove date"
                    >
                      ×
                    </button>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="empty-state">
              <p>No dates selected yet. Click the date picker above to choose dates.</p>
            </div>
          )}
        </div>

        {/* Action Button */}
        {/* <div className="action-section">
          <button 
            className="save-button"
            onClick={handleSave}
            disabled={!selectedDates || selectedDates.length === 0}
          >
            Save Selected Dates
          </button>
        </div> */}

        {/* Results Display */}
        {Array.isArray(data) && data.length > 0 && (
          <div className="results-section">
            <h3>Saved Date Slots</h3>
            {data.map((item, index) => (
              <div key={index} className="result-item">
                <p className="result-date">{item.date} ({item.day})</p>
                <div className="slots-container">
                  {item.slots.map((slot, sIdx) => (
                    <span key={sIdx} className="slot-badge">{slot}</span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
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
        
        .action-section {
          margin-bottom: 28px;
        }
        
        .save-button {
          background-color: #007A5C;
          color: white;
          border: none;
          border-radius: 6px;
          padding: 12px 24px;
          font-size: 16px;
          font-weight: 600;
          cursor: pointer;
          transition: background-color 0.2s ease;
          width: 100%;
        }
        
        .save-button:hover:not(:disabled) {
          background-color: #00644c;
        }
        
        .save-button:disabled {
          background-color: #c4cdd5;
          cursor: not-allowed;
        }
        
        .results-section {
          border-top: 1px solid #e4e5e7;
          padding-top: 24px;
        }
        
        .results-section h3 {
          font-size: 18px;
          font-weight: 600;
          color: #1a1a1a;
          margin-bottom: 16px;
        }
        
        .result-item {
          margin-bottom: 16px;
          padding: 16px;
          background-color: #f9fafb;
          border-radius: 8px;
        }
        
        .result-date {
          font-weight: 600;
          margin-bottom: 8px;
          color: #1a1a1a;
        }
        
        .slots-container {
          display: flex;
          flex-wrap: wrap;
          gap: 8px;
        }
        
        .slot-badge {
          background-color: #e4f5e6;
          color: #317a36;
          padding: 4px 8px;
          border-radius: 16px;
          font-size: 14px;
          font-weight: 500;
        }
      `}</style>
    </div>
  );
});

// Add display name for debugging
MultiDatePicker.displayName = 'MultiDatePicker';

export default MultiDatePicker;