using ProjectManagementSystem.Api.DTOs;

namespace ProjectManagementSystem.Api.Services
{
    public interface ITaskService
    {
        Task<IEnumerable<TaskResponseDto>> GetAllTasksAsync();
        Task<IEnumerable<TaskResponseDto>> GetMyTasksAsync(int userId);
        Task<IEnumerable<TaskResponseDto>> GetTasksByProjectAsync(int projectId);
        Task<IEnumerable<TaskResponseDto>> GetTasksByUserAsync(int userId);
        Task<TaskResponseDto?> CreateTaskAsync(TaskDto request);
        Task<(bool Success, TaskResponseDto? Task, string? Message)> AddDependencyAsync(int taskId, int dependsOnTaskId);
        Task<TaskResponseDto?> UpdateTaskStatusAsync(int id, string status, int requesterId, string requesterRole);
        Task<TaskResponseDto?> UpdateTaskAsync(int id, TaskDto request);
        Task<bool> AssignTaskAsync(int taskId, int userId);
        Task<bool> DeleteTaskAsync(int id);
    }
}
