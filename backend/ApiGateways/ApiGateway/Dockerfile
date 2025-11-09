# Use the official .NET SDK image for building
FROM mcr.microsoft.com/dotnet/sdk:9.0 AS build
WORKDIR /src

# Copy all projects/solution files and restore dependencies
COPY ["./Backend/ApiGateways/ApiGateway/ApiGateway.csproj", "Backend/ApiGateways/ApiGateway/"]
# Copy shared components for restore to succeed
COPY ["./Backend/Shared/Shared.csproj", "Backend/Shared/"] 
RUN dotnet restore "Backend/ApiGateways/ApiGateway/ApiGateway.csproj"

# Copy the remaining source code and build
COPY . .
WORKDIR "/src/Backend/ApiGateways/ApiGateway"
RUN dotnet build "ApiGateway.csproj" -c Release -o /app/build

# Publish the application
FROM build AS publish
RUN dotnet publish "ApiGateway.csproj" -c Release -o /app/publish /p:UseAppHost=false

# Use the official .NET ASP.NET runtime image for the final stage (smaller size)
FROM mcr.microsoft.com/dotnet/aspnet:9.0 AS final
WORKDIR /app
COPY --from=publish /app/publish .

# Expose the default Ocelot port (adjusted to 80 for k8s/docker best practice)
ENV ASPNETCORE_URLS=http://+:80
EXPOSE 80

ENTRYPOINT ["dotnet", "ApiGateway.dll"]
