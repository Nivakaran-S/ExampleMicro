# Use the official .NET SDK image for building
FROM mcr.microsoft.com/dotnet/sdk:9.0 AS build
WORKDIR /src

# Copy project files and restore dependencies
COPY ["./Backend/Services/NotificationService/NotificationService.csproj", "Backend/Services/NotificationService/"]
COPY ["./Backend/Shared/Shared.csproj", "Backend/Shared/"]
RUN dotnet restore "Backend/Services/NotificationService/NotificationService.csproj"

# Copy the remaining source code and build
COPY . .
WORKDIR "/src/Backend/Services/NotificationService"
RUN dotnet build "NotificationService.csproj" -c Release -o /app/build

# Publish the application
FROM build AS publish
RUN dotnet publish "NotificationService.csproj" -c Release -o /app/publish /p:UseAppHost=false

# Use the official .NET Runtime image for the final stage (Worker service, smaller base)
FROM mcr.microsoft.com/dotnet/runtime:9.0 AS final
WORKDIR /app
COPY --from=publish /app/publish .

ENTRYPOINT ["dotnet", "NotificationService.dll"]
