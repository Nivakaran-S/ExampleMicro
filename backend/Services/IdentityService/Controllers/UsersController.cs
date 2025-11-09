using Microsoft.AspNetCore.Mvc;
using System.Threading.Tasks;
using Confluent.Kafka;
using System.Text.Json;
using IotECommerce.Shared.Events; // Correctly using the Shared project namespace

namespace IdentityService.Controllers
{
    // Register command is an input model, kept here.
    public record RegisterUserCommand(string Username, string Email, string Role);

    [ApiController]
    [Route("api/identity")]
    public class UsersController : ControllerBase
    {
        private readonly IProducer<string, string> _kafkaProducer;
        private const string UserTopic = "users_topic";

        public UsersController(IProducer<string, string> kafkaProducer)
        {
            _kafkaProducer = kafkaProducer;
        }

        // POST /api/identity/register
        [HttpPost("register")]
        public async Task<IActionResult> RegisterUser([FromBody] RegisterUserCommand command)
        {
            // 1. Simulate user creation and persistence (Keycloak integration done via frontend/Keycloak)
            var userId = Guid.NewGuid(); 
            
            // 2. Create an event using the Shared contract
            var userEvent = new UserCreatedEvent(
                userId, 
                command.Username, 
                command.Email, 
                command.Role,
                DateTime.UtcNow
            );
            var eventMessage = JsonSerializer.Serialize(userEvent);

            // 3. Publish to Kafka
            await _kafkaProducer.ProduceAsync(
                UserTopic,
                new Message<string, string> { Key = userId.ToString(), Value = eventMessage }
            );

            _kafkaProducer.Flush();

            return Ok(new { Message = $"User registered and event published for User ID: {userId}", UserId = userId });
        }
        
        // GET /api/identity/profile
        // Example endpoint to demonstrate successful JWT validation via API Gateway
        [HttpGet("profile")]
        public IActionResult GetUserProfile()
        {
            // The claims here are passed from the JWT authenticated by Ocelot
            var email = User.Identity?.Name ?? "N/A"; 
            var roles = User.Claims.Where(c => c.Type == "role").Select(c => c.Value).ToList();
            
            return Ok(new 
            {
                Status = "Authenticated",
                UserEmail = email,
                Roles = roles,
                Message = "This response was secured by Keycloak and proxied by Ocelot."
            });
        }
    }
}
