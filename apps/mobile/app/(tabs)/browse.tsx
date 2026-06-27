import { Text, View } from "react-native";

export default function Browse() {
  return (
    <View className="flex-1 items-center justify-center bg-white">
      <Text className="text-lg font-semibold">Browse</Text>
      <Text className="mt-1 text-gray-500">Listings & requests go here.</Text>
    </View>
  );
}
