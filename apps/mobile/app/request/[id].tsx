import { useLocalSearchParams } from "expo-router";
import { Text, View } from "react-native";

export default function RequestDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return (
    <View className="flex-1 items-center justify-center bg-white">
      <Text className="text-lg font-semibold">Request</Text>
      <Text className="mt-1 text-gray-500">id: {id}</Text>
    </View>
  );
}
