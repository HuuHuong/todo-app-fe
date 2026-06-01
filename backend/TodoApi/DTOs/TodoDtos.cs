namespace TodoApi.DTOs;

public record TodoDto(
    int Id,
    string Title,
    string? Description,
    bool IsCompleted,
    string CreatedAt,
    string? UpdatedAt
);

public record CreateTodoDto(
    string Title,
    string? Description
);

public record UpdateTodoDto(
    string Title,
    string? Description,
    bool IsCompleted
);
