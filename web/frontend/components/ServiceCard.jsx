import { LegacyCard, Button, Badge, Text, ButtonGroup, Divider, Icon } from "@shopify/polaris";
import { EditMajor, DeleteMajor, ChevronRightMinor } from "@shopify/polaris-icons";


const ServiceCard = ({ 
  service, 
  onEdit, 
  onDelete, 
  onToggleStatus, 
  onViewSlots, 
  onViewPendingBookings,
  onViewBookings,
  getStatusBadge 
}) => (
  <LegacyCard>
    <div style={{ padding: "20px", marginTop: 0 }}>
      {/* Service Header */}
      <div style={{
        display: "flex",
        justifyContent: "space-between",
        alignItems: "flex-start",
        marginBottom: "16px",
      }}>
        <div>
          <div style={{marginBottom:"12px"}} >
          <Text variant="headingLg" as="h3">{service.name}</Text></div>
          <Text variant="bodyMd" as="p" color="subdued">{service.description}</Text>
        </div>
        
        {getStatusBadge(service.status)}
      </div>

      {/* Service Details */}
      <div style={{ marginBottom: "16px" }}>
        <div style={{
          display: "grid",
          gridTemplateColumns: "1fr 1fr",
          gap: "12px",
          marginBottom: "12px",
        }}>
          <div>
            <Text variant="bodySm" as="p" color="subdued">Duration</Text>
            <Text variant="bodyMd" as="p">{service.duration} minutes</Text>
          </div>
          <div>
            <Text variant="bodySm" as="p" color="subdued">Price</Text>
<Text variant="bodyMd" as="p">
  ${service.price ? service.price.toFixed(2) : "0.00"}
</Text>
          </div>
          <div>
            <Text variant="bodySm" as="p" color="subdued">Max Participants</Text>
            <Text variant="bodyMd" as="p">{service.maxParticipants}</Text>
          </div>
          <div>
            <Text variant="bodySm" as="p" color="subdued">Advance Payment</Text>
<Text variant="bodyMd" as="p">
  ${service.advancePaymentPrice ? service.advancePaymentPrice : "0.00"}
</Text>
          </div>
        </div>
      </div>

      <Divider />

      {/* Performance Metrics */}
      <div style={{ margin: "16px 0" }}>
        <div style={{marginBottom:"15px"}} >
        <Text variant="headingMd" as="h4" style={{ marginBottom: "12px" }}>
          Performance Metrics
        </Text>
        </div>
        <div style={{
          display: "grid",
          gridTemplateColumns: "1fr 1fr 1fr",
          gap: "12px",
          textAlign: "center",
          minHeight: "80px",

        }}>
          <div style={{ padding: "12px", backgroundColor: "#f6f6f7", borderRadius: "8px" }}>
            <Text variant="headingMd" as="p" color="success">
              ${service.totalRevenue?.toFixed(2)}
            </Text>
            <Text variant="bodySm" as="p" color="subdued">Total Revenue</Text>
          </div>
          {/* <div style={{ padding: "12px", backgroundColor: "#f6f6f7", borderRadius: "8px" }}>
            <Text variant="headingMd" as="p">{service.totalBookings}</Text>
            <Text variant="bodySm" as="p" color="subdued">Total Bookings</Text>
          </div> */}
          <div 
  style={{ 
    padding: "12px", 
    backgroundColor: "#f6f6f7", 
    borderRadius: "8px",
    cursor: service.totalBookings > 0 ? "pointer" : "default",
  }}
  onClick={() => service.totalBookings > 0 && onViewBookings(service)}
>
  <Text variant="headingMd" as="p" color={service.totalBookings > 0 ? "primary" : "subdued"}>
    {service.totalBookings}
  </Text>
  <Text variant="bodySm" as="p" color="subdued">
    {service.totalBookings > 0 ? "Total Bookings (Click to View)" : "Total Bookings"}
  </Text>
</div>
          <div 
  style={{ 
    padding: "12px", 
    backgroundColor: "#f6f6f7", 
    borderRadius: "8px",
    cursor: "pointer",
  }}
  onClick={() => onViewPendingBookings(service)}
>
  <Text variant="headingMd" as="p" color={service.pendingBookings > 0 ? "warning" : "subdued"}>
    {service.pendingBookings + service.payment_pendings}
  </Text>
  <Text variant="bodySm" as="p" color="subdued">
    {(service.pendingBookings > 0 || service.payment_pendings > 0) ? "Pending Requests (Click to View)" : "Pending Requests"}
  </Text>
</div>
        </div>
      </div>

      <Divider />

      {/* Updated Availability Section */}
      
<div style={{ margin: "16px 0" }}>
 {/* Updated Availability Section with Scroll Container */}
<div style={{ margin: "16px 0" }}>
  <div style={{ marginBottom: "15px" }}>
    <Text variant="headingMd" as="h4" style={{ marginBottom: "8px" }}>
      Available Days
    </Text>
  </div>
  
  {/* Fixed height container with scrolling - same as before */}
  <div style={{
    height: "200px", // Fixed height
    overflow: "auto", // Allow scrolling if content overflows
    border: "1px solid #e1e3e5",
    borderRadius: "8px",
    padding: "12px",
    backgroundColor: "#fafafa",
  }}>
    {/* Option 2 List Layout inside the scroll container */}
    <div style={{ 
      display: "flex", 
      flexDirection: "column", 
      gap: "8px" 
    }}>
      {service.availability
        ?.filter(daySchedule => daySchedule.enabled && daySchedule.slots?.length > 0)
        .sort((a, b) => new Date(a.date) - new Date(b.date))
        .map((daySchedule) => (
          <div
            key={daySchedule.id || `${daySchedule.day}-${daySchedule.date}`}
            style={{
              border: "1px solid #e1e3e5",
              borderRadius: "8px",
              padding: "16px",
              backgroundColor: "#ffffff",
              cursor: "pointer",
              transition: "border-color 0.2s ease",
            }}
            onClick={() => onViewSlots(daySchedule)}
            onMouseEnter={(e) => e.currentTarget.style.borderColor = "#2c6ecb"}
            onMouseLeave={(e) => e.currentTarget.style.borderColor = "#e1e3e5"}
          >
            <div style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
            }}>
              {/* Left side - Day and date */}
              <div>
                <Text variant="bodyMd" as="p" fontWeight="semibold">
                  {daySchedule.day}
                </Text>
                <Text variant="bodySm" as="p" color="subdued">
                  {new Date(daySchedule.date).toLocaleDateString('en-US', {
                    weekday: 'short',
                    month: 'short',
                    day: 'numeric'
                  })}
                </Text>
              </div>
              
              {/* Right side - Slots and arrow */}
              <div style={{ 
                display: "flex", 
                alignItems: "center", 
                gap: "12px" 
              }}>
                <Badge status="success">
  {daySchedule.slots.filter(slot => slot.isAvailable === true).length} available
</Badge>
                <Icon source={ChevronRightMinor} />
              </div>
            </div>
          </div>
        ))}
    </div>
    
    {/* Show message if no available days - same as before */}
    {(!service.availability || 
      service.availability.filter(daySchedule => 
        daySchedule.enabled && daySchedule.slots?.length > 0
      ).length === 0) && (
      <div style={{
        padding: "20px",
        textAlign: "center",
        backgroundColor: "#f6f6f7",
        borderRadius: "8px",
      }}>
        <Text variant="bodyMd" as="p" color="subdued">
          No available time slots configured
        </Text>
      </div>
    )}
  </div>
</div>





</div>

      <Divider />

      {/* Action Buttons */}
      <div style={{
        marginTop: "16px",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
      }}>
        <ButtonGroup>
          <Button onClick={() => onEdit(service)} icon={EditMajor}>Edit</Button>
          {/* <Button tone="critical" onClick={() => onDelete(service.id)} icon={DeleteMajor}>
            Delete
          </Button> */}
          <Button
            variant={service.status === "active" ? "tertiary" : "primary"}
            onClick={() => onToggleStatus(service.id)}
          >
            {service.status === "active" ? "Close Service" : "Activate Service"}
          </Button>
        </ButtonGroup>
      </div>
    </div>
  </LegacyCard>
);


export default ServiceCard;