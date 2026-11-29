using System.Text;
using itpe3200;
using itpe3200.DAL;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;
using Scalar.AspNetCore;
using Serilog;
using Serilog.Events;

var builder = WebApplication.CreateBuilder(args);

builder.Services.AddControllers().AddJsonOptions(options =>
{
    // Prevents circular reference exceptions (Group -> Members -> Group ...)
    options.JsonSerializerOptions.ReferenceHandler =
        System.Text.Json.Serialization.ReferenceHandler.IgnoreCycles;
});

builder.Services.AddOpenApi();

builder.Services.AddDbContext<AppDbContext>(options =>
    options.UseSqlite(builder.Configuration.GetConnectionString("DefaultConnection")));

builder.Services.AddScoped<ICourseRepository, CourseRepository>();

// Identity: user accounts, password hashing and the roles Teacher and Student.
// AppDbContext inherits from IdentityDbContext, so the Identity tables are in our database.
builder.Services.AddIdentity<IdentityUser, IdentityRole>()
    .AddEntityFrameworkStores<AppDbContext>()
    .AddDefaultTokenProviders();

// JWT: the API reads the token from the Authorization header instead of a cookie (as in Demo-React-9)
builder.Services.AddAuthentication(options =>
{
    options.DefaultAuthenticateScheme = JwtBearerDefaults.AuthenticationScheme;
    options.DefaultChallengeScheme = JwtBearerDefaults.AuthenticationScheme;
    options.DefaultScheme = JwtBearerDefaults.AuthenticationScheme;
})
.AddJwtBearer(options =>
{
    options.SaveToken = true;
    options.RequireHttpsMetadata = false; // the app runs on http://localhost
    options.TokenValidationParameters = new TokenValidationParameters
    {
        ValidateIssuer = true,
        ValidateAudience = true,
        ValidateLifetime = true,
        ValidateIssuerSigningKey = true,
        ValidIssuer = builder.Configuration["Jwt:Issuer"],
        ValidAudience = builder.Configuration["Jwt:Audience"],
        IssuerSigningKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(
            builder.Configuration["Jwt:Key"]
                ?? throw new InvalidOperationException("JWT key not found in configuration.")))
    };
});

builder.Services.AddAuthorization();

// CORS so the React app (localhost:5173) can call the API
builder.Services.AddCors(options =>
{
    options.AddPolicy("CorsPolicy", policy =>
        policy.SetIsOriginAllowed(origin => new Uri(origin).Host == "localhost")
              .AllowAnyMethod().AllowAnyHeader().AllowCredentials());
});

// Unexpected exceptions are returned as a ProblemDetails 500 response instead of crashing
builder.Services.AddProblemDetails();

// Log to console and to a new file per run in Logs/ (same setup as Subapp 1)
builder.Services.AddSerilog((services, loggerConfiguration) =>
{
    loggerConfiguration
        .MinimumLevel.Information()
        .WriteTo.Console()
        .WriteTo.File($"Logs/api_{DateTime.Now:yyyyMMdd_HHmmss}.log")
        // Hide noisy SQL logs from Entity Framework
        .Filter.ByExcluding(e => e.Properties.TryGetValue("SourceContext", out var value) &&
                                 e.Level == LogEventLevel.Information &&
                                 e.MessageTemplate.Text.Contains("Executed DbCommand"));
});

var app = builder.Build();

app.UseExceptionHandler();

// Applies the migrations and adds the test data
DbInit.Seed(app);

// Creates the roles Teacher and Student, and the demo teacher account
await IdentitySeed.SeedAsync(app);

if (app.Environment.IsDevelopment())
{
    app.MapOpenApi();
    app.MapScalarApiReference();
}

app.UseCors("CorsPolicy");

app.UseAuthentication();
app.UseAuthorization();
app.MapControllers();

app.Run();