public class ProjectQueryDto
{
    public string? Search { get; set; }
    public int? AssignedToUserId { get; set; } // filter projects by assigned user
}
