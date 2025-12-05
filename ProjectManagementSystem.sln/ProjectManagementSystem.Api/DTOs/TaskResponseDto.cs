public class TaskResponseDto
{
    public int Id { get; set; }

    public string Title { get; set; }
    public string Description { get; set; }

    public string Status { get; set; }
    public string Priority { get; set; }

    public DateTime? StartDate { get; set; }
    public DateTime? EndDate { get; set; }

    public int ProjectId { get; set; }
    public string ProjectName { get; set; }

    public int? AssignedToId { get; set; }
    public string? AssignedToName { get; set; }

    public List<int> DependentTaskIds { get; set; } = new();
    public List<int> BlocksTaskIds { get; set; } = new();

    public List<DependencyDto> Dependencies { get; set; } = new();
}

public class DependencyDto
{
    public int Id { get; set; }
    public int DependsOnTaskId { get; set; }
    public string DependsOnTaskTitle { get; set; }
}
