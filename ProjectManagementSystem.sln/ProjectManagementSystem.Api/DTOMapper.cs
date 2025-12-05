using ProjectManagementSystem.Api.DTOs;
using ProjectManagementSystem.Api.Models;
using System.Linq;

public static class TaskMapper
{
    public static TaskResponseDto ToDto(this TaskItem t)
    {
        return new TaskResponseDto
        {
            Id = t.Id,
            Title = t.Title,
            Description = t.Description,
            Status = t.Status,
            Priority = t.Priority,
            StartDate = t.StartDate,
            EndDate = t.EndDate,
            ProjectId = t.ProjectId,
            ProjectName = t.Project?.Name ?? string.Empty,
            AssignedToId = t.AssignedToId,
            AssignedToName = t.AssignedTo?.Username ?? string.Empty,
            DependentTaskIds = t.Dependencies?.Select(d => d.DependsOnTaskId).ToList() ?? new List<int>(),
            BlocksTaskIds = t.BlockedBy?.Select(b => b.DependsOnTaskId).ToList() ?? new List<int>()
        };
    }

    public static ProjectResponseDto ToProjectResponseDto(Project p, List<TaskItem> tasks)
    {
        return new ProjectResponseDto
        {
            Id = p.Id,
            Name = p.Name,
            Description = p.Description,
            OwnerName = p.Owner?.Username ?? "Unknown",
            Tasks = tasks.Select(t => t.ToDto()).ToList()
        };
    }

    public static NotificationDto ToDto(this Notification n)
    {
        return new NotificationDto
        {
            Id = n.Id,
            Message = n.Message,
            CreatedAt = n.CreatedAt,
            IsRead = n.IsRead
        };
    }
}
