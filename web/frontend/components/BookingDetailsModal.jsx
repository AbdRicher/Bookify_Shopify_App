import { Modal, Text, Badge } from "@shopify/polaris";
const BookingDetailsModal = ({ show, onClose, service }) => {
  if (!service || !service.bookings) return null;

  const getStatusBadge = (status) => {
    const statusMap = {
      confirmed: { status: "success", children: "Confirmed" },
      pending: { status: "warning", children: "Pending" },
      rejected: { status: "critical", children: "Rejected" },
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
        {/* Summary Stats - FIXED VERSION */}
        <div style={{ marginBottom: "24px" }}>
          <div style={{
            display: "grid",
            gridTemplateColumns: "repeat(3, 1fr)",
            gap: "16px",
            padding: "16px",
            backgroundColor: "#f6f6f7",
            borderRadius: "8px",
          }}>
            <div style={{ textAlign: "center" }}>
              <Text variant="headingLg" as="p">{service.totalBookings || 0}</Text>
              <Text variant="bodySm" as="p" color="subdued">Total Bookings</Text>
            </div>
            <div style={{ textAlign: "center" }}>
              <Text variant="headingLg" as="p" color="success">
                {service.confirmedBookings || service.bookings?.filter(b => b.status === 'confirmed').length || 0}
              </Text>
              <Text variant="bodySm" as="p" color="subdued">Confirmed</Text>
            </div>
            <div style={{ textAlign: "center" }}>
              <Text variant="headingLg" as="p" color="critical">
                {service.rejectedBookings || service.bookings?.filter(b => b.status === 'rejected').length || 0}
              </Text>
              <Text variant="bodySm" as="p" color="subdued">Rejected</Text>
            </div>
          </div>
        </div>

        {/* Rest of your BookingDetailsModal code remains the same */}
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
                <div style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "flex-start",
                  marginBottom: "12px",
                }}>
                  <div>
                    <Text variant="bodyMd" as="p" fontWeight="semibold">
                      Booking #{booking.id}
                    </Text>
                    <Text variant="bodySm" as="p" color="subdued">
                      User ID: {booking.userId}
                    </Text>
                  </div>
                  {getStatusBadge(booking.status)}
                </div>

                {/* Booking Details Grid */}
                <div style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(3, 1fr)",
                  gap: "12px",
                  marginTop: "12px",
                }}>
                  <div>
                    <Text variant="bodySm" as="p" color="subdued">Booking Date</Text>
                    <Text variant="bodyMd" as="p">
                      {new Date(booking.bookingDate).toLocaleDateString('en-US', {
                        weekday: 'short',
                        year: 'numeric',
                        month: 'short',
                        day: 'numeric'
                      })}
                    </Text>
                  </div>
                  
                  <div>
                    <Text variant="bodySm" as="p" color="subdued">Available Day</Text>
                    <Text variant="bodyMd" as="p">{booking.availability.day}</Text>
                  </div>
                  
                  <div>
                    <Text variant="bodySm" as="p" color="subdued">Time Slot</Text>
                    <Text variant="bodyMd" as="p" fontWeight="semibold">
                      {booking.slot.startTime.slice(0, 5)} - {booking.slot.endTime.slice(0, 5)}
                    </Text>
                  </div>
                  
                 
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div style={{
            padding: "40px",
            textAlign: "center",
            backgroundColor: "#f6f6f7",
            borderRadius: "8px",
          }}>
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