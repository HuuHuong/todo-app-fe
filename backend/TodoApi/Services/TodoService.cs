using Microsoft.EntityFrameworkCore;
using TodoApi.Data;
using TodoApi.DTOs;
using TodoApi.Models;

namespace TodoApi.Services;

public class TodoService : ITodoService
{
    private readonly TodoDbContext _context;

    public TodoService(TodoDbContext context)
    {
        _context = context;
    }

    public async Task<IEnumerable<TodoDto>> GetAllAsync()
    {
        var todos = await _context.TodoItems.ToListAsync();
        return todos.Select(MapToDto);
    }

    public async Task<TodoDto?> GetByIdAsync(int id)
    {
        var todo = await _context.TodoItems.FindAsync(id);
        return todo == null ? null : MapToDto(todo);
    }

    public async Task<TodoDto> CreateAsync(CreateTodoDto createDto)
    {
        var todo = new TodoItem
        {
            Title = createDto.Title,
            Description = createDto.Description,
            IsCompleted = false,
            CreatedAt = DateTimeOffset.UtcNow.ToUnixTimeSeconds().ToString()
        };

        _context.TodoItems.Add(todo);
        await _context.SaveChangesAsync();

        return MapToDto(todo);
    }

    public async Task<TodoDto?> UpdateAsync(int id, UpdateTodoDto updateDto)
    {
        var todo = await _context.TodoItems.FindAsync(id);
        if (todo == null) return null;

        todo.Title = updateDto.Title;
        todo.Description = updateDto.Description;
        todo.IsCompleted = updateDto.IsCompleted;
        todo.UpdatedAt = DateTimeOffset.UtcNow.ToUnixTimeSeconds().ToString();

        await _context.SaveChangesAsync();

        return MapToDto(todo);
    }

    public async Task<bool> DeleteAsync(int id)
    {
        var todo = await _context.TodoItems.FindAsync(id);
        if (todo == null) return false;

        _context.TodoItems.Remove(todo);
        await _context.SaveChangesAsync();
        return true;
    }

    private static TodoDto MapToDto(TodoItem todo)
    {
        return new TodoDto(
            todo.Id,
            todo.Title,
            todo.Description,
            todo.IsCompleted,
            todo.CreatedAt,
            todo.UpdatedAt
        );
    }
}
