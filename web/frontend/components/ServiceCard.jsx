import {
  Card,
  Button,
  Badge,
  Text,
  Divider,
  Icon,
} from "@shopify/polaris";
import {
  EditIcon,
  ChevronRightIcon,
  HideIcon,
  ViewIcon,
} from "@shopify/polaris-icons";

const ServiceCard = ({
  service,
  onEdit,
  onToggleStatus,
  onViewSlots,
  onViewPendingBookings,
  onViewBookings,
  getStatusBadge,
  onViewRevenue,
  currentcurrencySymbol,
}) => (
  <Card>
    <div style={{ padding: "24px" }}>
      {/* Header Section */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "flex-start",
          marginBottom: "24px",
          paddingBottom: "20px",
          borderBottom: "2px solid #f1f2f4",
        }}
      >
        <div style={{ flex: 1, paddingRight: "16px" }}>
          <div style={{ marginBottom: "8px" }}>
            <Text variant="headingXl" as="h1" fontWeight="bold">
              {service.name}
            </Text>
          </div>
          <Text variant="bodyLg" as="p" tone="subdued">
            {service.description}
          </Text>
        </div>
        {getStatusBadge(service.status)}
      </div>

      {/* Service Details */}
      <div style={{ marginBottom: "28px" }}>
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(3, 1fr)",
            gap: "16px",
          }}
        >
          <div
            style={{
              padding: "20px",
              backgroundColor: "#fafbfc",
              borderRadius: "12px",
              border: "1px solid #e1e3e5",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <Text variant="bodySm" as="p" tone="subdued" fontWeight="medium">
              DURATION
            </Text>
            <Text
              variant="headingXl"
              as="p"
              fontWeight="bold"
              style={{ marginTop: "8px" }}
            >
              {service.duration}
              <span
                style={{
                  fontSize: "16px",
                  fontWeight: "normal",
                  color: "#6d7175",
                }}
              >
                {" "}
                min
              </span>
            </Text>
          </div>

          <div
            style={{
              padding: "20px",
              backgroundColor: "#fafbfc",
              borderRadius: "12px",
              border: "1px solid #e1e3e5",
            }}
          >
            <Text variant="bodySm" as="p" tone="subdued" fontWeight="medium">
              SERVICE PRICE
            </Text>
            <Text
              variant="headingXl"
              as="p"
              fontWeight="bold"
              style={{ marginTop: "8px" }}
            >
              {currentcurrencySymbol}{" "}
              {service.price ? service.price.toFixed(2) : "0.00"}
            </Text>
          </div>

          <div
            style={{
              padding: "20px",
              backgroundColor: "#fafbfc",
              borderRadius: "12px",
              border: "1px solid #e1e3e5",
            }}
          >
            <Text variant="bodySm" as="p" tone="subdued" fontWeight="medium">
              ADVANCE PAYMENT
            </Text>
            <Text
              variant="headingXl"
              as="p"
              fontWeight="bold"
              style={{ marginTop: "8px" }}
            >
              {currentcurrencySymbol}{" "}
              {service.advancePaymentPrice
                ? service.advancePaymentPrice
                : "0.00"}
            </Text>
          </div>
        </div>
      </div>

      <Divider />

      {/* Performance Metrics */}
      <div style={{ margin: "28px 0" }}>
        <div style={{ marginBottom: "16px" }}>
          <Text variant="headingLg" as="h2" fontWeight="semibold">
            Performance Metrics
          </Text>
        </div>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(3, 1fr)",
            gap: "16px",
          }}
        >
          <div
            style={{
              padding: "24px",
              backgroundColor: "#ffffff",
              borderRadius: "12px",
              border: "2px solid #e1e3e5",
              minHeight: "120px",
              display: "flex",
              flexDirection: "column",
              justifyContent: "center",
              alignItems: "center",
              cursor:
                service.totalRevenue?.totalRevenue > 0 ? "pointer" : "default",
              transition: "all 0.2s ease",
            }}
            onClick={() =>
              service.totalRevenue?.totalRevenue > 0 && onViewRevenue(service)
            }
            onMouseEnter={(e) => {
              if (service.totalRevenue?.totalRevenue > 0) {
                e.currentTarget.style.borderColor = "#303030";
                e.currentTarget.style.transform = "translateY(-2px)";
                e.currentTarget.style.boxShadow = "0 8px 16px rgba(0,0,0,0.08)";
              }
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.borderColor = "#e1e3e5";
              e.currentTarget.style.transform = "translateY(0)";
              e.currentTarget.style.boxShadow = "none";
            }}
          >
            <Text
              variant="heading2xl"
              as="h3"
              fontWeight="bold"
              style={{ marginBottom: "8px" }}
            >
              {currentcurrencySymbol}{service.totalRevenue?.totalRevenue || 0}
            </Text>
            <Text
              variant="bodyMd"
              as="p"
              tone="subdued"
              alignment="center"
              fontWeight="medium"
            >
              {service.totalRevenue?.totalRevenue > 0
                ? "Total Revenue"
                : "Total Revenue"}
            </Text>
            {service.totalRevenue?.totalRevenue > 0 && (
              <Text
                variant="bodySm"
                as="p"
                tone="subdued"
                alignment="center"
                style={{ marginTop: "4px" }}
              >
                Click to view details
              </Text>
            )}
          </div>

          <div
            style={{
              padding: "24px",
              backgroundColor: "#ffffff",
              borderRadius: "12px",
              border: "2px solid #e1e3e5",
              minHeight: "120px",
              display: "flex",
              flexDirection: "column",
              justifyContent: "center",
              alignItems: "center",
              cursor: service.totalBookings > 0 ? "pointer" : "default",
              transition: "all 0.2s ease",
            }}
            onClick={() => service.totalBookings > 0 && onViewBookings(service)}
            onMouseEnter={(e) => {
              if (service.totalBookings > 0) {
                e.currentTarget.style.borderColor = "#303030";
                e.currentTarget.style.transform = "translateY(-2px)";
                e.currentTarget.style.boxShadow = "0 8px 16px rgba(0,0,0,0.08)";
              }
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.borderColor = "#e1e3e5";
              e.currentTarget.style.transform = "translateY(0)";
              e.currentTarget.style.boxShadow = "none";
            }}
          >
            <Text
              variant="heading2xl"
              as="h3"
              fontWeight="bold"
              style={{ marginBottom: "8px" }}
            >
              {service.totalBookings}
            </Text>
            <Text
              variant="bodyMd"
              as="p"
              tone="subdued"
              alignment="center"
              fontWeight="medium"
            >
              {service.totalBookings > 0 ? "Total Bookings" : "Total Bookings"}
            </Text>
            {service.totalBookings > 0 && (
              <Text
                variant="bodySm"
                as="p"
                tone="subdued"
                alignment="center"
                style={{ marginTop: "4px" }}
              >
                Click to view details
              </Text>
            )}
          </div>

          <div
            style={{
              padding: "24px",
              backgroundColor: "#ffffff",
              borderRadius: "12px",
              border: "2px solid #e1e3e5",
              minHeight: "120px",
              display: "flex",
              flexDirection: "column",
              justifyContent: "center",
              alignItems: "center",
              cursor: "pointer",
              transition: "all 0.2s ease",
            }}
            onClick={() => onViewPendingBookings(service)}
            onMouseEnter={(e) => {
              e.currentTarget.style.borderColor = "#303030";
              e.currentTarget.style.transform = "translateY(-2px)";
              e.currentTarget.style.boxShadow = "0 8px 16px rgba(0,0,0,0.08)";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.borderColor = "#e1e3e5";
              e.currentTarget.style.transform = "translateY(0)";
              e.currentTarget.style.boxShadow = "none";
            }}
          >
            <Text
              variant="heading2xl"
              as="h3"
              fontWeight="bold"
              style={{ marginBottom: "8px" }}
            >
              {service.payment_pendings}
            </Text>
            <Text
              variant="bodyMd"
              as="p"
              tone="subdued"
              alignment="center"
              fontWeight="medium"
            >
              Payment Pending
            </Text>
            <Text
              variant="bodySm"
              as="p"
              tone="subdued"
              alignment="center"
              style={{ marginTop: "4px" }}
            >
              Click to view requests
            </Text>
          </div>
        </div>
      </div>

      <Divider />

      {/* Available Days Section */}
      <div style={{ margin: "28px 0" }}>
        <div style={{ marginBottom: "16px" }}>
          <Text variant="headingLg" as="h2" fontWeight="semibold">
            Available Days
          </Text>
        </div>

        <div
          style={{
            maxHeight: "240px",
            overflow: "auto",
            border: "1px solid #e1e3e5",
            borderRadius: "12px",
            padding: "16px",
            backgroundColor: "#fafbfc",
          }}
        >
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              gap: "12px",
            }}
          >
            {service.availability
              ?.filter(
                (daySchedule) =>
                  daySchedule.enabled && daySchedule.slots?.length > 0
              )
              .sort((a, b) => new Date(a.date) - new Date(b.date))
              .map((daySchedule) => (
                <div
                  key={
                    daySchedule.id ||
                    `{currentcurrencySymbol}{daySchedule.day}-{currentcurrencySymbol}{daySchedule.date}`
                  }
                  style={{
                    border: "1px solid #e1e3e5",
                    borderRadius: "10px",
                    padding: "18px 20px",
                    backgroundColor: "#ffffff",
                    cursor: "pointer",
                    transition: "all 0.2s ease",
                  }}
                  onClick={() => onViewSlots(daySchedule)}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.borderColor = "#303030";
                    e.currentTarget.style.boxShadow =
                      "0 4px 12px rgba(0,0,0,0.06)";
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.borderColor = "#e1e3e5";
                    e.currentTarget.style.boxShadow = "none";
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                    }}
                  >
                    <div>
                      <Text variant="bodyLg" as="p" fontWeight="semibold">
                        {daySchedule.day}
                      </Text>
                      <Text
                        variant="bodyMd"
                        as="p"
                        tone="subdued"
                        style={{ marginTop: "2px" }}
                      >
                        {new Date(daySchedule.date).toLocaleDateString(
                          "en-US",
                          {
                            weekday: "short",
                            month: "short",
                            day: "numeric",
                            year: "numeric",
                          }
                        )}
                      </Text>
                    </div>

                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: "16px",
                      }}
                    >
                      <Badge tone="success">
                        {
                          daySchedule.slots.filter(
                            (slot) => slot.isAvailable === true
                          ).length
                        }{" "}
                        available
                      </Badge>
                      <Icon source={ChevronRightIcon} tone="base" />
                    </div>
                  </div>
                </div>
              ))}
          </div>

          {(!service.availability ||
            service.availability.filter(
              (daySchedule) =>
                daySchedule.enabled && daySchedule.slots?.length > 0
            ).length === 0) && (
            <div
              style={{
                padding: "40px 20px",
                textAlign: "center",
                backgroundColor: "#fafbfc",
                borderRadius: "8px",
              }}
            >
              <Text variant="bodyLg" as="p" tone="subdued">
                No available time slots configured
              </Text>
            </div>
          )}
        </div>
      </div>

      <Divider />

      {/* Action Buttons */}
      <div
        style={{
          marginTop: "24px",
          display: "flex",
          justifyContent: "center",
          gap: "12px",
        }}
      >
        <Button size="large" onClick={() => onEdit(service)} icon={EditIcon}>
          Edit Service
        </Button>
        <Button
          size="large"
          variant="primary"
          tone={service.status === "active" ? "critical" : "success"}
          icon={service.status === "active" ? HideIcon : ViewIcon}
          onClick={() => onToggleStatus(service.id)}
        >
          {service.status === "active" ? "Close Service" : "Activate Service"}
        </Button>
      </div>
    </div>
  </Card>
);

export default ServiceCard;
