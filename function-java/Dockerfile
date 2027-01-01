FROM maven:3.9.11-eclipse-temurin-25-alpine AS build
WORKDIR /app

ARG DIR=spring-worker

# Descriptor y dependencias
COPY ${DIR}/pom.xml .
RUN mvn dependency:go-offline

# Código fuente
COPY ${DIR}/src ./src
RUN mvn clean package -DskipTests

FROM eclipse-temurin:25-jre-alpine AS runtime
WORKDIR /app

# Copiar JAR generado
COPY --from=build /app/target/*.jar app.jar

EXPOSE 8080

# arquitectura amd64 Cloudflare
ARG TARGETARCH=amd64

ENTRYPOINT ["java", "-jar", "app.jar"]
