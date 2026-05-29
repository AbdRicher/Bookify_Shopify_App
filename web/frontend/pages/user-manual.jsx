import { useNavigate } from "react-router-dom";
import {
  Badge,
  Banner,
  BlockStack,
  Button,
  Card,
  Layout,
  List,
  Page,
  Text,
  TextContainer,
} from "@shopify/polaris";
import { TitleBar } from "@shopify/app-bridge-react";

const guideSections = [
  {
    title: "1. Set up office timings first",
    description:
      "Before creating services, configure your office timings so the app can generate service slots that match your availability.",
  },
  {
    title: "2. Understand your plan limits",
    description:
      "Free plan stores can create up to 3 services. Pro plan stores can create unlimited services.",
  },
  {
    title: "3. Create services with date-based slots",
    description:
      "Each service you create can be shown on your storefront so customers can book from the dates and time slots you select.",
  },
  {
    title: "4. Track unpaid and pending bookings",
    description:
      "If a customer reaches checkout but does not complete payment, the booking will stay pending so you can follow up manually.",
  },
  {
    title: "5. Confirm and complete service flow",
    description:
      "Use the Services page to review pending bookings, confirm requests, keep an eye on confirmed services, and mark work as completed.",
  },
  {
    title: "6. Review revenue and performance",
    description:
      "Your services page shows revenue, bookings, and service activity so you can measure what is working best.",
  },
];

const bestPractices = [
  "Keep office timings aligned with your real working hours to avoid booking conflicts.",
  "Create clear service descriptions so customers know what they are buying.",
  "Use realistic durations and buffer time to reduce back-to-back scheduling issues.",
  "Monitor pending bookings daily so you can recover missed payments faster.",
  "Review revenue trends to identify your most profitable services.",
  "Upgrade to Pro when you need more than 3 services or want to scale faster.",
];

export default function UserManual() {
  const navigate = useNavigate();

  return (
    <Page
      title="User Manual"
      subtitle="A quick guide to setting up and running your Bookify service workflow"
      primaryAction={{
        content: "Go to Services",
        onAction: () => navigate("/services"),
      }}
      secondaryActions={[
        {
          content: "Open Planning",
          onAction: () => navigate("/planning"),
        },
      ]}
    >
      <TitleBar title="User Manual" />

      <Layout>
        <Layout.Section>
          <Banner tone="info" title="Start here">
            <p>
              This guide explains the full service setup flow from office timing
              configuration to revenue tracking.
            </p>
          </Banner>
        </Layout.Section>

        <Layout.Section>
          <Card>
            <BlockStack gap="500">
              <div>
                <Text variant="headingLg" as="h2">
                  How Bookify works
                </Text>
                <Text variant="bodyMd" as="p" tone="subdued">
                  Follow these steps in order to keep your store setup clean and
                  your service workflow synced.
                </Text>
              </div>

              <div
                style={{
                  display: "grid",
                  gap: "16px",
                  gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))",
                }}
              >
                {guideSections.map((section) => (
                  <Card key={section.title}>
                    <div style={{ padding: "20px" }}>
                      <BlockStack gap="300">
                        <div
                          style={{
                            display: "flex",
                            gap: "8px",
                            alignItems: "center",
                          }}
                        >
                          <Badge tone="info">Step</Badge>
                          <Text variant="headingSm" as="h3">
                            {section.title}
                          </Text>
                        </div>
                        <TextContainer>
                          <p>{section.description}</p>
                        </TextContainer>
                      </BlockStack>
                    </div>
                  </Card>
                ))}
              </div>
            </BlockStack>
          </Card>
        </Layout.Section>

        <Layout.Section oneHalf>
          <Card>
            <div style={{ padding: "20px" }}>
              <BlockStack gap="400">
                <Text variant="headingMd" as="h2">
                  Practical tips
                </Text>
                <List>
                  {bestPractices.map((item) => (
                    <List.Item key={item}>{item}</List.Item>
                  ))}
                </List>
              </BlockStack>
            </div>
          </Card>
        </Layout.Section>

        <Layout.Section oneHalf>
          <Card>
            <div style={{ padding: "20px" }}>
              <BlockStack gap="400">
                <Text variant="headingMd" as="h2">
                  Quick actions
                </Text>
                <TextContainer>
                  <p>
                    Use Planning to check your current subscription state and go
                    to Services to create or manage service offerings.
                  </p>
                </TextContainer>
                <div style={{ display: "flex", gap: "12px", flexWrap: "wrap" }}>
                  <Button
                    variant="primary"
                    onClick={() => navigate("/planning")}
                  >
                    Open Planning
                  </Button>
                  <Button onClick={() => navigate("/services")}>
                    Open Services
                  </Button>
                </div>
              </BlockStack>
            </div>
          </Card>
        </Layout.Section>
      </Layout>
    </Page>
  );
}
