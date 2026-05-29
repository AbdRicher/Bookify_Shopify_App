import React from "react";
import {
  Modal,
  Text,
  Badge,
  Button,
  BlockStack,
  InlineStack,
  Box,
  InlineGrid,
  Divider,
  Scrollable,
} from "@shopify/polaris";

const BookingDetailsModal = ({ show, onClose, service, onCompleteBooking }) => {
  if (!service || !service.bookings) return null;

  const getStatusBadge = (status) => {
    const statusMap = {
      confirmed: { tone: "success", text: "Confirmed", progress: "complete" },
      pending: { tone: "attention", text: "Pending", progress: "partiallyComplete" },
      pending_payment: { tone: "warning", text: "Pending Pay", progress: "incomplete" },
      cancelled: { tone: "critical", text: "Cancelled", progress: "incomplete" },
      completed: { tone: "magic", text: "Completed", progress: "complete" },
    };
    const config = statusMap[status?.toLowerCase()] || { tone: "new", text: status || "Unknown" };
    return <Badge tone={config.tone} progress={config.progress}>{config.text}</Badge>;
  };

  // Safe stat calculations
  const total = service.totalBookings || 0;
  const completed = service.completedBookings || service.bookings.filter((b) => b.status === "completed").length || 0;
  const confirmed = service.confirmedBookings || service.bookings.filter((b) => b.status === "confirmed").length || 0;
  const pending = service.pendingBookings || service.bookings.filter((b) => b.status === "pending").length || 0;
  const paymentPendings = service.payment_pendings || service.bookings.filter((b) => b.status === "pending_payment").length || 0;

  return (
    <Modal
      open={show}
      onClose={onClose}
      title={`Booking Details: ${service.name}`}
      primaryAction={{
        content: "Close",
        onAction: onClose,
      }}
      large
    >
      <Modal.Section>
        <BlockStack gap="500">

          {/* Summary Stats Grid */}
          <Box padding="400" background="bg-surface-secondary" borderRadius="200">
            <InlineGrid columns={{ xs: 2, sm: 3, md: 5 }} gap="400">
              <BlockStack inlineAlign="center" gap="100">
                <Text variant="headingLg" as="p">{total}</Text>
                <Text variant="bodySm" as="p" tone="subdued">Total Bookings</Text>
              </BlockStack>
              <BlockStack inlineAlign="center" gap="100">
                <Text variant="headingLg" as="p" tone="magic">{completed}</Text>
                <Text variant="bodySm" as="p" tone="subdued">Completed</Text>
              </BlockStack>
              <BlockStack inlineAlign="center" gap="100">
                <Text variant="headingLg" as="p" tone="success">{confirmed}</Text>
                <Text variant="bodySm" as="p" tone="subdued">Confirmed</Text>
              </BlockStack>
              <BlockStack inlineAlign="center" gap="100">
                <Text variant="headingLg" as="p" tone="caution">{pending}</Text>
                <Text variant="bodySm" as="p" tone="subdued">Pending</Text>
              </BlockStack>
              <BlockStack inlineAlign="center" gap="100">
                <Text variant="headingLg" as="p" tone="critical">{paymentPendings}</Text>
                <Text variant="bodySm" as="p" tone="subdued">Payment Pending</Text>
              </BlockStack>
            </InlineGrid>
          </Box>

          {/* Booking List Header */}
          <InlineStack align="space-between" blockAlign="center">
            <Text variant="headingMd" as="h4">All Bookings</Text>
            <Badge tone="info">{service.bookings.length} Total</Badge>
          </InlineStack>

          {/* Scrollable Booking Cards */}
          {service.bookings.length > 0 ? (
            <Scrollable style={{ height: "450px" }} focusable>
              <BlockStack gap="400">
                {service.bookings.map((booking) => (
                  <Box
                    key={booking.id}
                    padding="400"
                    borderWidth="025"
                    borderColor="border"
                    borderRadius="200"
                    background="bg-surface"
                  >
                    <BlockStack gap="400">

                      {/* Card Header */}
                      <InlineStack align="space-between" blockAlign="center">
                        <Text variant="headingSm" as="h5">Booking #{booking.id}</Text>
                        {getStatusBadge(booking.status)}
                      </InlineStack>

                      <Divider />

                      <InlineGrid columns={{ xs: 1, md: 2 }} gap="400">
                        {/* Customer Information Column */}
                        <BlockStack gap="200">
                          <Text variant="headingXs" as="h6" tone="subdued">CUSTOMER INFO</Text>
                          {booking.user ? (
                            <BlockStack gap="100">
                              <Text variant="bodyMd" as="p" fontWeight="medium">
                                {booking.user.name || "N/A"}
                              </Text>
                              <Text variant="bodySm" as="p" tone="subdued">
                                {booking.user.email} • {booking.user.phone}
                              </Text>
                              <Text variant="bodySm" as="p" tone="subdued">
                                {booking.user.gender}, Age {booking.user.age}
                              </Text>
                              <Text variant="bodySm" as="p" tone="subdued">
                                {booking.user.address} {booking.user.postalCode ? `(${booking.user.postalCode})` : ""}
                              </Text>
                            </BlockStack>
                          ) : (
                            <Text variant="bodySm" as="p" tone="subdued">N/A</Text>
                          )}
                        </BlockStack>

                        {/* Booking Slot Information Column */}
                        <BlockStack gap="200">
                          <Text variant="headingXs" as="h6" tone="subdued">SLOT DETAILS</Text>
                          <BlockStack gap="100">
                            <Text variant="bodySm" as="p">
                              <strong>Date:</strong>{" "}
                              {new Date(booking.bookingDate).toLocaleDateString("en-US", {
                                weekday: "short", year: "numeric", month: "short", day: "numeric",
                              })}
                            </Text>
                            <Text variant="bodySm" as="p">
                              <strong>Day:</strong> {booking.availability?.day || "N/A"}
                            </Text>
                            <Text variant="bodySm" as="p">
                              <strong>Time:</strong> {booking.slot?.startTime?.slice(0, 5)} - {booking.slot?.endTime?.slice(0, 5)}
                            </Text>
                            <Text variant="bodySm" as="p">
                              <strong>Booked At:</strong>{" "}
                              {booking.createdAt
                                ? `${new Date(booking.createdAt).toLocaleDateString("en-US", {
                                  weekday: "short", year: "numeric", month: "short", day: "numeric",
                                })} at ${new Date(booking.createdAt).toLocaleTimeString("en-US", {
                                  hour: "numeric", minute: "numeric", second: "numeric", hour12: true,
                                })}`
                                : "N/A"}
                            </Text>
                          </BlockStack>
                        </BlockStack>
                      </InlineGrid>

                      {/* Action Buttons */}
                      {booking.status === "confirmed" && (
                        <Box paddingBlockStart="200">
                          <InlineStack align="end">
                            <Button variant="primary" onClick={() => onCompleteBooking(booking.id, service.id)}>
                              Complete Booking
                            </Button>
                          </InlineStack>
                        </Box>
                      )}
                    </BlockStack>
                  </Box>
                ))}
              </BlockStack>
            </Scrollable>
          ) : (
            <Box padding="800" background="bg-surface-secondary" borderRadius="200">
              <BlockStack inlineAlign="center">
                <Text variant="bodyMd" as="p" tone="subdued">
                  No bookings found for this service.
                </Text>
              </BlockStack>
            </Box>
          )}
        </BlockStack>
      </Modal.Section>
    </Modal>
  );
};

export default BookingDetailsModal;