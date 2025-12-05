using Microsoft.EntityFrameworkCore;
using ProjectManagementSystem.Api.DTOs;
using ProjectManagementSystem.Api.Models;
using ProjectManagementSystem.Api.Repositories;

namespace ProjectManagementSystem.Api.Services
{
    public class ProjectService : IProjectService
    {
        private readonly IProjectRepository _projectRepo;
        private readonly ITaskRepository _taskRepo;
        private readonly IUserRepository _userRepo;
        private readonly INotificationRepository _notificationRepo;

        public ProjectService(
            IProjectRepository projectRepo,
            ITaskRepository taskRepo,
            IUserRepository userRepo,
            INotificationRepository notificationRepo)
        {
            _projectRepo = projectRepo;
            _taskRepo = taskRepo;
            _userRepo = userRepo;
            _notificationRepo = notificationRepo;
        }

        public async Task<IEnumerable<ProjectResponseDto>> GetAllProjectsAsync()
        {
            var projects = await _projectRepo.GetAllWithDetailsAsync();

            var response = new List<ProjectResponseDto>();

            foreach (var p in projects)
            {
                var tasks = await _taskRepo.GetByProjectIdWithDetailsAsync(p.Id);
                response.Add(TaskMapper.ToProjectResponseDto(p, tasks.ToList()));
            }

            return response;
        }

        public async Task<ProjectResponseDto?> GetProjectByIdAsync(int id)
        {
            var project = await _projectRepo.GetByIdWithDetailsAsync(id);
            if (project == null) return null;
            var tasks = await _taskRepo.GetByProjectIdWithDetailsAsync(project.Id);
            return TaskMapper.ToProjectResponseDto(project, tasks.ToList());
        }

        public async Task<IEnumerable<ProjectResponseDto>> GetMyProjectsAsync(int userId)
        {
            var projects = await _projectRepo.GetByAssignedUserIdAsync(userId);
            if (!projects.Any()) return new List<ProjectResponseDto>();

            var projectIds = projects.Select(p => p.Id).ToList();
            var tasks = (await _taskRepo.GetAllWithDetailsAsync())
                .Where(t => projectIds.Contains(t.ProjectId))
                .ToList();

            var response = projects.Select(p => TaskMapper.ToProjectResponseDto(
                p,
                tasks.Where(t => t.ProjectId == p.Id).ToList()
            )).ToList();

            return response;
        }

        public async Task<(bool Success, ProjectResponseDto? Project, string? Message)> CreateProjectAsync(int adminId, ProjectDto request)
        {
            var project = new Project
            {
                Name = request.Name,
                Description = request.Description,
                OwnerId = adminId,
                AssignedUserId = request.AssignedUserId
            };

            await _projectRepo.AddAsync(project);
            await _projectRepo.SaveChangesAsync();

            if (request.AssignedUserId.HasValue)
            {
                var user = await _userRepo.GetByIdAsync(request.AssignedUserId.Value);
                if (user != null)
                {
                    var notif = new Notification
                    {
                        Message = $"You have been assigned a new project '{project.Name}' by Admin.",
                        UserId = user.Id,
                        CreatedAt = DateTime.UtcNow,
                        IsRead = false
                    };
                    await _notificationRepo.AddAsync(notif);
                    await _notificationRepo.SaveChangesAsync();
                }
            }

            var dto = TaskMapper.ToProjectResponseDto(project, new List<TaskItem>());
            return (true, dto, "Project created successfully");
        }

        public async Task<(bool Success, ProjectResponseDto? Project, string? Message)> UpdateProjectAsync(int id, ProjectDto request)
        {
            var project = await _projectRepo.GetByIdAsync(id);
            if (project == null) return (false, null, "Project not found.");

            project.Name = request.Name;
            project.Description = request.Description;
            var prevAssigned = project.AssignedUserId;

            if (request.AssignedUserId.HasValue && request.AssignedUserId != prevAssigned)
            {
                project.AssignedUserId = request.AssignedUserId;
                var user = await _userRepo.GetByIdAsync(request.AssignedUserId.Value);
                if (user != null)
                {
                    var notif = new Notification
                    {
                        Message = $"Project details have been changed by Admin.",
                        UserId = user.Id,
                        CreatedAt = DateTime.UtcNow,
                        IsRead = false
                    };
                    await _notificationRepo.AddAsync(notif);
                }
            }

            _projectRepo.Update(project);
            await _projectRepo.SaveChangesAsync();

            var dto = TaskMapper.ToProjectResponseDto(project, new List<TaskItem>());
            return (true, dto, "Project updated successfully");
        }

        public async Task<(bool Success, string? Message)> DeleteProjectAsync(int id)
        {
            var project = await _projectRepo.GetByIdWithDetailsAsync(id);
            if (project == null)
                return (false, "Project not found.");

            var taskIds = project.Tasks.Select(t => t.Id).ToList();

            if (taskIds.Any())
            {
                var deps = await _taskRepo.GetDependenciesByTaskIdsAsync(taskIds);

                if (deps.Any())
                    await _taskRepo.RemoveDependenciesAsync(deps);

                foreach (var t in project.Tasks)
                    _taskRepo.Delete(t);  
            }

            if (project.AssignedUserId.HasValue)
            {
                var user = await _userRepo.GetByIdAsync(project.AssignedUserId.Value);

                if (user != null)
                {
                    await _notificationRepo.AddAsync(new Notification
                    {
                        Message = $"The project '{project.Name}' has been deleted by Admin.",
                        UserId = user.Id,
                        CreatedAt = DateTime.UtcNow,
                        IsRead = false
                    });
                }
            }

            _projectRepo.Delete(project); 

            await _projectRepo.SaveChangesAsync();

            return (true, "Project deleted successfully");
        }



    }
}
