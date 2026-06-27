import { Text, View } from "react-native";

// Onboarding step 1 — writes users.role / users.college (mirrors web setup).
export default function Setup() {
  return (
    <View className="flex-1 items-center justify-center bg-white">
      <Text className="text-lg font-semibold">Set up your account</Text>
      <Text className="mt-1 text-gray-500">Role & college go here.</Text>
    </View>
  );
}
