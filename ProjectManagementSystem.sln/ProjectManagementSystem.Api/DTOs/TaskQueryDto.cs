public class TaskQueryDto
{
    public string? Search { get; set; }      // title/description search
    public string? Status { get; set; }      // filter by status
    public string? Priority { get; set; }    // filter by priority
    public int? AssignedToUserId { get; set; } // optional: filter by user (for admin)
}
