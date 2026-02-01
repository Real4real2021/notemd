import { Tabs } from "expo-router";
import { Compass, Home, PenTool, Users } from "lucide-react-native";
import React from "react";
import { Platform } from "react-native";

import { TabBarProvider, useTabBar } from "@/components/TabBarContext";
import { useColorScheme } from "@/components/useColorScheme";
import Colors from "@/constants/Colors";
import { BottomTabBar } from "@react-navigation/bottom-tabs";
import Animated, { useAnimatedStyle } from "react-native-reanimated";

export default function TabLayout() {
  const colorScheme = useColorScheme() ?? "light";
  const colors = Colors[colorScheme];

  return (
    <TabBarProvider>
      <TabNavigator />
    </TabBarProvider>
  );
}

function TabNavigator() {
  const colorScheme = useColorScheme() ?? "light";
  const colors = Colors[colorScheme];
  const { tabBarOpacity } = useTabBar();

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: tabBarOpacity.value,
    pointerEvents: tabBarOpacity.value > 0.5 ? "auto" : "none",
  }));

  return (
    <Tabs
      tabBar={(props) => (
        <Animated.View style={animatedStyle}>
          <BottomTabBar {...props} />
        </Animated.View>
      )}
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.tint,
        tabBarInactiveTintColor: colors.tabIconDefault,
        tabBarStyle: {
          position: "absolute",
          borderTopWidth: 0,
          elevation: 0,
          height: Platform.OS === "ios" ? 88 : 68,
          backgroundColor: "transparent",
        },
        tabBarBackground: () => null,
        headerStyle: {
          backgroundColor: colors.background,
          elevation: 0,
          shadowOpacity: 0,
        },
        headerTitleStyle: {
          fontWeight: "800",
          fontSize: 20,
          color: colors.text,
        },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: "Home",
          tabBarIcon: ({ color }) => <Home color={color} size={24} />,
        }}
      />
      <Tabs.Screen
        name="explore"
        options={{
          title: "Explore",
          tabBarIcon: ({ color }) => <Compass color={color} size={24} />,
        }}
      />
      <Tabs.Screen
        name="editor"
        options={{
          title: "Notes",
          tabBarIcon: ({ color }) => <PenTool color={color} size={24} />,
        }}
      />
      <Tabs.Screen
        name="collaborate"
        options={{
          title: "Shared",
          tabBarIcon: ({ color }) => <Users color={color} size={24} />,
        }}
      />
    </Tabs>
  );
}
