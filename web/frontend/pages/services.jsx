//services.jsx
"use client";

import { useRef, useState, useEffect } from "react";
import {
  TextContainer,
  Page,
  Layout,
  LegacyCard,
  Button,
  Badge,
  Text,
  Modal,
  Toast,
  Frame,
  Portal,
} from "@shopify/polaris";
// import { polaris } from "@shopify/polaris-icons";

import ServiceCard from "../components/ServiceCard";
import ServiceFormModal from "../components/ServiceFormModal";
import BookingDetailsModal from "../components/BookingDetailsModal";
import PendingBookingsModal from "../components/PendingBookingsModal";
import { useAuthenticatedFetch } from "../hooks";

import {FileIcon } from "@shopify/polaris-icons";
// import { useAppBridge } from "@shopify/app-bridge-react";
// import { getSessionToken } from "@shopify/app-bridge-utils";
const getStatusBadge = (status) => {
  const statusMap = {
    confirmed: { status: "success", children: "Confirmed" },
    pending: { status: "warning", children: "Pending" },
    pending_payment: { status: "warning", children: "Payment Pending" },
    rejected: { status: "critical", children: "Rejected" },
    cancelled: { status: "critical", children: "Cancelled" },
    active: { status: "success", children: "Active" },
    inactive: { status: "critical", children: "Inactive" },
  };
  return <Badge {...statusMap[status]} />;
};

// Default availability structure
const getDefaultAvailability = () => ({
  monday: {
    enabled: true,
    dailyStartTime: "09:00",
    dailyEndTime: "17:00",
    slots: [],
  },
  tuesday: {
    enabled: true,
    dailyStartTime: "09:00",
    dailyEndTime: "17:00",
    slots: [],
  },
  wednesday: {
    enabled: true,
    dailyStartTime: "09:00",
    dailyEndTime: "17:00",
    slots: [],
  },
  thursday: {
    enabled: true,
    dailyStartTime: "09:00",
    dailyEndTime: "17:00",
    slots: [],
  },
  friday: {
    enabled: true,
    dailyStartTime: "09:00",
    dailyEndTime: "17:00",
    slots: [],
  },
  saturday: { enabled: false, dailyStartTime: "", dailyEndTime: "", slots: [] },
  sunday: { enabled: false, dailyStartTime: "", dailyEndTime: "", slots: [] },
});

export default function HomePage() {
    const fetch = useAuthenticatedFetch();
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
  const [showPendingBookingsModal, setShowPendingBookingsModal] = useState(false);
  const [selectedServicePendingBookings, setSelectedServicePendingBookings] = useState(null);
  // For showing the details of bookings
  const [showBookingDetailsModal, setShowBookingDetailsModal] = useState(false);
  const [selectedServiceBookings, setSelectedServiceBookings] = useState(null);
  const [storeinfo, setstoreinfo] = useState({
    storeid : null,
    storename: null
  })
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [selectedDatesfrombackend, setselectedDatesfrombackend] = useState([])
  const [bookedDatesfrombackend, setbookedDatesfrombackend] = useState([])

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
    advancePayment: false,
    advancePaymentPrice: null,
    allowOverbooking: false,
    serviceStatus: "active",
  });

  const [availability, setAvailability] = useState(getDefaultAvailability());

  // const fetchServices = async () => {
  //   setIsRefreshing(true);
  //   const app = useAppBridge();

  //    if (!app) {
  //       console.warn("App Bridge not ready");
  //       return;
  //     }

  //     // Adapt the app shape if subscribe is under protocol
  //     const adaptedApp =
  //       typeof app.subscribe === "function"
  //         ? app
  //         : { ...app, subscribe: (...args) => app.protocol && app.protocol.subscribe(...args) };


  //         const token = await getSessionToken(adaptedApp);
  //   try {
  //     const res = await fetch("/api/services", {
  //       method: "GET",
  //       headers: {  Authorization: `Bearer ${token}`,
  //           "Content-Type": "application/json",
  //           Accept: "application/json", },
  //     });

  //     if (!res.ok) {
  //       setToastMessage("Failed to fetch services");
  //       setShowToast(true);
  //       throw new Error("Failed to fetch services");
  //     }

  //     const data = await res.json();
  //     console.log("Fetched services:", data);
      
  //     setstoreinfo({
  //       storeid: data.storeid,
  //       storename: data.storeName,
  //     });

  //     // backend sends service-level selectedDates and bookedDates inside each service object
  //     setServices(data.services);
  //     // if you have global bookings list
  //     setBookings(data.services.bookings || []);
  //     console.log("Fetched bookings after Fetch :", data.services.bookings || []);
  //     console.log("Services after fetch:", data.services);

  //   } catch (err) {
  //     setToastMessage("Failed to fetch services");
  //     setShowToast(true);
  //     console.log("Error fetching services:", err);
  //   } finally {
  //     setIsRefreshing(false);
  //   }
  // };





  // Fetch services on mount the page
 
 const fetchServices = async () => {
  setIsRefreshing(true);
  
  try {
    const res = await fetch("/api/services", {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        "Accept": "application/json",
      },
    });

    if (!res.ok) {
      const errorText = await res.text();
      console.error("API Error:", res.status, errorText);
      setToastMessage(`Failed to fetch services: ${res.status}`);
      setShowToast(true);
      throw new Error(`Failed to fetch services: ${res.status}`);
    }

    const data = await res.json();
    console.log("Fetched services:", data);
    
    setstoreinfo({
      storeid: data.storeid,
      storename: data.storeName,
    });

    setServices(data.services);
    setBookings(data.services.bookings || []);
    console.log("Services after fetch:", data.services);

  } catch (err) {
    console.error("Error fetching services:", err);
    setToastMessage("Failed to fetch services");
    setShowToast(true);
  } finally {
    setIsRefreshing(false);
  }
};
 
  useEffect(() => {

  //   const initialize = async () => {
  //     try {
  //   const res = await fetch("/api/debug/", {
  //     method: "POST",
  //     headers: {
  //       "Content-Type": "application/json",
  //       "Accept": "application/json",
  //     },
  //     body: JSON.stringify({ test: "data" }),
  //   });

  //   const response = await res.json();
  //   console.log("Debug API response:", response);

  //  setToastMessage("Success in debug api");
  // setShowToast(true);

  // } catch (err) {
  //   console.error("Error in debug api:", err);
  //   setToastMessage("Failed to in debug api");
  //   setShowToast(true);
  // } finally {
  //   setIsRefreshing(false);
  // }
  //   }

  //   initialize();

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
      advancePayment: false,
      advancePaymentPrice: null,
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

  const handleViewPendingBookings = (service) => {
    console.log("Opening pending bookings for:", service.name);
    setSelectedServicePendingBookings(service);
    setShowPendingBookingsModal(true);
  };

 const handleCompleteBooking = async (bookingId, serviceId) => {
  try {
    const response = await fetch(`/api/services/booking/complete`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ serviceId, bookingId }),
    });

    const data = await response.json();
    console.log("Complete booking response:", response);
    console.log("Complete booking response JSON:", data);

    if (!response.ok) throw new Error("Failed to complete booking");

    // Update the services state to reflect the change
    setServices((prev) =>
      prev.map((service) => {
        if (service.id === serviceId) {
          const rejectedCount = service.rejectedBookings || 0;
          const confirmedCount = service.confirmedBookings || 0;
          const completedCount = service.completedBookings || 0;
          const pendingCount = service.pendingBookings || 0;

          return {
            ...service,
            pendingBookings: pendingCount - 1,
            completedBookings: completedCount + 1, // increment completed
            confirmedBookings: confirmedCount,     // keep confirmed unchanged
            rejectedBookings: rejectedCount,       // keep rejected unchanged
            bookings:
              service.bookings?.map((booking) =>
                booking.id === bookingId
                  ? { ...booking, status: "completed" } // update to completed
                  : booking
              ) || [],
          };
        }
        return service;
      })
    );

    setToastMessage("Booking completed successfully!");
    setShowToast(true);
  } catch (error) {
    console.error("Error completing booking:", error);
    setToastMessage("Failed to complete booking");
    setShowToast(true);
  }
};


  const handleConfirmBooking = async (bookingId, serviceId) => {
    try {
      const response = await fetch(`/api/services/booking/confirm`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ serviceId, bookingId }),
      });
      console.log("Confirm booking response:", response);
      console.log("Confirm booking response JSON:", await response.json());

      if (!response.ok) throw new Error("Failed to confirm booking");

      // Update the services state to reflect the change
      setServices((prev) =>
        prev.map((service) => {
          if (service.id === serviceId) {
            const rejectedCount = service.rejectedBookings || 0;
            const confirmedCount = service.confirmedBookings || 0;
            const pendingCount = service.pendingBookings || 0;

            return {
              ...service,
              pendingBookings: pendingCount - 1,
              confirmedBookings: confirmedCount + 1,
              rejectedBookings: rejectedCount, // Keep rejected count unchanged
              bookings:
                service.bookings?.map((booking) =>
                  booking.id === bookingId
                    ? { ...booking, status: "confirmed" }
                    : booking
                ) || [],
            };
          }
          return service;
        })
      );

      setToastMessage("Booking confirmed successfully!");
      setShowToast(true);
    } catch (error) {
      console.error("Error confirming booking:", error);
      setToastMessage("Failed to confirm booking");
      setShowToast(true);
    }
  };

  const handleRejectBooking = async (bookingId, serviceId) => {
    try {
      const response = await fetch(`/api/services/booking/reject`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ serviceId, bookingId }),
      });

      if (!response.ok) throw new Error("Failed to reject booking");

      // Update the services state
      setServices((prev) =>
        prev.map((service) => {
          if (service.id === serviceId) {
            const rejectedCount = service.rejectedBookings || 0;

            return {
              ...service,
              pendingBookings: service.pendingBookings - 1,
              rejectedBookings: rejectedCount + 1, // Increment rejected count
              bookings:
                service.bookings?.filter((b) => b.id !== bookingId) || [],
            };
          }
          return service;
        })
      );

      // Update the selected service for the modal
      setSelectedServicePendingBookings((prev) =>
        prev
          ? {
              ...prev,
              pendingBookings: prev.pendingBookings - 1,
              rejectedBookings: (prev.rejectedBookings || 0) + 1, // Increment rejected count
              bookings: prev.bookings?.filter((b) => b.id !== bookingId) || [],
            }
          : null
      );

      setToastMessage("Booking rejected successfully!");
      setShowToast(true);
    } catch (error) {
      console.error("Error rejecting booking:", error);
      setToastMessage("Failed to reject booking");
      setShowToast(true);
    }
  };

  const handleFormChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const updateAvailability = (day, field, value) => {
    setAvailability((prev) => ({
      ...prev,
      [day]: { ...prev[day], [field]: value },
    }));
  };

  const handleDateSelection = (savedData) => {
    console.log("Selected dates:", savedData);
    setSelectedDates(savedData);
    setSelectedSlots(savedData);
  };

  const handleServiceSubmit = async () => {
    // Get dates from MultiDatePicker using ref
    let datePickerData = [];
    if (datePickerRef.current) {
      try {
        // Get formatted dates from the picker
        datePickerData = datePickerRef.current.getFormattedDates();

        console.log(datePickerData)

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

    const serviceData = {
      name: formData.serviceName,
      description: formData.serviceDescription,
      duration: Number.parseInt(formData.serviceDuration),
      price: Number.parseFloat(formData.servicePrice),
      paymentType: formData.paymentType,
      depositPercentage:
        formData.paymentType === "deposit"
          ? Number.parseInt(formData.depositPercentage)
          : undefined,
      // bufferTime: Number.parseInt(formData.bufferTime),
      maxParticipants: Number.parseInt(formData.maxParticipants),
      advancePaymentPrice: Number.parseFloat(formData.advancePaymentPrice),
      advancePayment: formData.advancePayment,
      allowOverbooking: formData.allowOverbooking,
      status: formData.serviceStatus,
      selectedDates: datePickerData, // Use data from ref
    };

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
      setToastMessage(
        editingService
          ? "Service updated successfully!"
          : "Service created successfully!"
      );

      setServices((prev) =>
        editingService
          ? prev.map((s) =>
              s.id === editingService.id ? { ...s, ...result } : s
            )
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
    console.log("=== EDITING SERVICE ===");
    console.log("Service selectedDates:", service.selectedDates);
    console.log("Service bookedDates:", service.bookedDates);
    
    setEditingService(service);
    setFormData({
      serviceName: service.name,
      serviceDescription: service.description,
      serviceDuration: String(service.duration),
      servicePrice: String(service.price),
      paymentType: service.paymentType,
      depositPercentage: String(service.depositPercentage || 50),
      maxParticipants: String(service.maxParticipants),
      advancePayment: service.advancePayment,
      advancePaymentPrice: String(service.advancePaymentPrice || ""),
      allowOverbooking: service.allowOverbooking,
      serviceStatus: service.status,
    });

    const loadedAvailability = {};
    Object.keys(availability).forEach((day) => {
      loadedAvailability[day] = {
        enabled: service.availability?.[day]?.enabled ?? false,
        dailyStartTime: service.availability?.[day]?.dailyStartTime ?? "",
        dailyEndTime: service.availability?.[day]?.dailyEndTime ?? "",
        slots: [],
      };
    });

    setAvailability(loadedAvailability);
    
    // Set the selectedDates from backend - this will trigger useEffect in MultiDatePicker
    // and because we pass editingService's dates into modal, picker will load them.
    setSelectedDates(service.selectedDates || []);
    setSelectedSlots(service.selectedSlots || []);

    // keep debug vars in sync so the modal props computed below have fallback values
    setselectedDatesfrombackend(service.selectedDates || []);
    setbookedDatesfrombackend(service.bookedDates || []);

    setShowServiceModal(true);
  };

  const handleDeleteService = async (serviceId) => {
    try {
      const res = await fetch(`/api/services/${serviceId}`, {
        method: "DELETE",
      });

      if (res.ok) {
        setServices((prev) => prev.filter((s) => s.id !== serviceId));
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
    setServices((prevServices) => {
      const updated = prevServices.map((s) =>
        s.id === serviceId
          ? { ...s, status: s.status === "active" ? "inactive" : "active" }
          : s
      );

      const updatedService = updated.find((s) => s.id === serviceId);
      if (updatedService) {
        fetch(`/api/services/${serviceId}/status`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ status: updatedService.status }),
        })
          .then((res) => res.json())
          .then((data) => console.log("Backend updated:", data))
          .catch((err) => console.error("Error updating backend:", err));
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

  const handleViewBookings = (service) => {
    setSelectedServiceBookings(service);
    setShowBookingDetailsModal(true);
  };

  const initiateDelete = (serviceId) => {
    setServiceToDelete(serviceId);
    setShowDeleteModal(true);
  };

  // Helper function to get current picker data (for debugging/testing)
  const getPickerData = () => {
    if (datePickerRef.current) {
      console.log("Selected dates:", datePickerRef.current.getSelectedDates());
      console.log(
        "Formatted dates:",
        datePickerRef.current.getFormattedDates()
      );
      console.log("Has dates:", datePickerRef.current.hasDates());
      console.log("Count:", datePickerRef.current.getDatesCount());
    }
  };

  const toastMarkup = showToast ? (
    <Toast content={toastMessage} onDismiss={() => setShowToast(false)} />
  ) : null;

  // compute modal-level dates (prefer editingService values when editing)
  const modalSelectedDates =
    editingService?.selectedDates ?? selectedDatesfrombackend ?? [];
  const modalBookedDates =
    editingService?.bookedDates ?? bookedDatesfrombackend ?? [];

  return (
    <Frame>
      <Page
        title="Services"
        primaryAction={{
          content: "Create Service",
          icon: FileIcon ,
          onAction: () => {
            resetForm();
            setShowServiceModal(true);
          },
          disabled: !storeinfo.storeid || !storeinfo.storename,
          helpText: !storeinfo.storeid || !storeinfo.storename
            ? "Please set up your Office Timings first"
            : undefined,
        }}
        secondaryActions={[
          {
            content: isRefreshing ? "Refreshing..." : "Refresh",
            onAction: () => fetchServices(),
            disabled: isRefreshing,
            accessibilityLabel: "Refresh services list",
          },
        ]}
      >
        <Layout>
          <Layout.Section>
            {services.length === 0 ? (
              <LegacyCard>
                <div style={{ padding: "40px", textAlign: "center" }}>
                  <Text variant="headingMd" as="h3" color="subdued">
                    No Services Created Yet
                  </Text>
                  <Text
                    variant="bodyMd"
                    as="p"
                    color="subdued"
                    style={{ marginTop: "8px" }}
                  >
                    Create your first service to start accepting bookings
                  </Text>
                  <div style={{ marginTop: "16px" }}>
                    <Button
                      variant="primary"
                      onClick={() => {
                        resetForm();
                        setShowServiceModal(true);
                      }}
                      icon={FileIcon }
                    >
                      Create Your First Service
                    </Button>
                  </div>
                </div>
              </LegacyCard>
            ) : (
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(auto-fill, minmax(400px, 1fr))",
                  gap: "20px",
                  alignItems: "end",
                }}
              >
                {services.map((service) => (
                  <ServiceCard
                    key={service.id}
                    service={service}
                    onEdit={handleEditService}
                    onDelete={initiateDelete}
                    onToggleStatus={handleToggleServiceStatus}
                    onViewSlots={handleViewSlots}
                    onViewPendingBookings={handleViewPendingBookings}
                    onViewBookings={handleViewBookings}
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
          onDateSelection={handleDateSelection}
          datePickerRef={datePickerRef}
          editingService={editingService}
          selectedDates={modalSelectedDates}         // pass per-service selectedDates
          bookedDates={modalBookedDates || []}       // pass per-service bookedDates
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
          secondaryActions={[
            {
              content: "Cancel",
              onAction: () => setShowDeleteModal(false),
            },
          ]}
        >
          <Modal.Section>
            <TextContainer>
              <p>
                Are you sure you want to delete this service? This action cannot
                be undone.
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
              title={`Available Slots for ${new Date(
                selectedDaySlots.date
              ).toLocaleDateString("en-US", {
                weekday: "long",
                year: "numeric",
                month: "long",
                day: "numeric",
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
                  <div
                    style={{
                      display: "grid",
                      gridTemplateColumns:
                        "repeat(auto-fill, minmax(200px, 1fr))",
                      gap: "12px",
                    }}
                  >
                    {selectedDaySlots.slots.map((slot, idx) => {
                      // Handle different possible property names for slot times
                      const startTime =
                        slot.startTime || slot.start || slot.time || "N/A";
                      const endTime = slot.endTime || slot.end || "";
                      const displayTime = endTime
                        ? `${startTime} - ${endTime}`
                        : startTime;
                      const isAvailable = slot.isAvailable;
                      return (
                        <div
                          key={slot.id || idx}
                          style={{
                            padding: "12px",
                            border: "1px solid #e1e3e5",
                            borderRadius: "8px",
                            backgroundColor: isAvailable
                              ? " #f9f9f9"
                              : "#ffe6e6",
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
                            <Text
                              variant="bodySm"
                              as="p"
                              color="subdued"
                              style={{ marginTop: "4px" }}
                            >
                              Capacity: {slot.currentBookings || 0}/
                              {slot.maxCapacity}
                            </Text>
                          )}
                          {/* Debug info - remove this after testing */}
                        </div>
                      );
                    })}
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
      <BookingDetailsModal
        show={showBookingDetailsModal}
        onClose={() => setShowBookingDetailsModal(false)}
        service={selectedServiceBookings}
        onCompleteBooking={handleCompleteBooking}
      />

      <PendingBookingsModal
        show={showPendingBookingsModal}
        onClose={() => setShowPendingBookingsModal(false)}
        service={selectedServicePendingBookings}
        onConfirmBooking={handleConfirmBooking}
        onRejectBooking={handleRejectBooking}
      />
    </Frame>
  );
}
