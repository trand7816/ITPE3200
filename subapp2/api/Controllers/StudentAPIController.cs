using System.Security.Claims;
using itpe3200.DAL;
using itpe3200.DTOs;
using itpe3200.Models;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;

namespace itpe3200.Controllers;

// [ApiController] returns 400 with the validation errors automatically when a DTO is invalid.
// [Authorize] on the class: every endpoint requires a logged-in user.
// Each method also says which role it needs. Class and method attributes must both be satisfied,
// so Teacher cannot be put on the class, or students could not reach Me.
[ApiController]
[Authorize]
[Route("api/student")]
public class StudentAPIController : ControllerBase
{
    private readonly ICourseRepository _repo;
    private readonly ILogger<StudentAPIController> _logger;
    private readonly UserManager<IdentityUser> _userManager;
    private readonly AppDbContext _db;


    public StudentAPIController(ICourseRepository repo, ILogger<StudentAPIController> logger, UserManager<IdentityUser> userManager, AppDbContext db)
    {
        _repo = repo;
        _logger = logger;
        _userManager = userManager;
        _db = db;
    }

    // GET api/student – all students
    [Authorize(Roles = "Teacher")]
    [HttpGet]
    public async Task<IActionResult> GetAll()
    {
        var students = await _repo.GetAllStudents();
        if (students == null)
        {
            _logger.LogError("[StudentAPIController] Student list could not be loaded");
            return StatusCode(500, "Could not load the students.");
        }

        return Ok(students.Select(ToStudentDto));
    }

    // GET api/student/5 – one student with all groups the student is in
    [Authorize(Roles = "Teacher")]
    [HttpGet("{id:int}")]
    public async Task<IActionResult> GetById(int id)
    {
        var student = await _repo.GetStudentById(id);
        if (student == null)
        {
            _logger.LogWarning("[StudentAPIController] Student not found for StudentId {StudentId:0000}", id);
            return NotFound("Student not found.");
        }

        return Ok(new StudentDetailsDto
        {
            Id = student.Id,
            Name = student.Name,
            GroupCount = student.Groups.Count,
            Groups = ToGroupDtos(student)
        });
    }

    // GET api/student/me – the groups of the logged-in student
    [Authorize(Roles = "Student")]
    [HttpGet("me")]
    public async Task<IActionResult> Me()
    {
        var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
        if (userId == null)
        {
            _logger.LogWarning("[StudentAPIController] Me called without a logged-in user");
            return Unauthorized("You must be logged in.");
        }

        var profile = await _repo.GetStudentByIdentityUserId(userId);
        if (profile == null)
        {
            _logger.LogWarning("[StudentAPIController] No student profile found for user {UserId}", userId);
            return NotFound("No student profile was found for your account.");
        }

        // GetStudentByIdentityUserId does not load the groups, so the student is loaded again with them
        var student = await _repo.GetStudentById(profile.Id);
        if (student == null)
        {
            _logger.LogError("[StudentAPIController] Could not load the groups for StudentId {StudentId:0000}", profile.Id);
            return StatusCode(500, "Could not load your groups.");
        }

        return Ok(ToGroupDtos(student));
    }

    // POST api/student – a student added by the teacher (not linked to a user account)
    [Authorize(Roles = "Teacher")]
    [HttpPost]
    public async Task<IActionResult> Create([FromBody] StudentDto dto)
    {
        var student = new Student { Name = dto.Name.Trim() };

        if (!await _repo.AddStudent(student))
        {
            _logger.LogError("[StudentAPIController] Student creation failed for {@student}", dto);
            return StatusCode(500, "Could not create the student.");
        }

        _logger.LogInformation("[StudentAPIController] Student {StudentName} created", student.Name);
        return CreatedAtAction(nameof(GetById), new { id = student.Id }, ToStudentDto(student));
    }

    // PUT api/student/5 – changes the students name
    [Authorize(Roles = "Teacher")]
    [HttpPut("{id:int}")]
    public async Task<IActionResult> Update(int id, [FromBody] StudentDto dto)
    {
        var student = await _repo.GetStudentById(id);
        if (student == null)
        {
            _logger.LogWarning("[StudentAPIController] Student not found when updating StudentId {StudentId:0000}", id);
            return NotFound("Student not found.");
        }

        student.Name = dto.Name.Trim();

        if (!await _repo.UpdateStudent(student))
        {
            _logger.LogError("[StudentAPIController] Student update failed for StudentId {StudentId:0000}", id);
            return StatusCode(500, "Could not update the student.");
        }

        _logger.LogInformation("[StudentAPIController] Student {StudentId:0000} updated", id);
        return Ok(ToStudentDto(student));
    }

    // DELETE api/student/5 – the student's group memberships and their linked user account are deleted with the student (cascade)
    [Authorize(Roles = "Teacher")]
    [HttpDelete("{id:int}")]
    public async Task<IActionResult> Delete(int id)
    {
        var student = await _repo.GetStudentById(id);
        if (student == null)
        {
            _logger.LogWarning("[StudentAPIController] Student not found when deleting StudentId {StudentId:0000}", id);
            return NotFound("Student not found.");
        }

        //Ensures both the student and user account are deleted together in one transaction
        await using var transaction = await _db.Database.BeginTransactionAsync();

        if (!await _repo.DeleteStudent(id))
        {
            _logger.LogError("[StudentAPIController] Student deletion failed for StudentId {StudentId:0000}", id);
            return StatusCode(500, "Could not delete the student.");
        }
        // Delete the linked Identity account if one exists
        if (student.IdentityUserId != null)
        {
            var user = await _userManager.FindByIdAsync(student.IdentityUserId);

            if (user != null)
            {
                var result = await _userManager.DeleteAsync(user);

                if (!result.Succeeded)
                {
                    _logger.LogError("[StudentAPIController] User account deletion failed for StudentId {StudentId:0000}", id);
                    return StatusCode(500, "Could not delete the user account.");
                }
            }
        }
        await transaction.CommitAsync();

        _logger.LogInformation("[StudentAPIController] Student {StudentId:0000} deleted", id);
        return NoContent();
    }

    // GetAllStudents and GetStudentById load the memberships
    private static StudentDto ToStudentDto(Student student) => new StudentDto
    {
        Id = student.Id,
        Name = student.Name,
        GroupCount = student.Groups.Count
    };

    // The groups the student is in, with the session name (GetStudentById loads both)
    private static List<GroupDto> ToGroupDtos(Student student) => student.Groups
        .Where(m => m.Group != null)
        .Select(m => new GroupDto
        {
            Id = m.Group!.Id,
            Name = m.Group.Name,
            MaxSize = m.Group.MaxSize,
            CourseSessionId = m.Group.CourseSessionId,
            CourseSessionName = m.Group.CourseSession?.Name,
            MemberCount = m.Group.Members.Count
        })
        .ToList();
}