FROM maven:3.9-eclipse-temurin-21 AS build
ARG SERVICE_MODULE
WORKDIR /app
COPY . .
RUN mvn -B -pl "${SERVICE_MODULE}" -am clean package -DskipTests

FROM eclipse-temurin:21-jre
ARG SERVICE_MODULE
WORKDIR /app
COPY --from=build /app/${SERVICE_MODULE}/target/*.jar app.jar
EXPOSE 8080
ENTRYPOINT ["java", "-jar", "app.jar"]
