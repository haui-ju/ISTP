export interface EnvironmentConfig {
  environment: "development" | "production" | "staging" | "beta";
  logLevel: "debug" | "info" | "warn" | "error";
  apiPrefix: string;
  timeout: number;
  enableRequestLogging: boolean;
}

export const getEnvironmentConfig = (env: any): EnvironmentConfig => {
  const environment = env.ENVIRONMENT || "development";

  const configs: Record<string, EnvironmentConfig> = {
    development: {
      environment: "development",
      logLevel: "debug",
      apiPrefix: "/api",
      timeout: 30000,
      enableRequestLogging: true,
    },
    production: {
      environment: "production",
      logLevel: "error",
      apiPrefix: "/api",
      timeout: 15000,
      enableRequestLogging: false,
    },
    staging: {
      environment: "staging",
      logLevel: "info",
      apiPrefix: "/api",
      timeout: 20000,
      enableRequestLogging: true,
    },
    beta: {
      environment: "beta",
      logLevel: "info",
      apiPrefix: "/api",
      timeout: 20000,
      enableRequestLogging: true,
    },
  };

  return configs[environment] || configs.development;
};

// Helper para logging según nivel de configuración
export const shouldLog = (
  currentLevel: string,
  configLevel: string
): boolean => {
  const levels = ["debug", "info", "warn", "error"];
  return levels.indexOf(currentLevel) >= levels.indexOf(configLevel);
};
