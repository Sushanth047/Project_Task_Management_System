using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using ProjectManagementSystem.Api.DTOs;
using ProjectManagementSystem.Api.Services;
using System.Security.Claims;

namespace ProjectManagementSystem.Api.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    [Authorize]
    public class ProjectsController : ControllerBase
    {
        private readonly IProjectService _projectService;
        public ProjectsController(IProjectService projectService) => _projectService = projectService;

        private int GetUserId() => int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier));
        private string GetRole() => User.FindFirstValue(ClaimTypes.Role);

        [HttpGet]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> GetProjects()
        {
            var projects = await _projectService.GetAllProjectsAsync();
            return Ok(projects);
        }

        [HttpGet("{id}")]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> GetProject(int id)
        {
            var dto = await _projectService.GetProjectByIdAsync(id);
            if (dto == null) return NotFound("Project not found.");
            return Ok(dto);
        }

        [HttpGet("my-projects")]
        [Authorize(Roles = "User,Admin")]
        public async Task<IActionResult> GetMyProjects()
        {
            var userId = GetUserId();
            var projects = await _projectService.GetMyProjectsAsync(userId);
            return Ok(projects);
        }

        [HttpPost]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> CreateProject(ProjectDto request)
        {
            var adminId = GetUserId();
            var (success, project, message) = await _projectService.CreateProjectAsync(adminId, request);
            if (!success) return BadRequest(message);
            return Ok(new { message, project });
        }

        [HttpPut("{id}")]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> UpdateProject(int id, ProjectDto request)
        {
            var (success, project, message) = await _projectService.UpdateProjectAsync(id, request);
            if (!success) return NotFound(message);
            return Ok(new { message, project });
        }

        [HttpDelete("{id}")]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> DeleteProject(int id)
        {
            var (success, message) = await _projectService.DeleteProjectAsync(id);
            if (!success) return StatusCode(500, message);
            return Ok(message);
        }
    }
}
