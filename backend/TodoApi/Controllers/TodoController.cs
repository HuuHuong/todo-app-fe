using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using TodoApi.DTOs;
using TodoApi.Services;

namespace TodoApi.Controllers;

[ApiController]
[Route("api/[controller]")]
[Produces("application/json")]
public class TodoController : ControllerBase
{
    private readonly ITodoService _todoService;

    public TodoController(ITodoService todoService)
    {
        _todoService = todoService;
    }

    /// <summary>
    /// Retrieves all Todo items.
    /// </summary>
    [HttpGet]
    [ProducesResponseType(typeof(ApiResponse<IEnumerable<TodoDto>>), StatusCodes.Status200OK)]
    public async Task<ActionResult<ApiResponse<IEnumerable<TodoDto>>>> GetAll()
    {
        var todos = await _todoService.GetAllAsync();
        var response = new ApiResponse<IEnumerable<TodoDto>>(todos, StatusCodes.Status200OK);
        return Ok(response);
    }

    /// <summary>
    /// Retrieves a specific Todo item by its unique identifier.
    /// </summary>
    /// <param name="id">The Todo item ID.</param>
    [HttpGet("{id:int}")]
    [ProducesResponseType(typeof(ApiResponse<TodoDto>), StatusCodes.Status200OK)]
    [ProducesResponseType(typeof(ApiErrorResponse), StatusCodes.Status404NotFound)]
    public async Task<ActionResult<ApiResponse<TodoDto>>> GetById(int id)
    {
        var todo = await _todoService.GetByIdAsync(id);
        if (todo == null)
        {
            var error = new ApiErrorResponse($"Todo with ID {id} not found.", StatusCodes.Status404NotFound);
            return NotFound(error);
        }
        var response = new ApiResponse<TodoDto>(todo, StatusCodes.Status200OK);
        return Ok(response);
    }

    /// <summary>
    /// Creates a new Todo item.
    /// </summary>
    /// <param name="createDto">The details of the Todo item to create.</param>
    [HttpPost]
    [ProducesResponseType(typeof(ApiResponse<TodoDto>), StatusCodes.Status201Created)]
    [ProducesResponseType(typeof(ApiErrorResponse), StatusCodes.Status400BadRequest)]
    public async Task<ActionResult<ApiResponse<TodoDto>>> Create(CreateTodoDto createDto)
    {
        if (!ModelState.IsValid)
        {
            var errors = ModelState.ToDictionary(
                kvp => kvp.Key,
                kvp => kvp.Value!.Errors.Select(e => e.ErrorMessage).ToArray()
            );
            return BadRequest(new ApiErrorResponse("Validation failed", StatusCodes.Status400BadRequest, errors));
        }

        var todo = await _todoService.CreateAsync(createDto);
        var response = new ApiResponse<TodoDto>(todo, StatusCodes.Status201Created);
        return CreatedAtAction(nameof(GetById), new { id = todo.Id }, response);
    }

    /// <summary>
    /// Updates an existing Todo item.
    /// </summary>
    /// <param name="id">The Todo item ID to update.</param>
    /// <param name="updateDto">The updated details.</param>
    [HttpPut("{id:int}")]
    [ProducesResponseType(typeof(ApiResponse<TodoDto>), StatusCodes.Status200OK)]
    [ProducesResponseType(typeof(ApiErrorResponse), StatusCodes.Status400BadRequest)]
    [ProducesResponseType(typeof(ApiErrorResponse), StatusCodes.Status404NotFound)]
    public async Task<ActionResult<ApiResponse<TodoDto>>> Update(int id, UpdateTodoDto updateDto)
    {
        if (!ModelState.IsValid)
        {
            var errors = ModelState.ToDictionary(
                kvp => kvp.Key,
                kvp => kvp.Value!.Errors.Select(e => e.ErrorMessage).ToArray()
            );
            return BadRequest(new ApiErrorResponse("Validation failed", StatusCodes.Status400BadRequest, errors));
        }

        var todo = await _todoService.UpdateAsync(id, updateDto);
        if (todo == null)
        {
            var error = new ApiErrorResponse($"Todo with ID {id} not found.", StatusCodes.Status404NotFound);
            return NotFound(error);
        }
        var response = new ApiResponse<TodoDto>(todo, StatusCodes.Status200OK);
        return Ok(response);
    }

    /// <summary>
    /// Deletes a specific Todo item.
    /// </summary>
    /// <param name="id">The Todo item ID to delete.</param>
    [HttpDelete("{id:int}")]
    [ProducesResponseType(typeof(ApiResponse<bool>), StatusCodes.Status200OK)]
    [ProducesResponseType(typeof(ApiErrorResponse), StatusCodes.Status404NotFound)]
    public async Task<ActionResult<ApiResponse<bool>>> Delete(int id)
    {
        var success = await _todoService.DeleteAsync(id);
        if (!success)
        {
            var error = new ApiErrorResponse($"Todo with ID {id} not found.", StatusCodes.Status404NotFound);
            return NotFound(error);
        }
        var response = new ApiResponse<bool>(true, StatusCodes.Status200OK);
        return Ok(response);
    }
}
