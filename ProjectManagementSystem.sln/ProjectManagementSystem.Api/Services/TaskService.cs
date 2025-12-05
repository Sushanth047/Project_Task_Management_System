using Microsoft.EntityFrameworkCore;
using ProjectManagementSystem.Api.DTOs;
using ProjectManagementSystem.Api.Models;
using ProjectManagementSystem.Api.Repositories;
using System.Linq;

namespace ProjectManagementSystem.Api.Services
{
    public class TaskService : ITaskService
    {
        private readonly ITaskRepository _taskRepo;
        private readonly IProjectRepository _projectRepo;
        private readonly IUserRepository _userRepo;
        private readonly INotificationRepository _notificationRepo;

        public TaskService(
            ITaskRepository taskRepo,
            IProjectRepository projectRepo,
            IUserRepository userRepo,
            INotificationRepository notificationRepo)
        {
            _taskRepo = taskRepo;
            _projectRepo = projectRepo;
            _userRepo = userRepo;
            _notificationRepo = notificationRepo;
        }

        public async Task<IEnumerable<TaskResponseDto>> GetAllTasksAsync()
        {
            var tasks = await _taskRepo.GetAllWithDetailsAsync();
            return tasks.Select(t => t.ToDto()).ToList();
        }

        public async Task<IEnumerable<TaskResponseDto>> GetMyTasksAsync(int userId)
        {
            var tasks = await _taskRepo.GetByAssignedToIdAsync(userId);

            var visibleTasks = tasks.Where(t =>
                !t.Dependencies.Any(d => !d.DependsOnTask.Status.Equals("Completed", StringComparison.OrdinalIgnoreCase))
            );

            return visibleTasks.Select(t => t.ToDto()).ToList();
        }

        public async Task<IEnumerable<TaskResponseDto>> GetTasksByProjectAsync(int projectId)
        {
            var tasks = await _taskRepo.GetByProjectIdWithDetailsAsync(projectId);
            return tasks.Select(t => t.ToDto()).ToList();
        }

        public async Task<IEnumerable<TaskResponseDto>> GetTasksByUserAsync(int userId)
        {
            var tasks = await _taskRepo.GetByAssignedToIdAsync(userId);
            return tasks.Select(t => t.ToDto()).ToList();
        }

        public async Task<TaskResponseDto?> CreateTaskAsync(TaskDto request)
        {
            var project = await _projectRepo.GetByIdAsync(request.ProjectId);
            if (project == null) return null;

            var task = new TaskItem
            {
                Title = request.Title,
                Description = request.Description,
                Status = request.Status,
                Priority = request.Priority,
                StartDate = request.StartDate,
                EndDate = request.EndDate,
                ProjectId = request.ProjectId,
                AssignedToId = request.AssignedToUserId
            };

            await _taskRepo.AddAsync(task);
            await _taskRepo.SaveChangesAsync();

            if (task.AssignedToId.HasValue)
            {
                var notification = new Notification
                {
                    UserId = task.AssignedToId.Value,
                    Message = $"A new task '{task.Title}' has been assigned to you by Admin.",
                    CreatedAt = DateTime.UtcNow,
                    IsRead = false
                };
                await _notificationRepo.AddAsync(notification);
                await _notificationRepo.SaveChangesAsync();
            }

            var loaded = await _taskRepo.GetByIdWithDetailsAsync(task.Id);
            return loaded?.ToDto();
        }

        public async Task<(bool Success, TaskResponseDto? Task, string? Message)> AddDependencyAsync(int taskId, int dependsOnTaskId)
        {
            if (taskId == dependsOnTaskId)
                return (false, null, "Task cannot depend on itself.");

            var exists = await _taskRepo.DependencyExistsAsync(taskId, dependsOnTaskId);
            if (exists)
                return (false, null, "Dependency already exists.");

            var task = await _taskRepo.GetByIdAsync(taskId);
            if (task == null)
                return (false, null, "Task not found.");

            var dep = new TaskDependency
            {
                TaskId = taskId,
                DependsOnTaskId = dependsOnTaskId
            };

            var ctx = (_taskRepo as GenericRepository<TaskItem>)?._context;
            if (ctx == null)
                return (false, null, "DB context not available.");

            ctx.TaskDependencies.Add(dep);

            if (task.AssignedToId.HasValue)
            {
                var notification = new Notification
                {
                    UserId = task.AssignedToId.Value,
                    Message = $"A new dependency has been added to your task '{task.Title}' by Admin.",
                    CreatedAt = DateTime.UtcNow,
                    IsRead = false
                };
                await _notificationRepo.AddAsync(notification);
            }

            await ctx.SaveChangesAsync();

            var updated = await _taskRepo.GetByIdWithDetailsAsync(taskId);
            return (true, updated?.ToDto(), "Dependency added.");
        }

        public async Task<TaskResponseDto?> UpdateTaskStatusAsync(int id, string status, int requesterId, string requesterRole)
        {
            var task = await _taskRepo.GetByIdWithDetailsAsync(id);
            if (task == null) return null;

            if (task.AssignedToId != requesterId && requesterRole != "Admin")
                return null; 

            var blocked = task.Dependencies
                .Where(d => !d.DependsOnTask.Status.Equals("Completed", StringComparison.OrdinalIgnoreCase))
                .ToList();

            if (blocked.Any())
                throw new InvalidOperationException($"Blocked by '{blocked.First().DependsOnTask.Title}'.");

            var previousStatus = task.Status;
            task.Status = status;

            if (requesterRole == "Admin")
            {
                if (task.AssignedToId.HasValue)
                {
                    var notification = new Notification
                    {
                        UserId = task.AssignedToId.Value,
                        Message = $"Admin has updated the status of task '{task.Title}' to '{task.Status}'.",
                        CreatedAt = DateTime.UtcNow,
                        IsRead = false
                    };
                    await _notificationRepo.AddAsync(notification);
                }
            }
            else
            {
                var admins = (await _userRepo.FindAsync(u => u.Role == "Admin")).ToList();

                if (task.Status == "Completed")
                {
                    foreach (var admin in admins)
                    {
                        var adminNotification = new Notification
                        {
                            UserId = admin.Id,
                            Message = $"Task '{task.Title}' has been marked as Completed by {task.AssignedTo?.Username ?? "a user"}.",
                            CreatedAt = DateTime.UtcNow,
                            IsRead = false
                        };
                        await _notificationRepo.AddAsync(adminNotification);
                    }
                }
                else
                {
                    foreach (var admin in admins)
                    {
                        var adminNotification = new Notification
                        {
                            UserId = admin.Id,
                            Message = $"Task '{task.Title}' status changed to '{task.Status}' by {task.AssignedTo?.Username ?? "a user"}.",
                            CreatedAt = DateTime.UtcNow,
                            IsRead = false
                        };
                        await _notificationRepo.AddAsync(adminNotification);
                    }
                }
            }

            _taskRepo.Update(task);
            await _taskRepo.SaveChangesAsync();

            var updated = await _taskRepo.GetByIdWithDetailsAsync(id);
            return updated?.ToDto();
        }

        public async Task<TaskResponseDto?> UpdateTaskAsync(int id, TaskDto request)
        {
            var task = await _taskRepo.GetByIdWithDetailsAsync(id);
            if (task == null) return null;

            var changed = new List<string>();

            if (task.Title != request.Title) { changed.Add("title"); task.Title = request.Title; }
            if (task.Description != request.Description) { changed.Add("description"); task.Description = request.Description; }
            if (task.Status != request.Status) { changed.Add("status"); task.Status = request.Status; }
            if (task.Priority != request.Priority) { changed.Add("priority"); task.Priority = request.Priority; }
            if (task.StartDate != request.StartDate) { changed.Add("startDate"); task.StartDate = request.StartDate; }
            if (task.EndDate != request.EndDate) { changed.Add("endDate"); task.EndDate = request.EndDate; }

            if (request.AssignedToUserId.HasValue && task.AssignedToId != request.AssignedToUserId)
            {
                changed.Add("assignment");
                task.AssignedToId = request.AssignedToUserId;
            }

            if (changed.Count > 0 && task.AssignedToId.HasValue)
            {
                var userNotification = new Notification
                {
                    UserId = task.AssignedToId.Value,
                    Message = $"Admin updated task '{task.Title}' ({string.Join(", ", changed)}).",
                    CreatedAt = DateTime.UtcNow,
                    IsRead = false
                };
                await _notificationRepo.AddAsync(userNotification);
            }

            _taskRepo.Update(task);
            await _taskRepo.SaveChangesAsync();

            var updated = await _taskRepo.GetByIdWithDetailsAsync(id);
            return updated?.ToDto();
        }

        public async Task<bool> AssignTaskAsync(int taskId, int userId)
        {
            var task = await _taskRepo.GetByIdWithDetailsAsync(taskId);
            if (task == null) return false;

            task.AssignedToId = userId;

            if (task.AssignedToId.HasValue)
            {
                var notification = new Notification
                {
                    UserId = task.AssignedToId.Value,
                    Message = $"A Task '{task.Title}' has been assigned to you by Admin.",
                    CreatedAt = DateTime.UtcNow,
                    IsRead = false
                };
                await _notificationRepo.AddAsync(notification);
            }

            _taskRepo.Update(task);
            await _taskRepo.SaveChangesAsync();

            return true;
        }

        public async Task<bool> DeleteTaskAsync(int id)
        {
            var task = await _taskRepo.GetByIdWithDetailsAsync(id);
            if (task == null) return false;

            var deps1 = await _taskRepo.GetDependenciesAsync(id);
            if (deps1.Any())
                await _taskRepo.RemoveDependenciesAsync(deps1);

            var deps2 = await _taskRepo.GetReverseDependenciesAsync(id);
            if (deps2.Any())
                await _taskRepo.RemoveDependenciesAsync(deps2);

            _taskRepo.Delete(task);

            if (task.AssignedToId.HasValue)
            {
                var notification = new Notification
                {
                    UserId = task.AssignedToId.Value,
                    Message = $"The Task '{task.Title}' that you were assigned to has been deleted by Admin.",
                    CreatedAt = DateTime.UtcNow,
                    IsRead = false
                };
                await _notificationRepo.AddAsync(notification);
            }

            await _taskRepo.SaveChangesAsync();

            return true;
        }

    }
}
