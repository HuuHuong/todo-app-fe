using System.Text.Json.Serialization;

namespace TodoApi.DTOs;

/// <summary>
/// Unified success response structure.
/// </summary>
/// <typeparam name="T">Type of the data payload.</typeparam>
public class ApiResponse<T>
{
    [JsonPropertyName("data")]
    public T Data { get; set; }

    [JsonPropertyName("status")]
    public int Status { get; set; }

    [JsonPropertyName("limit")]
    public int? Limit { get; set; }

    [JsonPropertyName("offset")]
    public int? Offset { get; set; }

    public ApiResponse(T data, int status = 200, int? limit = null, int? offset = null)
    {
        Data = data;
        Status = status;
        Limit = limit;
        Offset = offset;
    }
}

/// <summary>
/// Details inside the Data property for failed responses.
/// </summary>
public class ApiErrorDetail
{
    [JsonPropertyName("message")]
    public string Message { get; set; }

    [JsonPropertyName("errors")]
    public object? Errors { get; set; }

    public ApiErrorDetail(string message, object? errors = null)
    {
        Message = message;
        Errors = errors;
    }
}

/// <summary>
/// Unified failure response structure.
/// </summary>
public class ApiErrorResponse
{
    [JsonPropertyName("data")]
    public ApiErrorDetail Data { get; set; }

    [JsonPropertyName("status")]
    public int Status { get; set; }

    public ApiErrorResponse(string message, int status = 400, object? errors = null)
    {
        Data = new ApiErrorDetail(message, errors);
        Status = status;
    }
}
