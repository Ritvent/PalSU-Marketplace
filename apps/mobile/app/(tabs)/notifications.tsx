import { Text, View } from "react-native";

export default function Notifications() {
  return (
    <View className="flex-1 items-center justify-center bg-white">
      <Text className="text-lg font-semibold">Notifications</Text>
      <Text className="mt-1 text-gray-500">In-app notifications go here.</Text>
    </View>
  );
}
