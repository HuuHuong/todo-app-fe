namespace TodoApi.Models;

public class TodoItem
{
    public int Id { get; set; }
    public required string Title { get; set; }
    public string? Description { get; set; }
    public bool IsCompleted { get; set; }
    public string CreatedAt { get; set; } = DateTimeOffset.UtcNow.ToUnixTimeSeconds().ToString();
    public string? UpdatedAt { get; set; }
}
