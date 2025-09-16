"use client";

import { useRef, useState, useEffect, useCallback } from "react";
import {
  TextContainer,
  Page,
  Layout,
  LegacyCard,
  Button,
  Badge,
  Text,
  ButtonGroup,
  TextField,
  Modal,
  FormLayout,
  Select,
  Checkbox,
  Toast,
  Divider,
  Frame,
  VerticalStack,
  Stack,
  List,
  Icon,
  DataTable,
  Portal,
} from "@shopify/polaris";
import {
  CalendarMajor,
  PagePlusMajor,
  EditMajor,
  DeleteMajor,
  ViewMajor,
  NotificationMajor,
  ChevronRightMinor,
} from "@shopify/polaris-icons";
import MultiDatePicker from "../components/Multidatepicker";

// Helper functions
const timeToMinutes = (timeString) => {
  if (!timeString) return 0;
  const [hours, minutes] = timeString.split(":").map(Number);
  return hours * 60 + minutes;
};

const minutesToTime = (totalMinutes) => {
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  return `${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}`;
};

// Status badge helper
const getStatusBadge = (status) => {
  const statusMap = {
    confirmed: { status: "success", children: "Confirmed" },
    pending: { status: "warning", children: "Pending" },
    rejected: { status: "critical", children: "Rejected" },
    cancelled: { status: "critical", children: "Cancelled" },
    active: { status: "success", children: "Active" },
    inactive: { status: "critical", children: "Inactive" },
  };
  return <Badge {...statusMap[status]} />;
};

// Default availability structure
const getDefaultAvailability = () => ({
  monday: { enabled: true, dailyStartTime: "09:00", dailyEndTime: "17:00", slots: [] },
  tuesday: { enabled: true, dailyStartTime: "09:00", dailyEndTime: "17:00", slots: [] },
  wednesday: { enabled: true, dailyStartTime: "09:00", dailyEndTime: "17:00", slots: [] },
  thursday: { enabled: true, dailyStartTime: "09:00", dailyEndTime: "17:00", slots: [] },
  friday: { enabled: true, dailyStartTime: "09:00", dailyEndTime: "17:00", slots: [] },
  saturday: { enabled: false, dailyStartTime: "", dailyEndTime: "", slots: [] },
  sunday: { enabled: false, dailyStartTime: "", dailyEndTime: "", slots: [] },
});

// Service card component
// Updated Service card component
const ServiceCard = ({ 
  service, 
  onEdit, 
  onDelete, 
  onToggleStatus, 
  onViewSlots, 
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
            <Text variant="bodyMd" as="p">${service.price?.toFixed(2)}</Text>
          </div>
          <div>
            <Text variant="bodySm" as="p" color="subdued">Max Participants</Text>
            <Text variant="bodyMd" as="p">{service.maxParticipants}</Text>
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
        }}>
          <div style={{ padding: "12px", backgroundColor: "#f6f6f7", borderRadius: "8px" }}>
            <Text variant="headingMd" as="p" color="success">
              ${service.totalRevenue?.toFixed(2)}
            </Text>
            <Text variant="bodySm" as="p" color="subdued">Total Revenue</Text>
          </div>
          <div style={{ padding: "12px", backgroundColor: "#f6f6f7", borderRadius: "8px" }}>
            <Text variant="headingMd" as="p">{service.totalBookings}</Text>
            <Text variant="bodySm" as="p" color="subdued">Total Bookings</Text>
          </div>
          <div style={{ padding: "12px", backgroundColor: "#f6f6f7", borderRadius: "8px" }}>
            <Text variant="headingMd" as="p" color="warning">{service.pendingBookings}</Text>
            <Text variant="bodySm" as="p" color="subdued">Pending Requests</Text>
          </div>
        </div>
      </div>

      <Divider />

      {/* Updated Availability Section */}
      
<div style={{ margin: "16px 0" }}>
  <div style={{marginBottom:"15px"}} >
  <Text variant="headingMd" as="h4" style={{ marginBottom: "8px" }}>
    Available Days
  </Text>
  </div>
  {/* Fixed height container with scrolling */}
  <div style={{
    height: "200px", // Fixed height
    overflow: "auto", // Allow scrolling if content overflows
    border: "1px solid #e1e3e5",
    borderRadius: "8px",
    padding: "12px",
    backgroundColor: "#fafafa",
  }}>
    <div style={{
      display: "grid",
      gridTemplateColumns: "repeat(2, 1fr)",
      gap: "10px",
    }}>
      {/* Filter and sort availability array */}
      {service.availability
        ?.filter(daySchedule => daySchedule.enabled && daySchedule.slots?.length > 0)
        .sort((a, b) => new Date(a.date) - new Date(b.date))
        .map((daySchedule) => (
          <div
            key={daySchedule.id || `${daySchedule.day}-${daySchedule.date}`}
            style={{
              border: "1px solid #d7d7d7ff",
              borderRadius: "6px",
              padding: "12px",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: "8px",
              backgroundColor: "#ffffff",
              // minHeight: "80px", // Ensure consistent button height
            }}
          >
            <Button
              plain
              fullWidth
              onClick={() => onViewSlots(daySchedule)}
            >
              <div style={{
                display: "flex",
                flexDirection: "row",
                alignItems: "center",
                gap: "4px",
              }}>
                <Text variant="bodyMd" as="p" fontWeight="semibold">
                  {daySchedule.day}
                </Text>
                <Text variant="bodySm" as="p" color="subdued">
                  {new Date(daySchedule.date).toLocaleDateString('en-US', {
                    month: 'short',
                    day: 'numeric'
                  })}
                </Text>
                <Text variant="bodySm" as="p" color="success">
                  {daySchedule.slots.length} slots
                </Text>
                <div style={{ paddingTop: "2px" }}>
                  <Icon source={ChevronRightMinor} />
                </div>
              </div>
            </Button>
          </div>
        ))}
    </div>
    
    {/* Show message if no available days */}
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
          <Button tone="critical" onClick={() => onDelete(service.id)} icon={DeleteMajor}>
            Delete
          </Button>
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

// Service form modal component
const ServiceFormModal = ({
  show,
  onClose,
  onSubmit,
  isEditing,
  formData,
  onFormChange,
  availability,
  onAvailabilityChange,
  selectedDates,
  onDateSelection,
  datePickerRef, // Add ref prop
}) => (
  <Modal
    open={show}
    onClose={onClose}
    title={isEditing ? "Edit Service" : "Create New Service"}
    primaryAction={{
      content: isEditing ? "Update Service" : "Create Service",
      onAction: onSubmit,
    }}
    secondaryActions={[{ content: "Cancel", onAction: onClose }]}
    large
  >
    <Modal.Section>
      <FormLayout>
        <TextField
          label="Service Name"
          value={formData.serviceName}
          onChange={(value) => onFormChange('serviceName', value)}
          placeholder="e.g., Hair Cut & Styling"
        />
        <TextField
          label="Description"
          value={formData.serviceDescription}
          onChange={(value) => onFormChange('serviceDescription', value)}
          multiline={3}
          placeholder="Brief description of your service"
        />
        <FormLayout.Group>
          <TextField
            label="Duration (minutes)"
            type="number"
            value={formData.serviceDuration}
            onChange={(value) => onFormChange('serviceDuration', value)}
          />
          <TextField
            label="Price ($)"
            type="number"
            value={formData.servicePrice}
            onChange={(value) => onFormChange('servicePrice', value)}
            prefix="$"
          />
        </FormLayout.Group>
        <Select
          label="Payment Type"
          options={[
            { label: "Full Payment", value: "full" },
            { label: "Deposit Required", value: "deposit" },
            { label: "Free Service", value: "free" },
          ]}
          value={formData.paymentType}
          onChange={(value) => onFormChange('paymentType', value)}
        />
        {formData.paymentType === "deposit" && (
          <TextField
            label="Deposit Percentage"
            type="number"
            value={formData.depositPercentage}
            onChange={(value) => onFormChange('depositPercentage', value)}
            suffix="%"
          />
        )}
        <FormLayout.Group>
          {/* <TextField
            label="Buffer Time (minutes)"
            type="number"
            value={formData.bufferTime}
            onChange={(value) => onFormChange('bufferTime', value)}
            helpText="Time between bookings"
          /> */}
          <TextField
            label="Max Participants"
            type="number"
            value={formData.maxParticipants}
            onChange={(value) => onFormChange('maxParticipants', value)}
          />
        </FormLayout.Group>
        <Checkbox
          label="Allow Overbooking"
          checked={formData.allowOverbooking}
          onChange={(value) => onFormChange('allowOverbooking', value)}
          helpText="Allow bookings even when at capacity"
        />
        <Select
          label="Service Status"
          options={[
            { label: "Active", value: "active" },
            { label: "Inactive", value: "inactive" },
          ]}
          value={formData.serviceStatus}
          onChange={(value) => onFormChange('serviceStatus', value)}
        />

        <Divider />
        
        {/* MultiDatePicker Component with ref */}
        <div style={{ marginTop: "16px" }}>
          <MultiDatePicker  
            ref={datePickerRef}
            onSave={onDateSelection}
            initialDates={selectedDates}
          />
        </div>
      </FormLayout>
    </Modal.Section>
  </Modal>
);

export default function HomePage() {
  // Add ref for MultiDatePicker
  const datePickerRef = useRef();
  
  const [services, setServices] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [showServiceModal, setShowServiceModal] = useState(false);
  const [showSlotsModal, setShowSlotsModal] = useState(false);
  const [selectedDaySlots, setSelectedDaySlots] = useState(null);
  const [editingService, setEditingService] = useState(null);
  const [showToast, setShowToast] = useState(false);
  const [toastMessage, setToastMessage] = useState("");
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [serviceToDelete, setServiceToDelete] = useState(null);
  const [selectedDates, setSelectedDates] = useState([]);
  const [selectedSlots, setSelectedSlots] = useState([]);

  // Form state
  const [formData, setFormData] = useState({
    serviceName: "",
    serviceDescription: "",
    serviceDuration: "60",
    servicePrice: "",
    paymentType: "full",
    depositPercentage: "50",
    // bufferTime: "15",
    maxParticipants: "1",
    allowOverbooking: false,
    serviceStatus: "active",
  });
  
  const [availability, setAvailability] = useState(getDefaultAvailability());

  // Fetch services on mount
  useEffect(() => {
    const fetchServices = async () => {
      try {
        const res = await fetch("/api/services", {
          method: "GET",
          headers: { "Content-Type": "application/json" },
        });

        if (!res.ok) {
          setToastMessage("Failed to fetch services");
          setShowToast(true);
          throw new Error("Failed to fetch services");
        }

        const data = await res.json();
        setServices(data);
      } catch (err) {
        setToastMessage("Failed to fetch services");
        setShowToast(true);
        console.log("Error fetching services:", err);
      }
    };

    fetchServices();
  }, []);

  const resetForm = () => {
    setFormData({
      serviceName: "",
      serviceDescription: "",
      serviceDuration: "60",
      servicePrice: "",
      paymentType: "full",
      depositPercentage: "50",
      // bufferTime: "15",
      maxParticipants: "1",
      allowOverbooking: false,
      serviceStatus: "active",
    });
    setAvailability(getDefaultAvailability());
    setEditingService(null);
    setSelectedDates([]);
    setSelectedSlots([]);
    
    // Clear MultiDatePicker using ref
    if (datePickerRef.current) {
      datePickerRef.current.clearDates();
    }
  };

  const handleFormChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const updateAvailability = (day, field, value) => {
    setAvailability(prev => ({
      ...prev,
      [day]: { ...prev[day], [field]: value },
    }));
  };

  const handleDateSelection = (savedData) => {
    console.log("Selected dates from MultiDatePicker in services.jsx :", savedData);
    setSelectedDates(savedData);
    setSelectedSlots(savedData);// If savedData contains slots
  };

  // const generateSlots = (availability, serviceDuration, bufferTime) => {
  //   const generatedAvailability = {};
  //   const serviceDurationMinutes = Number.parseInt(serviceDuration);
  //   const bufferTimeMinutes = Number.parseInt(bufferTime);

  //   Object.entries(availability).forEach(([day, schedule]) => {
  //     if (schedule.enabled && schedule.dailyStartTime && schedule.dailyEndTime) {
  //       const dayStartMinutes = timeToMinutes(schedule.dailyStartTime);
  //       const dayEndMinutes = timeToMinutes(schedule.dailyEndTime);
  //       const newSlots = [];
  //       let currentSlotStartMinutes = dayStartMinutes;

  //       while (currentSlotStartMinutes + serviceDurationMinutes <= dayEndMinutes) {
  //         const currentSlotEndMinutes = currentSlotStartMinutes + serviceDurationMinutes;
  //         newSlots.push({
  //           start: minutesToTime(currentSlotStartMinutes),
  //           end: minutesToTime(currentSlotEndMinutes),
  //         });
  //         currentSlotStartMinutes = currentSlotEndMinutes + bufferTimeMinutes;
  //       }
  //       generatedAvailability[day] = { ...schedule, slots: newSlots };
  //     } else {
  //       generatedAvailability[day] = { ...schedule, slots: [] };
  //     }
  //   });

  //   return generatedAvailability;
  // };

  const handleServiceSubmit = async () => {
  // Get dates from MultiDatePicker using ref
  let datePickerData = [];
  if (datePickerRef.current) {
    try {
      // Get formatted dates from the picker
      datePickerData = datePickerRef.current.getFormattedDates();
      
      // Or get saved data if you need the API response
      const savedData = datePickerRef.current.getSavedData();
      
      console.log("Dates from picker:", datePickerData);
      console.log("Saved data from picker:", savedData);
      
      // Validate that dates are selected
      if (!datePickerRef.current.hasDates()) {
        setToastMessage("Please select at least one date for the service");
        setShowToast(true);
        return;
      }
      
    } catch (error) {
      console.error("Error getting dates from picker:", error);
      setToastMessage("Error retrieving selected dates");
      setShowToast(true);
      return;
    }
  }

  // const generatedAvailability = generateSlots(availability, formData.serviceDuration, formData.bufferTime);

  const serviceData = {
    name: formData.serviceName,
    description: formData.serviceDescription,
    duration: Number.parseInt(formData.serviceDuration),
    price: Number.parseFloat(formData.servicePrice),
    paymentType: formData.paymentType,
    depositPercentage: formData.paymentType === "deposit" ? Number.parseInt(formData.depositPercentage) : undefined,
    // bufferTime: Number.parseInt(formData.bufferTime),
    maxParticipants: Number.parseInt(formData.maxParticipants),
    allowOverbooking: formData.allowOverbooking,
    status: formData.serviceStatus,
    selectedDates: datePickerData, // Use data from ref
    // selectedSlots: datePickerRef.current?.getSavedData() || [], // Get saved slots data
  };

  console.log("Complete service data being sent:", serviceData);

  try {
    let response;

    if (editingService) {
      response = await fetch(`/api/services/${editingService.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(serviceData),
      });
    } else {
      // Updated endpoint name from /api/servicecreate to /api/createservice
      response = await fetch("/api/services/makeservice", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(serviceData),
      });
    }

    if (!response.ok) throw new Error("Failed to save service");

    const result = await response.json();
    console.log("Backend response:", result);
    setToastMessage(editingService ? "Service updated successfully!" : "Service created successfully!");

    setServices(prev =>
      editingService
        ? prev.map(s => s.id === editingService.id ? { ...s, ...result } : s)
        : [...prev, result]
    );

    resetForm();
    setShowServiceModal(false);
    setShowToast(true);
  } catch (err) {
    console.log("Error saving service:", err);
    setToastMessage("Failed to save service");
    setShowToast(true);
  }
};

  const handleEditService = (service) => {
    setEditingService(service);
    setFormData({
      serviceName: service.name,
      serviceDescription: service.description,
      serviceDuration: String(service.duration),
      servicePrice: String(service.price),
      paymentType: service.paymentType,
      depositPercentage: String(service.depositPercentage || 50),
      // bufferTime: String(service.bufferTime),
      maxParticipants: String(service.maxParticipants),
      allowOverbooking: service.allowOverbooking,
      serviceStatus: service.status,
    });

    const loadedAvailability = {};
    Object.keys(availability).forEach(day => {
      loadedAvailability[day] = {
        enabled: service.availability?.[day]?.enabled ?? false,
        dailyStartTime: service.availability?.[day]?.dailyStartTime ?? "",
        dailyEndTime: service.availability?.[day]?.dailyEndTime ?? "",
        slots: [],
      };
    });

    setAvailability(loadedAvailability);
    setSelectedDates(service.selectedDates || []);
    setSelectedSlots(service.selectedSlots || []);
    
    // Set dates in MultiDatePicker using ref when modal opens
    setTimeout(() => {
      if (datePickerRef.current && service.selectedDates?.length > 0) {
        datePickerRef.current.setDates(service.selectedDates);
      }
    }, 100); // Small delay to ensure modal is rendered
    
    setShowServiceModal(true);
  };

  const handleDeleteService = async (serviceId) => {
    try {
      const res = await fetch(`/api/services/${serviceId}`, {
        method: "DELETE",
      });

      if (res.ok) {
        setServices(prev => prev.filter(s => s.id !== serviceId));
        setToastMessage("Service deleted successfully!");
      } else {
        const error = await res.json();
        setToastMessage("Failed to delete service");
        console.log("Delete failed:", error.message);
      }
    } catch (err) {
      setToastMessage("Failed to delete service");
      console.log("Error deleting service:", err);
    }
    
    setShowToast(true);
    setShowDeleteModal(false);
    setServiceToDelete(null);
  };

  const handleToggleServiceStatus = async (serviceId) => {
    setServices(prevServices => {
      const updated = prevServices.map(s =>
        s.id === serviceId
          ? { ...s, status: s.status === "active" ? "inactive" : "active" }
          : s
      );

      const updatedService = updated.find(s => s.id === serviceId);
      if (updatedService) {
        fetch(`/api/services/${serviceId}/status`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ status: updatedService.status }),
        })
          .then(res => res.json())
          .then(data => console.log("Backend updated:", data))
          .catch(err => console.error("Error updating backend:", err));
      }

      return updated;
    });

    setToastMessage("Service status updated!");
    setShowToast(true);
  };

  const handleViewSlots = (daySchedule) => {
  setSelectedDaySlots(daySchedule);
  setShowSlotsModal(true);
};

  const initiateDelete = (serviceId) => {
    setServiceToDelete(serviceId);
    setShowDeleteModal(true);
  };

  // Helper function to get current picker data (for debugging/testing)
  const getPickerData = () => {
    if (datePickerRef.current) {
      console.log("Selected dates:", datePickerRef.current.getSelectedDates());
      console.log("Formatted dates:", datePickerRef.current.getFormattedDates());
      console.log("Has dates:", datePickerRef.current.hasDates());
      console.log("Count:", datePickerRef.current.getDatesCount());
    }
  };

  const toastMarkup = showToast ? (
    <Toast content={toastMessage} onDismiss={() => setShowToast(false)} />
  ) : null;

  return (
    <Frame>
      <Page
        title="Services"
        primaryAction={{
          content: "Create Service",
          icon: PagePlusMajor,
          onAction: () => {
            resetForm();
            setShowServiceModal(true);
          },
        }}
      >
        <Layout>
          <Layout.Section>
            {services.length === 0 ? (
              <LegacyCard>
                <div style={{ padding: "40px", textAlign: "center" }}>
                  <Text variant="headingMd" as="h3" color="subdued">
                    No Services Created Yet
                  </Text>
                  <Text variant="bodyMd" as="p" color="subdued" style={{ marginTop: "8px" }}>
                    Create your first service to start accepting bookings
                  </Text>
                  <div style={{ marginTop: "16px" }}>
                    <Button
                      variant="primary"
                      onClick={() => {
                        resetForm();
                        setShowServiceModal(true);
                      }}
                      icon={PagePlusMajor}
                    >
                      Create Your First Service
                    </Button>
                  </div>
                </div>
              </LegacyCard>
            ) : (
              <div  style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fill, minmax(400px, 1fr))",
                gap: "20px",
                alignItems : "end",
              }}>
                {services.map(service => (
                  <ServiceCard
                    key={service.id}
                    service={service}
                    onEdit={handleEditService}
                    onDelete={initiateDelete}
                    onToggleStatus={handleToggleServiceStatus}
                    onViewSlots={handleViewSlots}
                    getStatusBadge={getStatusBadge}
                  />
                ))}
              </div>
            )}
          </Layout.Section>
        </Layout>

        <ServiceFormModal
          show={showServiceModal}
          onClose={() => {
            setShowServiceModal(false);
            resetForm();
          }}
          onSubmit={handleServiceSubmit}
          isEditing={!!editingService}
          formData={formData}
          onFormChange={handleFormChange}
          availability={availability}
          onAvailabilityChange={updateAvailability}
          selectedDates={selectedDates}
          onDateSelection={handleDateSelection}
          datePickerRef={datePickerRef} // Pass ref to modal
        />

        {/* Delete Confirmation Modal */}
        <Modal
          open={showDeleteModal}
          onClose={() => setShowDeleteModal(false)}
          title="Delete Service"
          primaryAction={{
            content: "Delete",
            destructive: true,
            onAction: () => handleDeleteService(serviceToDelete),
          }}
          secondaryActions={[{
            content: "Cancel",
            onAction: () => setShowDeleteModal(false),
          }]}
        >
          <Modal.Section>
            <TextContainer>
              <p>
                Are you sure you want to delete this service? This action cannot be undone.
              </p>
            </TextContainer>
          </Modal.Section>
        </Modal>

        {/* Slots Modal */}
      {selectedDaySlots && (
  <Portal>
    <Modal
      open={showSlotsModal}
      onClose={() => setShowSlotsModal(false)}
      title={`Available Slots for ${new Date(selectedDaySlots.date).toLocaleDateString('en-US', {
        weekday: 'long',
        year: 'numeric', 
        month: 'long',
        day: 'numeric'
      })}`}
      primaryAction={{
        content: "Close",
        onAction: () => setShowSlotsModal(false),
      }}
    >
      <Modal.Section>
        <div style={{ marginBottom: "16px" }}>
          <Text variant="headingSm" as="h4">
            {selectedDaySlots.slots?.length || 0} Available Time Slots
          </Text>
        </div>
        
        {selectedDaySlots.slots && selectedDaySlots.slots.length > 0 ? (
          <div style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fill, minmax(200px, 1fr))",
            gap: "12px",
          }}>
            {selectedDaySlots.slots.map((slot, idx) => {
              // Handle different possible property names for slot times
              const startTime = slot.startTime || slot.start || slot.time || 'N/A';
              const endTime = slot.endTime || slot.end || '';
              const displayTime = endTime ? `${startTime} - ${endTime}` : startTime;
              
              // Debug: log the slot structure
              console.log(`Slot ${idx}:`, slot);
              
              return (
                <div
                  key={slot.id || idx}
                  style={{
                    padding: "12px",
                    border: "1px solid #e1e3e5",
                    borderRadius: "8px",
                    backgroundColor: "#f9f9f9",
                    textAlign: "center",
                  }}
                >
                  <Text variant="bodyMd" as="p" fontWeight="semibold">
                    {displayTime}
                  </Text>
                  {slot.isBooked && (
                    <div style={{ marginTop: "4px" }}>
                      <Badge status="critical">Booked</Badge>
                    </div>
                  )}
                  {slot.maxCapacity && (
                    <Text variant="bodySm" as="p" color="subdued" style={{ marginTop: "4px" }}>
                      Capacity: {slot.currentBookings || 0}/{slot.maxCapacity}
                    </Text>
                  )}
                  {/* Debug info - remove this after testing */}
                  
                </div>
              );
            })}
          </div>
        ) : (
          <div style={{
            padding: "40px",
            textAlign: "center",
            backgroundColor: "#f6f6f7",
            borderRadius: "8px",
          }}>
            <Text variant="bodyMd" as="p" color="subdued">
              No time slots available for this day.
            </Text>
          </div>
        )}
      </Modal.Section>
    </Modal>
  </Portal>
)}

        {toastMarkup}
      </Page>
    </Frame>
  );
}