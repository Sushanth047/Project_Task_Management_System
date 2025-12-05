using ProjectManagementSystem.Api.DTOs;
using ProjectManagementSystem.Api.Models;


namespace ProjectManagementSystem.Api.Services
{
    public interface IProjectService
    {
        Task<IEnumerable<ProjectResponseDto>> GetAllProjectsAsync();
        Task<ProjectResponseDto?> GetProjectByIdAsync(int id);
        Task<IEnumerable<ProjectResponseDto>> GetMyProjectsAsync(int userId);
        Task<(bool Success, ProjectResponseDto? Project, string? Message)> CreateProjectAsync(int adminId, ProjectDto request);
        Task<(bool Success, ProjectResponseDto? Project, string? Message)> UpdateProjectAsync(int id, ProjectDto request);
        Task<(bool Success, string? Message)> DeleteProjectAsync(int id);
    }
}
