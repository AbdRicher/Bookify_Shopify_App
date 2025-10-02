import { Modal, Text, Badge, Button } from "@shopify/polaris";
const BookingDetailsModal = ({ show, onClose, service , onCompleteBooking}) => {
  if (!service || !service.bookings) return null;

  const getStatusBadge = (status) => {
    const statusMap = {
      confirmed: {tone:"success", status: "success", children: "Confirmed" },
      pending: {tone:"attention", status: "critical", children: "Pending" },
      // rejected: { status: "critical", children: "Rejected" },
      pending_payment: {tone:"incomplete", status: "warning", children: "Pending Pay" },
      cancelled: {tone:"critical", status: "critical", children: "Cancelled" },
      completed: {tone:"complete", status: "success", children: "Completed" },
    };
    return <Badge {...statusMap[status]} />;
  };

  return (
    <Modal
      open={show}
      onClose={onClose}
      title={`Booking Details - ${service.name}`}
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
        gridTemplateColumns: "repeat(5, 1fr)",
        gap: "16px",
        padding: "16px",
        backgroundColor: "#f6f6f7",
        borderRadius: "8px",
      }}
    >
      <div style={{ textAlign: "center" }}>
        <Text variant="headingLg"  as="p">
          {service.totalBookings || 0}
        </Text>
        <Text variant="bodySm" as="p" color="subdued">
          Total Bookings
        </Text>
      </div>
      <div style={{ textAlign: "center" }}>
        <Text tone="subdued" variant="headingLg" as="p" color="success">
          {service.completedBookings ||
            service.bookings?.filter((b) => b.status === "completed").length ||
            0}
        </Text>
        <Text  variant="bodySm" as="p" color="subdued">
          Completed
        </Text>
      </div>
      <div style={{ textAlign: "center" }}>
        <Text tone="success" variant="headingLg" as="p" color="success">
          {service.confirmedBookings ||
            service.bookings?.filter((b) => b.status === "confirmed").length ||
            0}
        </Text>
        <Text variant="bodySm" as="p" color="subdued">
          Confirmed
        </Text>
      </div>
      <div style={{ textAlign: "center" }}>
        <Text tone="caution" variant="headingLg" as="p" color="critical">
          {service.pendingBookings ||
            service.bookings?.filter((b) => b.status === "pending").length ||
            0}
        </Text>
        <Text variant="bodySm" as="p" color="subdued">
          Pendings
        </Text>
      </div>
      <div style={{ textAlign: "center" }}>
        <Text tone="critical" variant="headingLg" as="p" color="warning">
          {service.payment_pendings ||
            service.bookings?.filter((b) => b.status === "Payment Pending").length ||
            0}
        </Text>
        <Text variant="bodySm" as="p" color="subdued">
          Payment Pendings
        </Text>
      </div>
    </div>
  </div>

  {/* Booking List Header */}
  <div style={{ marginBottom: "16px" }}>
    <Text variant="headingMd" as="h4">
      All Bookings ({service.bookings.length})
    </Text>
  </div>

  {/* Booking Cards */}
  {service.bookings.length > 0 ? (
    <div style={{ maxHeight: "400px", overflowY: "auto" }}>
      {service.bookings.map((booking) => (
        <div
          key={booking.id}
          style={{
            border: "1px solid #e1e3e5",
            borderRadius: "8px",
            padding: "16px",
            marginBottom: "12px",
            backgroundColor: "#ffffff",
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
                Booking #{booking.id}
              </Text>
              {booking.user && (
                <div style={{ marginTop: "4px" }}>
                  <Text variant="bodySm" as="p">
                    <strong>Name:</strong> {booking.user.name || "N/A"}
                  </Text>
                  <Text variant="bodySm" as="p">
                    <strong>Email:</strong> {booking.user.email || "N/A"}
                  </Text>
                  <Text variant="bodySm" as="p">
                    <strong>Phone:</strong> {booking.user.phone || "N/A"}
                  </Text>
                  <Text variant="bodySm" as="p">
                    <strong>Age:</strong> {booking.user.age || "N/A"}
                  </Text>
                  <Text variant="bodySm" as="p">
                    <strong>Gender:</strong> {booking.user.gender || "N/A"}
                  </Text>
                  <Text variant="bodySm" as="p">
                    <strong>Address:</strong> {booking.user.address || "N/A"}
                  </Text>
                  <Text variant="bodySm" as="p">
                    <strong>Postal Code:</strong> {booking.user.postalCode || "N/A"}
                  </Text>
                </div>
              )}
            </div>
            {getStatusBadge(booking.status)}
          </div>

          {/* Booking Details Grid */}
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(3, 1fr)",
              gap: "12px",
              marginTop: "12px",
            }}
          >
            <div>
              <Text variant="bodySm" as="p" color="subdued">
                Booking Date
              </Text>
              <Text variant="bodyMd" as="p">
                {new Date(booking.bookingDate).toLocaleDateString("en-US", {
                  weekday: "short",
                  year: "numeric",
                  month: "short",
                  day: "numeric",
                })}
              </Text>
            </div>

            <div>
              <Text variant="bodySm" as="p" color="subdued">
                Available Day
              </Text>
              <Text variant="bodyMd" as="p">{booking.availability.day}</Text>
            </div>

            <div>
              <Text variant="bodySm" as="p" color="subdued">
                Time Slot
              </Text>
              <Text variant="bodyMd" as="p" fontWeight="semibold">
                {booking.slot.startTime.slice(0, 5)} -{" "}
                {booking.slot.endTime.slice(0, 5)}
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
  {booking.status === "confirmed" && (   // ✅ only show for confirmed bookings
    <Button
      style={{ backgroundColor: "#5dd7fc" }}
      onClick={() => onCompleteBooking(booking.id, service.id)}
      variant="primary"
    >
      Complete Booking
    </Button>
  )}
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
        No bookings found for this service.
      </Text>
    </div>
  )}
</Modal.Section>

    </Modal>
  );
};


export default BookingDetailsModal;