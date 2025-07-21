"use client"

import { useState, useEffect, useCallback } from "react"
import {
  Page,
  Layout,
  Card,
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
  Stack,
  List,
  Icon, // Import Icon component
  DataTable,
  Portal, // Import the Portal component
} from "@shopify/polaris"
import {
  PlusIcon,
  EditIcon,
  DeleteIcon,
  ViewIcon,
  ChevronRightIcon,
  CalendarIcon,
  NotificationIcon,
} from "@shopify/polaris-icons"

// Helper to convert "HH:MM" to minutes from midnight
const timeToMinutes = (timeString) => {
  if (!timeString) return 0
  const [hours, minutes] = timeString.split(":").map(Number)
  return hours * 60 + minutes
}

// Helper to convert minutes from midnight to "HH:MM"
const minutesToTime = (totalMinutes) => {
  const hours = Math.floor(totalMinutes / 60)
  const minutes = totalMinutes % 60
  return `${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}`
}

// Enhanced dummy data with revenue tracking and detailed availability slots
const dummyServices = [
  {
    id: "1",
    name: "Hair Cut & Styling",
    description: "Professional hair cutting and styling service",
    duration: 60,
    price: 75.0,
    paymentType: "full",
    bufferTime: 15,
    maxParticipants: 1,
    allowOverbooking: false,
    status: "active",
    totalBookings: 45,
    totalRevenue: 3375.0,
    pendingBookings: 3,
    confirmedBookings: 42,
    availability: {
      monday: {
        enabled: true,
        dailyStartTime: "09:00",
        dailyEndTime: "17:00",
        slots: [
          { start: "09:00", end: "10:00" },
          { start: "10:15", end: "11:15" },
          { start: "11:30", end: "12:30" },
          { start: "12:45", end: "13:45" },
          { start: "14:00", end: "15:00" },
          { start: "15:15", end: "16:15" },
        ],
      },
      tuesday: {
        enabled: true,
        dailyStartTime: "09:00",
        dailyEndTime: "17:00",
        slots: [
          { start: "09:00", end: "10:00" },
          { start: "10:15", end: "11:15" },
          { start: "11:30", end: "12:30" },
          { start: "12:45", end: "13:45" },
          { start: "14:00", end: "15:00" },
          { start: "15:15", end: "16:15" },
        ],
      },
      wednesday: {
        enabled: true,
        dailyStartTime: "09:00",
        dailyEndTime: "17:00",
        slots: [
          { start: "09:00", end: "10:00" },
          { start: "10:15", end: "11:15" },
          { start: "11:30", end: "12:30" },
          { start: "12:45", end: "13:45" },
          { start: "14:00", end: "15:00" },
          { start: "15:15", end: "16:15" },
        ],
      },
      thursday: {
        enabled: true,
        dailyStartTime: "09:00",
        dailyEndTime: "17:00",
        slots: [
          { start: "09:00", end: "10:00" },
          { start: "10:15", end: "11:15" },
          { start: "11:30", end: "12:30" },
          { start: "12:45", end: "13:45" },
          { start: "14:00", end: "15:00" },
          { start: "15:15", end: "16:15" },
        ],
      },
      friday: {
        enabled: true,
        dailyStartTime: "09:00",
        dailyEndTime: "17:00",
        slots: [
          { start: "09:00", end: "10:00" },
          { start: "10:15", end: "11:15" },
          { start: "11:30", end: "12:30" },
          { start: "12:45", end: "13:45" },
          { start: "14:00", end: "15:00" },
          { start: "15:15", end: "16:15" },
        ],
      },
      saturday: {
        enabled: true,
        dailyStartTime: "10:00",
        dailyEndTime: "16:00",
        slots: [
          { start: "10:00", end: "11:00" },
          { start: "11:15", end: "12:15" },
          { start: "12:30", end: "13:30" },
          { start: "13:45", end: "14:45" },
          { start: "15:00", end: "16:00" },
        ],
      },
      sunday: { enabled: false, dailyStartTime: "", dailyEndTime: "", slots: [] },
    },
  },
  {
    id: "2",
    name: "Personal Training Session",
    description: "One-on-one fitness training",
    duration: 45,
    price: 120.0,
    paymentType: "deposit",
    depositPercentage: 50,
    bufferTime: 10,
    maxParticipants: 1,
    allowOverbooking: false,
    status: "active",
    totalBookings: 28,
    totalRevenue: 3360.0,
    pendingBookings: 2,
    confirmedBookings: 26,
    availability: {
      monday: {
        enabled: true,
        dailyStartTime: "06:00",
        dailyEndTime: "20:00",
        slots: [
          { start: "06:00", end: "06:45" },
          { start: "06:55", end: "07:40" },
          { start: "07:50", end: "08:35" },
          { start: "08:45", end: "09:30" },
          { start: "09:40", end: "10:25" },
          { start: "10:35", end: "11:20" },
          { start: "11:30", end: "12:15" },
          { start: "12:25", end: "13:10" },
          { start: "13:20", end: "14:05" },
          { start: "14:15", end: "15:00" },
          { start: "15:10", end: "15:55" },
          { start: "16:05", end: "16:50" },
          { start: "17:00", end: "17:45" },
          { start: "17:55", end: "18:40" },
          { start: "18:50", end: "19:35" },
        ],
      },
      tuesday: {
        enabled: true,
        dailyStartTime: "06:00",
        dailyEndTime: "20:00",
        slots: [
          { start: "06:00", end: "06:45" },
          { start: "06:55", end: "07:40" },
          { start: "07:50", end: "08:35" },
          { start: "08:45", end: "09:30" },
          { start: "09:40", end: "10:25" },
          { start: "10:35", end: "11:20" },
          { start: "11:30", end: "12:15" },
          { start: "12:25", end: "13:10" },
          { start: "13:20", end: "14:05" },
          { start: "14:15", end: "15:00" },
          { start: "15:10", end: "15:55" },
          { start: "16:05", end: "16:50" },
          { start: "17:00", end: "17:45" },
          { start: "17:55", end: "18:40" },
          { start: "18:50", end: "19:35" },
        ],
      },
      wednesday: {
        enabled: true,
        dailyStartTime: "06:00",
        dailyEndTime: "20:00",
        slots: [
          { start: "06:00", end: "06:45" },
          { start: "06:55", end: "07:40" },
          { start: "07:50", end: "08:35" },
          { start: "08:45", end: "09:30" },
          { start: "09:40", end: "10:25" },
          { start: "10:35", end: "11:20" },
          { start: "11:30", end: "12:15" },
          { start: "12:25", end: "13:10" },
          { start: "13:20", end: "14:05" },
          { start: "14:15", end: "15:00" },
          { start: "15:10", end: "15:55" },
          { start: "16:05", end: "16:50" },
          { start: "17:00", end: "17:45" },
          { start: "17:55", end: "18:40" },
          { start: "18:50", end: "19:35" },
        ],
      },
      thursday: {
        enabled: true,
        dailyStartTime: "06:00",
        dailyEndTime: "20:00",
        slots: [
          { start: "06:00", end: "06:45" },
          { start: "06:55", end: "07:40" },
          { start: "07:50", end: "08:35" },
          { start: "08:45", end: "09:30" },
          { start: "09:40", end: "10:25" },
          { start: "10:35", end: "11:20" },
          { start: "11:30", end: "12:15" },
          { start: "12:25", end: "13:10" },
          { start: "13:20", end: "14:05" },
          { start: "14:15", end: "15:00" },
          { start: "15:10", end: "15:55" },
          { start: "16:05", end: "16:50" },
          { start: "17:00", end: "17:45" },
          { start: "17:55", end: "18:40" },
          { start: "18:50", end: "19:35" },
        ],
      },
      friday: {
        enabled: true,
        dailyStartTime: "06:00",
        dailyEndTime: "20:00",
        slots: [
          { start: "06:00", end: "06:45" },
          { start: "06:55", end: "07:40" },
          { start: "07:50", end: "08:35" },
          { start: "08:45", end: "09:30" },
          { start: "09:40", end: "10:25" },
          { start: "10:35", end: "11:20" },
          { start: "11:30", end: "12:15" },
          { start: "12:25", end: "13:10" },
          { start: "13:20", end: "14:05" },
          { start: "14:15", end: "15:00" },
          { start: "15:10", end: "15:55" },
          { start: "16:05", end: "16:50" },
          { start: "17:00", end: "17:45" },
          { start: "17:55", end: "18:40" },
          { start: "18:50", end: "19:35" },
        ],
      },
      saturday: {
        enabled: true,
        dailyStartTime: "08:00",
        dailyEndTime: "18:00",
        slots: [
          { start: "08:00", end: "08:45" },
          { start: "08:55", end: "09:40" },
          { start: "09:50", end: "10:35" },
          { start: "10:45", end: "11:30" },
          { start: "11:40", end: "12:25" },
          { start: "12:35", end: "13:20" },
          { start: "13:30", end: "14:15" },
          { start: "14:25", end: "15:10" },
          { start: "15:20", end: "16:05" },
          { start: "16:15", end: "17:00" },
          { start: "17:10", end: "17:55" },
        ],
      },
      sunday: {
        enabled: true,
        dailyStartTime: "08:00",
        dailyEndTime: "18:00",
        slots: [
          { start: "08:00", end: "08:45" },
          { start: "08:55", end: "09:40" },
          { start: "09:50", end: "10:35" },
          { start: "10:45", end: "11:30" },
          { start: "11:40", end: "12:25" },
          { start: "12:35", end: "13:20" },
          { start: "13:30", end: "14:15" },
          { start: "14:25", end: "15:10" },
          { start: "15:20", end: "16:05" },
          { start: "16:15", end: "17:00" },
          { start: "17:10", end: "17:55" },
        ],
      },
    },
  },
  {
    id: "3",
    name: "Group Yoga Class",
    description: "Relaxing group yoga session",
    duration: 90,
    price: 25.0,
    paymentType: "full",
    bufferTime: 5,
    maxParticipants: 15,
    allowOverbooking: true,
    status: "active",
    totalBookings: 120,
    totalRevenue: 3000.0,
    pendingBookings: 5,
    confirmedBookings: 115,
    availability: {
      monday: {
        enabled: true,
        dailyStartTime: "18:00",
        dailyEndTime: "20:00",
        slots: [{ start: "18:00", end: "19:30" }],
      },
      tuesday: { enabled: false, dailyStartTime: "", dailyEndTime: "", slots: [] },
      wednesday: {
        enabled: true,
        dailyStartTime: "18:00",
        dailyEndTime: "20:00",
        slots: [{ start: "18:00", end: "19:30" }],
      },
      thursday: { enabled: false, dailyStartTime: "", dailyEndTime: "", slots: [] },
      friday: {
        enabled: true,
        dailyStartTime: "18:00",
        dailyEndTime: "20:00",
        slots: [{ start: "18:00", end: "19:30" }],
      },
      saturday: {
        enabled: true,
        dailyStartTime: "09:00",
        dailyEndTime: "11:00",
        slots: [{ start: "09:00", end: "10:30" }],
      },
      sunday: {
        enabled: true,
        dailyStartTime: "09:00",
        dailyEndTime: "11:00",
        slots: [{ start: "09:00", end: "10:30" }],
      },
    },
  },
]

// Enhanced bookings with more detailed status management
const dummyBookings = [
  {
    id: "1",
    customerName: "Sarah Johnson",
    customerEmail: "sarah@example.com",
    serviceName: "Hair Cut & Styling",
    serviceId: "1",
    date: "2024-01-15",
    time: "10:00 AM",
    duration: "60 min",
    price: "$75.00",
    status: "confirmed",
    paymentStatus: "paid",
    bookingDate: "2024-01-10",
    notes: "Regular customer, prefers layered cut",
  },
  {
    id: "2",
    customerName: "Mike Chen",
    customerEmail: "mike@example.com",
    serviceName: "Personal Training Session",
    serviceId: "2",
    date: "2024-01-15",
    time: "2:00 PM",
    duration: "45 min",
    price: "$120.00",
    status: "pending",
    paymentStatus: "deposit_paid",
    bookingDate: "2024-01-12",
    notes: "First time client, focus on cardio",
  },
  {
    id: "3",
    customerName: "Emma Wilson",
    customerEmail: "emma@example.com",
    serviceName: "Group Yoga Class",
    serviceId: "3",
    date: "2024-01-16",
    time: "6:00 PM",
    duration: "90 min",
    price: "$25.00",
    status: "pending",
    paymentStatus: "paid",
    bookingDate: "2024-01-13",
    notes: "Beginner level",
  },
  {
    id: "4",
    customerName: "John Smith",
    customerEmail: "john@example.com",
    serviceName: "Hair Cut & Styling",
    serviceId: "1",
    date: "2024-01-17",
    time: "11:00 AM",
    duration: "60 min",
    price: "$75.00",
    status: "pending",
    paymentStatus: "paid",
    bookingDate: "2024-01-14",
    notes: "Wants beard trim as well",
  },
]

export default function HomePage() {
  const [activeTab, setActiveTab] = useState(0)
  const [services, setServices] = useState(dummyServices)
  const [bookings, setBookings] = useState(dummyBookings)
  const [showServiceModal, setShowServiceModal] = useState(false)
  const [showServiceDetailsModal, setShowServiceDetailsModal] = useState(false)
  const [showBookingDetailsModal, setShowBookingDetailsModal] = useState(false)
  const [selectedService, setSelectedService] = useState(null)
  const [selectedBooking, setSelectedBooking] = useState(null)
  const [editingService, setEditingService] = useState(null)
  const [showToast, setShowToast] = useState(false)
  const [toastMessage, setToastMessage] = useState("")
  const [notifications, setNotifications] = useState([]) // State for notifications
  const [showNotificationsPopover, setShowNotificationsPopover] = useState(false) // State for popover visibility
  const [showSlotsModal, setShowSlotsModal] = useState(false) // New state for slots modal visibility
  const [selectedDaySlots, setSelectedDaySlots] = useState(null) // New state for selected day's slots
  const [serviceStatus, setServiceStatus] = useState("active")

  // Service form state
  const [serviceName, setServiceName] = useState("")
  const [serviceDescription, setServiceDescription] = useState("")
  const [serviceDuration, setServiceDuration] = useState("60")
  const [servicePrice, setServicePrice] = useState("")
  const [paymentType, setPaymentType] = useState("full")
  const [depositPercentage, setDepositPercentage] = useState("50")
  const [bufferTime, setBufferTime] = useState("15")
  const [maxParticipants, setMaxParticipants] = useState("1")
  const [allowOverbooking, setAllowOverbooking] = useState(false)
  const [availability, setAvailability] = useState({
    monday: { enabled: true, dailyStartTime: "09:00", dailyEndTime: "17:00", slots: [] },
    tuesday: { enabled: true, dailyStartTime: "09:00", dailyEndTime: "17:00", slots: [] },
    wednesday: { enabled: true, dailyStartTime: "09:00", dailyEndTime: "17:00", slots: [] },
    thursday: { enabled: true, dailyStartTime: "09:00", dailyEndTime: "17:00", slots: [] },
    friday: { enabled: true, dailyStartTime: "09:00", dailyEndTime: "17:00", slots: [] },
    saturday: { enabled: false, dailyStartTime: "", dailyEndTime: "", slots: [] },
    sunday: { enabled: false, dailyStartTime: "", dailyEndTime: "", slots: [] },
  })

  const tabs = [
    { id: "dashboard", content: "Dashboard" },
    { id: "services", content: "Services" },
    { id: "bookings", content: "Bookings" },
    { id: "calendar", content: "Calendar" },
    { id: "settings", content: "Settings" },
  ]

  // Simulate new order notification
  useEffect(() => {
    const interval = setInterval(() => {
      const newBookingId = String(bookings.length + notifications.length + 1) // Ensure unique ID
      const randomService = dummyServices[Math.floor(Math.random() * dummyServices.length)]
      const newBooking = {
        id: newBookingId,
        customerName: `New Customer ${newBookingId}`,
        customerEmail: `new${newBookingId}@example.com`,
        serviceName: randomService.name,
        serviceId: randomService.id,
        date: "2024-01-18",
        time: "09:00 AM",
        duration: "60 min",
        price: "$50.00",
        status: "pending",
        paymentStatus: "pending",
        bookingDate: new Date().toISOString().slice(0, 10),
        notes: "New online booking",
      }
      setBookings((prevBookings) => [...prevBookings, newBooking])
      setNotifications((prevNotifications) => [
        {
          id: newBookingId,
          message: `New booking for ${newBooking.serviceName} from ${newBooking.customerName}`,
          timestamp: new Date().toLocaleString(),
        },
        ...prevNotifications,
      ])
    }, 15000) // Add a new booking every 15 seconds

    return () => clearInterval(interval)
  }, [bookings.length, notifications.length]) // Re-run effect when bookings/notifications length changes to update ID

  const handleServiceSubmit = () => {
    const generatedAvailability = {}
    const serviceDurationMinutes = Number.parseInt(serviceDuration)
    const bufferTimeMinutes = Number.parseInt(bufferTime)

    Object.entries(availability).forEach(([day, schedule]) => {
      if (schedule.enabled && schedule.dailyStartTime && schedule.dailyEndTime) {
        const dayStartMinutes = timeToMinutes(schedule.dailyStartTime)
        const dayEndMinutes = timeToMinutes(schedule.dailyEndTime)
        const newSlots = []
        let currentSlotStartMinutes = dayStartMinutes

        while (currentSlotStartMinutes + serviceDurationMinutes <= dayEndMinutes) {
          const currentSlotEndMinutes = currentSlotStartMinutes + serviceDurationMinutes
          newSlots.push({
            start: minutesToTime(currentSlotStartMinutes),
            end: minutesToTime(currentSlotEndMinutes),
          })
          currentSlotStartMinutes = currentSlotEndMinutes + bufferTimeMinutes
        }
        generatedAvailability[day] = { ...schedule, slots: newSlots }
      } else {
        generatedAvailability[day] = { ...schedule, slots: [] } // Ensure slots array is empty if disabled or times not set
      }
    })

    const serviceData = {
      name: serviceName,
      description: serviceDescription,
      duration: serviceDurationMinutes,
      price: Number.parseFloat(servicePrice),
      paymentType,
      depositPercentage: paymentType === "deposit" ? Number.parseInt(depositPercentage) : undefined,
      bufferTime: bufferTimeMinutes,
      maxParticipants: Number.parseInt(maxParticipants),
      allowOverbooking,
      availability: generatedAvailability, // Use the generated availability with slots
      status: serviceStatus, // Use the new serviceStatus state
    }

    if (editingService) {
      // Update existing service
      setServices(
        services.map((s) =>
          s.id === editingService.id
            ? {
                ...s,
                ...serviceData,
              }
            : s,
        ),
      )
      setToastMessage("Service updated successfully!")
    } else {
      // Create new service
      const newService = {
        id: String(services.length + 1), // Simple ID generation
        ...serviceData,
        totalBookings: 0,
        totalRevenue: 0,
        pendingBookings: 0,
        confirmedBookings: 0,
      }
      setServices([...services, newService])
      setToastMessage("Service created successfully!")
    }

    resetServiceForm()
    setShowServiceModal(false)
    setShowToast(true)
  }

  const resetServiceForm = () => {
    setServiceName("")
    setServiceDescription("")
    setServiceDuration("60")
    setServicePrice("")
    setPaymentType("full")
    setDepositPercentage("50")
    setBufferTime("15")
    setMaxParticipants("1")
    setAllowOverbooking(false)
    setServiceStatus("active") // Reset service status
    setAvailability({
      monday: { enabled: true, dailyStartTime: "09:00", dailyEndTime: "17:00", slots: [] },
      tuesday: { enabled: true, dailyStartTime: "09:00", dailyEndTime: "17:00", slots: [] },
      wednesday: { enabled: true, dailyStartTime: "09:00", dailyEndTime: "17:00", slots: [] },
      thursday: { enabled: true, dailyStartTime: "09:00", dailyEndTime: "17:00", slots: [] },
      friday: { enabled: true, dailyStartTime: "09:00", dailyEndTime: "17:00", slots: [] },
      saturday: { enabled: false, dailyStartTime: "", dailyEndTime: "", slots: [] },
      sunday: { enabled: false, dailyStartTime: "", dailyEndTime: "", slots: [] },
    })
    setEditingService(null)
  }

  const handleEditService = (service) => {
    setEditingService(service)
    setServiceName(service.name)
    setServiceDescription(service.description)
    setServiceDuration(String(service.duration))
    setServicePrice(String(service.price))
    setPaymentType(service.paymentType)
    setDepositPercentage(String(service.depositPercentage || 50))
    setBufferTime(String(service.bufferTime))
    setMaxParticipants(String(service.maxParticipants))
    setAllowOverbooking(service.allowOverbooking)
    setServiceStatus(service.status) // Set service status for editing
    // Load dailyStartTime and dailyEndTime for editing
    const loadedAvailability = {}
    Object.keys(availability).forEach((day) => {
      loadedAvailability[day] = {
        enabled: service.availability?.[day]?.enabled ?? false,
        dailyStartTime: service.availability?.[day]?.dailyStartTime ?? "",
        dailyEndTime: service.availability?.[day]?.dailyEndTime ?? "",
        slots: [], // Slots will be regenerated on submit, so no need to load them
      }
    })
    setAvailability(loadedAvailability)
    setShowServiceModal(true)
  }

  const handleDeleteService = (serviceId) => {
    setServices(services.filter((s) => s.id !== serviceId))
    setToastMessage("Service deleted successfully!")
    setShowToast(true)
  }

  const handleToggleServiceStatus = (serviceId) => {
    setServices(
      services.map((s) => (s.id === serviceId ? { ...s, status: s.status === "active" ? "inactive" : "active" } : s)),
    )
    setToastMessage("Service status updated!")
    setShowToast(true)
  }

  const handleViewServiceDetails = (service) => {
    setSelectedService(service)
    setShowServiceDetailsModal(true)
  }

  const handleBookingAction = (bookingId, action) => {
    setBookings(
      bookings.map((booking) => {
        if (booking.id === bookingId) {
          return { ...booking, status: action }
        }
        return booking
      }),
    )

    // Update service statistics
    const booking = bookings.find((b) => b.id === bookingId)
    if (booking) {
      setServices(
        services.map((service) => {
          if (service.id === booking.serviceId) {
            const updatedService = { ...service }
            if (action === "confirmed") {
              updatedService.pendingBookings = Math.max(0, updatedService.pendingBookings - 1)
              updatedService.confirmedBookings += 1
            } else if (action === "rejected") {
              updatedService.pendingBookings = Math.max(0, updatedService.pendingBookings - 1)
            }
            return updatedService
          }
          return service
        }),
      )
    }

    setToastMessage(`Booking ${action} successfully!`)
    setShowToast(true)
  }

  const handleViewBookingDetails = (booking) => {
    setSelectedBooking(booking)
    setShowBookingDetailsModal(true)
  }

  const updateAvailability = (day, field, value) => {
    setAvailability((prev) => ({
      ...prev,
      [day]: {
        ...prev[day],
        [field]: value,
      },
    }))
  }

  const handleDayClick = (dayName, slots) => {
    setSelectedDaySlots({ dayName, slots })
    setShowSlotsModal(true)
  }

  const getStatusBadge = (status) => {
    const statusMap = {
      confirmed: { status: "success", children: "Confirmed" },
      pending: { status: "warning", children: "Pending" },
      rejected: { status: "critical", children: "Rejected" },
      cancelled: { status: "critical", children: "Cancelled" },
      active: { status: "success", children: "Active" },
      inactive: { status: "critical", children: "Inactive" },
    }
    return <Badge {...statusMap[status]} />
  }

  const renderDashboard = () => (
    <Layout>
      <Layout.Section variant="oneThird">
        <Card>
          <div style={{ padding: "20px", textAlign: "center" }}>
            <Text variant="headingLg" as="h3">
              Total Services
            </Text>
            <Text variant="heading2xl" as="p" color="success">
              {services.length}
            </Text>
          </div>
        </Card>
      </Layout.Section>
      <Layout.Section variant="oneThird">
        <Card>
          <div style={{ padding: "20px", textAlign: "center" }}>
            <Text variant="headingLg" as="h3">
              Pending Bookings
            </Text>
            <Text variant="heading2xl" as="p" color="warning">
              {bookings.filter((b) => b.status === "pending").length}
            </Text>
          </div>
        </Card>
      </Layout.Section>
      <Layout.Section variant="oneThird">
        <Card>
          <div style={{ padding: "20px", textAlign: "center" }}>
            <Text variant="headingLg" as="h3">
              Total Revenue
            </Text>
            <Text variant="heading2xl" as="p" color="success">
              ${services.reduce((sum, service) => sum + service.totalRevenue, 0).toFixed(2)}
            </Text>
          </div>
        </Card>
      </Layout.Section>
      <Layout.Section>
        <Card>
          <div style={{ padding: "20px" }}>
            <Text variant="headingMd" as="h3">
              Recent Bookings
            </Text>
            <div style={{ marginTop: "16px" }}>
              {bookings.slice(0, 5).map((booking) => (
                <div
                  key={booking.id}
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    padding: "12px 0",
                    borderBottom: "1px solid #e1e3e5",
                  }}
                >
                  <div>
                    <Text variant="bodyMd" as="p">
                      {booking.customerName}
                    </Text>
                    <Text variant="bodySm" as="p" color="subdued">
                      {booking.serviceName} - {booking.date} at {booking.time}
                    </Text>
                  </div>
                  <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                    {getStatusBadge(booking.status)}
                    {booking.status === "pending" && (
                      <ButtonGroup>
                        <Button
                          size="slim"
                          variant="primary"
                          onClick={() => handleBookingAction(booking.id, "confirmed")}
                        >
                          Accept
                        </Button>
                        <Button size="slim" tone="critical" onClick={() => handleBookingAction(booking.id, "rejected")}>
                          Reject
                        </Button>
                      </ButtonGroup>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </Card>
      </Layout.Section>
    </Layout>
  )

  const renderServices = () => (
    <Layout>
      <Layout.Section>
        <div style={{ padding: "20px" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "20px" }}>
            <Text variant="headingMd" as="h2">
              Services Management
            </Text>
            <Button variant="primary" onClick={() => setShowServiceModal(true)} icon={PlusIcon}>
              Create Service
            </Button>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(400px, 1fr))", gap: "20px" }}>
            {services.map((service) => (
              <Card key={service.id}>
                <div style={{ padding: "20px" }}>
                  {/* Service Header */}
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "flex-start",
                      marginBottom: "16px",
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
                    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px", marginBottom: "12px" }}>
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
                          ${service.price.toFixed(2)}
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

                  {/* Revenue & Booking Stats */}
                  <div style={{ margin: "16px 0" }}>
                    <Text variant="headingSm" as="h4" style={{ marginBottom: "12px" }}>
                      Performance Metrics
                    </Text>
                    <div
                      style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: "12px", textAlign: "center" }}
                    >
                      <div style={{ padding: "12px", backgroundColor: "#f6f6f7", borderRadius: "8px" }}>
                        <Text variant="headingMd" as="p" color="success">
                          ${service.totalRevenue.toFixed(2)}
                        </Text>
                        <Text variant="bodySm" as="p" color="subdued">
                          Total Revenue
                        </Text>
                      </div>
                      <div style={{ padding: "12px", backgroundColor: "#f6f6f7", borderRadius: "8px" }}>
                        <Text variant="headingMd" as="p">
                          {service.totalBookings}
                        </Text>
                        <Text variant="bodySm" as="p" color="subdued">
                          Total Bookings
                        </Text>
                      </div>
                      <div style={{ padding: "12px", backgroundColor: "#f6f6f7", borderRadius: "8px" }}>
                        <Text variant="headingMd" as="p" color="warning">
                          {service.pendingBookings}
                        </Text>
                        <Text variant="bodySm" as="p" color="subdued">
                          Pending Requests
                        </Text>
                      </div>
                    </div>
                  </div>

                  <Divider />

                  {/* Service Availability */}
                  <div style={{ margin: "16px 0" }}>
                    <Text variant="headingSm" as="h4" style={{ marginBottom: "8px" }}>
                      Availability
                    </Text>
                    <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                      {Object.entries(service.availability || {}).map(([day, schedule]) => {
                        const dayName = day.charAt(0).toUpperCase() + day.slice(1)

                        return (
                          <div key={day} style={{ border: "1px solid #e1e3e5", borderRadius: "4px", padding: "8px" }}>
                            <Button
                              plain
                              fullWidth
                              onClick={() =>
                                schedule.enabled && schedule.slots.length > 0 && handleDayClick(dayName, schedule.slots)
                              }
                              disabled={!schedule.enabled || schedule.slots.length === 0}
                            >
                              <Stack alignment="center" distribution="between">
                                <Text variant="bodyMd" as="p" fontWeight="semibold">
                                  {dayName}
                                </Text>
                                {schedule.enabled && schedule.slots.length > 0 && <Icon source={ChevronRightIcon} />}
                                {!schedule.enabled && (
                                  <Text variant="bodySm" as="p" color="subdued">
                                    Disabled
                                  </Text>
                                )}
                              </Stack>
                            </Button>
                          </div>
                        )
                      })}
                    </div>
                  </div>

                  <Divider />

                  {/* Recent Bookings for this Service */}
                  <div style={{ margin: "16px 0" }}>
                    <Text variant="headingSm" as="h4" style={{ marginBottom: "12px" }}>
                      Recent Booking Requests
                    </Text>
                    <div style={{ maxHeight: "200px", overflowY: "auto" }}>
                      {bookings
                        .filter((booking) => booking.serviceId === service.id)
                        .slice(0, 5)
                        .map((booking) => (
                          <div
                            key={booking.id}
                            style={{
                              display: "flex",
                              justifyContent: "space-between",
                              alignItems: "center",
                              padding: "8px 0",
                              borderBottom: "1px solid #e1e3e5",
                            }}
                          >
                            <div style={{ flex: 1 }}>
                              <Text variant="bodySm" as="p">
                                {booking.customerName}
                              </Text>
                              <Text variant="caption" as="p" color="subdued">
                                {booking.date} at {booking.time}
                              </Text>
                            </div>
                            <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                              {getStatusBadge(booking.status)}
                              {booking.status === "pending" && (
                                <ButtonGroup>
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
                                </ButtonGroup>
                              )}
                            </div>
                          </div>
                        ))}
                      {bookings.filter((booking) => booking.serviceId === service.id).length === 0 && (
                        <Text variant="bodySm" as="p" color="subdued" style={{ textAlign: "center", padding: "20px" }}>
                          No booking requests yet
                        </Text>
                      )}
                    </div>
                  </div>

                  <Divider />

                  {/* Action Buttons */}
                  <div style={{ marginTop: "16px" }}>
                    <ButtonGroup>
                      <Button onClick={() => handleViewServiceDetails(service)} icon={ViewIcon}>
                        View All Bookings
                      </Button>
                      <Button onClick={() => handleEditService(service)} icon={EditIcon}>
                        Edit Service
                      </Button>
                      <Button tone="critical" onClick={() => handleDeleteService(service.id)} icon={DeleteIcon}>
                        Delete
                      </Button>
                    </ButtonGroup>
                  </div>
                </div>
              </Card>
            ))}
          </div>

          {services.length === 0 && (
            <Card>
              <div style={{ padding: "40px", textAlign: "center" }}>
                <Text variant="headingMd" as="h3" color="subdued">
                  No Services Created Yet
                </Text>
                <Text variant="bodyMd" as="p" color="subdued" style={{ marginTop: "8px" }}>
                  Create your first service to start accepting bookings
                </Text>
                <div style={{ marginTop: "16px" }}>
                  <Button variant="primary" onClick={() => setShowServiceModal(true)} icon={PlusIcon}>
                    Create Your First Service
                  </Button>
                </div>
              </div>
            </Card>
          )}
        </div>
      </Layout.Section>
    </Layout>
  )

  const renderBookings = () => {
    const bookingRows = bookings.map((booking) => [
      booking.customerName,
      booking.customerEmail,
      booking.serviceName,
      `${booking.date} at ${booking.time}`,
      booking.duration,
      booking.price,
      getStatusBadge(booking.status),
      <ButtonGroup key={booking.id}>
        <Button size="slim" onClick={() => handleViewBookingDetails(booking)}>
          View Details
        </Button>
        {booking.status === "pending" && (
          <>
            <Button size="slim" variant="primary" onClick={() => handleBookingAction(booking.id, "confirmed")}>
              Accept
            </Button>
            <Button size="slim" tone="critical" onClick={() => handleBookingAction(booking.id, "rejected")}>
              Reject
            </Button>
          </>
        )}
        {booking.status === "confirmed" && (
          <Button size="slim" tone="critical" onClick={() => handleBookingAction(booking.id, "cancelled")}>
            Cancel
          </Button>
        )}
      </ButtonGroup>,
    ])

    return (
      <Layout>
        <Layout.Section>
          <Card>
            <div style={{ padding: "20px" }}>
              <div
                style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "20px" }}
              >
                <Text variant="headingMd" as="h2">
                  Bookings Management
                </Text>
                <ButtonGroup>
                  <Button>Export</Button>
                  <Button variant="primary">Manual Booking</Button>
                </ButtonGroup>
              </div>
              <DataTable
                columnContentTypes={["text", "text", "text", "text", "text", "text", "text", "text"]}
                headings={["Customer", "Email", "Service", "Date & Time", "Duration", "Price", "Status", "Actions"]}
                rows={bookingRows}
              />
            </div>
          </Card>
        </Layout.Section>
      </Layout>
    )
  }

  const renderCalendar = () => (
    <Layout>
      <Layout.Section>
        <Card>
          <div style={{ padding: "20px", textAlign: "center", minHeight: "400px" }}>
            <Text variant="headingMd" as="h2">
              Calendar View
            </Text>
            <div style={{ marginTop: "40px" }}>
              <CalendarIcon />
              <Text variant="bodyMd" as="p" color="subdued">
                Calendar integration coming soon...
              </Text>
            </div>
          </div>
        </Card>
      </Layout.Section>
    </Layout>
  )

  const renderSettings = () => (
    <Layout>
      <Layout.Section variant="oneHalf">
        <Card>
          <div style={{ padding: "20px" }}>
            <Text variant="headingMd" as="h3">
              Business Hours
            </Text>
            <div style={{ marginTop: "16px" }}>
              <Text variant="bodyMd" as="p" color="subdued">
                Configure your default working hours
              </Text>
            </div>
          </div>
        </Card>
      </Layout.Section>
    </Layout>
  )

  const renderContent = () => {
    switch (activeTab) {
      case 0:
        return renderDashboard()
      case 1:
        return renderServices()
      case 2:
        return renderBookings()
      case 3:
        return renderCalendar()
      case 4:
        return renderSettings()
      default:
        return renderDashboard()
    }
  }

  const serviceModal = (
    <Modal
      open={showServiceModal}
      onClose={() => {
        setShowServiceModal(false)
        resetServiceForm()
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
            setShowServiceModal(false)
            resetServiceForm()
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
            <TextField label="Duration (minutes)" type="number" value={serviceDuration} onChange={setServiceDuration} />
            <TextField label="Price ($)" type="number" value={servicePrice} onChange={setServicePrice} prefix="$" />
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
            <TextField label="Max Participants" type="number" value={maxParticipants} onChange={setMaxParticipants} />
          </FormLayout.Group>
          <Checkbox
            label="Allow Overbooking"
            checked={allowOverbooking}
            onChange={setAllowOverbooking}
            helpText="Allow bookings even when at capacity"
          />
          <Select
            label="Service Status"
            options={[
              { label: "Active", value: "active" },
              { label: "Inactive", value: "inactive" },
            ]}
            value={serviceStatus}
            onChange={setServiceStatus}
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
                  onChange={(checked) => updateAvailability(day, "enabled", checked)}
                />
                {schedule.enabled && (
                  <>
                    <TextField
                      label="Daily Start Time"
                      type="time"
                      value={schedule.dailyStartTime}
                      onChange={(value) => updateAvailability(day, "dailyStartTime", value)}
                    />
                    <TextField
                      label="Daily End Time"
                      type="time"
                      value={schedule.dailyEndTime}
                      onChange={(value) => updateAvailability(day, "dailyEndTime", value)}
                    />
                  </>
                )}
              </FormLayout.Group>
            </div>
          ))}
        </FormLayout>
      </Modal.Section>
    </Modal>
  )

  const serviceDetailsModal = selectedService && (
    <Modal
      open={showServiceDetailsModal}
      onClose={() => setShowServiceDetailsModal(false)}
      title={`${selectedService.name} - Details & Analytics`}
      primaryAction={{
        content: "Close",
        onAction: () => setShowServiceDetailsModal(false),
      }}
    >
      <Modal.Section>
        <Stack vertical>
          <Card sectioned>
            <Text variant="headingMd" as="h3">
              Revenue Analytics
            </Text>
            <div style={{ marginTop: "16px" }}>
              <Stack distribution="equalSpacing">
                <div>
                  <Text variant="bodyMd" as="p" color="subdued">
                    Total Revenue
                  </Text>
                  <Text variant="headingLg" as="p">
                    ${selectedService.totalRevenue.toFixed(2)}
                  </Text>
                </div>
                <div>
                  <Text variant="bodyMd" as="p" color="subdued">
                    Total Bookings
                  </Text>
                  <Text variant="headingLg" as="p">
                    {selectedService.totalBookings}
                  </Text>
                </div>
                <div>
                  <Text variant="bodyMd" as="p" color="subdued">
                    Average per Booking
                  </Text>
                  <Text variant="headingLg" as="p">
                    $
                    {selectedService.totalBookings > 0
                      ? (selectedService.totalRevenue / selectedService.totalBookings).toFixed(2)
                      : "0.00"}
                  </Text>
                </div>
              </Stack>
            </div>
          </Card>

          <Card sectioned>
            <Text variant="headingMd" as="h3">
              Booking Status
            </Text>
            <div style={{ marginTop: "16px" }}>
              <Stack distribution="equalSpacing">
                <div>
                  <Text variant="bodyMd" as="p" color="subdued">
                    Confirmed
                  </Text>
                  <Text variant="headingLg" as="p" color="success">
                    {selectedService.confirmedBookings}
                  </Text>
                </div>
                <div>
                  <Text variant="bodyMd" as="p" color="subdued">
                    Pending
                  </Text>
                  <Text variant="headingLg" as="p" color="warning">
                    {selectedService.pendingBookings}
                  </Text>
                </div>
              </Stack>
            </div>
          </Card>

          <Card sectioned>
            <Text variant="headingMd" as="h3">
              Availability Schedule
            </Text>
            <div style={{ marginTop: "16px" }}>
              <List>
                {Object.entries(selectedService.availability || {}).map(([day, schedule]) => {
                  const dayName = day.charAt(0).toUpperCase() + day.slice(1)

                  return (
                    <List.Item key={day}>
                      <Button
                        plain
                        fullWidth
                        onClick={() =>
                          schedule.enabled && schedule.slots.length > 0 && handleDayClick(dayName, schedule.slots)
                        }
                        disabled={!schedule.enabled || schedule.slots.length === 0}
                      >
                        <Stack alignment="center" distribution="between">
                          <Text variant="bodyMd" as="p" fontWeight="semibold">
                            {dayName}
                          </Text>
                          {schedule.enabled && schedule.slots.length > 0 && <Icon source={ChevronRightIcon} />}
                          {!schedule.enabled && (
                            <Text variant="bodySm" as="p" color="subdued">
                              Disabled
                            </Text>
                          )}
                        </Stack>
                      </Button>
                    </List.Item>
                  )
                })}
              </List>
            </div>
          </Card>

          <Card sectioned>
            <Text variant="headingMd" as="h3">
              Service Bookings
            </Text>
            <div style={{ marginTop: "16px" }}>
              <List>
                {bookings
                  .filter((booking) => booking.serviceId === selectedService.id)
                  .map((booking) => (
                    <List.Item key={booking.id}>
                      <Stack distribution="equalSpacing">
                        <div>
                          <Text variant="bodyMd" as="p">
                            {booking.customerName}
                          </Text>
                          <Text variant="bodySm" as="p" color="subdued">
                            {booking.date} at {booking.time}
                          </Text>
                        </div>
                        <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                          {getStatusBadge(booking.status)}
                          {booking.status === "pending" && (
                            <ButtonGroup>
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
                            </ButtonGroup>
                          )}
                        </div>
                      </Stack>
                    </List.Item>
                  ))}
              </List>
            </div>
          </Card>
        </Stack>
      </Modal.Section>
    </Modal>
  )

  const bookingDetailsModal = selectedBooking && (
    <Modal
      open={showBookingDetailsModal}
      onClose={() => setShowBookingDetailsModal(false)}
      title={`Booking Details - ${selectedBooking.customerName}`}
      primaryAction={{
        content: "Close",
        onAction: () => setShowBookingDetailsModal(false),
      }}
    >
      <Modal.Section>
        <Stack vertical>
          <Card sectioned>
            <Text variant="headingMd" as="h3">
              Customer Information
            </Text>
            <div style={{ marginTop: "16px" }}>
              <Text variant="bodyMd" as="p">
                <strong>Name:</strong> {selectedBooking.customerName}
              </Text>
              <Text variant="bodyMd" as="p">
                <strong>Email:</strong> {selectedBooking.customerEmail}
              </Text>
            </div>
          </Card>

          <Card sectioned>
            <Text variant="headingMd" as="h3">
              Booking Details
            </Text>
            <div style={{ marginTop: "16px" }}>
              <Text variant="bodyMd" as="p">
                <strong>Service:</strong> {selectedBooking.serviceName}
              </Text>
              <Text variant="bodyMd" as="p">
                <strong>Date & Time:</strong> {selectedBooking.date} at {selectedBooking.time}
              </Text>
              <Text variant="bodyMd" as="p">
                <strong>Duration:</strong> {selectedBooking.duration}
              </Text>
              <Text variant="bodyMd" as="p">
                <strong>Price:</strong> {selectedBooking.price}
              </Text>
              <Text variant="bodyMd" as="p">
                <strong>Status:</strong> {getStatusBadge(selectedBooking.status)}
              </Text>
              <Text variant="bodyMd" as="p">
                <strong>Payment Status:</strong> {selectedBooking.paymentStatus}
              </Text>
              <Text variant="bodyMd" as="p">
                <strong>Booking Date:</strong> {selectedBooking.bookingDate}
              </Text>
              {selectedBooking.notes && (
                <Text variant="bodyMd" as="p">
                  <strong>Notes:</strong> {selectedBooking.notes}
                </Text>
              )}
            </div>
          </Card>

          {selectedBooking.status === "pending" && (
            <Card sectioned>
              <Text variant="headingMd" as="h3">
                Actions
              </Text>
              <div style={{ marginTop: "16px" }}>
                <ButtonGroup>
                  <Button
                    variant="primary"
                    onClick={() => {
                      handleBookingAction(selectedBooking.id, "confirmed")
                      setShowBookingDetailsModal(false)
                    }}
                  >
                    Accept Booking
                  </Button>
                  <Button
                    tone="critical"
                    onClick={() => {
                      handleBookingAction(selectedBooking.id, "rejected")
                      setShowBookingDetailsModal(false)
                    }}
                  >
                    Reject Booking
                  </Button>
                </ButtonGroup>
              </div>
            </Card>
          )}
        </Stack>
      </Modal.Section>
    </Modal>
  )

  const slotsModal = selectedDaySlots && (
    <Portal>
      <Modal
        open={showSlotsModal}
        onClose={() => setShowSlotsModal(false)}
        title={`Available Slots for ${selectedDaySlots.dayName}`}
        primaryAction={{
          content: "Close",
          onAction: () => setShowSlotsModal(false),
        }}
      >
        <Modal.Section>
          <List>
            {selectedDaySlots.slots.length > 0 ? (
              selectedDaySlots.slots.map((slot, idx) => (
                <List.Item key={idx}>
                  <Text variant="bodyMd" as="p">
                    {slot.start} - {slot.end}
                  </Text>
                </List.Item>
              ))
            ) : (
              <Text variant="bodyMd" as="p" color="subdued">
                No slots available for this day.
              </Text>
            )}
          </List>
        </Modal.Section>
      </Modal>
    </Portal>
  )

  const toastMarkup = showToast ? <Toast content={toastMessage} onDismiss={() => setShowToast(false)} /> : null

  const activator = (
    <Button
      onClick={() => setShowNotificationsPopover(!showNotificationsPopover)}
      icon={NotificationIcon}
      accessibilityLabel="Notifications"
      badge={notifications.length > 0 ? notifications.length : undefined} // Show badge if notifications exist
    />
  )

  const handleAcknowledgeNotification = useCallback((id) => {
    setNotifications((prev) => prev.filter((notification) => notification.id !== id))
  }, [])

  const handleClearAllNotifications = useCallback(() => {
    setNotifications([])
    setShowNotificationsPopover(false)
  }, [])

  const notificationContent = (
    <Card>
      <Card.Section>
        <Text variant="headingMd" as="h3">
          Notifications ({notifications.length})
        </Text>
      </Card.Section>
      <Card.Section>
        {notifications.length > 0 ? (
          <List>
            {notifications.map((notification) => (
              <List.Item key={notification.id}>
                <Stack alignment="center" distribution="equalSpacing">
                  <div>
                    <Text variant="bodyMd" as="p">
                      {notification.message}
                    </Text>
                    <Text variant="bodySm" as="p" color="subdued">
                      {notification.timestamp}
                    </Text>
                  </div>
                  <Button size="slim" onClick={() => handleAcknowledgeNotification(notification.id)}>
                    Acknowledge
                  </Button>
                </Stack>
              </List.Item>
            ))}
          </List>
        ) : (
          <Text variant="bodyMd" as="p" color="subdued">
            No new notifications.
          </Text>
        )}
      </Card.Section>
      {notifications.length > 0 && (
        <Card.Section>
          <Button fullWidth onClick={handleClearAllNotifications}>
            Clear All
          </Button>
        </Card.Section>
      )}
    </Card>
  )

  return (
    <Frame>
      <Page
        title="Services"
        primaryAction={{
          content: "Create Service",
          icon: PlusIcon,
          onAction: () => {
            resetServiceForm()
            setShowServiceModal(true)
          },
        }}
      >
        <Layout>
          <Layout.Section>
            {services.length === 0 ? (
              <Card>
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
                        resetServiceForm()
                        setShowServiceModal(true)
                      }}
                      icon={PlusIcon}
                    >
                      Create Your First Service
                    </Button>
                  </div>
                </div>
              </Card>
            ) : (
              <div
                style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(400px, 1fr))", gap: "20px" }}
              >
                {services.map((service) => (
                  <Card key={service.id}>
                    <div style={{ padding: "20px" }}>
                      <div
                        style={{
                          display: "flex",
                          justifyContent: "space-between",
                          alignItems: "flex-start",
                          marginBottom: "16px",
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

                      <div style={{ marginBottom: "16px" }}>
                        <div
                          style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px", marginBottom: "12px" }}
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
                              ${service.price.toFixed(2)}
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

                      <div style={{ margin: "16px 0" }}>
                        <Text variant="headingSm" as="h4" style={{ marginBottom: "12px" }}>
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
                          <div style={{ padding: "12px", backgroundColor: "#f6f6f7", borderRadius: "8px" }}>
                            <Text variant="headingMd" as="p" color="success">
                              ${service.totalRevenue.toFixed(2)}
                            </Text>
                            <Text variant="bodySm" as="p" color="subdued">
                              Total Revenue
                            </Text>
                          </div>
                          <div style={{ padding: "12px", backgroundColor: "#f6f6f7", borderRadius: "8px" }}>
                            <Text variant="headingMd" as="p">
                              {service.totalBookings}
                            </Text>
                            <Text variant="bodySm" as="p" color="subdued">
                              Total Bookings
                            </Text>
                          </div>
                          <div style={{ padding: "12px", backgroundColor: "#f6f6f7", borderRadius: "8px" }}>
                            <Text variant="headingMd" as="p" color="warning">
                              {service.pendingBookings}
                            </Text>
                            <Text variant="bodySm" as="p" color="subdued">
                              Pending Requests
                            </Text>
                          </div>
                        </div>
                      </div>

                      <Divider />

                      {/* Service Availability */}
                      <div style={{ margin: "16px 0" }}>
                        <Text variant="headingSm" as="h4" style={{ marginBottom: "8px" }}>
                          Availability
                        </Text>
                        <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                          {Object.entries(service.availability || {}).map(([day, schedule]) => {
                            const dayName = day.charAt(0).toUpperCase() + day.slice(1)

                            return (
                              <div
                                key={day}
                                style={{ border: "1px solid #e1e3e5", borderRadius: "4px", padding: "8px" }}
                              >
                                <Button
                                  plain
                                  fullWidth
                                  onClick={() =>
                                    schedule.enabled &&
                                    schedule.slots.length > 0 &&
                                    handleDayClick(dayName, schedule.slots)
                                  }
                                  disabled={!schedule.enabled || schedule.slots.length === 0}
                                >
                                  <Stack alignment="center" distribution="between">
                                    <Text variant="bodyMd" as="p" fontWeight="semibold">
                                      {dayName}
                                    </Text>
                                    {schedule.enabled && schedule.slots.length > 0 && (
                                      <Icon source={ChevronRightIcon} />
                                    )}
                                    {!schedule.enabled && (
                                      <Text variant="bodySm" as="p" color="subdued">
                                        Disabled
                                      </Text>
                                    )}
                                  </Stack>
                                </Button>
                              </div>
                            )
                          })}
                        </div>
                      </div>

                      <Divider />

                      <div style={{ marginTop: "16px" }}>
                        <ButtonGroup>
                          <Button onClick={() => handleViewServiceDetails(service)} icon={ViewIcon}>
                            View Details
                          </Button>
                          <Button onClick={() => handleEditService(service)} icon={EditIcon}>
                            Edit
                          </Button>
                          <Button tone="critical" onClick={() => handleDeleteService(service.id)} icon={DeleteIcon}>
                            Delete
                          </Button>
                          <Button
                            variant={service.status === "active" ? "tertiary" : "primary"}
                            onClick={() => handleToggleServiceStatus(service.id)}
                          >
                            {service.status === "active" ? "Close Service" : "Activate Service"}
                          </Button>
                        </ButtonGroup>
                      </div>
                    </div>
                  </Card>
                ))}
              </div>
            )}
          </Layout.Section>
        </Layout>
        <Modal
          open={showServiceModal}
          onClose={() => {
            setShowServiceModal(false)
            resetServiceForm()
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
                setShowServiceModal(false)
                resetServiceForm()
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
                <TextField label="Price ($)" type="number" value={servicePrice} onChange={setServicePrice} prefix="$" />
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
              <Select
                label="Service Status"
                options={[
                  { label: "Active", value: "active" },
                  { label: "Inactive", value: "inactive" },
                ]}
                value={serviceStatus}
                onChange={setServiceStatus}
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
                      onChange={(checked) => updateAvailability(day, "enabled", checked)}
                    />
                    {schedule.enabled && (
                      <>
                        <TextField
                          label="Daily Start Time"
                          type="time"
                          value={schedule.dailyStartTime}
                          onChange={(value) => updateAvailability(day, "dailyStartTime", value)}
                        />
                        <TextField
                          label="Daily End Time"
                          type="time"
                          value={schedule.dailyEndTime}
                          onChange={(value) => updateAvailability(day, "dailyEndTime", value)}
                        />
                      </>
                    )}
                  </FormLayout.Group>
                </div>
              ))}
            </FormLayout>
          </Modal.Section>
        </Modal>
        {serviceDetailsModal}
        {slotsModal} {/* Add the new slots modal here */}
        {toastMarkup}
      </Page>
    </Frame>
  )
}
