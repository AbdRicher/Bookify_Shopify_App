import { Button, Badge, Text, Modal } from "@shopify/polaris";

const PendingBookingsModal = ({
  show,
  onClose,
  service,
  onConfirmBooking,
  onRejectBooking,
}) => {
  if (!service) return null;

  const getStatusBadge = (status) => {
    return <Badge status="warning" children="Pending" />;
  };

  // Filter to show only pending bookings
  const pendingBookings = service.bookings
    ? service.bookings.filter((booking) => booking.status === "pending")
    : [];

  const hasPendingBookings = pendingBookings.length > 0;

  return (
    <Modal
      open={show}
      onClose={onClose}
      title={`Pending Bookings - ${service.name}`}
      primaryAction={{
        content: "Close",
        onAction: onClose,
      }}
      large
    >
      <Modal.Section>
        {/* Summary Stats */}
        <div style={{ marginBottom: "24px" }}>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(3, 1fr)",
              gap: "16px",
              padding: "16px",
              backgroundColor: "#f6f6f7",
              borderRadius: "8px",
            }}
          >
            <div style={{ textAlign: "center" }}>
              <Text variant="headingLg" as="p">
                {service.totalBookings || 0}
              </Text>
              <Text variant="bodySm" as="p" color="subdued">
                Total Bookings
              </Text>
            </div>
            <div style={{ textAlign: "center" }}>
              <Text variant="headingLg" as="p" color="success">
                {service.confirmedBookings ||
                  service.bookings?.filter((b) => b.status === "confirmed")
                    .length ||
                  0}
              </Text>
              <Text variant="bodySm" as="p" color="subdued">
                Confirmed
              </Text>
            </div>
            <div style={{ textAlign: "center" }}>
              <Text variant="headingLg" as="p" color="critical">
                {service.rejectedBookings ||
                  service.bookings?.filter((b) => b.status === "rejected")
                    .length ||
                  0}
              </Text>
              <Text variant="bodySm" as="p" color="subdued">
                Rejected
              </Text>
            </div>
          </div>
        </div>

        {/* Pending Bookings List Header */}
        <div style={{ marginBottom: "16px" }}>
          <Text variant="headingMd" as="h4">
            Pending Requests ({pendingBookings.length})
          </Text>
        </div>

        {/* Pending Booking Cards */}
        {hasPendingBookings ? (
          <div style={{ maxHeight: "400px", overflowY: "auto" }}>
            {pendingBookings.map((booking) => (
              <div
                key={booking.id || `${booking.userId}-${booking.bookingDate}`}
                style={{
                  border: "1px solid #ffd666",
                  borderRadius: "8px",
                  padding: "16px",
                  marginBottom: "12px",
                  backgroundColor: "#fffbf0",
                }}
              >
                {/* Booking Header */}
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "flex-start",
                    marginBottom: "12px",
                  }}
                >
                  <div>
                    <Text variant="bodyMd" as="p" fontWeight="semibold">
                      Booking #{booking.id || "N/A"}
                    </Text>
                    <Text variant="bodySm" as="p" color="subdued">
                      User ID: {booking.userId || "Unknown"}
                    </Text>
                  </div>
                  {getStatusBadge(booking.status)}
                </div>

                {/* Booking Details Grid */}
                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "repeat(2, 1fr)",
                    gap: "12px",
                    marginTop: "12px",
                    marginBottom: "16px",
                  }}
                >
                  <div>
                    <Text variant="bodySm" as="p" color="subdued">
                      Booking Date
                    </Text>
                    <Text variant="bodyMd" as="p">
                      {booking.bookingDate
                        ? new Date(booking.bookingDate).toLocaleDateString(
                            "en-US",
                            {
                              weekday: "short",
                              year: "numeric",
                              month: "short",
                              day: "numeric",
                            }
                          )
                        : "N/A"}
                    </Text>
                  </div>

                  <div>
                    <Text variant="bodySm" as="p" color="subdued">
                      Available Day
                    </Text>
                    <Text variant="bodyMd" as="p">
                      {booking.availability?.day || "N/A"}
                    </Text>
                  </div>

                  <div>
                    <Text variant="bodySm" as="p" color="subdued">
                      Time Slot
                    </Text>
                    <Text variant="bodyMd" as="p" fontWeight="semibold">
                      {booking.slot?.startTime
                        ? `${booking.slot.startTime.slice(0, 5)} - ${booking.slot.endTime?.slice(0, 5) || ""}`
                        : "N/A"}
                    </Text>
                  </div>

                  
                </div>

                {/* Action Buttons */}
                <div
                  style={{
                    display: "flex",
                    gap: "12px",
                    justifyContent: "flex-end",
                    marginTop: "16px",
                  }}
                >
                  <Button
                    onClick={() => onRejectBooking(booking.id, service.id)}
                    tone="critical"
                  >
                    Reject
                  </Button>
                  <Button
                    onClick={() => onConfirmBooking(booking.id, service.id)}
                    variant="primary"
                  >
                    Confirm
                  </Button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div
            style={{
              padding: "40px",
              textAlign: "center",
              backgroundColor: "#f6f6f7",
              borderRadius: "8px",
            }}
          >
            <Text variant="bodyMd" as="p" color="subdued">
              {service.pendingBookings > 0
                ? `${service.pendingBookings} pending bookings found, but detailed list is not available.`
                : "No pending bookings found for this service."}
            </Text>
          </div>
        )}
      </Modal.Section>
    </Modal>
  );
};

export default PendingBookingsModal;