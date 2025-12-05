public class TaskDto
{
    public string Title { get; set; }
    public string Description { get; set; }

    public string Status { get; set; }
    public string Priority { get; set; }

    public DateTime? StartDate { get; set; }
    public DateTime? EndDate { get; set; }

    public int ProjectId { get; set; }

    public int? AssignedToUserId { get; set; }
    public List<int> DependencyIds { get; set; } = new();
}
