import { Modal, FormLayout, TextField, Select, Checkbox, Divider } from "@shopify/polaris";
import MultiDatePicker from "./Multidatepicker";

const ServiceFormModal = ({
  show,
  onClose,
  onSubmit,
  isEditing,
  formData,
  onFormChange,
  selectedDates,
  onDateSelection,
  datePickerRef,
  editingService = null,
  bookedDates = []
}) => {
  
  // Debug logs
  // console.log("=== SERVICEFORMMODAL PROPS ===");
  // console.log("selectedDates:", selectedDates);
  // console.log("bookedDates:", bookedDates);
  // console.log("isEditing:", isEditing);

  return (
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
              label="Price (In Your Store Currency)"
              type="number"
              value={formData.servicePrice}
              onChange={(value) => onFormChange('servicePrice', value)}
              
            />
          </FormLayout.Group>
          {/* <Select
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
          )} */}
          {/* <FormLayout.Group>
            <TextField  style={{ display:"none" }}
              label="Max Participants"
              type="number"
              value={formData.maxParticipants}
              onChange={(value) => onFormChange('maxParticipants', value)}
            />
          </FormLayout.Group> */}
          {/* <Checkbox
            label="Allow Overbooking"
            checked={formData.allowOverbooking}
            onChange={(value) => onFormChange('allowOverbooking', value)}
            helpText="Allow bookings even when at capacity"
          /> */}
          <Checkbox
            label="Advance Payment"
            checked={formData.advancePayment}
            onChange={(value) => onFormChange('advancePayment', value)}
            helpText="Allow Advance Payment to take the payment advance from the user"
          />
          {formData.advancePayment && (
            <TextField
              label="Advance Payment Price (In Your Store Currency)"
              type="number"
              value={formData.advancePaymentPrice}
              onChange={(value) => onFormChange('advancePaymentPrice', value)}
              placeholder="e.g., 50 "
            />
          )}
          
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
          
          {/* MultiDatePicker Component with correct props */}
          <div style={{ marginTop: "16px" }}>
            <MultiDatePicker  
              ref={datePickerRef}
              onSave={onDateSelection}
              initialDates={selectedDates}
              bookedDates={bookedDates}
              serviceData={editingService}
            />
          </div>
        </FormLayout>
      </Modal.Section>
    </Modal>
  );
};

export default ServiceFormModal;
