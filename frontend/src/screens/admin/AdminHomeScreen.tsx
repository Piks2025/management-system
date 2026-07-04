import React, { useState } from "react";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { StyleSheet, View } from "react-native";
import { colors } from "../../theme/colors";
import { RootStackParamList } from "../../navigation/types";
import { Sidebar, AdminTab } from "./components/Sidebar";
import { TopBar } from "./components/TopBar";
import { AddJobModal } from "./components/AddJobModal";
import { DashboardPanel } from "./panels/DashboardPanel";
import { BookingsPanel } from "./panels/BookingsPanel";
import { WeeklyPlanPanel } from "./panels/WeeklyPlanPanel";
import { StaffPanel } from "./panels/StaffPanel";
import { ReportsPanel } from "./panels/ReportsPanel";

type Props = NativeStackScreenProps<RootStackParamList, "AdminHome">;

export function AdminHomeScreen({ navigation }: Props) {
  const [activeTab, setActiveTab] = useState<AdminTab>("dashboard");
  const [searchQuery, setSearchQuery] = useState("");
  const [addJobVisible, setAddJobVisible] = useState(false);
  const [reloadToken, setReloadToken] = useState(0);

  return (
    <View style={styles.root}>
      <Sidebar active={activeTab} onSelect={setActiveTab} />

      <View style={styles.content}>
        <TopBar
          searchValue={searchQuery}
          onSearchChange={setSearchQuery}
          onAddNewJob={() => setAddJobVisible(true)}
        />

        {activeTab === "dashboard" && (
          <DashboardPanel
            searchQuery={searchQuery}
            reloadToken={reloadToken}
            onOpenJobCard={(jobCardId) => navigation.navigate("JobCardDetail", { jobCardId })}
          />
        )}
        {activeTab === "bookings" && <BookingsPanel />}
        {activeTab === "weeklyPlan" && <WeeklyPlanPanel />}
        {activeTab === "staff" && <StaffPanel />}
        {activeTab === "reports" && <ReportsPanel />}
      </View>

      <AddJobModal
        visible={addJobVisible}
        onClose={() => setAddJobVisible(false)}
        onCreated={() => setReloadToken((t) => t + 1)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, flexDirection: "row", backgroundColor: colors.background },
  content: { flex: 1 },
});
