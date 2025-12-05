public class ProjectResponseDto
{
    public int Id { get; set; }
    public string Name { get; set; }
    public string? Description { get; set; }
    public string OwnerName { get; set; }

    public List<TaskResponseDto> Tasks { get; set; } = new();
}
