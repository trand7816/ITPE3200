using itpe3200.DAL;
using itpe3200.DTOs;
using itpe3200.Models;
using itpe3200.Services;
using Microsoft.AspNetCore.Mvc;

namespace itpe3200.Models;

[ApiController]
[Route("api/group")]

public class GroupAPIController : ControllerBase
{
    private readonly ICourseRepository _repo;
    private readonly ILogger<GroupAPIController> _logger;

    public GroupAPIController(ICourseRepository repo, ILogger<GroupAPIController> logger)
    {
        _repo = repo;
        _logger = logger;
    }

    //Mapping from models to DTOs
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

    //GET api/group retrieves groups with optional search/filtering on sessionId and name
    [HttpGet]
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
            groups = groups.Where(g => g.Name?.Contains(search.Trim(), StringComparison.OrdinalIgnoreCase) == true);
        }

        if (sessionId.HasValue)
        {
            groups = groups.Where(g => g.CourseSessionId == sessionId.Value);
        }

        return Ok(groups.Select(ToGroupDto));
    }

    //GET api/group/{id} retrieves a specific group and its members
    [HttpGet("{id:int}")]
    public async Task<IActionResult> GetById(int id)
    {
        var group = await _repo.GetGroupById(id);
        if (group == null)
        {
            _logger.LogWarning("[GroupAPIController] Group not found for GroupId {GroupId:0000}", id);
            return NotFound("Group not found.");
        }

        return Ok(ToGroupDetailsDto(group));
    }
}