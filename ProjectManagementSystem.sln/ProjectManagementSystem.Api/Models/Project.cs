using ProjectManagementSystem.Api.Models;
using System.ComponentModel.DataAnnotations;

public class Project
{
    public int Id { get; set; }

    [Required]
    public string Name { get; set; }

    public string Description { get; set; }

    public int OwnerId { get; set; }
    public User Owner { get; set; }

    public int? AssignedUserId { get; set; }
    public User? AssignedUser { get; set; }
    public List<TaskItem> Tasks { get; set; } = new();

}
