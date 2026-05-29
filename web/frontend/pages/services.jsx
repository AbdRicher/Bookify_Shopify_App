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
import RevenueDetailsModal from "../components/RevenueDetailsModal";
import { useAuthenticatedFetch } from "../hooks";

import { FileIcon, PlusIcon } from "@shopify/polaris-icons";
// import { useAppBridge } from "@shopify/app-bridge-react";
// import { getSessionToken } from "@shopify/app-bridge-utils";
const getStatusBadge = (status) => {
  const statusMap = {
    // confirmed: {tone:"success", status: "success", children: "Confirmed" },
    // pending: {tone:"success", status: "warning", children: "Pending" },
    // pending_payment: {tone:"success", status: "warning", children: "Payment Pending" },
    // rejected: {tone:"success", status: "critical", children: "Rejected" },
    // cancelled: {tone:"success", status: "critical", children: "Cancelled" },
    active: { tone: "success", status: "success", children: "Active" },
    inactive: { tone: "critical", status: "critical", children: "Inactive" },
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
  const [showUpgradeRequiredModal, setShowUpgradeRequiredModal] =
    useState(false);
  const [selectedDaySlots, setSelectedDaySlots] = useState(null);
  const [editingService, setEditingService] = useState(null);
  const [showToast, setShowToast] = useState(false);
  const [toastMessage, setToastMessage] = useState("");
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [serviceToDelete, setServiceToDelete] = useState(null);
  const [selectedDates, setSelectedDates] = useState([]);
  const [selectedSlots, setSelectedSlots] = useState([]);
  const [showPendingBookingsModal, setShowPendingBookingsModal] =
    useState(false);
  const [selectedServicePendingBookings, setSelectedServicePendingBookings] =
    useState(null);
  // For showing the details of bookings
  const [showBookingDetailsModal, setShowBookingDetailsModal] = useState(false);
  const [selectedServiceBookings, setSelectedServiceBookings] = useState(null);
  const [storeinfo, setstoreinfo] = useState({
    storeid: null,
    storename: null,
  });
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [selectedDatesfrombackend, setselectedDatesfrombackend] = useState([]);
  const [bookedDatesfrombackend, setbookedDatesfrombackend] = useState([]);
  const [showRevenueModal, setShowRevenueModal] = useState(false);
  const [selectedService, setSelectedService] = useState(null);
  const [errorforpricecheck, setErrorforpricecheck] = useState("");

  // Form state
  const [formData, setFormData] = useState({
    serviceName: "",
    serviceDescription: "",
    serviceDuration: "60",
    servicePrice: "",
    paymentType: "full payment",
    depositPercentage: "50",
    // bufferTime: "15",

    maxParticipants: 1,
    advancePayment: false,
    advancePaymentPrice: null,
    allowOverbooking: false,
    serviceStatus: "active",
  });

  const [availability, setAvailability] = useState(getDefaultAvailability());
  const [currencySymbol, setcurrencySymbol] = useState("$");

  const fetchLatestPlanInfo = async () => {
    const res = await fetch("/api/plans");

    const contentType = res.headers.get("content-type");
    if (!contentType || !contentType.includes("application/json")) {
      throw new Error("Backend is offline or restarting. Please wait...");
    }

    const data = await res.json();

    if (!res.ok) {
      throw new Error(data?.error || "Failed to load plan details");
    }

    return {
      plan: data.currentPlan || "Free",
      serviceCount: data.serviceCount || 0,
    };
  };

  const handleUpgradeClick = async () => {
    try {
      const res = await fetch("/api/plans/upgrade", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data?.error || "Failed to initiate billing");
      }

      if (data.confirmationUrl) {
        window.top.location.href = data.confirmationUrl;
      }
    } catch (e) {
      console.error("Upgrade error:", e);
      setToastMessage(
        e.message || "Something went wrong while trying to upgrade.",
      );
      setShowToast(true);
    } finally {
      setShowUpgradeRequiredModal(false);
    }
  };

  const handleOpenServiceModal = async () => {
    try {
      const latestPlanInfo = await fetchLatestPlanInfo();

      if (latestPlanInfo.plan === "Free" && latestPlanInfo.serviceCount >= 3) {
        setShowUpgradeRequiredModal(true);
        return;
      }

      resetForm();
      setShowServiceModal(true);
    } catch (e) {
      console.error("Plan check error:", e);
      setToastMessage(
        e.message || "Failed to verify your plan before creating a service.",
      );
      setShowToast(true);
    }
  };

  const fetchServices = async () => {
    setIsRefreshing(true);

    try {
      const res = await fetch("/api/services", {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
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
      // console.log("Fetched services:", data.storeCurrencySymbol);
      setcurrencySymbol(data.storeCurrencySymbol);

      setstoreinfo({
        storeid: data.storeid,
        storename: data.storeName,
      });

      setServices(data.services);
      setBookings(data.services.bookings || []);
      // console.log("Services after fetch:", data.services);
    } catch (err) {
      console.error("Error fetching services:", err);
      setToastMessage("Failed to fetch services");
      setShowToast(true);
    } finally {
      setIsRefreshing(false);
    }
  };

  useEffect(() => {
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
      maxParticipants: "1",
      advancePayment: false,
      advancePaymentPrice: null,
      allowOverbooking: false,
      serviceStatus: "active",
    });

    setAvailability(getDefaultAvailability());
    setEditingService(null);

    // clear UI selection states
    setSelectedDates([]);
    setSelectedSlots([]);

    // ALSO clear the backend-propagated arrays that you use for modal props
    setselectedDatesfrombackend([]); // <-- NEW
    setbookedDatesfrombackend([]); // <-- NEW

    // Clear MultiDatePicker using ref
    if (datePickerRef.current) {
      datePickerRef.current.clearDates();
    }
  };

  const handleViewPendingBookings = (service) => {
    // console.log("Opening pending bookings for:", service.name);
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
      // console.log("Complete booking response:", response);
      // console.log("Complete booking response JSON:", data);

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
              confirmedBookings: confirmedCount, // keep confirmed unchanged
              rejectedBookings: rejectedCount, // keep rejected unchanged
              bookings:
                service.bookings?.map((booking) =>
                  booking.id === bookingId
                    ? { ...booking, status: "completed" } // update to completed
                    : booking,
                ) || [],
            };
          }
          return service;
        }),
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
      // console.log("Confirm booking response:", response);
      // console.log("Confirm booking response JSON:", await response.json());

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
                    : booking,
                ) || [],
            };
          }
          return service;
        }),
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
        }),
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
          : null,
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
    // console.log("Selected dates:", savedData);
    setSelectedDates(savedData);
    setSelectedSlots(savedData);
  };

  const handleServiceSubmit = async () => {
    try {
      if (!editingService) {
        const latestPlanInfo = await fetchLatestPlanInfo();

        if (
          latestPlanInfo.plan === "Free" &&
          latestPlanInfo.serviceCount >= 3
        ) {
          setShowServiceModal(false);
          setShowUpgradeRequiredModal(true);
          return;
        }
      }

      console.log(
        "Check the price here: ",
        Number.parseFloat(formData.advancePaymentPrice),
        Number.parseFloat(formData.servicePrice),
      );
      if (
        !Number.parseFloat(formData.advancePaymentPrice) <= 0 ||
        Number.parseFloat(formData.servicePrice) <= 0
      ) {
        setToastMessage("Please enter valid price details");
        setShowToast(true);

        return;
      } else if (
        !Number.parseFloat(formData.advancePaymentPrice) >=
        Number.parseFloat(formData.servicePrice)
      ) {
        setToastMessage(
          "Advance payment price must be less than service price",
        );
        setShowToast(true);

        return;
      }

      let datePickerData = [];
      if (datePickerRef.current) {
        try {
          datePickerData = datePickerRef.current.getFormattedDates();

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
        paymentType: formData.paymentType || "full payment",
        depositPercentage:
          formData.paymentType === "deposit"
            ? Number.parseInt(formData.depositPercentage)
            : undefined,
        maxParticipants: Number.parseInt(formData.maxParticipants) || 1,
        advancePaymentPrice: Number.parseFloat(formData.advancePaymentPrice),
        advancePayment: formData.advancePayment,
        allowOverbooking: formData.allowOverbooking || false,
        status: formData.serviceStatus,
        selectedDates: datePickerData,
      };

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

      if (!response.ok) {
        const errorResult = await response.json().catch(() => ({}));
        throw new Error(
          errorResult.message || errorResult.error || "Failed to save service",
        );
      }

      const result = await response.json();
      setToastMessage(
        editingService
          ? "Service updated successfully!"
          : "Service created successfully!",
      );

      setServices((prev) =>
        editingService
          ? prev.map((s) =>
              s.id === editingService.id ? { ...s, ...result } : s,
            )
          : [...prev, result],
      );

      resetForm();
      setShowServiceModal(false);
      setShowToast(true);
    } catch (err) {
      console.log("Error saving service:", err);
      setToastMessage(err.message || "Failed to save service");
      setShowToast(true);
    }
  };

  const handleEditService = (service) => {
    // console.log("=== EDITING SERVICE ===");
    // console.log("Service selectedDates:", service.selectedDates);
    // console.log("Service bookedDates:", service.bookedDates);

    setEditingService(service);
    setFormData({
      serviceName: service.name,
      serviceDescription: service.description,
      serviceDuration: String(service.duration),
      servicePrice: String(service.price),
      paymentType: service.paymentType || "full payment",
      depositPercentage: String(service.depositPercentage || 50),
      maxParticipants: String(service.maxParticipants) || 1,
      advancePayment: service.advancePayment,
      advancePaymentPrice: String(service.advancePaymentPrice || ""),
      allowOverbooking: service.allowOverbooking || true,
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
        // console.log("Delete failed:", error.message);
      }
    } catch (err) {
      setToastMessage("Failed to delete service");
      // console.log("Error deleting service:", err);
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
          : s,
      );

      const updatedService = updated.find((s) => s.id === serviceId);
      if (updatedService) {
        fetch(`/api/services/${serviceId}/status`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ status: updatedService.status }),
        })
          .then((res) => res.json())
          // .then((data) => console.log("Backend updated:", data))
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

  const handleViewRevenue = (service) => {
    setSelectedService(service);
    setShowRevenueModal(true);
  };

  const initiateDelete = (serviceId) => {
    setServiceToDelete(serviceId);
    setShowDeleteModal(true);
  };

  const toastMarkup = showToast ? (
    <Toast content={toastMessage} onDismiss={() => setShowToast(false)} />
  ) : null;

  // compute modal-level dates (prefer editingService values when editing)
  // if editingService exists -> use its dates; otherwise (create mode) pass empty array
  const modalSelectedDates = editingService
    ? (editingService.selectedDates ?? [])
    : [];
  const modalBookedDates = editingService
    ? (editingService.bookedDates ?? [])
    : [];

  return (
    <Frame>
      <Page
        title="Services"
        primaryAction={{
          content: "Create Service",

          icon: PlusIcon,
          onAction: handleOpenServiceModal,
          disabled: !storeinfo.storeid || !storeinfo.storename,
          helpText:
            !storeinfo.storeid || !storeinfo.storename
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
                      onClick={handleOpenServiceModal}
                      icon={FileIcon}
                      disabled={!storeinfo.storeid || !storeinfo.storename} // ✅ disable logic
                    >
                      Create Your First Service
                    </Button>

                    {(!storeinfo.storeid || !storeinfo.storename) && (
                      <p
                        style={{
                          marginTop: "8px",
                          fontSize: "13px",
                          color: "#999",
                        }}
                      >
                        Please set up your Office Timings first
                      </p>
                    )}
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
                    onViewRevenue={handleViewRevenue}
                    currentcurrencySymbol={currencySymbol}
                  />
                ))}
              </div>
            )}
          </Layout.Section>
        </Layout>

        <ServiceFormModal
          show={showServiceModal}
          onClose={() => {
            resetForm();
            setShowServiceModal(false);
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
          selectedDates={modalSelectedDates} // pass per-service selectedDates
          bookedDates={modalBookedDates || []} // pass per-service bookedDates
        />

        <Modal
          open={showUpgradeRequiredModal}
          onClose={() => setShowUpgradeRequiredModal(false)}
          title="Upgrade Required"
          primaryAction={{
            content: "Upgrade to Pro for $5",
            onAction: handleUpgradeClick,
          }}
          secondaryActions={[
            {
              content: "Cancel",
              onAction: () => setShowUpgradeRequiredModal(false),
            },
          ]}
        >
          <Modal.Section>
            <Text variant="bodyMd" as="p">
              You have reached the limit of 3 services on the Free plan. To
              create more services and unlock premium features, please upgrade
              to the Pro plan.
            </Text>
          </Modal.Section>
        </Modal>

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
                selectedDaySlots.date,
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
      <RevenueDetailsModal
        show={showRevenueModal}
        onClose={() => setShowRevenueModal(false)}
        service={selectedService}
      />
    </Frame>
  );
}
