using Confluent.Kafka;
using IotECommerce.Shared.Events;
using System.Text.Json;
using System.Threading;
using System.Threading.Tasks;

namespace IotECommerce.NotificationService.Consumers
{
    public class UserCreatedConsumer : BackgroundService
    {
        private readonly IConsumer<string, string> _consumer;
        private readonly ILogger<UserCreatedConsumer> _logger;
        private const string Topic = "users_topic";

        public UserCreatedConsumer(IConsumer<string, string> consumer, ILogger<UserCreatedConsumer> logger)
        {
            _consumer = consumer;
            _logger = logger;
        }

        protected override async Task ExecuteAsync(CancellationToken stoppingToken)
        {
            _logger.LogInformation($"Kafka Consumer started for topic: {Topic}");
            
            _consumer.Subscribe(Topic);

            while (!stoppingToken.IsCancellationRequested)
            {
                try
                {
                    // Consume message with a timeout
                    var consumeResult = _consumer.Consume(stoppingToken);

                    // Deserialize the event
                    var eventMessage = consumeResult.Message.Value;
                    var userEvent = JsonSerializer.Deserialize<UserCreatedEvent>(eventMessage);

                    if (userEvent != null)
                    {
                        // --- Core Business Logic: Send Notification ---
                        _logger.LogInformation(
                            "--- Event Received --- \n" +
                            "User ID: {UserId} \n" +
                            "Email: {Email} \n" +
                            "Role: {Role} \n" +
                            "Action: User Created. Publishing Welcome Notification.", 
                            userEvent.UserId, userEvent.Email, userEvent.Role
                        );
                        
                        // TODO: Integrate actual email sending logic here (e.g., SendGrid, SMTP)
                        // For now, logging simulates the successful notification.

                        _logger.LogInformation($"Notification simulated for user: {userEvent.Email}");
                    }
                }
                catch (ConsumeException e) when (e.Error.IsFatal)
                {
                    _logger.LogError(e, $"Fatal Kafka Consume Error: {e.Error.Reason}");
                    // Re-throw to terminate the background service
                    throw;
                }
                catch (OperationCanceledException)
                {
                    // Clean shutdown requested
                }
                catch (Exception ex)
                {
                    // Handle deserialization or transient errors
                    _logger.LogError(ex, "An error occurred while processing Kafka message.");
                }
            }
            
            _consumer.Close();
            _logger.LogInformation("Kafka Consumer shutting down.");
        }
        
        public override void Dispose()
        {
            _consumer.Dispose();
            base.Dispose();
        }
    }
}
