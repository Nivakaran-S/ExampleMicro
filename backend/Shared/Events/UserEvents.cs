namespace IotECommerce.Shared.Events
{
    /// <summary>
    /// Represents an event published to Kafka when a new user is successfully 
    /// registered and authenticated via Keycloak.
    /// This allows other services (like DoctorService, PatientService, etc.) 
    /// to create their specific user profiles asynchronously.
    /// </summary>
    public record UserCreatedEvent(
        Guid UserId, 
        string Username, 
        string Email, 
        string Role, // Role (Patient, Doctor, Admin, Staff) determined by Keycloak/Identity Service logic
        DateTime Timestamp
    );
    
    /// <summary>
    /// Represents an event published when a user is assigned a new role 
    /// (e.g., when an Admin updates a user's status).
    /// </summary>
    public record UserRoleUpdatedEvent(
        Guid UserId,
        string OldRole,
        string NewRole,
        Guid UpdatedByUserId,
        DateTime Timestamp
    );
}
