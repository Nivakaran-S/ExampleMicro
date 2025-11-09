using Confluent.Kafka;
using Microsoft.AspNetCore.Builder;
using Microsoft.AspNetCore.Hosting;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Hosting;
using System.Net;

// This is the core .NET Identity Microservice
var builder = WebApplication.CreateBuilder(args);

// --- Configure Services ---

// 1. Add Controllers
builder.Services.AddControllers();

// 2. Configure Kafka Producer (for publishing UserRegisteredEvent)
// Assuming Kafka is available via the 'kafka' hostname in Kubernetes/Docker Compose
var producerConfig = new ProducerConfig 
{ 
    BootstrapServers = builder.Configuration["Kafka:BootstrapServers"] ?? "kafka:9092",
    ClientId = Dns.GetHostName(),
};
builder.Services.AddSingleton<IProducer<string, string>>(new ProducerBuilder<string, string>(producerConfig).Build());

// 3. Add Swagger/OpenAPI for testing and documentation
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen();

// --- Application Building ---
var app = builder.Build();

// --- Configure Middleware ---

if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI();
}

// NOTE: We don't need Keycloak JWT validation here (it's done by the API Gateway).
// This service assumes it receives authenticated and authorized requests from Ocelot.

app.UseRouting();
app.UseAuthorization(); // This is needed if we implement internal [Authorize] attributes later

// Map controllers for Identity endpoints
app.MapControllers();

app.Run();
