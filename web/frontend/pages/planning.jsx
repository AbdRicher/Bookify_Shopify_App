import React, { useEffect, useState } from "react";
import {
  Page,
  Layout,
  Card,
  Button,
  Banner,
  Text,
  BlockStack,
  InlineGrid,
  Modal,
  List,
} from "@shopify/polaris";
import { useNavigate } from "react-router-dom";
import { useAuthenticatedFetch } from "../hooks/useAuthenticatedFetch";

export default function Planning() {
  const fetch = useAuthenticatedFetch();
  const navigate = useNavigate();

  // Unified state that holds both the plan type and the current service count
  const [planInfo, setPlanInfo] = useState({ plan: "Free", serviceCount: 0 });
  const [isUpgradeModalOpen, setIsUpgradeModalOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isUpgrading, setIsUpgrading] = useState(false);
  const [loadError, setLoadError] = useState(null);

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

  useEffect(() => {
    let isMounted = true;

    const fetchPlanData = async () => {
      setIsLoading(true);
      setLoadError(null);

      try {
        const planState = await fetchLatestPlanInfo();

        if (isMounted) {
          setPlanInfo(planState);
        }
      } catch (e) {
        if (isMounted) setLoadError(e.message || "Failed to load plans");
      } finally {
        if (isMounted) setIsLoading(false);
      }
    };

    fetchPlanData();

    return () => {
      isMounted = false;
    };
    // The comment below tells your code editor to ignore the missing 'fetch' dependency
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleCreateService = async () => {
    try {
      setLoadError(null);

      const latestPlanInfo = await fetchLatestPlanInfo();
      setPlanInfo(latestPlanInfo);

      if (latestPlanInfo.plan === "Free" && latestPlanInfo.serviceCount >= 3) {
        setIsUpgradeModalOpen(true);
        return;
      }

      navigate("/services");
    } catch (e) {
      setLoadError(
        e.message || "Failed to verify your plan before creating a service.",
      );
    }
  };

  const handleUpgradeClick = async () => {
    setIsUpgrading(true);
    setLoadError(null);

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
      setLoadError(
        e.message || "Something went wrong while trying to upgrade.",
      );
    } finally {
      setIsUpgrading(false);
      setIsUpgradeModalOpen(false);
    }
  };

  const bannerTitle = isLoading
    ? "Loading your dashboard…"
    : `You are currently on the ${planInfo.plan} Plan`;

  const bannerTone = planInfo.plan === "Pro" ? "success" : "info";

  return (
    <Page title="Services Dashboard">
      <Layout>
        <Layout.Section>
          {loadError ? (
            <Banner title="Error" tone="critical">
              <p>{loadError}</p>
            </Banner>
          ) : null}

          <Banner title={bannerTitle} tone={bannerTone}>
            <p>
              {planInfo.plan === "Free"
                ? `You have created ${planInfo.serviceCount} of 3 free services. Upgrade to Pro to unlock unlimited service creation.`
                : `You have created ${planInfo.serviceCount} services. You have full access to all premium features.`}
            </p>
          </Banner>
        </Layout.Section>

        <Layout.Section>
          <Card>
            <BlockStack gap="400">
              <Text as="h2" variant="headingMd">
                Manage Services
              </Text>
              <Text as="p">
                Create and manage the services you offer to your customers.
              </Text>
              <Button
                variant="primary"
                onClick={handleCreateService}
                disabled={isLoading}
              >
                Create New Service
              </Button>
            </BlockStack>
          </Card>
        </Layout.Section>

        <Layout.Section>
          <Text as="h2" variant="headingLg">
            Subscription Plans
          </Text>
          <div style={{ marginTop: "16px" }}>
            <InlineGrid columns={2} gap="400">
              <Card>
                <BlockStack gap="400">
                  <Text as="h3" variant="headingMd">
                    Free Plan
                  </Text>
                  <Text as="p" variant="headingLg">
                    $0 / month
                  </Text>
                  <List>
                    <List.Item>Basic dashboard access</List.Item>
                    <List.Item>Create up to 3 services</List.Item>
                    <List.Item>Standard support</List.Item>
                  </List>
                  <Button disabled={isLoading || planInfo.plan === "Free"}>
                    Current Plan
                  </Button>
                </BlockStack>
              </Card>

              <Card background="bg-surface-success">
                <BlockStack gap="400">
                  <Text as="h3" variant="headingMd">
                    Pro Plan
                  </Text>
                  <Text as="p" variant="headingLg">
                    $5 / month
                  </Text>
                  <List>
                    <List.Item>Unlimited service creation</List.Item>
                    <List.Item>Advanced analytics</List.Item>
                    <List.Item>Priority support</List.Item>
                  </List>
                  <Button
                    variant="primary"
                    disabled={isLoading || planInfo.plan === "Pro"}
                    loading={isUpgrading}
                    onClick={handleUpgradeClick}
                  >
                    {planInfo.plan === "Pro"
                      ? "Current Plan"
                      : "Upgrade to Pro"}
                  </Button>
                </BlockStack>
              </Card>
            </InlineGrid>
          </div>
        </Layout.Section>
      </Layout>

      <Modal
        open={isUpgradeModalOpen}
        onClose={() => setIsUpgradeModalOpen(false)}
        title="Upgrade Required"
        primaryAction={{
          content: "Upgrade to Pro for $5",
          onAction: handleUpgradeClick,
          loading: isUpgrading,
        }}
        secondaryActions={[
          {
            content: "Cancel",
            onAction: () => setIsUpgradeModalOpen(false),
            disabled: isUpgrading,
          },
        ]}
      >
        <Modal.Section>
          <Text as="p">
            You have reached the limit of 3 services on the Free plan. To create
            more services and unlock premium features, please upgrade to the Pro
            plan.
          </Text>
        </Modal.Section>
      </Modal>
    </Page>
  );
}
