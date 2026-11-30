using System.Security.Claims;
using itpe3200.DAL;
using itpe3200.DTOs;
using itpe3200.Models;
using itpe3200.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace itpe3200.Controllers;

// [Authorize] on the class: every endpoint requires a logged-in user.
// The role is set per action, as in StudentAPIController. Teacher is not set on the class,
// since the attributes are combined, and students would then be blocked from GetById.
[ApiController]
[Route("api/group")]
[Authorize]
public class GroupAPIController : ControllerBase
{
    private readonly ICourseRepository _repo;
    private readonly ILogger<GroupAPIController> _logger;

    public GroupAPIController(ICourseRepository repo, ILogger<GroupAPIController> logger)
    {
        _repo = repo;
        _logger = logger;
    }

    //Mapping from group models to DTOs
    private static GroupDto ToGroupDto(Group group) => new GroupDto
    {
        Id = group.Id,
        Name = group.Name,
        MaxSize = group.MaxSize,
        CourseSessionId = group.CourseSessionId,
        CourseSessionName = group.CourseSession?.Name,
        MemberCount = group.Members.Count
    };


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

    //GET api/group retrieves groups with optional search/filtering on sessionId and name
    [HttpGet]
    [Authorize(Roles = "Teacher")]
    public async Task<IActionResult> GetAll(string? search, int? sessionId)
    {
        var groups = await _repo.GetAllGroups();

        if (groups == null)
        {
            _logger.LogError("[GroupAPIController] Group list could not be loaded");
            return StatusCode(500, "Could not load the groups.");
        }

        if (!string.IsNullOrWhiteSpace(search))
        {
            groups = groups.Where(g =>
                g.Name?.Contains(search.Trim(), StringComparison.OrdinalIgnoreCase) == true ||
                g.CourseSession?.Name.Contains(search.Trim(), StringComparison.OrdinalIgnoreCase) == true);
        }

        if (sessionId.HasValue)
        {
            groups = groups.Where(g => g.CourseSessionId == sessionId.Value);
        }

        return Ok(groups.Select(ToGroupDto));
    }

    //GET api/group/{id} retrieves a specific group and its members
    [HttpGet("{id:int}")]
    [Authorize(Roles = "Teacher,Student")]
    public async Task<IActionResult> GetById(int id)
    {
        var group = await _repo.GetGroupById(id);
        if (group == null)
        {
            _logger.LogWarning("[GroupAPIController] Group not found for GroupId {GroupId:0000}", id);
            return NotFound("Group not found.");
        }

        // Teachers can see every group, but a student only the groups they are a member of.
        // Without this check, a student could read any group's members by changing the id.
        if (User.IsInRole("Student"))
        {
            var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
            var student = userId == null ? null : await _repo.GetStudentByIdentityUserId(userId);
            if (student == null || !group.Members.Any(m => m.StudentId == student.Id))
            {
                _logger.LogWarning("[GroupAPIController] Student tried to open GroupId {GroupId:0000} without being a member", id);
                return Forbid();
            }
        }

        return Ok(ToGroupDetailsDto(group));
    }

    //POST api/group Creates a group in a course session
    [HttpPost]
    [Authorize(Roles = "Teacher")]
    public async Task<IActionResult> Create(GroupDto dto)
    {
        var session = await _repo.GetSessionById(dto.CourseSessionId);
        if (session == null)
        {
            _logger.LogWarning("Course session {SessionId} not found", dto.CourseSessionId);
            return NotFound("Course session not found.");
        }

        var group = new Group
        {
            Name = dto.Name,
            MaxSize = dto.MaxSize,
            CourseSessionId = dto.CourseSessionId
        };

        if (!await _repo.CreateGroup(group))
        {
            _logger.LogError("Group creation failed for {@Group}", dto);
            return StatusCode(500, "Could not create the group.");
        }

        _logger.LogInformation("Group {GroupId} created", group.Id);

        //Returns api response "201 created" with the group DTO
        return CreatedAtAction(nameof(GetById), new { id = group.Id }, ToGroupDto(group));
    }

    //PUT api/group/{id} updates an existing group
    [HttpPut("{id:int}")]
    [Authorize(Roles = "Teacher")]
    public async Task<IActionResult> Update(int id, GroupDto dto)
    {
        var group = await _repo.GetGroupById(id);

        if (group == null)
        {
            _logger.LogWarning("Group {GroupId} not found", id);
            return NotFound("Group not found.");
        }
        
        if (dto.MaxSize < group.Members.Count)
        {
            _logger.LogWarning("Invalid maximum size for group {GroupId}", id);
            return BadRequest("Maximum group size cannot be less than the current number of members.");
        }

        if (dto.CourseSessionId != group.CourseSessionId)
        {
            _logger.LogWarning("Attempt to change course session for group {GroupId}", id);
            return BadRequest("The course session of an existing group cannot be changed.");
        }

        group.Name = dto.Name;
        group.MaxSize = dto.MaxSize;

        if (!await _repo.UpdateGroup(group))
        {
            _logger.LogError("Group update failed for {GroupId}", id);
            return StatusCode(500, "Could not update the group.");
        }

        _logger.LogInformation("Group {GroupId} updated", id);
        return Ok(ToGroupDto(group));
    }
    
    //Delete api/group/{id} deletes a specific group
    [HttpDelete("{id:int}")]
    [Authorize(Roles = "Teacher")]
    public async Task<IActionResult> Delete(int id)
    {
        var group = await _repo.GetGroupById(id);
        if (group == null)
        {
            _logger.LogWarning("Group {GroupId} not found", id);
            return NotFound("Group not found.");
        }

        if (!await _repo.DeleteGroup(id))
        {
            _logger.LogError("Group deletion failed for {GroupId}", id);
            return StatusCode(500, "Could not delete the group.");
        }
        _logger.LogInformation("Group {GroupId} deleted", id);

        //Returns successful operation without returning content such as group information
        return NoContent();
    }
    // POST api/group/{groupId}/members/{studentId} adds a student to a group (for teachers)
    [HttpPost("{groupId:int}/members/{studentId:int}")]
    [Authorize(Roles = "Teacher")]
    public async Task<IActionResult> AddMember(int groupId, int studentId)
    {
        var result = await _repo.AssignStudentToGroup(studentId, groupId);
        if (result == GroupJoinResult.Success)
        {
            _logger.LogInformation("Student {StudentId} added to group {GroupId}", studentId, groupId);
            return Ok();
        }
        if (result == GroupJoinResult.DatabaseError)
        {
            _logger.LogError("Could not add student {StudentId} to group {GroupId}", studentId, groupId);
            return StatusCode(500, "Could not add the student to the group.");
        }
        
        _logger.LogWarning("Student {StudentId} could not join group {GroupId}: {Result}", studentId, groupId, result);
        //Returns an appropriate response for unsuccsessful assignments
        return result switch
        {
            GroupJoinResult.GroupNotFound => NotFound("Group not found."),
            GroupJoinResult.StudentNotFound => NotFound("Student not found."),
            GroupJoinResult.GroupFull => BadRequest("The group is full."),
            GroupJoinResult.AlreadyInSession => BadRequest("The student already belongs to a group in this course session."),
            _ => BadRequest("Could not add the student to the group.")
        };
    }

    // DELETE api/group/{groupId}/members/{studentId} removes a student from a group
    [HttpDelete("{groupId:int}/members/{studentId:int}")]
    [Authorize(Roles = "Teacher")]
    public async Task<IActionResult> RemoveMember(int groupId, int studentId)
    {
        var group = await _repo.GetGroupById(groupId);
        if (group == null)
        {
            _logger.LogWarning("Group {GroupId} not found", groupId);
            return NotFound("Group not found.");
        }
        if (!group.Members.Any(m => m.StudentId == studentId))
        {
            _logger.LogWarning("Student {StudentId} is not a member of group {GroupId}", studentId, groupId);
            return NotFound("The student is not a member of this group.");
        }
        if (!await _repo.RemoveStudentFromGroup(studentId, groupId))
        {
            _logger.LogError("Could not remove student {StudentId} from group {GroupId}", studentId, groupId);
            return StatusCode(500, "Could not remove the student from the group.");
        }
        _logger.LogInformation("Student {StudentId} removed from group {GroupId}", studentId, groupId);
        return NoContent();
    }
} 