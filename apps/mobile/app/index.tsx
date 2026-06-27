import { Redirect } from "expo-router";

// Entry point — send users into the tab navigator.
export default function Index() {
  return <Redirect href="/(tabs)/browse" />;
}
