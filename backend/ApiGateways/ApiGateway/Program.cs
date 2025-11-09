using Ocelot.DependencyInjection;
using Ocelot.Middleware;
using Microsoft.AspNetCore.Authentication.JwtBearer;

var builder = WebApplication.CreateBuilder(args);

// Load Ocelot Configuration (Use the specific file for development/local environment)
builder.Configuration.AddJsonFile("ocelot.Development.json", optional: false, reloadOnChange: true);

// --- 1. Configure Keycloak JWT Authentication ---
var keycloakUrl = builder.Configuration["Keycloak:Authority"]; 
var realm = builder.Configuration["Keycloak:Realm"];

builder.Services
    .AddAuthentication()
    .AddJwtBearer("KeycloakJwtBearer", options =>
    {
        // Authority is the base URL of the Keycloak realm's token service
        options.Authority = $"{keycloakUrl}/realms/{realm}"; 
        
        // This is crucial for development on HTTP, DISABLE IN PRODUCTION
        options.RequireHttpsMetadata = false; 
        
        // Audience should typically match the Ocelot client ID in Keycloak, but setting 
        // ValidateAudience to false is easier for initial setup if mapping is complex.
        options.TokenValidationParameters.ValidateAudience = false; 
        
        // Optionally, check if the JWT has a specific issuer claim
        options.TokenValidationParameters.ValidIssuer = $"{keycloakUrl}/realms/{realm}";
    });

// 2. Add Ocelot
builder.Services.AddOcelot();

var app = builder.Build();

// --- Configure Middleware ---
app.UseRouting();

// 3. Enable Authentication and Authorization
app.UseAuthentication();
app.UseAuthorization();

builder.Services.AddCors(options =>
{
    options.AddDefaultPolicy(policy =>
    {
        policy.WithOrigins("http://localhost:3000")
              .AllowAnyHeader()
              .AllowAnyMethod()
              .AllowCredentials();
    });
});


app.UseCors();

// 4. Use Ocelot Middleware
await app.UseOcelot();

app.Run();
