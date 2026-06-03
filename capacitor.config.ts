import type { CapacitorConfig } from "@capacitor/cli";

const config: CapacitorConfig = {
  appId: "app.sparkplan.mobile",
  appName: "SparkPlan",
  webDir: "dist",
  server: {
    androidScheme: "https"
  }
};

export default config;
