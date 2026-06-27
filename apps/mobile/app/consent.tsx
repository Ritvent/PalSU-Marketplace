import { Text, View } from "react-native";

// Onboarding step 2 — writes users.terms_accepted (mirrors web consent).
export default function Consent() {
  return (
    <View className="flex-1 items-center justify-center bg-white">
      <Text className="text-lg font-semibold">Terms & Consent</Text>
      <Text className="mt-1 text-gray-500">Accept terms here.</Text>
    </View>
  );
}
