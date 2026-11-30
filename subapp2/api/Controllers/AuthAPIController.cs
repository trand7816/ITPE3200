using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;
using itpe3200.DAL;
using itpe3200.DTOs;
using itpe3200.Models;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;
using Microsoft.IdentityModel.Tokens;

namespace itpe3200.Controllers;

// Registration, login and logout with JWT (based on Demo-React-9).
// Extended with roles in the token and a student profile for every new user.
[ApiController]
[Route("api/auth")]
public class AuthAPIController : ControllerBase
{
    private readonly UserManager<IdentityUser> _userManager;
    private readonly ICourseRepository _repo;
    private readonly IConfiguration _configuration;
    private readonly ILogger<AuthAPIController> _logger;

    public AuthAPIController(
        UserManager<IdentityUser> userManager,
        ICourseRepository repo,
        IConfiguration configuration,
        ILogger<AuthAPIController> logger)
    {
        _userManager = userManager;
        _repo = repo;
        _configuration = configuration;
        _logger = logger;
    }

    // POST: api/auth/register
    // Three steps: create the login account, give it the Student role, and create the linked
    // student profile. If step 2 or 3 fails, the account is deleted again, so no user ends up
    // without a role or a student profile. Teachers are seeded, not registered.
    [HttpPost("register")]
    public async Task<IActionResult> Register([FromBody] RegisterDto dto)
    {
        // [ApiController] has already returned 400 if the DTO is invalid
        var user = new IdentityUser { UserName = dto.Email, Email = dto.Email };
        var result = await _userManager.CreateAsync(user, dto.Password);

        if (!result.Succeeded)
        {
            // Identity's own messages (weak password, email already taken) are sent back
            // as validation errors, so the client can show them under the right field
            foreach (var error in result.Errors)
            {
                ModelState.AddModelError(FieldForIdentityError(error.Code), error.Description);
            }
            _logger.LogWarning("[AuthAPIController] Registration failed for {Email}", dto.Email);
            return ValidationProblem(ModelState);
        }

        var roleResult = await _userManager.AddToRoleAsync(user, "Student");
        if (!roleResult.Succeeded)
        {
            _logger.LogError("[AuthAPIController] Could not give the Student role to {Email}", dto.Email);
            return await UndoRegistration(user, dto.Email);
        }

        var student = new Student { Name = dto.Name.Trim(), IdentityUserId = user.Id };

        // AddStudent has its own try/catch and logging, and returns false on failure
        if (!await _repo.AddStudent(student))
        {
            _logger.LogError("[AuthAPIController] Could not create a student profile for {Email}", dto.Email);
            return await UndoRegistration(user, dto.Email);
        }

        _logger.LogInformation("[AuthAPIController] New user registered: {Email}", dto.Email);
        return Ok(new { message = "User registered successfully." });
    }

    // POST: api/auth/login
    [HttpPost("login")]
    public async Task<IActionResult> Login([FromBody] LoginDto dto)
    {
        var user = await _userManager.FindByEmailAsync(dto.Email);

        if (user == null || !await _userManager.CheckPasswordAsync(user, dto.Password))
        {
            // Do not say whether it was the email or the password that was wrong
            _logger.LogWarning("[AuthAPIController] Failed login attempt for {Email}", dto.Email);
            return Unauthorized("Invalid email or password.");
        }

        var token = await GenerateJwtToken(user);
        _logger.LogInformation("[AuthAPIController] User {Email} logged in", dto.Email);
        return Ok(new { token });
    }

    // POST: api/auth/logout
    // With JWT the client logs out by deleting its token. The endpoint is kept so the logout is logged.
    [Authorize]
    [HttpPost("logout")]
    public IActionResult Logout()
    {
        _logger.LogInformation("[AuthAPIController] User {Email} logged out", User.FindFirstValue(ClaimTypes.Email));
        return Ok(new { message = "Logout successful." });
    }

    // Creates the token. The roles are added as claims, so [Authorize(Roles = ...)] works,
    // and the client can read the role. In the token the claim names are shortened
    // (ClaimTypes.Role becomes "role", ClaimTypes.NameIdentifier becomes "nameid").
    private async Task<string> GenerateJwtToken(IdentityUser user)
    {
        var jwtKey = _configuration["Jwt:Key"];
        if (string.IsNullOrEmpty(jwtKey))
        {
            _logger.LogError("[AuthAPIController] JWT key is missing from configuration");
            throw new InvalidOperationException("JWT key is missing from configuration.");
        }

        var securityKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(jwtKey));
        var credentials = new SigningCredentials(securityKey, SecurityAlgorithms.HmacSha256);

        // Get the student's registered name or the user's email (teacher for instance) for display in the navbar
        var student = await _repo.GetStudentByIdentityUserId(user.Id);
        var displayName = student?.Name ??  user.Email!;

        var claims = new List<Claim>
        {
            new Claim(JwtRegisteredClaimNames.Sub, user.Id),
            new Claim(JwtRegisteredClaimNames.Email, user.Email!),
            new Claim(ClaimTypes.NameIdentifier, user.Id),
            new Claim("name", displayName),
            new Claim(JwtRegisteredClaimNames.Jti, Guid.NewGuid().ToString()),
            new Claim(JwtRegisteredClaimNames.Iat, DateTimeOffset.UtcNow.ToUnixTimeSeconds().ToString())
        };

        foreach (var role in await _userManager.GetRolesAsync(user))
        {
            claims.Add(new Claim(ClaimTypes.Role, role));
        }

        var token = new JwtSecurityToken(
            issuer: _configuration["Jwt:Issuer"],
            audience: _configuration["Jwt:Audience"],
            claims: claims,
            expires: DateTime.UtcNow.AddMinutes(120),
            signingCredentials: credentials);

        return new JwtSecurityTokenHandler().WriteToken(token);
    }

    // Deletes a half-finished account so the user can register again with the same email
    private async Task<IActionResult> UndoRegistration(IdentityUser user, string email)
    {
        var deleteResult = await _userManager.DeleteAsync(user);
        if (!deleteResult.Succeeded)
        {
            _logger.LogError("[AuthAPIController] Could not remove incomplete account {Email}", email);
        }
        return StatusCode(500, "Registration could not be completed. Please try again.");
    }

    // Maps an Identity error to the form field it belongs to
    private static string FieldForIdentityError(string code)
    {
        if (code.StartsWith("Password")) return "Password";
        if (code.Contains("Email") || code.Contains("UserName")) return "Email";
        return string.Empty;
    }
}