using IotECommerce.NotificationService.Consumers;
using Confluent.Kafka;
using System.Net;

var hostBuilder = Host.CreateApplicationBuilder(args);

// Configure Kafka Consumer configuration
hostBuilder.Services.AddSingleton(provider =>
{
    var config = new ConsumerConfig
    {
        BootstrapServers = hostBuilder.Configuration["Kafka:BootstrapServers"] ?? "kafka:9092",
        GroupId = "notification-consumer-group",
        AutoOffsetReset = AutoOffsetReset.Earliest,
        ClientId = Dns.GetHostName()
    };
    return new ConsumerBuilder<string, string>(config).Build();
});

// Register the Kafka Worker Service (Background Service)
hostBuilder.Services.AddHostedService<UserCreatedConsumer>();

var host = hostBuilder.Build();
await host.RunAsync();
