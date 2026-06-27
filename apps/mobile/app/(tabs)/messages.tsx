import { Text, View } from "react-native";

export default function Messages() {
  return (
    <View className="flex-1 items-center justify-center bg-white">
      <Text className="text-lg font-semibold">Messages</Text>
      <Text className="mt-1 text-gray-500">Conversations go here.</Text>
    </View>
  );
}
