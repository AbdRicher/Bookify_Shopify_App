//index.jsx
"use client";

import { useState, useEffect, useCallback } from "react";
import {
  Page,
  Layout,
  LegacyCard,
  Button,
  DataTable,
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
  Popover,
  Icon,
  Portal,
} from "@shopify/polaris";
import {
  CalendarIcon,
  FileIcon,
  EditIcon,
  DeleteIcon,
  ViewIcon,
  NotificationIcon,
  ChevronRightIcon,
} from "@shopify/polaris-icons";
import OfficeHoursManager from "../components/officetimings";
import { useAuthenticatedFetch } from "../hooks";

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

export default function HomePage() {
  const fetch = useAuthenticatedFetch();

  // Core state
  const [activeTab, setActiveTab] = useState(0);
  const [services, setServices] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [storeInfo, setStoreInfo] = useState({ storeid: null, storename: "" });
  const [loading, setLoading] = useState(true);
  const [prerequisites, setPrerequisites] = useState({
    officeTimingsConfigured: false,
  });

  // Modal states
  const [showServiceModal, setShowServiceModal] = useState(false);
  const [showServiceDetailsModal, setShowServiceDetailsModal] = useState(false);
  const [showBookingDetailsModal, setShowBookingDetailsModal] = useState(false);
  const [showSlotsModal, setShowSlotsModal] = useState(false);
  const [showPendingBookingsModal, setShowPendingBookingsModal] =
    useState(false);
  const [showUpgradeRequiredModal, setShowUpgradeRequiredModal] =
    useState(false);

  // Selected items
  const [selectedService, setSelectedService] = useState(null);
  const [selectedBooking, setSelectedBooking] = useState(null);
  const [selectedDaySlots, setSelectedDaySlots] = useState(null);
  const [selectedServicePendingBookings, setSelectedServicePendingBookings] =
    useState(null);
  const [editingService, setEditingService] = useState(null);

  // UI states
  const [showToast, setShowToast] = useState(false);
  const [toastMessage, setToastMessage] = useState("");
  const [notifications, setNotifications] = useState([]);
  const [showNotificationsPopover, setShowNotificationsPopover] =
    useState(false);

  // Service form state
  const [serviceName, setServiceName] = useState("");
  const [serviceDescription, setServiceDescription] = useState("");
  const [serviceDuration, setServiceDuration] = useState("60");
  const [servicePrice, setServicePrice] = useState("");
  const [paymentType, setPaymentType] = useState("full");
  const [depositPercentage, setDepositPercentage] = useState("50");
  const [bufferTime, setBufferTime] = useState("15");
  const [maxParticipants, setMaxParticipants] = useState("1");
  const [allowOverbooking, setAllowOverbooking] = useState(false);
  const [availability, setAvailability] = useState({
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
    saturday: {
      enabled: false,
      dailyStartTime: "",
      dailyEndTime: "",
      slots: [],
    },
    sunday: { enabled: false, dailyStartTime: "", dailyEndTime: "", slots: [] },
  });

  const tabs = [
    { id: "dashboard", content: "Dashboard" },
    { id: "services", content: "Services" },
    { id: "bookings", content: "Bookings" },
    { id: "calendar", content: "Calendar" },
    { id: "settings", content: "Settings" },
  ];

  const canCreateServices = prerequisites.officeTimingsConfigured;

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

  const refreshServiceState = async () => {
    await fetchServices();
  };

  // Fetch services and bookings from API
  const fetchServices = async () => {
    try {
      setLoading(true);
      const res = await fetch("/api/services", {
        method: "GET",
        headers: { "Content-Type": "application/json" },
      });

      if (!res.ok) {
        if (res.status === 404) {
          setServices([]);
          setBookings([]);
          setPrerequisites({ officeTimingsConfigured: false });
          return;
        }
        throw new Error("Failed to fetch services");
      }

      const data = await res.json();

      // Set store info
      setStoreInfo({
        storeid: data.storeid,
        storename: data.storeName,
      });

      // Set services and bookings
      setServices(data.services || []);
      setBookings(data.services.bookings || []);
      setPrerequisites({
        officeTimingsConfigured: !!data.prerequisites?.officeTimingsConfigured,
      });
    } catch (err) {
      console.error("Error fetching services:", err);
      setToastMessage("Failed to fetch services");
      setShowToast(true);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchServices();
  }, []);

  const handleOpenServiceModal = async () => {
    if (!canCreateServices) {
      setToastMessage("Please save office timings before creating services.");
      setShowToast(true);
      return;
    }

    try {
      const latestPlanInfo = await fetchLatestPlanInfo();

      if (latestPlanInfo.plan === "Free" && latestPlanInfo.serviceCount >= 3) {
        setShowUpgradeRequiredModal(true);
        return;
      }

      setShowServiceModal(true);
    } catch (e) {
      console.error("Plan check error:", e);
      setToastMessage(
        e.message || "Failed to verify your plan before creating a service.",
      );
      setShowToast(true);
    }
  };

  // Service form handlers
  const handleServiceSubmit = async () => {
    try {
      if (!canCreateServices && !editingService) {
        setToastMessage("Please save office timings before creating services.");
        setShowToast(true);
        return;
      }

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

      const generatedAvailability = {};
      const serviceDurationMinutes = parseInt(serviceDuration);
      const bufferTimeMinutes = parseInt(bufferTime);

      Object.entries(availability).forEach(([day, schedule]) => {
        if (
          schedule.enabled &&
          schedule.dailyStartTime &&
          schedule.dailyEndTime
        ) {
          const dayStartMinutes = timeToMinutes(schedule.dailyStartTime);
          const dayEndMinutes = timeToMinutes(schedule.dailyEndTime);
          const newSlots = [];
          let currentSlotStartMinutes = dayStartMinutes;

          while (
            currentSlotStartMinutes + serviceDurationMinutes <=
            dayEndMinutes
          ) {
            const currentSlotEndMinutes =
              currentSlotStartMinutes + serviceDurationMinutes;
            newSlots.push({
              start: minutesToTime(currentSlotStartMinutes),
              end: minutesToTime(currentSlotEndMinutes),
            });
            currentSlotStartMinutes = currentSlotEndMinutes + bufferTimeMinutes;
          }
          generatedAvailability[day] = { ...schedule, slots: newSlots };
        } else {
          generatedAvailability[day] = { ...schedule, slots: [] };
        }
      });

      const serviceData = {
        name: serviceName,
        description: serviceDescription,
        duration: serviceDurationMinutes,
        price: parseFloat(servicePrice),
        paymentType,
        depositPercentage:
          paymentType === "deposit" ? parseInt(depositPercentage) : undefined,
        bufferTime: bufferTimeMinutes,
        maxParticipants: parseInt(maxParticipants),
        allowOverbooking,
        availability: generatedAvailability,
        status: "active",
      };

      let response;
      if (editingService) {
        response = await fetch(`/api/services/${editingService.id}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(serviceData),
        });
      } else {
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

      setServices((prev) =>
        editingService
          ? prev.map((s) =>
              s.id === editingService.id ? { ...s, ...result } : s,
            )
          : [...prev, result],
      );

      setToastMessage(
        editingService
          ? "Service updated successfully!"
          : "Service created successfully!",
      );
      resetServiceForm();
      setShowServiceModal(false);
      setShowToast(true);
    } catch (err) {
      console.error("Error saving service:", err);
      setToastMessage("Failed to save service");
      setShowToast(true);
    }
  };

  const resetServiceForm = () => {
    setServiceName("");
    setServiceDescription("");
    setServiceDuration("60");
    setServicePrice("");
    setPaymentType("full");
    setDepositPercentage("50");
    setBufferTime("15");
    setMaxParticipants("1");
    setAllowOverbooking(false);
    setAvailability({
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
      saturday: {
        enabled: false,
        dailyStartTime: "",
        dailyEndTime: "",
        slots: [],
      },
      sunday: {
        enabled: false,
        dailyStartTime: "",
        dailyEndTime: "",
        slots: [],
      },
    });
    setEditingService(null);
  };

  const handleEditService = (service) => {
    setEditingService(service);
    setServiceName(service.name);
    setServiceDescription(service.description);
    setServiceDuration(String(service.duration));
    setServicePrice(String(service.price));
    setPaymentType(service.paymentType);
    setDepositPercentage(String(service.depositPercentage || 50));
    setBufferTime(String(service.bufferTime));
    setMaxParticipants(String(service.maxParticipants));
    setAllowOverbooking(service.allowOverbooking);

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
    setShowServiceModal(true);
  };

  const handleDeleteService = async (serviceId) => {
    try {
      const response = await fetch(`/api/services/${serviceId}`, {
        method: "DELETE",
      });

      if (!response.ok) throw new Error("Failed to delete service");

      setServices((prev) => prev.filter((s) => s.id !== serviceId));
      setToastMessage("Service deleted successfully!");
      setShowToast(true);
    } catch (err) {
      console.error("Error deleting service:", err);
      setToastMessage("Failed to delete service");
      setShowToast(true);
    }
  };

  // Booking handlers
  const handleBookingAction = async (bookingId, action) => {
    try {
      const response = await fetch(`/api/bookings/${bookingId}/${action}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
      });

      if (!response.ok) throw new Error(`Failed to ${action} booking`);

      setBookings((prev) =>
        prev.map((booking) =>
          booking.id === bookingId ? { ...booking, status: action } : booking,
        ),
      );

      const booking = bookings.find((b) => b.id === bookingId);
      if (booking) {
        setServices((prev) =>
          prev.map((service) => {
            if (service.id === booking.serviceId) {
              const updatedService = { ...service };
              if (action === "confirmed") {
                updatedService.pendingBookings = Math.max(
                  0,
                  updatedService.pendingBookings - 1,
                );
                updatedService.confirmedBookings =
                  (updatedService.confirmedBookings || 0) + 1;
              } else if (action === "rejected") {
                updatedService.pendingBookings = Math.max(
                  0,
                  updatedService.pendingBookings - 1,
                );
              }
              return updatedService;
            }
            return service;
          }),
        );
      }

      setToastMessage(`Booking ${action} successfully!`);
      setShowToast(true);
    } catch (err) {
      console.error(`Error ${action} booking:`, err);
      setToastMessage(`Failed to ${action} booking`);
      setShowToast(true);
    }
  };

  // View handlers
  const handleViewServiceDetails = (service) => {
    setSelectedService(service);
    setShowServiceDetailsModal(true);
  };

  const handleViewBookingDetails = (booking) => {
    setSelectedBooking(booking);
    setShowBookingDetailsModal(true);
  };

  const handleViewSlots = (dayName, slots) => {
    setSelectedDaySlots({ dayName, slots });
    setShowSlotsModal(true);
  };

  const handleViewPendingBookings = (service) => {
    setSelectedServicePendingBookings(service);
    setShowPendingBookingsModal(true);
  };

  // Utility functions
  const updateAvailability = (day, field, value) => {
    setAvailability((prev) => ({
      ...prev,
      [day]: { ...prev[day], [field]: value },
    }));
  };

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

  // Render functions
  const renderDashboard = () => (
    <Layout>
      <Layout.Section>
        <OfficeHoursManager onSaved={refreshServiceState} />
      </Layout.Section>
      <Layout.Section oneHalf>
        <LegacyCard>
          <div style={{ padding: "20px", textAlign: "center" }}>
            <Text variant="headingLg" as="h3">
              Total Services
            </Text>
            <Text variant="heading2xl" as="p" color="success">
              {services.length}
            </Text>
          </div>
        </LegacyCard>
      </Layout.Section>
      <Layout.Section oneHalf>
        <LegacyCard>
          <div
            style={{
              padding: "20px",
              textAlign: "center",
              marginBottom: "16px",
            }}
          >
            <Text variant="headingLg" as="h3">
              Total Revenue
            </Text>
            <Text variant="heading2xl" as="p" color="success">
              $
              {services.reduce(
                (sum, service) =>
                  sum + (service.totalRevenue?.totalRevenue || 0),
                0,
              )}
            </Text>
          </div>
        </LegacyCard>
      </Layout.Section>
    </Layout>
  );

  const renderServices = () => (
    <Layout>
      <Layout.Section>
        <div style={{ padding: "20px" }}>
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              marginBottom: "20px",
            }}
          >
            <Text variant="headingMd" as="h2">
              Services Management
            </Text>
            <Button
              variant="primary"
              onClick={handleOpenServiceModal}
              icon={FileIcon}
              disabled={!canCreateServices}
            >
              Create Service
            </Button>
          </div>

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
                    disabled={!canCreateServices}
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
                alignItems: "stretch", // Ensures all cards are equal height
              }}
            >
              {services.map((service) => (
                <LegacyCard key={service.id}>
                  <div
                    style={{
                      padding: "20px",
                      display: "flex",
                      flexDirection: "column",
                      height: "100%", // Tells the inner wrapper to stretch to full card height
                    }}
                  >
                    {/* Service Header */}
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "flex-start",
                        marginBottom: "16px",
                        minHeight: "70px",
                      }}
                    >
                      <div>
                        <Text variant="headingMd" as="h3">
                          {service.name}
                        </Text>
                        <Text variant="bodyMd" as="p" color="subdued">
                          {service.description}
                        </Text>
                      </div>
                      {getStatusBadge(service.status)}
                    </div>

                    {/* Service Details */}
                    <div style={{ marginBottom: "16px" }}>
                      <div
                        style={{
                          display: "grid",
                          gridTemplateColumns: "1fr 1fr",
                          gap: "12px",
                          marginBottom: "12px",
                        }}
                      >
                        <div>
                          <Text variant="bodySm" as="p" color="subdued">
                            Duration
                          </Text>
                          <Text variant="bodyMd" as="p">
                            {service.duration} minutes
                          </Text>
                        </div>
                        <div>
                          <Text variant="bodySm" as="p" color="subdued">
                            Price
                          </Text>
                          <Text variant="bodyMd" as="p">
                            ${service.price?.toFixed(2)}
                          </Text>
                        </div>
                        <div>
                          <Text variant="bodySm" as="p" color="subdued">
                            Max Participants
                          </Text>
                          <Text variant="bodyMd" as="p">
                            {service.maxParticipants}
                          </Text>
                        </div>
                        <div>
                          <Text variant="bodySm" as="p" color="subdued">
                            Buffer Time
                          </Text>
                          <Text variant="bodyMd" as="p">
                            {service.bufferTime} min
                          </Text>
                        </div>
                      </div>
                    </div>

                    <Divider />

                    {/* Performance Metrics */}
                    <div style={{ margin: "16px 0" }}>
                      <Text
                        variant="headingSm"
                        as="h4"
                        style={{ marginBottom: "12px" }}
                      >
                        Performance Metrics
                      </Text>
                      <div
                        style={{
                          display: "grid",
                          gridTemplateColumns: "1fr 1fr 1fr",
                          gap: "12px",
                          textAlign: "center",
                        }}
                      >
                        <div
                          style={{
                            padding: "12px",
                            backgroundColor: "#f6f6f7",
                            borderRadius: "8px",
                          }}
                        >
                          <Text variant="headingMd" as="p" color="success">
                            ${(service.totalRevenue || 0).toFixed(2)}
                          </Text>
                          <Text variant="bodySm" as="p" color="subdued">
                            Total Revenue
                          </Text>
                        </div>
                        <div
                          style={{
                            padding: "12px",
                            backgroundColor: "#f6f6f7",
                            borderRadius: "8px",
                            cursor:
                              (service.totalBookings || 0) > 0
                                ? "pointer"
                                : "default",
                          }}
                          onClick={() =>
                            (service.totalBookings || 0) > 0 &&
                            handleViewServiceDetails(service)
                          }
                        >
                          <Text
                            variant="headingMd"
                            as="p"
                            color={
                              (service.totalBookings || 0) > 0
                                ? "primary"
                                : "subdued"
                            }
                          >
                            {service.totalBookings || 0}
                          </Text>
                          <Text variant="bodySm" as="p" color="subdued">
                            {(service.totalBookings || 0) > 0
                              ? "Total Bookings (Click)"
                              : "Total Bookings"}
                          </Text>
                        </div>
                        <div
                          style={{
                            padding: "12px",
                            backgroundColor: "#f6f6f7",
                            borderRadius: "8px",
                            cursor:
                              (service.pendingBookings || 0) > 0
                                ? "pointer"
                                : "default",
                          }}
                          onClick={() =>
                            (service.pendingBookings || 0) > 0 &&
                            handleViewPendingBookings(service)
                          }
                        >
                          <Text
                            variant="headingMd"
                            as="p"
                            color={
                              (service.pendingBookings || 0) > 0
                                ? "warning"
                                : "subdued"
                            }
                          >
                            {service.pendingBookings || 0}
                          </Text>
                          <Text variant="bodySm" as="p" color="subdued">
                            {(service.pendingBookings || 0) > 0
                              ? "Pending (Click)"
                              : "Pending Requests"}
                          </Text>
                        </div>
                      </div>
                    </div>

                    <Divider />

                    {/* Available Days - Flexible Container */}
                    {/* 1. Inject this CSS to force Polaris LegacyCard to stretch and act as a flex container */}
                    <style>{`
  .custom-service-grid .Polaris-LegacyCard {
    height: 100%;
    display: flex;
    flex-direction: column;
  }
  .custom-service-grid .Polaris-LegacyCard > div {
    flex-grow: 1;
    display: flex;
    flex-direction: column;
  }
`}</style>

                    {/* 2. Add the custom class name to your grid wrapper */}
                    <div
                      className="custom-service-grid"
                      style={{
                        display: "grid",
                        gridTemplateColumns:
                          "repeat(auto-fill, minmax(400px, 1fr))",
                        gap: "20px",
                        alignItems: "stretch",
                      }}
                    >
                      {services.map((service) => (
                        <LegacyCard key={service.id}>
                          <div
                            style={{
                              padding: "20px",
                              display: "flex",
                              flexDirection: "column",
                              flexGrow: 1, // Forces this inner div to push the buttons down
                            }}
                          >
                            {/* Service Header */}
                            <div
                              style={{
                                display: "flex",
                                justifyContent: "space-between",
                                alignItems: "flex-start",
                                marginBottom: "16px",
                                minHeight: "70px",
                              }}
                            >
                              <div>
                                <Text variant="headingMd" as="h3">
                                  {service.name}
                                </Text>
                                <Text variant="bodyMd" as="p" color="subdued">
                                  {service.description}
                                </Text>
                              </div>
                              {getStatusBadge(service.status)}
                            </div>

                            {/* Service Details */}
                            <div style={{ marginBottom: "16px" }}>
                              <div
                                style={{
                                  display: "grid",
                                  gridTemplateColumns: "1fr 1fr",
                                  gap: "12px",
                                  marginBottom: "12px",
                                }}
                              >
                                <div>
                                  <Text variant="bodySm" as="p" color="subdued">
                                    Duration
                                  </Text>
                                  <Text variant="bodyMd" as="p">
                                    {service.duration} minutes
                                  </Text>
                                </div>
                                <div>
                                  <Text variant="bodySm" as="p" color="subdued">
                                    Price
                                  </Text>
                                  <Text variant="bodyMd" as="p">
                                    ${service.price?.toFixed(2)}
                                  </Text>
                                </div>
                                <div>
                                  <Text variant="bodySm" as="p" color="subdued">
                                    Max Participants
                                  </Text>
                                  <Text variant="bodyMd" as="p">
                                    {service.maxParticipants}
                                  </Text>
                                </div>
                                <div>
                                  <Text variant="bodySm" as="p" color="subdued">
                                    Buffer Time
                                  </Text>
                                  <Text variant="bodyMd" as="p">
                                    {service.bufferTime} min
                                  </Text>
                                </div>
                              </div>
                            </div>

                            <Divider />

                            {/* Performance Metrics */}
                            <div style={{ margin: "16px 0" }}>
                              <Text
                                variant="headingSm"
                                as="h4"
                                style={{ marginBottom: "12px" }}
                              >
                                Performance Metrics
                              </Text>
                              <div
                                style={{
                                  display: "grid",
                                  gridTemplateColumns: "1fr 1fr 1fr",
                                  gap: "12px",
                                  textAlign: "center",
                                }}
                              >
                                <div
                                  style={{
                                    padding: "12px",
                                    backgroundColor: "#f6f6f7",
                                    borderRadius: "8px",
                                  }}
                                >
                                  <Text
                                    variant="headingMd"
                                    as="p"
                                    color="success"
                                  >
                                    ${(service.totalRevenue || 0).toFixed(2)}
                                  </Text>
                                  <Text variant="bodySm" as="p" color="subdued">
                                    Total Revenue
                                  </Text>
                                </div>
                                <div
                                  style={{
                                    padding: "12px",
                                    backgroundColor: "#f6f6f7",
                                    borderRadius: "8px",
                                    cursor:
                                      (service.totalBookings || 0) > 0
                                        ? "pointer"
                                        : "default",
                                  }}
                                  onClick={() =>
                                    (service.totalBookings || 0) > 0 &&
                                    handleViewServiceDetails(service)
                                  }
                                >
                                  <Text
                                    variant="headingMd"
                                    as="p"
                                    color={
                                      (service.totalBookings || 0) > 0
                                        ? "primary"
                                        : "subdued"
                                    }
                                  >
                                    {service.totalBookings || 0}
                                  </Text>
                                  <Text variant="bodySm" as="p" color="subdued">
                                    {(service.totalBookings || 0) > 0
                                      ? "Total Bookings (Click)"
                                      : "Total Bookings"}
                                  </Text>
                                </div>
                                <div
                                  style={{
                                    padding: "12px",
                                    backgroundColor: "#f6f6f7",
                                    borderRadius: "8px",
                                    cursor:
                                      (service.pendingBookings || 0) > 0
                                        ? "pointer"
                                        : "default",
                                  }}
                                  onClick={() =>
                                    (service.pendingBookings || 0) > 0 &&
                                    handleViewPendingBookings(service)
                                  }
                                >
                                  <Text
                                    variant="headingMd"
                                    as="p"
                                    color={
                                      (service.pendingBookings || 0) > 0
                                        ? "warning"
                                        : "subdued"
                                    }
                                  >
                                    {service.pendingBookings || 0}
                                  </Text>
                                  <Text variant="bodySm" as="p" color="subdued">
                                    {(service.pendingBookings || 0) > 0
                                      ? "Pending (Click)"
                                      : "Pending Requests"}
                                  </Text>
                                </div>
                              </div>
                            </div>

                            <Divider />

                            {/* Available Days - Fixed Container */}
                            <div
                              style={{
                                marginTop: "16px",
                                height: "220px", // Strict height lock
                                overflowY: "auto",
                                paddingRight: "8px",
                              }}
                            >
                              <Text
                                variant="headingSm"
                                as="h4"
                                style={{ marginBottom: "12px" }}
                              >
                                Available Days
                              </Text>
                              <div
                                style={{
                                  display: "flex",
                                  flexDirection: "column",
                                  gap: "8px",
                                }}
                              >
                                {service.availability &&
                                Object.values(service.availability).some(
                                  (d) => d.enabled,
                                ) ? (
                                  Object.entries(service.availability)
                                    .filter(([day, data]) => data.enabled)
                                    .map(([day, data]) => (
                                      <div
                                        key={day}
                                        style={{
                                          display: "flex",
                                          justifyContent: "space-between",
                                          alignItems: "center",
                                          padding: "12px",
                                          border: "1px solid #e1e3e5",
                                          borderRadius: "8px",
                                          cursor: "pointer",
                                          backgroundColor: "#fff",
                                        }}
                                        onClick={() =>
                                          handleViewSlots(day, data.slots)
                                        }
                                      >
                                        <div>
                                          <Text
                                            variant="bodyMd"
                                            as="p"
                                            fontWeight="semibold"
                                          >
                                            {day.charAt(0).toUpperCase() +
                                              day.slice(1)}
                                          </Text>
                                          <Text
                                            variant="bodySm"
                                            as="p"
                                            color="subdued"
                                          >
                                            {data.dailyStartTime} -{" "}
                                            {data.dailyEndTime}
                                          </Text>
                                        </div>
                                        <div
                                          style={{
                                            display: "flex",
                                            alignItems: "center",
                                            gap: "8px",
                                          }}
                                        >
                                          <Badge status="success">
                                            {data.slots?.length || 0} available
                                          </Badge>
                                          <Icon
                                            source={ChevronRightIcon}
                                            color="subdued"
                                          />
                                        </div>
                                      </div>
                                    ))
                                ) : (
                                  <Text
                                    variant="bodyMd"
                                    as="p"
                                    color="subdued"
                                    style={{
                                      textAlign: "center",
                                      padding: "20px 0",
                                    }}
                                  >
                                    No availability configured.
                                  </Text>
                                )}
                              </div>
                            </div>

                            {/* Action Buttons - Locked to bottom */}
                            <div
                              style={{ marginTop: "auto", paddingTop: "16px" }}
                            >
                              <ButtonGroup>
                                <Button
                                  onClick={() =>
                                    handleViewServiceDetails(service)
                                  }
                                  icon={ViewIcon}
                                >
                                  View Details
                                </Button>
                                <Button
                                  onClick={() => handleEditService(service)}
                                  icon={EditIcon}
                                >
                                  Edit
                                </Button>
                                <Button
                                  tone="critical"
                                  onClick={() =>
                                    handleDeleteService(service.id)
                                  }
                                  icon={DeleteIcon}
                                >
                                  Delete
                                </Button>
                              </ButtonGroup>
                            </div>
                          </div>
                        </LegacyCard>
                      ))}
                    </div>

                    {/* Action Buttons - Locked to bottom */}
                    <div style={{ marginTop: "auto", paddingTop: "16px" }}>
                      <ButtonGroup>
                        <Button
                          onClick={() => handleViewServiceDetails(service)}
                          icon={ViewIcon}
                        >
                          View Details
                        </Button>
                        <Button
                          onClick={() => handleEditService(service)}
                          icon={EditIcon}
                        >
                          Edit
                        </Button>
                        <Button
                          tone="critical"
                          onClick={() => handleDeleteService(service.id)}
                          icon={DeleteIcon}
                        >
                          Delete
                        </Button>
                      </ButtonGroup>
                    </div>
                  </div>
                </LegacyCard>
              ))}
            </div>
          )}
        </div>
      </Layout.Section>
    </Layout>
  );

  const renderBookings = () => {
    const bookingRows = bookings.map((booking) => [
      booking.customerName || booking.userId || "N/A",
      booking.customerEmail || "N/A",
      booking.serviceName || "N/A",
      `${booking.date || "N/A"} at ${booking.time || "N/A"}`,
      booking.duration || "N/A",
      booking.price || "N/A",
      getStatusBadge(booking.status),
      <ButtonGroup key={booking.id}>
        <Button size="slim" onClick={() => handleViewBookingDetails(booking)}>
          View Details
        </Button>
        {booking.status === "pending" && (
          <>
            <Button
              size="slim"
              variant="primary"
              onClick={() => handleBookingAction(booking.id, "confirmed")}
            >
              Accept
            </Button>
            <Button
              size="slim"
              tone="critical"
              onClick={() => handleBookingAction(booking.id, "rejected")}
            >
              Reject
            </Button>
          </>
        )}
        {booking.status === "confirmed" && (
          <Button
            size="slim"
            tone="critical"
            onClick={() => handleBookingAction(booking.id, "cancelled")}
          >
            Cancel
          </Button>
        )}
      </ButtonGroup>,
    ]);

    return (
      <Layout>
        <Layout.Section>
          <LegacyCard>
            <div style={{ padding: "20px" }}>
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  marginBottom: "20px",
                }}
              >
                <Text variant="headingMd" as="h2">
                  Bookings Management
                </Text>
                <ButtonGroup>
                  <Button>Export</Button>
                  <Button variant="primary">Manual Booking</Button>
                </ButtonGroup>
              </div>
              {bookings.length > 0 ? (
                <DataTable
                  columnContentTypes={[
                    "text",
                    "text",
                    "text",
                    "text",
                    "text",
                    "text",
                    "text",
                    "text",
                  ]}
                  headings={[
                    "Customer",
                    "Email",
                    "Service",
                    "Date & Time",
                    "Duration",
                    "Price",
                    "Status",
                    "Actions",
                  ]}
                  rows={bookingRows}
                />
              ) : (
                <div style={{ textAlign: "center", padding: "40px" }}>
                  <Text variant="headingMd" as="h3" color="subdued">
                    No Bookings Yet
                  </Text>
                  <Text
                    variant="bodyMd"
                    as="p"
                    color="subdued"
                    style={{ marginTop: "8px" }}
                  >
                    Bookings will appear here once customers start booking your
                    services
                  </Text>
                </div>
              )}
            </div>
          </LegacyCard>
        </Layout.Section>
      </Layout>
    );
  };

  const renderCalendar = () => (
    <Layout>
      <Layout.Section>
        <LegacyCard>
          <div
            style={{ padding: "20px", textAlign: "center", minHeight: "400px" }}
          >
            <Text variant="headingMd" as="h2">
              Calendar View
            </Text>
            <div style={{ marginTop: "40px" }}>
              <Icon source={CalendarIcon} tone="base" />
              <Text variant="bodyMd" as="p" color="subdued">
                Calendar integration coming soon...
              </Text>
            </div>
          </div>
        </LegacyCard>
      </Layout.Section>
    </Layout>
  );

  const renderSettings = () => (
    <Layout>
      <Layout.Section>
        <LegacyCard>
          <div style={{ padding: "20px" }}>
            <Text variant="headingMd" as="h3">
              Store Information
            </Text>
            <div style={{ marginTop: "16px" }}>
              <Text variant="bodyMd" as="p">
                <strong>Store ID:</strong> {storeInfo.storeid}
              </Text>
              <Text variant="bodyMd" as="p">
                <strong>Store Name:</strong> {storeInfo.storename}
              </Text>
            </div>
          </div>
        </LegacyCard>
      </Layout.Section>
    </Layout>
  );

  const renderContent = () => {
    if (loading) {
      return (
        <Layout>
          <Layout.Section>
            <LegacyCard>
              <div style={{ padding: "40px", textAlign: "center" }}>
                <Text variant="headingMd" as="h3">
                  Loading...
                </Text>
              </div>
            </LegacyCard>
          </Layout.Section>
        </Layout>
      );
    }

    switch (activeTab) {
      case 0:
        return renderDashboard();
      case 1:
        return renderServices();
      case 2:
        return renderBookings();
      case 3:
        return renderCalendar();
      case 4:
        return renderSettings();
      default:
        return renderDashboard();
    }
  };

  // Modals
  const serviceModal = (
    <Modal
      open={showServiceModal}
      onClose={() => {
        setShowServiceModal(false);
        resetServiceForm();
      }}
      title={editingService ? "Edit Service" : "Create New Service"}
      primaryAction={{
        content: editingService ? "Update Service" : "Create Service",
        onAction: handleServiceSubmit,
      }}
      secondaryActions={[
        {
          content: "Cancel",
          onAction: () => {
            setShowServiceModal(false);
            resetServiceForm();
          },
        },
      ]}
    >
      <Modal.Section>
        <FormLayout>
          <TextField
            label="Service Name"
            value={serviceName}
            onChange={setServiceName}
            placeholder="e.g., Hair Cut & Styling"
          />
          <TextField
            label="Description"
            value={serviceDescription}
            onChange={setServiceDescription}
            multiline={3}
            placeholder="Brief description of your service"
          />
          <FormLayout.Group>
            <TextField
              label="Duration (minutes)"
              type="number"
              value={serviceDuration}
              onChange={setServiceDuration}
            />
            <TextField
              label="Price ($)"
              type="number"
              value={servicePrice}
              onChange={setServicePrice}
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
            value={paymentType}
            onChange={setPaymentType}
          />
          {paymentType === "deposit" && (
            <TextField
              label="Deposit Percentage"
              type="number"
              value={depositPercentage}
              onChange={setDepositPercentage}
              suffix="%"
            />
          )}
          <FormLayout.Group>
            <TextField
              label="Buffer Time (minutes)"
              type="number"
              value={bufferTime}
              onChange={setBufferTime}
              helpText="Time between bookings"
            />
            <TextField
              label="Max Participants"
              type="number"
              value={maxParticipants}
              onChange={setMaxParticipants}
            />
          </FormLayout.Group>
          <Checkbox
            label="Allow Overbooking"
            checked={allowOverbooking}
            onChange={setAllowOverbooking}
            helpText="Allow bookings even when at capacity"
          />
          <Divider />
          <Text variant="headingMd" as="h3">
            Availability Schedule
          </Text>
          {Object.entries(availability).map(([day, schedule]) => (
            <div key={day} style={{ marginBottom: "16px" }}>
              <FormLayout.Group>
                <Checkbox
                  label={day.charAt(0).toUpperCase() + day.slice(1)}
                  checked={schedule.enabled}
                  onChange={(checked) =>
                    updateAvailability(day, "enabled", checked)
                  }
                />
                {schedule.enabled && (
                  <>
                    <TextField
                      label="Start Time"
                      type="time"
                      value={schedule.dailyStartTime}
                      onChange={(value) =>
                        updateAvailability(day, "dailyStartTime", value)
                      }
                    />
                    <TextField
                      label="End Time"
                      type="time"
                      value={schedule.dailyEndTime}
                      onChange={(value) =>
                        updateAvailability(day, "dailyEndTime", value)
                      }
                    />
                  </>
                )}
              </FormLayout.Group>
            </div>
          ))}
        </FormLayout>
      </Modal.Section>
    </Modal>
  );

  const upgradeRequiredModal = (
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
          You have reached the limit of 3 services on the Free plan. To create
          more services and unlock premium features, please upgrade to the Pro
          plan.
        </Text>
      </Modal.Section>
    </Modal>
  );

  const slotsModal = selectedDaySlots && (
    <Portal>
      <Modal
        open={showSlotsModal}
        onClose={() => setShowSlotsModal(false)}
        title={`Available Slots for ${selectedDaySlots.dayName.charAt(0).toUpperCase() + selectedDaySlots.dayName.slice(1)}`}
        primaryAction={{
          content: "Close",
          onAction: () => setShowSlotsModal(false),
        }}
      >
        <Modal.Section>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fill, minmax(200px, 1fr))",
              gap: "12px",
            }}
          >
            {selectedDaySlots.slots.length > 0 ? (
              selectedDaySlots.slots.map((slot, idx) => (
                <div
                  key={idx}
                  style={{
                    padding: "12px",
                    border: "1px solid #e1e3e5",
                    borderRadius: "8px",
                    backgroundColor: "#f9f9f9",
                    textAlign: "center",
                  }}
                >
                  <Text variant="bodyMd" as="p" fontWeight="semibold">
                    {slot.start} - {slot.end}
                  </Text>
                </div>
              ))
            ) : (
              <Text variant="bodyMd" as="p" color="subdued">
                No slots available for this day.
              </Text>
            )}
          </div>
        </Modal.Section>
      </Modal>
    </Portal>
  );

  const PendingBookingsModal = ({
    show,
    onClose,
    service,
    onConfirmBooking,
    onRejectBooking,
  }) => {
    if (!service) return null;

    return (
      <Modal
        open={show}
        onClose={onClose}
        title={`Pending Bookings - ${service.name}`}
        primaryAction={{ content: "Close", onAction: onClose }}
        large
      >
        <Modal.Section>
          <div style={{ marginBottom: "24px" }}>
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(1, 1fr)",
                gap: "16px",
                padding: "16px",
                backgroundColor: "#fff7e6",
                borderRadius: "8px",
              }}
            >
              <div style={{ textAlign: "center" }}>
                <Text variant="headingLg" as="p" color="warning">
                  {service.pendingBookings || 0}
                </Text>
                <Text variant="bodySm" as="p" color="subdued">
                  Pending Requests
                </Text>
              </div>
            </div>
          </div>
          <div style={{ marginBottom: "16px" }}>
            <Text variant="headingMd" as="h4">
              Pending Requests ({service.pendingBookingsList?.length || 0})
            </Text>
          </div>
          {service.pendingBookingsList &&
          service.pendingBookingsList.length > 0 ? (
            <div style={{ maxHeight: "400px", overflowY: "auto" }}>
              {service.pendingBookingsList.map((booking) => (
                <div
                  key={booking.id}
                  style={{
                    border: "1px solid #ffd666",
                    borderRadius: "8px",
                    padding: "16px",
                    marginBottom: "12px",
                    backgroundColor: "#fffbf0",
                  }}
                >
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
                      <Text variant="bodySm" as="p" color="subdued">
                        User ID: {booking.userId}
                      </Text>
                    </div>
                    <Badge status="warning">Pending</Badge>
                  </div>
                  <div
                    style={{
                      display: "grid",
                      gridTemplateColumns: "repeat(2, 1fr)",
                      gap: "12px",
                      marginTop: "12px",
                      marginBottom: "16px",
                    }}
                  >
                    <div>
                      <Text variant="bodySm" as="p" color="subdued">
                        Booking Date
                      </Text>
                      <Text variant="bodyMd" as="p">
                        {new Date(booking.bookingDate).toLocaleDateString(
                          "en-US",
                          {
                            weekday: "short",
                            year: "numeric",
                            month: "short",
                            day: "numeric",
                          },
                        )}
                      </Text>
                    </div>
                    <div>
                      <Text variant="bodySm" as="p" color="subdued">
                        Available Day
                      </Text>
                      <Text variant="bodyMd" as="p">
                        {booking.availability?.day}
                      </Text>
                    </div>
                    <div>
                      <Text variant="bodySm" as="p" color="subdued">
                        Time Slot
                      </Text>
                      <Text variant="bodyMd" as="p" fontWeight="semibold">
                        {booking.slot?.startTime?.slice(0, 5)} -{" "}
                        {booking.slot?.endTime?.slice(0, 5)}
                      </Text>
                    </div>
                    <div>
                      <Text variant="bodySm" as="p" color="subdued">
                        Service Date
                      </Text>
                      <Text variant="bodyMd" as="p">
                        {new Date(
                          booking.availability?.date,
                        ).toLocaleDateString("en-US", {
                          month: "short",
                          day: "numeric",
                          year: "numeric",
                        })}
                      </Text>
                    </div>
                  </div>
                  <div
                    style={{
                      display: "flex",
                      gap: "12px",
                      justifyContent: "flex-end",
                      marginTop: "16px",
                    }}
                  >
                    <Button
                      onClick={() => onRejectBooking(booking.id, service.id)}
                      tone="critical"
                    >
                      Reject
                    </Button>
                    <Button
                      onClick={() => onConfirmBooking(booking.id, service.id)}
                      variant="primary"
                    >
                      Confirm
                    </Button>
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
                {(service.pendingBookings || 0) > 0
                  ? `${service.pendingBookings} pending bookings found, but detailed list is not available.`
                  : "No pending bookings found for this service."}
              </Text>
            </div>
          )}
        </Modal.Section>
      </Modal>
    );
  };

  const pendingBookingsModal = (
    <PendingBookingsModal
      show={showPendingBookingsModal}
      onClose={() => setShowPendingBookingsModal(false)}
      service={selectedServicePendingBookings}
      onConfirmBooking={handleBookingAction}
      onRejectBooking={handleBookingAction}
    />
  );

  const toastMarkup = showToast ? (
    <Toast content={toastMessage} onDismiss={() => setShowToast(false)} />
  ) : null;

  const handleAcknowledgeNotification = useCallback((id) => {
    setNotifications((prev) =>
      prev.filter((notification) => notification.id !== id),
    );
  }, []);

  const handleClearAllNotifications = useCallback(() => {
    setNotifications([]);
    setShowNotificationsPopover(false);
  }, []);

  const activator = (
    <Button
      onClick={() => setShowNotificationsPopover(!showNotificationsPopover)}
      icon={NotificationIcon}
      accessibilityLabel="Notifications"
      badge={notifications.length > 0 ? notifications.length : undefined}
    />
  );

  const notificationContent = (
    <LegacyCard>
      <LegacyCard.Section>
        <Text variant="headingMd" as="h3">
          Notifications ({notifications.length})
        </Text>
      </LegacyCard.Section>
      <LegacyCard.Section>
        {notifications.length > 0 ? (
          notifications.map((notification) => (
            <div
              key={notification.id}
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                padding: "8px 0",
                borderBottom: "1px solid #e1e3e5",
              }}
            >
              <div>
                <Text variant="bodyMd" as="p">
                  {notification.message}
                </Text>
                <Text variant="bodySm" as="p" color="subdued">
                  {notification.timestamp}
                </Text>
              </div>
              <Button
                size="slim"
                onClick={() => handleAcknowledgeNotification(notification.id)}
              >
                Acknowledge
              </Button>
            </div>
          ))
        ) : (
          <Text variant="bodyMd" as="p" color="subdued">
            No new notifications.
          </Text>
        )}
      </LegacyCard.Section>
      {notifications.length > 0 && (
        <LegacyCard.Section>
          <Button fullWidth onClick={handleClearAllNotifications}>
            Clear All
          </Button>
        </LegacyCard.Section>
      )}
    </LegacyCard>
  );

  return (
    <Frame>
      <Page
        title="Service Booking Manager"
        tabs={tabs}
        onTabChange={setActiveTab}
        secondaryActions={
          <Popover
            active={showNotificationsPopover}
            activator={activator}
            onClose={() => setShowNotificationsPopover(false)}
            ariaHaspopup={false}
            sectioned
          >
            {notificationContent}
          </Popover>
        }
      >
        {pendingBookingsModal}
        {renderContent()}
        {upgradeRequiredModal}
        {serviceModal}
        {slotsModal}
        {toastMarkup}
      </Page>
    </Frame>
  );
}
