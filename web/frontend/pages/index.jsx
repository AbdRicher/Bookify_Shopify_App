// "use client"

// import { useState, useEffect, useCallback } from "react"
// import {
//   Page,
//   Layout,
//   Card,
//   Button,
//   DataTable,
//   Badge,
//   Text,
//   ButtonGroup,
//   TextField,
//   Modal,
//   FormLayout,
//   Select,
//   Checkbox,
//   Toast,
//   Stack,
//   Divider,
//   List,
//   Frame,
//   Popover,
// } from "@shopify/polaris"
// import { CalendarMajor, PlusMinor, EditMinor, DeleteMinor, ViewMinor, NotificationMajor } from "@shopify/polaris-icons"

// // Enhanced dummy data with revenue tracking
// const dummyServices = [
//   {
//     id: "1",
//     name: "Hair Cut & Styling",
//     description: "Professional hair cutting and styling service",
//     duration: 60,
//     price: 75.0,
//     paymentType: "full",
//     bufferTime: 15,
//     maxParticipants: 1,
//     allowOverbooking: false,
//     status: "active",
//     totalBookings: 45,
//     totalRevenue: 3375.0,
//     pendingBookings: 3,
//     confirmedBookings: 42,
//     availability: {
//       monday: { enabled: true, start: "09:00", end: "17:00" },
//       tuesday: { enabled: true, start: "09:00", end: "17:00" },
//       wednesday: { enabled: true, start: "09:00", end: "17:00" },
//       thursday: { enabled: true, start: "09:00", end: "17:00" },
//       friday: { enabled: true, start: "09:00", end: "17:00" },
//       saturday: { enabled: true, start: "10:00", end: "16:00" },
//       sunday: { enabled: false, start: "", end: "" },
//     },
//   },
//   {
//     id: "2",
//     name: "Personal Training Session",
//     description: "One-on-one fitness training",
//     duration: 45,
//     price: 120.0,
//     paymentType: "deposit",
//     depositPercentage: 50,
//     bufferTime: 10,
//     maxParticipants: 1,
//     allowOverbooking: false,
//     status: "active",
//     totalBookings: 28,
//     totalRevenue: 3360.0,
//     pendingBookings: 2,
//     confirmedBookings: 26,
//     availability: {
//       monday: { enabled: true, start: "06:00", end: "20:00" },
//       tuesday: { enabled: true, start: "06:00", end: "20:00" },
//       wednesday: { enabled: true, start: "06:00", end: "20:00" },
//       thursday: { enabled: true, start: "06:00", end: "20:00" },
//       friday: { enabled: true, start: "06:00", end: "20:00" },
//       saturday: { enabled: true, start: "08:00", end: "18:00" },
//       sunday: { enabled: true, start: "08:00", end: "18:00" },
//     },
//   },
//   {
//     id: "3",
//     name: "Group Yoga Class",
//     description: "Relaxing group yoga session",
//     duration: 90,
//     price: 25.0,
//     paymentType: "full",
//     bufferTime: 5,
//     maxParticipants: 15,
//     allowOverbooking: true,
//     status: "active",
//     totalBookings: 120,
//     totalRevenue: 3000.0,
//     pendingBookings: 5,
//     confirmedBookings: 115,
//     availability: {
//       monday: { enabled: true, start: "18:00", end: "20:00" },
//       tuesday: { enabled: false, start: "", end: "" },
//       wednesday: { enabled: true, start: "18:00", end: "20:00" },
//       thursday: { enabled: false, start: "", end: "" },
//       friday: { enabled: true, start: "18:00", end: "20:00" },
//       saturday: { enabled: true, start: "09:00", end: "11:00" },
//       sunday: { enabled: true, start: "09:00", end: "11:00" },
//     },
//   },
// ]

// // Enhanced bookings with more detailed status management
// const dummyBookings = [
//   {
//     id: "1",
//     customerName: "Sarah Johnson",
//     customerEmail: "sarah@example.com",
//     serviceName: "Hair Cut & Styling",
//     serviceId: "1",
//     date: "2024-01-15",
//     time: "10:00 AM",
//     duration: "60 min",
//     price: "$75.00",
//     status: "confirmed",
//     paymentStatus: "paid",
//     bookingDate: "2024-01-10",
//     notes: "Regular customer, prefers layered cut",
//   },
//   {
//     id: "2",
//     customerName: "Mike Chen",
//     customerEmail: "mike@example.com",
//     serviceName: "Personal Training Session",
//     serviceId: "2",
//     date: "2024-01-15",
//     time: "2:00 PM",
//     duration: "45 min",
//     price: "$120.00",
//     status: "pending",
//     paymentStatus: "deposit_paid",
//     bookingDate: "2024-01-12",
//     notes: "First time client, focus on cardio",
//   },
//   {
//     id: "3",
//     customerName: "Emma Wilson",
//     customerEmail: "emma@example.com",
//     serviceName: "Group Yoga Class",
//     serviceId: "3",
//     date: "2024-01-16",
//     time: "6:00 PM",
//     duration: "90 min",
//     price: "$25.00",
//     status: "pending",
//     paymentStatus: "paid",
//     bookingDate: "2024-01-13",
//     notes: "Beginner level",
//   },
//   {
//     id: "4",
//     customerName: "John Smith",
//     customerEmail: "john@example.com",
//     serviceName: "Hair Cut & Styling",
//     serviceId: "1",
//     date: "2024-01-17",
//     time: "11:00 AM",
//     duration: "60 min",
//     price: "$75.00",
//     status: "pending",
//     paymentStatus: "paid",
//     bookingDate: "2024-01-14",
//     notes: "Wants beard trim as well",
//   },
// ]

// export default function HomePage() {
//   const [activeTab, setActiveTab] = useState(0)
//   const [services, setServices] = useState(dummyServices)
//   const [bookings, setBookings] = useState(dummyBookings)
//   const [showServiceModal, setShowServiceModal] = useState(false)
//   const [showServiceDetailsModal, setShowServiceDetailsModal] = useState(false)
//   const [showBookingDetailsModal, setShowBookingDetailsModal] = useState(false)
//   const [selectedService, setSelectedService] = useState(null)
//   const [selectedBooking, setSelectedBooking] = useState(null)
//   const [editingService, setEditingService] = useState(null)
//   const [showToast, setShowToast] = useState(false)
//   const [toastMessage, setToastMessage] = useState("")
//   const [notifications, setNotifications] = useState([]) // State for notifications
//   const [showNotificationsPopover, setShowNotificationsPopover] = useState(false) // State for popover visibility

//   // Service form state
//   const [serviceName, setServiceName] = useState("")
//   const [serviceDescription, setServiceDescription] = useState("")
//   const [serviceDuration, setServiceDuration] = useState("60")
//   const [servicePrice, setServicePrice] = useState("")
//   const [paymentType, setPaymentType] = useState("full")
//   const [depositPercentage, setDepositPercentage] = useState("50")
//   const [bufferTime, setBufferTime] = useState("15")
//   const [maxParticipants, setMaxParticipants] = useState("1")
//   const [allowOverbooking, setAllowOverbooking] = useState(false)
//   const [availability, setAvailability] = useState({
//     monday: { enabled: true, start: "09:00", end: "17:00" },
//     tuesday: { enabled: true, start: "09:00", end: "17:00" },
//     wednesday: { enabled: true, start: "09:00", end: "17:00" },
//     thursday: { enabled: true, start: "09:00", end: "17:00" },
//     friday: { enabled: true, start: "09:00", end: "17:00" },
//     saturday: { enabled: false, start: "", end: "" },
//     sunday: { enabled: false, start: "", end: "" },
//   })

//   const tabs = [
//     { id: "dashboard", content: "Dashboard" },
//     { id: "services", content: "Services" },
//     { id: "bookings", content: "Bookings" },
//     { id: "calendar", content: "Calendar" },
//     { id: "settings", content: "Settings" },
//   ]

//   // Simulate new order notification
//   useEffect(() => {
//     const interval = setInterval(() => {
//       const newBookingId = String(bookings.length + notifications.length + 1) // Ensure unique ID
//       const randomService = dummyServices[Math.floor(Math.random() * dummyServices.length)]
//       const newBooking = {
//         id: newBookingId,
//         customerName: `New Customer ${newBookingId}`,
//         customerEmail: `new${newBookingId}@example.com`,
//         serviceName: randomService.name,
//         serviceId: randomService.id,
//         date: "2024-01-18",
//         time: "09:00 AM",
//         duration: "60 min",
//         price: "$50.00",
//         status: "pending",
//         paymentStatus: "pending",
//         bookingDate: new Date().toISOString().slice(0, 10),
//         notes: "New online booking",
//       }
//       setBookings((prevBookings) => [...prevBookings, newBooking])
//       setNotifications((prevNotifications) => [
//         {
//           id: newBookingId,
//           message: `New booking for ${newBooking.serviceName} from ${newBooking.customerName}`,
//           timestamp: new Date().toLocaleString(),
//         },
//         ...prevNotifications,
//       ])
//     }, 15000) // Add a new booking every 15 seconds

//     return () => clearInterval(interval)
//   }, [bookings.length, notifications.length]) // Re-run effect when bookings/notifications length changes to update ID

//   const handleServiceSubmit = () => {
//     const newService = {
//       id: editingService ? editingService.id : String(services.length + 1),
//       name: serviceName,
//       description: serviceDescription,
//       duration: Number.parseInt(serviceDuration),
//       price: Number.parseFloat(servicePrice),
//       paymentType,
//       depositPercentage: paymentType === "deposit" ? Number.parseInt(depositPercentage) : undefined,
//       bufferTime: Number.parseInt(bufferTime),
//       maxParticipants: Number.parseInt(maxParticipants),
//       allowOverbooking,
//       availability,
//       status: "active",
//       totalBookings: editingService ? editingService.totalBookings : 0,
//       totalRevenue: editingService ? editingService.totalRevenue : 0,
//       pendingBookings: editingService ? editingService.pendingBookings : 0,
//       confirmedBookings: editingService ? editingService.confirmedBookings : 0,
//     }

//     if (editingService) {
//       setServices(services.map((s) => (s.id === editingService.id ? newService : s)))
//       setToastMessage("Service updated successfully!")
//     } else {
//       setServices([...services, newService])
//       setToastMessage("Service created successfully!")
//     }

//     resetServiceForm()
//     setShowServiceModal(false)
//     setShowToast(true)
//   }

//   const resetServiceForm = () => {
//     setServiceName("")
//     setServiceDescription("")
//     setServiceDuration("60")
//     setServicePrice("")
//     setPaymentType("full")
//     setDepositPercentage("50")
//     setBufferTime("15")
//     setMaxParticipants("1")
//     setAllowOverbooking(false)
//     setAvailability({
//       monday: { enabled: true, start: "09:00", end: "17:00" },
//       tuesday: { enabled: true, start: "09:00", end: "17:00" },
//       wednesday: { enabled: true, start: "09:00", end: "17:00" },
//       thursday: { enabled: true, start: "09:00", end: "17:00" },
//       friday: { enabled: true, start: "09:00", end: "17:00" },
//       saturday: { enabled: false, start: "", end: "" },
//       sunday: { enabled: false, start: "", end: "" },
//     })
//     setEditingService(null)
//   }

//   const handleEditService = (service) => {
//     setEditingService(service)
//     setServiceName(service.name)
//     setServiceDescription(service.description)
//     setServiceDuration(String(service.duration))
//     setServicePrice(String(service.price))
//     setPaymentType(service.paymentType)
//     setDepositPercentage(String(service.depositPercentage || 50))
//     setBufferTime(String(service.bufferTime))
//     setMaxParticipants(String(service.maxParticipants))
//     setAllowOverbooking(service.allowOverbooking)
//     setAvailability(service.availability || availability)
//     setShowServiceModal(true)
//   }

//   const handleDeleteService = (serviceId) => {
//     setServices(services.filter((s) => s.id !== serviceId))
//     setToastMessage("Service deleted successfully!")
//     setShowToast(true)
//   }

//   const handleViewServiceDetails = (service) => {
//     setSelectedService(service)
//     setShowServiceDetailsModal(true)
//   }

//   const handleBookingAction = (bookingId, action) => {
//     setBookings(
//       bookings.map((booking) => {
//         if (booking.id === bookingId) {
//           return { ...booking, status: action }
//         }
//         return booking
//       }),
//     )

//     // Update service statistics
//     const booking = bookings.find((b) => b.id === bookingId)
//     if (booking) {
//       setServices(
//         services.map((service) => {
//           if (service.id === booking.serviceId) {
//             const updatedService = { ...service }
//             if (action === "confirmed") {
//               updatedService.pendingBookings = Math.max(0, updatedService.pendingBookings - 1)
//               updatedService.confirmedBookings += 1
//             } else if (action === "rejected") {
//               updatedService.pendingBookings = Math.max(0, updatedService.pendingBookings - 1)
//             }
//             return updatedService
//           }
//           return service
//         }),
//       )
//     }

//     setToastMessage(`Booking ${action} successfully!`)
//     setShowToast(true)
//   }

//   const handleViewBookingDetails = (booking) => {
//     setSelectedBooking(booking)
//     setShowBookingDetailsModal(true)
//   }

//   const updateAvailability = (day, field, value) => {
//     setAvailability((prev) => ({
//       ...prev,
//       [day]: {
//         ...prev[day],
//         [field]: value,
//       },
//     }))
//   }

//   const getStatusBadge = (status) => {
//     const statusMap = {
//       confirmed: { status: "success", children: "Confirmed" },
//       pending: { status: "warning", children: "Pending" },
//       rejected: { status: "critical", children: "Rejected" },
//       cancelled: { status: "critical", children: "Cancelled" },
//       active: { status: "success", children: "Active" },
//       inactive: { status: "critical", children: "Inactive" },
//     }
//     return <Badge {...statusMap[status]} />
//   }

//   const renderDashboard = () => (
//     <Layout>
//       <Layout.Section variant="oneThird">
//         <Card>
//           <div style={{ padding: "20px", textAlign: "center" }}>
//             <Text variant="headingLg" as="h3">
//               Total Services
//             </Text>
//             <Text variant="heading2xl" as="p" color="success">
//               {services.length}
//             </Text>
//           </div>
//         </Card>
//       </Layout.Section>
//       <Layout.Section variant="oneThird">
//         <Card>
//           <div style={{ padding: "20px", textAlign: "center" }}>
//             <Text variant="headingLg" as="h3">
//               Pending Bookings
//             </Text>
//             <Text variant="heading2xl" as="p" color="warning">
//               {bookings.filter((b) => b.status === "pending").length}
//             </Text>
//           </div>
//         </Card>
//       </Layout.Section>
//       <Layout.Section variant="oneThird">
//         <Card>
//           <div style={{ padding: "20px", textAlign: "center" }}>
//             <Text variant="headingLg" as="h3">
//               Total Revenue
//             </Text>
//             <Text variant="heading2xl" as="p" color="success">
//               ${services.reduce((sum, service) => sum + service.totalRevenue, 0).toFixed(2)}
//             </Text>
//           </div>
//         </Card>
//       </Layout.Section>
//       <Layout.Section>
//         <Card>
//           <div style={{ padding: "20px" }}>
//             <Text variant="headingMd" as="h3">
//               Recent Bookings
//             </Text>
//             <div style={{ marginTop: "16px" }}>
//               {bookings.slice(0, 5).map((booking) => (
//                 <div
//                   key={booking.id}
//                   style={{
//                     display: "flex",
//                     justifyContent: "space-between",
//                     alignItems: "center",
//                     padding: "12px 0",
//                     borderBottom: "1px solid #e1e3e5",
//                   }}
//                 >
//                   <div>
//                     <Text variant="bodyMd" as="p">
//                       {booking.customerName}
//                     </Text>
//                     <Text variant="bodySm" as="p" color="subdued">
//                       {booking.serviceName} - {booking.date} at {booking.time}
//                     </Text>
//                   </div>
//                   <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
//                     {getStatusBadge(booking.status)}
//                     {booking.status === "pending" && (
//                       <ButtonGroup>
//                         <Button
//                           size="slim"
//                           variant="primary"
//                           onClick={() => handleBookingAction(booking.id, "confirmed")}
//                         >
//                           Accept
//                         </Button>
//                         <Button size="slim" tone="critical" onClick={() => handleBookingAction(booking.id, "rejected")}>
//                           Reject
//                         </Button>
//                       </ButtonGroup>
//                     )}
//                   </div>
//                 </div>
//               ))}
//             </div>
//           </div>
//         </Card>
//       </Layout.Section>
//     </Layout>
//   )

//   const renderServices = () => (
//     <Layout>
//       <Layout.Section>
//         <div style={{ padding: "20px" }}>
//           <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "20px" }}>
//             <Text variant="headingMd" as="h2">
//               Services Management
//             </Text>
//             <Button variant="primary" onClick={() => setShowServiceModal(true)} icon={PlusMinor}>
//               Create Service
//             </Button>
//           </div>

//           <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(400px, 1fr))", gap: "20px" }}>
//             {services.map((service) => (
//               <Card key={service.id}>
//                 <div style={{ padding: "20px" }}>
//                   {/* Service Header */}
//                   <div
//                     style={{
//                       display: "flex",
//                       justifyContent: "space-between",
//                       alignItems: "flex-start",
//                       marginBottom: "16px",
//                     }}
//                   >
//                     <div>
//                       <Text variant="headingMd" as="h3">
//                         {service.name}
//                       </Text>
//                       <Text variant="bodyMd" as="p" color="subdued">
//                         {service.description}
//                       </Text>
//                     </div>
//                     {getStatusBadge(service.status)}
//                   </div>

//                   {/* Service Details */}
//                   <div style={{ marginBottom: "16px" }}>
//                     <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px", marginBottom: "12px" }}>
//                       <div>
//                         <Text variant="bodySm" as="p" color="subdued">
//                           Duration
//                         </Text>
//                         <Text variant="bodyMd" as="p">
//                           {service.duration} minutes
//                         </Text>
//                       </div>
//                       <div>
//                         <Text variant="bodySm" as="p" color="subdued">
//                           Price
//                         </Text>
//                         <Text variant="bodyMd" as="p">
//                           ${service.price.toFixed(2)}
//                         </Text>
//                       </div>
//                       <div>
//                         <Text variant="bodySm" as="p" color="subdued">
//                           Max Participants
//                         </Text>
//                         <Text variant="bodyMd" as="p">
//                           {service.maxParticipants}
//                         </Text>
//                       </div>
//                       <div>
//                         <Text variant="bodySm" as="p" color="subdued">
//                           Buffer Time
//                         </Text>
//                         <Text variant="bodyMd" as="p">
//                           {service.bufferTime} min
//                         </Text>
//                       </div>
//                     </div>
//                   </div>

//                   <Divider />

//                   {/* Revenue & Booking Stats */}
//                   <div style={{ margin: "16px 0" }}>
//                     <Text variant="headingSm" as="h4" style={{ marginBottom: "12px" }}>
//                       Performance Metrics
//                     </Text>
//                     <div
//                       style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: "12px", textAlign: "center" }}
//                     >
//                       <div style={{ padding: "12px", backgroundColor: "#f6f6f7", borderRadius: "8px" }}>
//                         <Text variant="headingMd" as="p" color="success">
//                           ${service.totalRevenue.toFixed(2)}
//                         </Text>
//                         <Text variant="bodySm" as="p" color="subdued">
//                           Total Revenue
//                         </Text>
//                       </div>
//                       <div style={{ padding: "12px", backgroundColor: "#f6f6f7", borderRadius: "8px" }}>
//                         <Text variant="headingMd" as="p">
//                           {service.totalBookings}
//                         </Text>
//                         <Text variant="bodySm" as="p" color="subdued">
//                           Total Bookings
//                         </Text>
//                       </div>
//                       <div style={{ padding: "12px", backgroundColor: "#f6f6f7", borderRadius: "8px" }}>
//                         <Text variant="headingMd" as="p" color="warning">
//                           {service.pendingBookings}
//                         </Text>
//                         <Text variant="bodySm" as="p" color="subdued">
//                           Pending Requests
//                         </Text>
//                       </div>
//                     </div>
//                   </div>

//                   <Divider />

//                   {/* Service Availability */}
//                   <div style={{ margin: "16px 0" }}>
//                     <Text variant="headingSm" as="h4" style={{ marginBottom: "8px" }}>
//                       Availability
//                     </Text>
//                     <div style={{ display: "flex", flexWrap: "wrap", gap: "4px" }}>
//                       {Object.entries(service.availability || {}).map(
//                         ([day, schedule]) =>
//                           schedule.enabled && (
//                             <Badge key={day} status="info">
//                               {day.charAt(0).toUpperCase() + day.slice(1)}: {schedule.start}-{schedule.end}
//                             </Badge>
//                           ),
//                       )}
//                     </div>
//                   </div>

//                   <Divider />

//                   {/* Recent Bookings for this Service */}
//                   <div style={{ margin: "16px 0" }}>
//                     <Text variant="headingSm" as="h4" style={{ marginBottom: "12px" }}>
//                       Recent Booking Requests
//                     </Text>
//                     <div style={{ maxHeight: "200px", overflowY: "auto" }}>
//                       {bookings
//                         .filter((booking) => booking.serviceId === service.id)
//                         .slice(0, 5)
//                         .map((booking) => (
//                           <div
//                             key={booking.id}
//                             style={{
//                               display: "flex",
//                               justifyContent: "space-between",
//                               alignItems: "center",
//                               padding: "8px 0",
//                               borderBottom: "1px solid #e1e3e5",
//                             }}
//                           >
//                             <div style={{ flex: 1 }}>
//                               <Text variant="bodySm" as="p">
//                                 {booking.customerName}
//                               </Text>
//                               <Text variant="caption" as="p" color="subdued">
//                                 {booking.date} at {booking.time}
//                               </Text>
//                             </div>
//                             <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
//                               {getStatusBadge(booking.status)}
//                               {booking.status === "pending" && (
//                                 <ButtonGroup>
//                                   <Button
//                                     size="slim"
//                                     variant="primary"
//                                     onClick={() => handleBookingAction(booking.id, "confirmed")}
//                                   >
//                                     Accept
//                                   </Button>
//                                   <Button
//                                     size="slim"
//                                     tone="critical"
//                                     onClick={() => handleBookingAction(booking.id, "rejected")}
//                                   >
//                                     Reject
//                                   </Button>
//                                 </ButtonGroup>
//                               )}
//                             </div>
//                           </div>
//                         ))}
//                       {bookings.filter((booking) => booking.serviceId === service.id).length === 0 && (
//                         <Text variant="bodySm" as="p" color="subdued" style={{ textAlign: "center", padding: "20px" }}>
//                           No booking requests yet
//                         </Text>
//                       )}
//                     </div>
//                   </div>

//                   <Divider />

//                   {/* Action Buttons */}
//                   <div style={{ marginTop: "16px" }}>
//                     <ButtonGroup>
//                       <Button onClick={() => handleViewServiceDetails(service)} icon={ViewMinor}>
//                         View All Bookings
//                       </Button>
//                       <Button onClick={() => handleEditService(service)} icon={EditMinor}>
//                         Edit Service
//                       </Button>
//                       <Button tone="critical" onClick={() => handleDeleteService(service.id)} icon={DeleteMinor}>
//                         Delete
//                       </Button>
//                     </ButtonGroup>
//                   </div>
//                 </div>
//               </Card>
//             ))}
//           </div>

//           {services.length === 0 && (
//             <Card>
//               <div style={{ padding: "40px", textAlign: "center" }}>
//                 <Text variant="headingMd" as="h3" color="subdued">
//                   No Services Created Yet
//                 </Text>
//                 <Text variant="bodyMd" as="p" color="subdued" style={{ marginTop: "8px" }}>
//                   Create your first service to start accepting bookings
//                 </Text>
//                 <div style={{ marginTop: "16px" }}>
//                   <Button variant="primary" onClick={() => setShowServiceModal(true)} icon={PlusMinor}>
//                     Create Your First Service
//                   </Button>
//                 </div>
//               </div>
//             </Card>
//           )}
//         </div>
//       </Layout.Section>
//     </Layout>
//   )

//   const renderBookings = () => {
//     const bookingRows = bookings.map((booking) => [
//       booking.customerName,
//       booking.customerEmail,
//       booking.serviceName,
//       `${booking.date} at ${booking.time}`,
//       booking.duration,
//       booking.price,
//       getStatusBadge(booking.status),
//       <ButtonGroup key={booking.id}>
//         <Button size="slim" onClick={() => handleViewBookingDetails(booking)}>
//           View Details
//         </Button>
//         {booking.status === "pending" && (
//           <>
//             <Button size="slim" variant="primary" onClick={() => handleBookingAction(booking.id, "confirmed")}>
//               Accept
//             </Button>
//             <Button size="slim" tone="critical" onClick={() => handleBookingAction(booking.id, "rejected")}>
//               Reject
//             </Button>
//           </>
//         )}
//         {booking.status === "confirmed" && (
//           <Button size="slim" tone="critical" onClick={() => handleBookingAction(booking.id, "cancelled")}>
//             Cancel
//           </Button>
//         )}
//       </ButtonGroup>,
//     ])

//     return (
//       <Layout>
//         <Layout.Section>
//           <Card>
//             <div style={{ padding: "20px" }}>
//               <div
//                 style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "20px" }}
//               >
//                 <Text variant="headingMd" as="h2">
//                   Bookings Management
//                 </Text>
//                 <ButtonGroup>
//                   <Button>Export</Button>
//                   <Button variant="primary">Manual Booking</Button>
//                 </ButtonGroup>
//               </div>
//               <DataTable
//                 columnContentTypes={["text", "text", "text", "text", "text", "text", "text", "text"]}
//                 headings={["Customer", "Email", "Service", "Date & Time", "Duration", "Price", "Status", "Actions"]}
//                 rows={bookingRows}
//               />
//             </div>
//           </Card>
//         </Layout.Section>
//       </Layout>
//     )
//   }

//   const renderCalendar = () => (
//     <Layout>
//       <Layout.Section>
//         <Card>
//           <div style={{ padding: "20px", textAlign: "center", minHeight: "400px" }}>
//             <Text variant="headingMd" as="h2">
//               Calendar View
//             </Text>
//             <div style={{ marginTop: "40px" }}>
//               <CalendarMajor />
//               <Text variant="bodyMd" as="p" color="subdued">
//                 Calendar integration coming soon...
//               </Text>
//             </div>
//           </div>
//         </Card>
//       </Layout.Section>
//     </Layout>
//   )

//   const renderSettings = () => (
//     <Layout>
//       <Layout.Section variant="oneHalf">
//         <Card>
//           <div style={{ padding: "20px" }}>
//             <Text variant="headingMd" as="h3">
//               Business Hours
//             </Text>
//             <div style={{ marginTop: "16px" }}>
//               <Text variant="bodyMd" as="p" color="subdued">
//                 Configure your default working hours
//               </Text>
//             </div>
//           </div>
//         </Card>
//       </Layout.Section>
//     </Layout>
//   )

//   const renderContent = () => {
//     switch (activeTab) {
//       case 0:
//         return renderDashboard()
//       case 1:
//         return renderServices()
//       case 2:
//         return renderBookings()
//       case 3:
//         return renderCalendar()
//       case 4:
//         return renderSettings()
//       default:
//         return renderDashboard()
//     }
//   }

//   const serviceModal = (
//     <Modal
//       open={showServiceModal}
//       onClose={() => {
//         setShowServiceModal(false)
//         resetServiceForm()
//       }}
//       title={editingService ? "Edit Service" : "Create New Service"}
//       primaryAction={{
//         content: editingService ? "Update Service" : "Create Service",
//         onAction: handleServiceSubmit,
//       }}
//       secondaryActions={[
//         {
//           content: "Cancel",
//           onAction: () => {
//             setShowServiceModal(false)
//             resetServiceForm()
//           },
//         },
//       ]}
//     >
//       <Modal.Section>
//         <FormLayout>
//           <TextField
//             label="Service Name"
//             value={serviceName}
//             onChange={setServiceName}
//             placeholder="e.g., Hair Cut & Styling"
//           />
//           <TextField
//             label="Description"
//             value={serviceDescription}
//             onChange={setServiceDescription}
//             multiline={3}
//             placeholder="Brief description of your service"
//           />
//           <FormLayout.Group>
//             <TextField label="Duration (minutes)" type="number" value={serviceDuration} onChange={setServiceDuration} />
//             <TextField label="Price ($)" type="number" value={servicePrice} onChange={setServicePrice} prefix="$" />
//           </FormLayout.Group>
//           <Select
//             label="Payment Type"
//             options={[
//               { label: "Full Payment", value: "full" },
//               { label: "Deposit Required", value: "deposit" },
//               { label: "Free Service", value: "free" },
//             ]}
//             value={paymentType}
//             onChange={setPaymentType}
//           />
//           {paymentType === "deposit" && (
//             <TextField
//               label="Deposit Percentage"
//               type="number"
//               value={depositPercentage}
//               onChange={setDepositPercentage}
//               suffix="%"
//             />
//           )}
//           <FormLayout.Group>
//             <TextField
//               label="Buffer Time (minutes)"
//               type="number"
//               value={bufferTime}
//               onChange={setBufferTime}
//               helpText="Time between bookings"
//             />
//             <TextField label="Max Participants" type="number" value={maxParticipants} onChange={setMaxParticipants} />
//           </FormLayout.Group>
//           <Checkbox
//             label="Allow Overbooking"
//             checked={allowOverbooking}
//             onChange={setAllowOverbooking}
//             helpText="Allow bookings even when at capacity"
//           />

//           <Divider />
//           <Text variant="headingMd" as="h3">
//             Availability Schedule
//           </Text>

//           {Object.entries(availability).map(([day, schedule]) => (
//             <div key={day} style={{ marginBottom: "16px" }}>
//               <FormLayout.Group>
//                 <Checkbox
//                   label={day.charAt(0).toUpperCase() + day.slice(1)}
//                   checked={schedule.enabled}
//                   onChange={(checked) => updateAvailability(day, "enabled", checked)}
//                 />
//                 {schedule.enabled && (
//                   <>
//                     <TextField
//                       label="Start Time"
//                       type="time"
//                       value={schedule.start}
//                       onChange={(value) => updateAvailability(day, "start", value)}
//                     />
//                     <TextField
//                       label="End Time"
//                       type="time"
//                       value={schedule.end}
//                       onChange={(value) => updateAvailability(day, "end", value)}
//                     />
//                   </>
//                 )}
//               </FormLayout.Group>
//             </div>
//           ))}
//         </FormLayout>
//       </Modal.Section>
//     </Modal>
//   )

//   const serviceDetailsModal = selectedService && (
//     <Modal
//       open={showServiceDetailsModal}
//       onClose={() => setShowServiceDetailsModal(false)}
//       title={`${selectedService.name} - Details & Analytics`}
//       primaryAction={{
//         content: "Close",
//         onAction: () => setShowServiceDetailsModal(false),
//       }}
//     >
//       <Modal.Section>
//         <Stack vertical>
//           <Card sectioned>
//             <Text variant="headingMd" as="h3">
//               Revenue Analytics
//             </Text>
//             <div style={{ marginTop: "16px" }}>
//               <Stack distribution="equalSpacing">
//                 <div>
//                   <Text variant="bodyMd" as="p" color="subdued">
//                     Total Revenue
//                   </Text>
//                   <Text variant="headingLg" as="p">
//                     ${selectedService.totalRevenue.toFixed(2)}
//                   </Text>
//                 </div>
//                 <div>
//                   <Text variant="bodyMd" as="p" color="subdued">
//                     Total Bookings
//                   </Text>
//                   <Text variant="headingLg" as="p">
//                     {selectedService.totalBookings}
//                   </Text>
//                 </div>
//                 <div>
//                   <Text variant="bodyMd" as="p" color="subdued">
//                     Average per Booking
//                   </Text>
//                   <Text variant="headingLg" as="p">
//                     $
//                     {selectedService.totalBookings > 0
//                       ? (selectedService.totalRevenue / selectedService.totalBookings).toFixed(2)
//                       : "0.00"}
//                   </Text>
//                 </div>
//               </Stack>
//             </div>
//           </Card>

//           <Card sectioned>
//             <Text variant="headingMd" as="h3">
//               Booking Status
//             </Text>
//             <div style={{ marginTop: "16px" }}>
//               <Stack distribution="equalSpacing">
//                 <div>
//                   <Text variant="bodyMd" as="p" color="subdued">
//                     Confirmed
//                   </Text>
//                   <Text variant="headingLg" as="p" color="success">
//                     {selectedService.confirmedBookings}
//                   </Text>
//                 </div>
//                 <div>
//                   <Text variant="bodyMd" as="p" color="subdued">
//                     Pending
//                   </Text>
//                   <Text variant="headingLg" as="p" color="warning">
//                     {selectedService.pendingBookings}
//                   </Text>
//                 </div>
//               </Stack>
//             </div>
//           </Card>

//           <Card sectioned>
//             <Text variant="headingMd" as="h3">
//               Service Bookings
//             </Text>
//             <div style={{ marginTop: "16px" }}>
//               <List>
//                 {bookings
//                   .filter((booking) => booking.serviceId === selectedService.id)
//                   .map((booking) => (
//                     <List.Item key={booking.id}>
//                       <Stack distribution="equalSpacing">
//                         <div>
//                           <Text variant="bodyMd" as="p">
//                             {booking.customerName}
//                           </Text>
//                           <Text variant="bodySm" as="p" color="subdued">
//                             {booking.date} at {booking.time}
//                           </Text>
//                         </div>
//                         <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
//                           {getStatusBadge(booking.status)}
//                           {booking.status === "pending" && (
//                             <ButtonGroup>
//                               <Button
//                                 size="slim"
//                                 variant="primary"
//                                 onClick={() => handleBookingAction(booking.id, "confirmed")}
//                               >
//                                 Accept
//                               </Button>
//                               <Button
//                                 size="slim"
//                                 tone="critical"
//                                 onClick={() => handleBookingAction(booking.id, "rejected")}
//                               >
//                                 Reject
//                               </Button>
//                             </ButtonGroup>
//                           )}
//                         </div>
//                       </Stack>
//                     </List.Item>
//                   ))}
//               </List>
//             </div>
//           </Card>
//         </Stack>
//       </Modal.Section>
//     </Modal>
//   )

//   const bookingDetailsModal = selectedBooking && (
//     <Modal
//       open={showBookingDetailsModal}
//       onClose={() => setShowBookingDetailsModal(false)}
//       title={`Booking Details - ${selectedBooking.customerName}`}
//       primaryAction={{
//         content: "Close",
//         onAction: () => setShowBookingDetailsModal(false),
//       }}
//     >
//       <Modal.Section>
//         <Stack vertical>
//           <Card sectioned>
//             <Text variant="headingMd" as="h3">
//               Customer Information
//             </Text>
//             <div style={{ marginTop: "16px" }}>
//               <Text variant="bodyMd" as="p">
//                 <strong>Name:</strong> {selectedBooking.customerName}
//               </Text>
//               <Text variant="bodyMd" as="p">
//                 <strong>Email:</strong> {selectedBooking.customerEmail}
//               </Text>
//             </div>
//           </Card>

//           <Card sectioned>
//             <Text variant="headingMd" as="h3">
//               Booking Details
//             </Text>
//             <div style={{ marginTop: "16px" }}>
//               <Text variant="bodyMd" as="p">
//                 <strong>Service:</strong> {selectedBooking.serviceName}
//               </Text>
//               <Text variant="bodyMd" as="p">
//                 <strong>Date & Time:</strong> {selectedBooking.date} at {selectedBooking.time}
//               </Text>
//               <Text variant="bodyMd" as="p">
//                 <strong>Duration:</strong> {selectedBooking.duration}
//               </Text>
//               <Text variant="bodyMd" as="p">
//                 <strong>Price:</strong> {selectedBooking.price}
//               </Text>
//               <Text variant="bodyMd" as="p">
//                 <strong>Status:</strong> {getStatusBadge(selectedBooking.status)}
//               </Text>
//               <Text variant="bodyMd" as="p">
//                 <strong>Payment Status:</strong> {selectedBooking.paymentStatus}
//               </Text>
//               <Text variant="bodyMd" as="p">
//                 <strong>Booking Date:</strong> {selectedBooking.bookingDate}
//               </Text>
//               {selectedBooking.notes && (
//                 <Text variant="bodyMd" as="p">
//                   <strong>Notes:</strong> {selectedBooking.notes}
//                 </Text>
//               )}
//             </div>
//           </Card>

//           {selectedBooking.status === "pending" && (
//             <Card sectioned>
//               <Text variant="headingMd" as="h3">
//                 Actions
//               </Text>
//               <div style={{ marginTop: "16px" }}>
//                 <ButtonGroup>
//                   <Button
//                     variant="primary"
//                     onClick={() => {
//                       handleBookingAction(selectedBooking.id, "confirmed")
//                       setShowBookingDetailsModal(false)
//                     }}
//                   >
//                     Accept Booking
//                   </Button>
//                   <Button
//                     tone="critical"
//                     onClick={() => {
//                       handleBookingAction(selectedBooking.id, "rejected")
//                       setShowBookingDetailsModal(false)
//                     }}
//                   >
//                     Reject Booking
//                   </Button>
//                 </ButtonGroup>
//               </div>
//             </Card>
//           )}
//         </Stack>
//       </Modal.Section>
//     </Modal>
//   )

//   const toastMarkup = showToast ? <Toast content={toastMessage} onDismiss={() => setShowToast(false)} /> : null

//   const activator = (
//     <Button
//       onClick={() => setShowNotificationsPopover(!showNotificationsPopover)}
//       icon={NotificationMajor}
//       accessibilityLabel="Notifications"
//       badge={notifications.length > 0 ? notifications.length : undefined} // Show badge if notifications exist
//     />
//   )

//   const handleAcknowledgeNotification = useCallback((id) => {
//     setNotifications((prev) => prev.filter((notification) => notification.id !== id))
//   }, [])

//   const handleClearAllNotifications = useCallback(() => {
//     setNotifications([])
//     setShowNotificationsPopover(false)
//   }, [])

//   const notificationContent = (
//     <Card>
//       <Card.Section>
//         <Text variant="headingMd" as="h3">
//           Notifications ({notifications.length})
//         </Text>
//       </Card.Section>
//       <Card.Section>
//         {notifications.length > 0 ? (
//           <List>
//             {notifications.map((notification) => (
//               <List.Item key={notification.id}>
//                 <Stack alignment="center" distribution="equalSpacing">
//                   <div>
//                     <Text variant="bodyMd" as="p">
//                       {notification.message}
//                     </Text>
//                     <Text variant="bodySm" as="p" color="subdued">
//                       {notification.timestamp}
//                     </Text>
//                   </div>
//                   <Button size="slim" onClick={() => handleAcknowledgeNotification(notification.id)}>
//                     Acknowledge
//                   </Button>
//                 </Stack>
//               </List.Item>
//             ))}
//           </List>
//         ) : (
//           <Text variant="bodyMd" as="p" color="subdued">
//             No new notifications.
//           </Text>
//         )}
//       </Card.Section>
//       {notifications.length > 0 && (
//         <Card.Section>
//           <Button fullWidth onClick={handleClearAllNotifications}>
//             Clear All
//           </Button>
//         </Card.Section>
//       )}
//     </Card>
//   )

//   return (
//     <Frame>
//       <Page
//         title="Service Booking Manager"
//         tabs={tabs}
//         onTabChange={setActiveTab}
//         secondaryActions={
//           <Popover
//             active={showNotificationsPopover}
//             activator={activator}
//             onClose={() => setShowNotificationsPopover(false)}
//             ariaHaspopup={false}
//             sectioned
//           >
//             {notificationContent}
//           </Popover>
//         }
//       >
//         {renderContent()}
//         {serviceModal}
//         {serviceDetailsModal}
//         {bookingDetailsModal}
//         {toastMarkup}
//       </Page>
//     </Frame>
//   )
// }




"use client"

import { useState, useEffect, useCallback } from "react"
import {
  Page,
  Layout,
  Card,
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
  Stack,
  Divider,
  List,
  Frame,
  Popover,
} from "@shopify/polaris"
import {
  CalendarMajor,
  PlusMinor,
  EditMinor,
  DeleteMinor,
  ViewMinor,
  NotificationMajor,
  ClockMinor,
} from "@shopify/polaris-icons"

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
        slots: [
          { start: "09:00", end: "12:00" },
          { start: "13:00", end: "17:00" },
        ],
      },
      tuesday: { enabled: true, slots: [{ start: "09:00", end: "17:00" }] },
      wednesday: { enabled: true, slots: [{ start: "09:00", end: "17:00" }] },
      thursday: { enabled: true, slots: [{ start: "09:00", end: "17:00" }] },
      friday: { enabled: true, slots: [{ start: "09:00", end: "17:00" }] },
      saturday: { enabled: true, slots: [{ start: "10:00", end: "16:00" }] },
      sunday: { enabled: false, slots: [] },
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
      monday: { enabled: true, slots: [{ start: "06:00", end: "20:00" }] },
      tuesday: { enabled: true, slots: [{ start: "06:00", end: "20:00" }] },
      wednesday: { enabled: true, slots: [{ start: "06:00", end: "20:00" }] },
      thursday: { enabled: true, slots: [{ start: "06:00", end: "20:00" }] },
      friday: { enabled: true, slots: [{ start: "06:00", end: "20:00" }] },
      saturday: { enabled: true, slots: [{ start: "08:00", end: "18:00" }] },
      sunday: { enabled: true, slots: [{ start: "08:00", end: "18:00" }] },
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
      monday: { enabled: true, slots: [{ start: "18:00", end: "20:00" }] },
      tuesday: { enabled: false, slots: [] },
      wednesday: { enabled: true, slots: [{ start: "18:00", end: "20:00" }] },
      thursday: { enabled: false, slots: [] },
      friday: { enabled: true, slots: [{ start: "18:00", end: "20:00" }] },
      saturday: { enabled: true, slots: [{ start: "09:00", end: "11:00" }] },
      sunday: { enabled: true, slots: [{ start: "09:00", end: "11:00" }] },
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
    monday: { enabled: true, slots: [] },
    tuesday: { enabled: true, slots: [] },
    wednesday: { enabled: true, slots: [] },
    thursday: { enabled: true, slots: [] },
    friday: { enabled: true, slots: [] },
    saturday: { enabled: false, slots: [] },
    sunday: { enabled: false, slots: [] },
  })

  // Slot management states
  const [showSlotModal, setShowSlotModal] = useState(false)
  const [selectedDayForSlots, setSelectedDayForSlots] = useState("")
  const [newSlotStart, setNewSlotStart] = useState("")
  const [newSlotEnd, setNewSlotEnd] = useState("")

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
    const newService = {
      id: editingService ? editingService.id : String(services.length + 1),
      name: serviceName,
      description: serviceDescription,
      duration: Number.parseInt(serviceDuration),
      price: Number.parseFloat(servicePrice),
      paymentType,
      depositPercentage: paymentType === "deposit" ? Number.parseInt(depositPercentage) : undefined,
      bufferTime: Number.parseInt(bufferTime),
      maxParticipants: Number.parseInt(maxParticipants),
      allowOverbooking,
      availability, // Use the updated availability with slots
      status: "active",
      totalBookings: editingService ? editingService.totalBookings : 0,
      totalRevenue: editingService ? editingService.totalRevenue : 0,
      pendingBookings: editingService ? editingService.pendingBookings : 0,
      confirmedBookings: editingService ? editingService.confirmedBookings : 0,
    }

    if (editingService) {
      setServices(services.map((s) => (s.id === editingService.id ? newService : s)))
      setToastMessage("Service updated successfully!")
    } else {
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
    setAvailability({
      monday: { enabled: true, slots: [] },
      tuesday: { enabled: true, slots: [] },
      wednesday: { enabled: true, slots: [] },
      thursday: { enabled: true, slots: [] },
      friday: { enabled: true, slots: [] },
      saturday: { enabled: false, slots: [] },
      sunday: { enabled: false, slots: [] },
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
    // Ensure availability is correctly loaded, including slots
    setAvailability(
      service.availability || {
        monday: { enabled: true, slots: [] },
        tuesday: { enabled: true, slots: [] },
        wednesday: { enabled: true, slots: [] },
        thursday: { enabled: true, slots: [] },
        friday: { enabled: true, slots: [] },
        saturday: { enabled: false, slots: [] },
        sunday: { enabled: false, slots: [] },
      },
    )
    setShowServiceModal(true)
  }

  const handleDeleteService = (serviceId) => {
    setServices(services.filter((s) => s.id !== serviceId))
    setToastMessage("Service deleted successfully!")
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

  const handleOpenSlotModal = (day) => {
    setSelectedDayForSlots(day)
    setShowSlotModal(true)
    setNewSlotStart("")
    setNewSlotEnd("")
  }

  const handleAddSlot = () => {
    if (newSlotStart && newSlotEnd) {
      setAvailability((prev) => ({
        ...prev,
        [selectedDayForSlots]: {
          ...prev[selectedDayForSlots],
          slots: [...prev[selectedDayForSlots].slots, { start: newSlotStart, end: newSlotEnd }].sort((a, b) =>
            a.start.localeCompare(b.start),
          ),
        },
      }))
      setNewSlotStart("")
      setNewSlotEnd("")
    }
  }

  const handleRemoveSlot = (indexToRemove) => {
    setAvailability((prev) => ({
      ...prev,
      [selectedDayForSlots]: {
        ...prev[selectedDayForSlots],
        slots: prev[selectedDayForSlots].slots.filter((_, index) => index !== indexToRemove),
      },
    }))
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
            <Button variant="primary" onClick={() => setShowServiceModal(true)} icon={PlusMinor}>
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
                    <div style={{ display: "flex", flexWrap: "wrap", gap: "4px" }}>
                      {Object.entries(service.availability || {}).map(
                        ([day, schedule]) =>
                          schedule.enabled && (
                            <Badge key={day} status="info">
                              {day.charAt(0).toUpperCase() + day.slice(1)}:{" "}
                              
                            </Badge>
                          ),
                      )}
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
                      <Button onClick={() => handleViewServiceDetails(service)} icon={ViewMinor}>
                        View All Bookings
                      </Button>
                      <Button onClick={() => handleEditService(service)} icon={EditMinor}>
                        Edit Service
                      </Button>
                      <Button tone="critical" onClick={() => handleDeleteService(service.id)} icon={DeleteMinor}>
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
                  <Button variant="primary" onClick={() => setShowServiceModal(true)} icon={PlusMinor}>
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
              <CalendarMajor />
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
                  <Button onClick={() => handleOpenSlotModal(day)} icon={ClockMinor} plain>
                    Manage Slots
                  </Button>
                )}
              </FormLayout.Group>
            </div>
          ))}
        </FormLayout>
      </Modal.Section>
    </Modal>
  )

  const slotManagementModal = (
    <Modal
      open={showSlotModal}
      onClose={() => setShowSlotModal(false)}
      title={`Manage Slots for ${selectedDayForSlots.charAt(0).toUpperCase() + selectedDayForSlots.slice(1)}`}
      primaryAction={{
        content: "Done",
        onAction: () => setShowSlotModal(false),
      }}
    >
      <Modal.Section>
        <FormLayout>
          <Text variant="headingSm" as="h4">
            Existing Slots
          </Text>
          {availability[selectedDayForSlots]?.slots.length > 0 ? (
            <List>
              {availability[selectedDayForSlots].slots.map((slot, index) => (
                <List.Item key={index}>
                  <Stack alignment="center" distribution="equalSpacing">
                    <Text variant="bodyMd" as="p">
                      {slot.start} - {slot.end}
                    </Text>
                    <Button size="slim" tone="critical" onClick={() => handleRemoveSlot(index)}>
                      Remove
                    </Button>
                  </Stack>
                </List.Item>
              ))}
            </List>
          ) : (
            <Text variant="bodySm" as="p" color="subdued">
              No slots created for this day.
            </Text>
          )}

          <Divider />

          <Text variant="headingSm" as="h4">
            Add New Slot
          </Text>
          <FormLayout.Group>
            <TextField label="Start Time" type="time" value={newSlotStart} onChange={setNewSlotStart} />
            <TextField label="End Time" type="time" value={newSlotEnd} onChange={setNewSlotEnd} />
          </FormLayout.Group>
          <Button primary onClick={handleAddSlot} disabled={!newSlotStart || !newSlotEnd}>
            Add Slot
          </Button>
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
                {Object.entries(selectedService.availability || {}).map(([day, schedule]) => (
                  <List.Item key={day}>
                    <Stack alignment="center" distribution="equalSpacing">
                      <Text variant="bodyMd" as="p">
                        <strong>{day.charAt(0).toUpperCase() + day.slice(1)}:</strong>
                      </Text>
                      <div>
                        {schedule.enabled ? (
                          schedule.slots && schedule.slots.length > 0 ? (
                            schedule.slots.map((slot, idx) => (
                              <Text key={idx} variant="bodySm" as="p">
                                {slot.start} - {slot.end}
                              </Text>
                            ))
                          ) : (
                            <Text variant="bodySm" as="p" color="subdued">
                              No slots defined
                            </Text>
                          )
                        ) : (
                          <Text variant="bodySm" as="p" color="subdued">
                            Disabled
                          </Text>
                        )}
                      </div>
                    </Stack>
                  </List.Item>
                ))}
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

  const toastMarkup = showToast ? <Toast content={toastMessage} onDismiss={() => setShowToast(false)} /> : null

  const activator = (
    <Button
      onClick={() => setShowNotificationsPopover(!showNotificationsPopover)}
      icon={NotificationMajor}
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
        {renderContent()}
        {serviceModal}
        {slotManagementModal} {/* Add the new slot management modal here */}
        {serviceDetailsModal}
        {bookingDetailsModal}
        {toastMarkup}
      </Page>
    </Frame>
  )
}
