using ProjectManagementSystem.Api.DTOs;

namespace ProjectManagementSystem.Api.Services
{
    public interface IAuthService
    {
        Task<(bool Success, string? Message)> RegisterAsync(UserRegisterDto request);
        Task<(bool Success, string? Token, string? Role, string? Message)> LoginAsync(UserLoginDto request);
    }
}
