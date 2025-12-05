using ProjectManagementSystem.Api.DTOs;
using ProjectManagementSystem.Api.Models;

namespace ProjectManagementSystem.Api.Services
{
    public interface IUserService
    {
        Task<IEnumerable<UserDto>> GetAllUsersAsync();
        Task<UserDto?> GetUserByIdAsync(int id);
        Task<bool> UpdateUserAsync(int id, UserDto update);
        Task<bool> DeleteUserAsync(int id);
    }
}
