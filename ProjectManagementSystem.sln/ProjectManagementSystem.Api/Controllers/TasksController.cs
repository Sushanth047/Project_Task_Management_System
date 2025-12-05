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
    public class TasksController : ControllerBase
    {
        private readonly ITaskService _taskService;
        public TasksController(ITaskService taskService) => _taskService = taskService;

        private int GetUserId() => int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier));
        private string GetRole() => User.FindFirstValue(ClaimTypes.Role);

        [HttpGet]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> GetAllTasks()
        {
            var tasks = await _taskService.GetAllTasksAsync();
            return Ok(tasks);
        }

        [HttpGet("my-tasks")]
        public async Task<IActionResult> GetMyTasks()
        {
            var userId = GetUserId();
            var tasks = await _taskService.GetMyTasksAsync(userId);
            return Ok(tasks);
        }

        [HttpGet("project/{projectId}")]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> GetTasksByProject(int projectId)
        {
            var tasks = await _taskService.GetTasksByProjectAsync(projectId);
            return Ok(tasks);
        }

        [HttpGet("user/{userId}")]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> GetTasksByUser(int userId)
        {
            var tasks = await _taskService.GetTasksByUserAsync(userId);
            return Ok(tasks);
        }

        [HttpPost]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> CreateTask(TaskDto request)
        {
            var task = await _taskService.CreateTaskAsync(request);
            if (task == null) return NotFound("Project not found.");
            return Ok(task);
        }

        [HttpPost("{taskId}/add-dependency/{dependsOnTaskId}")]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> AddDependency(int taskId, int dependsOnTaskId)
        {
            var (success, task, message) = await _taskService.AddDependencyAsync(taskId, dependsOnTaskId);
            if (!success) return BadRequest(message);
            return Ok(message);
        }

        [HttpPatch("{id}")]
        public async Task<IActionResult> UpdateTaskStatus(int id, [FromBody] string status)
        {
            var userId = GetUserId();
            var role = GetRole();

            try
            {
                var updated = await _taskService.UpdateTaskStatusAsync(id, status, userId, role);
                if (updated == null)
                {
                    return Forbid();
                }
                return Ok(updated);
            }
            catch (InvalidOperationException ex)
            {
                return BadRequest(ex.Message);
            }
        }

        [HttpPut("{id}")]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> UpdateTask(int id, [FromBody] TaskDto request)
        {
            var updated = await _taskService.UpdateTaskAsync(id, request);
            if (updated == null) return NotFound("Task not found.");
            return Ok(updated);
        }

        [HttpPut("{taskId}/assign/{userId}")]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> AssignTask(int taskId, int userId)
        {
            var result = await _taskService.AssignTaskAsync(taskId, userId);
            if (!result) return NotFound("Task not found.");
            return Ok("Assigned successfully");
        }

        [HttpDelete("{id}")]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> DeleteTask(int id)
        {
            var result = await _taskService.DeleteTaskAsync(id);
            if (!result) return NotFound();
            return NoContent();
        }
    }
}
