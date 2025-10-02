import { Modal, Text } from "@shopify/polaris";

const RevenueDetailsModal = ({ show, onClose, service }) => {
  if (!service || !service.totalRevenue) return null;

  const revenue = service.totalRevenue;

  return (
    <Modal
      open={show}
      onClose={onClose}
      title={`Revenue Breakdown - ${service.name}`}
      primaryAction={{
        content: "Close",
        onAction: onClose,
      }}
      large
    >
      <Modal.Section>
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(3, 1fr)",
            gap: "16px",
            padding: "16px",
            backgroundColor: "#f6f6f7",
            borderRadius: "8px",
            textAlign: "center",
          }}
        >
          <div>
            <Text variant="headingLg">${revenue.totalRevenue || 0}</Text>
            <Text variant="bodySm" color="subdued">Total Revenue</Text>
          </div>
          <div>
            <Text variant="headingLg" color="critical">${revenue.pendingRevenue || 0}</Text>
            <Text variant="bodySm" color="subdued">Pending</Text>
          </div>
          <div>
            <Text variant="headingLg" color="success">${revenue.confirmedRevenue || 0}</Text>
            <Text variant="bodySm" color="subdued">Confirmed</Text>
          </div>
          <div>
            <Text variant="headingLg" color="success">${revenue.completedRevenue || 0}</Text>
            <Text variant="bodySm" color="subdued">Completed</Text>
          </div>
          <div>
            <Text variant="headingLg" color="warning">${revenue.pendingPaymentRevenue || 0}</Text>
            <Text variant="bodySm" color="subdued">Payment Pending</Text>
          </div>
          <div>
            <Text variant="headingLg" color="critical">${revenue.cancelledRevenue || 0}</Text>
            <Text variant="bodySm" color="subdued">Cancelled</Text>
          </div>
         
        </div>
      </Modal.Section>
    </Modal>
  );
};

export default RevenueDetailsModal;
