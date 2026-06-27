import { Text, View } from "react-native";

export default function Profile() {
  return (
    <View className="flex-1 items-center justify-center bg-white">
      <Text className="text-lg font-semibold">Profile</Text>
      <Text className="mt-1 text-gray-500">Your account goes here.</Text>
    </View>
  );
}
