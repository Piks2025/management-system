import React from "react";
import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { AdminHomeScreen } from "../screens/admin/AdminHomeScreen";
import { JobCardDetailScreen } from "../screens/JobCardDetailScreen";
import { RootStackParamList } from "./types";

const Stack = createNativeStackNavigator<RootStackParamList>();

export function RootNavigator() {
  return (
    <NavigationContainer>
      <Stack.Navigator
        initialRouteName="AdminHome"
        screenOptions={{
          headerStyle: { backgroundColor: "#0B1F3A" },
          headerTintColor: "#FFFFFF",
          headerTitleStyle: { fontWeight: "700" },
        }}
      >
        <Stack.Screen name="AdminHome" component={AdminHomeScreen} options={{ headerShown: false }} />
        <Stack.Screen
          name="JobCardDetail"
          component={JobCardDetailScreen}
          options={{ title: "Job Card" }}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
