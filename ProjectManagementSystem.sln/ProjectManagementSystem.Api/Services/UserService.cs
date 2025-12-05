using ProjectManagementSystem.Api.DTOs;
using ProjectManagementSystem.Api.Models;
using ProjectManagementSystem.Api.Repositories;

namespace ProjectManagementSystem.Api.Services
{
    public class UserService : IUserService
    {
        private readonly IUserRepository _userRepo;
        private readonly INotificationRepository _notificationRepo;

        public UserService(IUserRepository userRepo, INotificationRepository notificationRepo)
        {
            _userRepo = userRepo;
            _notificationRepo = notificationRepo;
        }

        public async Task<IEnumerable<UserDto>> GetAllUsersAsync()
        {
            var users = await _userRepo.GetAllAsync();
            return users.Select(u => new UserDto
            {
                Id = u.Id,
                Username = u.Username!,
                Email = u.Email,
                Role = u.Role,
                IsActive = u.IsActive
            }).ToList();
        }

        public async Task<UserDto?> GetUserByIdAsync(int id)
        {
            var user = await _userRepo.GetByIdAsync(id);
            if (user == null) return null;
            return new UserDto
            {
                Id = user.Id,
                Username = user.Username!,
                Email = user.Email,
                Role = user.Role,
                IsActive = user.IsActive
            };
        }

        public async Task<bool> UpdateUserAsync(int id, UserDto update)
        {
            var user = await _userRepo.GetByIdAsync(id);
            if (user == null) return false;

            user.Role = update.Role;
            user.IsActive = update.IsActive;

            _userRepo.Update(user);
            await _userRepo.SaveChangesAsync();
            return true;
        }

        public async Task<bool> DeleteUserAsync(int id)
        {
            var user = await _userRepo.GetByIdAsync(id);
            if (user == null) return false;

            _userRepo.Delete(user);
            await _userRepo.SaveChangesAsync();
            return true;
        }
    }
}
