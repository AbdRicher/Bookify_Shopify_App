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
  Scrollable
} from "@shopify/polaris";

const PendingBookingsModal = ({
  show,
  onClose,
  service,
  onConfirmBooking,
  onRejectBooking,
}) => {
  if (!service) return null;

  // Filter to show only pending bookings
  const pendingBookings = service.bookings
    ? service.bookings.filter((booking) => booking.status === "pending_payment")
    : [];

  return (
    <Modal
      open={show}
      onClose={onClose}
      title={`Pending Bookings: ${service.name}`}
      primaryAction={{
        content: "Close",
        onAction: onClose,
      }}
      large
    >
      <Modal.Section>
        {pendingBookings.length > 0 ? (
          <Scrollable style={{ height: "500px" }} focusable>
            <BlockStack gap="400">
              {pendingBookings.map((booking) => (
                <Box
                  key={booking.id || `${booking.userId}-${booking.bookingDate}`}
                  padding="400"
                  borderWidth="025"
                  borderColor="border-warning"
                  borderRadius="200"
                  background="bg-surface-warning"
                >
                  <BlockStack gap="400">

                    {/* Card Header */}
                    <InlineStack align="space-between" blockAlign="center">
                      <Text variant="headingSm" as="h5">
                        Booking #{booking.id || "N/A"}
                      </Text>
                      <Badge tone="warning" progress="incomplete">Pending Pay</Badge>
                    </InlineStack>

                    <Divider borderColor="border-warning" />

                    <InlineGrid columns={{ xs: 1, md: 2 }} gap="400">
                      {/* Customer Info Column */}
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

                      {/* Booking Slot Info Column */}
                      <BlockStack gap="200">
                        <Text variant="headingXs" as="h6" tone="subdued">SLOT DETAILS</Text>
                        <BlockStack gap="100">
                          <Text variant="bodySm" as="p">
                            <strong>Date:</strong>{" "}
                            {booking.bookingDate
                              ? new Date(booking.bookingDate).toLocaleDateString("en-US", {
                                weekday: "short", year: "numeric", month: "short", day: "numeric",
                              })
                              : "N/A"}
                          </Text>
                          <Text variant="bodySm" as="p">
                            <strong>Day:</strong> {booking.availability?.day || "N/A"}
                          </Text>
                          <Text variant="bodySm" as="p">
                            <strong>Time:</strong>{" "}
                            {booking.slot?.startTime
                              ? `${booking.slot.startTime.slice(0, 5)} - ${booking.slot.endTime?.slice(0, 5) || ""}`
                              : "N/A"}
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
                    <Box paddingBlockStart="200">
                      <InlineStack align="end" gap="300">
                        <Button
                          tone="critical"
                          onClick={() => onRejectBooking(booking.id, service.id)}
                        >
                          Reject
                        </Button>
                        <Button
                          variant="primary"
                          onClick={() => onConfirmBooking(booking.id, service.id)}
                        >
                          Confirm Payment
                        </Button>
                      </InlineStack>
                    </Box>

                  </BlockStack>
                </Box>
              ))}
            </BlockStack>
          </Scrollable>
        ) : (
          <Box padding="800" background="bg-surface-secondary" borderRadius="200">
            <BlockStack inlineAlign="center">
              <Text variant="bodyMd" as="p" tone="subdued">
                {service.payment_pendings > 0
                  ? `${service.payment_pendings} Payment pending bookings found, but detailed list is not available.`
                  : "No Payment pending bookings found for this service."}
              </Text>
            </BlockStack>
          </Box>
        )}
      </Modal.Section>
    </Modal>
  );
};

export default PendingBookingsModal;