import { useState } from "react";
import {
  Page,
  Layout,
  LegacyCard,
  FormLayout,
  TextField,
  Button,
  Select,
  Box,
  Checkbox,
  Banner,
} from "@shopify/polaris";
const daysOfWeek = [
  { label: "Monday", value: "Monday" },
  { label: "Tuesday", value: "Tuesday" },
  { label: "Wednesday", value: "Wednesday" },
  { label: "Thursday", value: "Thursday" },
  { label: "Friday", value: "Friday" },
  { label: "Saturday", value: "Saturday" },
  { label: "Sunday", value: "Sunday" },
];

export default function OfficeHoursManager({ onSaved }) {
  const [isSaving, setIsSaving] = useState(false);

  // default settings per day
  const [weekSettings, setWeekSettings] = useState(
    daysOfWeek.reduce((acc, { value }) => {
      acc[value] = {
        isHoliday: value === "Sunday", // weekends default as holiday
        hasBreak: true, // default: all weekdays have a break
        officeStartTime: "09:00",
        officeEndTime: "17:00",
        breakStartTime: "12:00",
        breakEndTime: "13:00",
      };
      return acc;
    }, {}),
  );

  const [selectedDay, setSelectedDay] = useState("Monday");

  const handleChange = (field, value) => {
    setWeekSettings((prev) => ({
      ...prev,
      [selectedDay]: {
        ...prev[selectedDay],
        [field]: value,
      },
    }));
  };
  const handleSaveAll = async () => {
    setIsSaving(true);
    const finalData = Object.keys(weekSettings).map((day) => {
      const daySettings = weekSettings[day];

      if (daySettings.isHoliday) {
        return { day, holiday: true };
      }

      return {
        day,
        holiday: false,
        hasBreak: daySettings.hasBreak,
        officeHours: {
          start: daySettings.officeStartTime,
          end: daySettings.officeEndTime,
        },
        ...(daySettings.hasBreak && {
          breakTime: {
            start: daySettings.breakStartTime,
            end: daySettings.breakEndTime,
          },
        }),
      };
    });

    // console.log("Weekly Office Hours:", finalData);

    try {
      const response = await fetch("/api/officetiming/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ data: finalData }),
      });

      if (!response.ok)
        throw new Error(`HTTP error! status: ${response.status}`);
      const responseData = await response.json();
      // console.log("Server response:", responseData);
      if (typeof onSaved === "function") {
        onSaved();
      }
    } catch (error) {
      console.error("Error sending data:", error);
    } finally {
      setIsSaving(false);
    }
  };
  return (
    <Page title="Weekly Office Hours Manager">
      <Layout>
        <Layout.Section>
          <Banner
            status="warning"
            title="Required setup before creating services"
          >
            Please set the office timings before making services.
          </Banner>

          <LegacyCard>
            <Box
              gap="6"
              style={{
                marginTop: "16px",
                padding: "32px",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
              }}
            >
              {/* Day Selector */}
              <Box style={{ width: "280px", marginBottom: "20px" }}>
                <Select
                  label="Select Day"
                  options={daysOfWeek}
                  onChange={setSelectedDay}
                  value={selectedDay}
                />
              </Box>

              {/* Timing Config Card */}
              <LegacyCard
                sectioned
                title={`Configure Hours for ${selectedDay}`}
                style={{
                  marginTop: "24px",
                  borderRadius: "12px",
                  backgroundColor: "#f9fafb",
                  boxShadow: "0 2px 6px rgba(0,0,0,0.08)",
                  width: "100%",
                  maxWidth: "600px",
                }}
              >
                <FormLayout>
                  {/* Holiday Toggle */}
                  <FormLayout.Group>
                    <Checkbox
                      label="Mark this day as Holiday"
                      checked={weekSettings[selectedDay].isHoliday}
                      onChange={(val) => handleChange("isHoliday", val)}
                    />
                  </FormLayout.Group>

                  {weekSettings[selectedDay].isHoliday ? (
                    <p
                      style={{
                        padding: "12px",
                        textAlign: "center",
                        color: "#999",
                        fontStyle: "italic",
                      }}
                    >
                      {selectedDay} is marked as Holiday. No timings needed.
                    </p>
                  ) : (
                    <>
                      {/* Office Hours */}
                      <FormLayout.Group>
                        <TextField
                          label="Office Start"
                          type="time"
                          value={weekSettings[selectedDay].officeStartTime}
                          onChange={(val) =>
                            handleChange("officeStartTime", val)
                          }
                        />
                        <TextField
                          label="Office End"
                          type="time"
                          value={weekSettings[selectedDay].officeEndTime}
                          onChange={(val) => handleChange("officeEndTime", val)}
                        />
                      </FormLayout.Group>

                      {/* Break Toggle */}
                      <Checkbox
                        label="Enable Break"
                        checked={weekSettings[selectedDay].hasBreak}
                        onChange={(val) => handleChange("hasBreak", val)}
                      />

                      {/* Break Timings (only if enabled) */}
                      {weekSettings[selectedDay].hasBreak && (
                        <FormLayout.Group>
                          <TextField
                            label="Break Start"
                            type="time"
                            value={weekSettings[selectedDay].breakStartTime}
                            onChange={(val) =>
                              handleChange("breakStartTime", val)
                            }
                          />
                          <TextField
                            label="Break End"
                            type="time"
                            value={weekSettings[selectedDay].breakEndTime}
                            onChange={(val) =>
                              handleChange("breakEndTime", val)
                            }
                          />
                        </FormLayout.Group>
                      )}
                    </>
                  )}
                </FormLayout>
              </LegacyCard>

              {/* Save button */}
              <div style={{ marginTop: "20px", textAlign: "center" }}>
                <Button
                  size="large"
                  variant="primary"
                  onClick={handleSaveAll}
                  loading={isSaving}
                >
                  Save Weekly Office Hours
                </Button>
              </div>
            </Box>
          </LegacyCard>
        </Layout.Section>
      </Layout>
    </Page>
  );
}
