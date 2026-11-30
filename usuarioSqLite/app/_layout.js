import { useEffect, useState } from "react";
import { View, ActivityIndicator } from "react-native";
import { Stack } from "expo-router";
import { inicializarBaseDatos } from "../database/database";

export default function RootLayout() {
  const [listo, setListo] = useState(false);

  useEffect(() => {
    let montado = true;
    (async () => {
      try {
        await inicializarBaseDatos();
      } catch (error) {
        console.error("Error inicializando SQLite:", error);
      } finally {
        if (montado) setListo(true);
      }
    })();
    return () => {
      montado = false;
    };
  }, []);

  if (!listo) {
    return (
      <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  return (
    <Stack>
      <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
      <Stack.Screen name="detalle" options={{ title: "Detalle del Usuario" }} />
      <Stack.Screen name="actualiza" options={{ title: "Actualizar Usuario" }} />
    </Stack>
  );
}