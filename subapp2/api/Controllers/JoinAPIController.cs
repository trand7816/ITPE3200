using System.Security.Claims;
using itpe3200.DAL;
using itpe3200.DTOs;
using itpe3200.Models;
using itpe3200.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace itpe3200.Controllers;

[ApiController]
[Authorize(Roles = "Student")]
[Route("api/join")]
public class JoinAPIController : ControllerBase
{
    private readonly ICourseRepository _repo;
    private readonly ILogger<JoinAPIController> _logger;

    public JoinAPIController(ICourseRepository repo, ILogger<JoinAPIController> logger)
    {
        _repo = repo;
        _logger = logger;
    }

    //Mapping from group model to DTO
    private static GroupDetailsDto ToGroupDetailsDto(Group group) => new GroupDetailsDto
    {
        Id = group.Id,
        Name = group.Name,
        MaxSize = group.MaxSize,
        CourseSessionId = group.CourseSessionId,
        CourseSessionName = group.CourseSession?.Name,
        MemberCount = group.Members.Count,
        Members = group.Members.Select(m => new MemberDto
        {
            StudentId = m.StudentId,
            Name = m.Student?.Name ?? "",
            JoinedAt = m.JoinedAt
        }).ToList()
    };

    //Mapping from course session model to DTO
    private static SessionDetailsDto ToSessionDetailsDto(CourseSession session) => new SessionDetailsDto
    {
        Id = session.Id,
        Name = session.Name,
        JoinCode = session.JoinCode,
        MaxGroups = session.MaxGroups,
        RandomAssignment = session.RandomAssignment,
        Groups = session.Groups.Select(ToGroupDetailsDto).ToList()
    };

    //POST api/join validates the join code for a logged-in student
    [HttpPost]
    public async Task<IActionResult> Join(JoinCodeDto dto)
    {
        var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
        if (userId == null)
        {
            _logger.LogWarning("Join called without a logged-in user");
            return Unauthorized("You must be logged in.");
        }

        var student = await _repo.GetStudentByIdentityUserId(userId);
        if (student == null)
        {
            _logger.LogWarning("No student profile found for user {UserId}", userId);
            return NotFound("Student profile not found.");
        }

        var session = await _repo.GetSessionByJoinCode(dto.JoinCode);
        if (session == null)
        {
            _logger.LogWarning("Invalid join code");
            return BadRequest("Invalid join code.");
        }
        //Handles cases where student is already in session or the system could not see if the student is in a session
        var alreadyInSession = await _repo.IsStudentInSession(student.Id, session.Id);
        if (alreadyInSession == null)
        {
            _logger.LogError("Could not check membership for student {StudentId}", student.Id);
            return StatusCode(500, "Could not check group membership.");
        }

        if (alreadyInSession == true)
        {
            _logger.LogWarning("Student {StudentId} already belongs to a group in session {SessionId}", student.Id, session.Id);
            return BadRequest("You already belong to a group in this course session.");
        }
        //Automatically assigns the student to a group if random assignment is enabled
        if (session.RandomAssignment)
        {
            var (result, groupId) = await _repo.AssignStudentRandomly(student.Id, session.Id);

            if (result == GroupJoinResult.Success && groupId.HasValue)
            {
                var group = await _repo.GetGroupById(groupId.Value);

                if (group == null)
                {
                    _logger.LogError("Could not load assigned group {GroupId}", groupId);
                    return StatusCode(500, "Could not load the assigned group.");
                }

                _logger.LogInformation("Student {StudentId} randomly assigned to group {GroupId}", student.Id, groupId);

                return Ok(ToGroupDetailsDto(group));
            }

            if (result == GroupJoinResult.DatabaseError)
            {
                _logger.LogError("Random assignment failed for student {StudentId}", student.Id);
                return StatusCode(500, "Could not assign the student to a group.");
            }

            _logger.LogWarning("Random assignment failed for student {StudentId}: {Result}", student.Id, result);

            //Returns an appropriate error response based on the assignment result
            return result switch
            {
                GroupJoinResult.SessionFull => BadRequest("All groups in this course session are full."),
                GroupJoinResult.GroupFull => BadRequest("The group is full."),
                GroupJoinResult.AlreadyInSession => BadRequest("You already belong to a group in this course session."),
                _ => BadRequest("Could not assign you to a group.")
            };
        }

        //Retrieves the course session with group details for manual selection when RandomAssignment is false
        var sessionDetails = await _repo.GetSessionById(session.Id);
        if (sessionDetails == null)
        {
            _logger.LogError("Could not load course session {SessionId}", session.Id);
            return StatusCode(500, "Could not load the course session.");
        }

        _logger.LogInformation("Student {StudentId} retrieved groups for session {SessionId}", student.Id, session.Id);

        return Ok(ToSessionDetailsDto(sessionDetails));
    }

    //POST api/join/group/{groupId} assigns the student to the selected group
    [HttpPost("group/{groupId:int}")]
    public async Task<IActionResult> JoinGroup(int groupId, JoinCodeDto dto)
    {
        var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
        if (userId == null)
        {
            _logger.LogWarning("JoinGroup called without a logged-in user");
            return Unauthorized("You must be logged in.");
        }

        var student = await _repo.GetStudentByIdentityUserId(userId);
        if (student == null)
        {
            _logger.LogWarning("No student profile found for user {UserId}", userId);
            return NotFound("Student profile not found.");
        }

        var session = await _repo.GetSessionByJoinCode(dto.JoinCode);
        if (session == null)
        {
            _logger.LogWarning("Invalid join code");
            return BadRequest("Invalid join code.");
        }

        //Prevents manual group selection when random assignment is enabled
        if (session.RandomAssignment)
        {
            _logger.LogWarning("Manual group selection attempted in random assignment session {SessionId}", session.Id);
            return BadRequest("This course session uses random assignment.");
        }

        var group = await _repo.GetGroupById(groupId);
        if (group == null)
        {
            _logger.LogWarning("Group {GroupId} not found", groupId);
            return NotFound("Group not found.");
        }

        //Checks that the selected group belongs to the course session
        if (group.CourseSessionId != session.Id)
        {
            _logger.LogWarning("Group {GroupId} does not belong to session {SessionId}", groupId, session.Id);
            return BadRequest("The group does not belong to this course session.");
        }

        var result = await _repo.AssignStudentToGroup(student.Id, groupId);
        if (result == GroupJoinResult.Success)
        {
            _logger.LogInformation("Student {StudentId} joined group {GroupId}", student.Id, groupId);
            return Ok();
        }

        if (result == GroupJoinResult.DatabaseError)
        {
            _logger.LogError("Group assignment failed for student {StudentId}", student.Id);
            return StatusCode(500, "Could not join the group.");
        }

        _logger.LogWarning("Student {StudentId} could not join group {GroupId}: {Result}", student.Id, groupId, result);

        // Returns an appropriate response for unsuccessful assignments
        return result switch
        {
            GroupJoinResult.GroupNotFound => NotFound("Group not found."),
            GroupJoinResult.StudentNotFound => NotFound("Student not found."),
            GroupJoinResult.GroupFull => BadRequest("The group is full."),
            GroupJoinResult.AlreadyInSession => BadRequest("You already belong to a group in this course session."),
            _ => BadRequest("Could not join the group.")
        };
    }
    //POST api/join/leave/{groupId} removes the logged-in student from a group, lets a group member leave their group
    [HttpPost("leave/{groupId:int}")]
    public async Task<IActionResult> LeaveGroup(int groupId)
    {
        var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
        if (userId == null)
        {
            _logger.LogWarning("LeaveGroup called without a logged-in user");
            return Unauthorized("You must be logged in.");
        }

        var student = await _repo.GetStudentByIdentityUserId(userId);
        if (student == null)
        {
            _logger.LogWarning("No student profile found for user {UserId}", userId);
            return NotFound("Student profile not found.");
        }

        var group = await _repo.GetGroupById(groupId);
        if (group == null)
        {
            _logger.LogWarning("Group {GroupId} not found", groupId);
            return NotFound("Group not found.");
        }

        //Checks if the student is a member of the group
        if (!group.Members.Any(m => m.StudentId == student.Id))
        {
            _logger.LogWarning("Student {StudentId} is not a member of group {GroupId}", student.Id, groupId);
            return NotFound("You are not a member of this group.");
        }

        if (!await _repo.RemoveStudentFromGroup(student.Id, groupId))
        {
            _logger.LogError("Could not remove student {StudentId} from group {GroupId}", student.Id, groupId);
            return StatusCode(500, "Could not leave the group.");
        }

        _logger.LogInformation("Student {StudentId} left group {GroupId}", student.Id, groupId);

        return NoContent();
    }
}